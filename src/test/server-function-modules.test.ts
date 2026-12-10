import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

/**
 * Guard for the outage we have now hit twice: a module under
 * `src/server/functions` that exports anything besides server functions keeps
 * itself - and `db/client` - in the browser bundle. `createClient` then runs in
 * the browser with `process.env.TURSO_URL === undefined` and every page that
 * imports the module dies on render with
 *
 *   LibsqlError: URL_INVALID: The URL 'undefined' is not in a valid format
 *
 * The rule is structural, so it is checked structurally rather than by trying
 * to boot the app.
 */
const functionsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'server', 'functions')

const typeOnlyKinds = new Set<ts.SyntaxKind>([ts.SyntaxKind.TypeAliasDeclaration, ts.SyntaxKind.InterfaceDeclaration])

function containsCreateServerFn(node: ts.Node): boolean {
  if (ts.isIdentifier(node) && node.text === 'createServerFn') return true
  return node.getChildren().some(containsCreateServerFn)
}

function isExportedStatement(statement: ts.Statement): boolean {
  if (ts.isExportDeclaration(statement)) return true
  if (ts.isExportAssignment(statement)) return true
  const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined
  return modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false
}

function violationsIn(fileName: string, text: string): string[] {
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true)
  const statements = source.statements.filter(containsCreateServerFn)

  if (!statements.length) return []

  const violations: string[] = []

  for (const statement of source.statements) {
    if (!isExportedStatement(statement)) continue

    if (typeOnlyKinds.has(statement.kind)) continue

    if (ts.isExportDeclaration(statement) && statement.isTypeOnly) continue

    if (ts.isVariableStatement(statement)) {
      const stray = statement.declarationList.declarations.filter(
        (decl) => !decl.initializer || !containsCreateServerFn(decl.initializer),
      )
      if (!stray.length) continue
      const names = stray.map((decl) => decl.name.getText(source)).join(', ')
      violations.push(`${fileName}: "${names}" is exported next to createServerFn`)
      continue
    }

    violations.push(`${fileName}: ${ts.SyntaxKind[statement.kind]} export "${statement.getText(source).slice(0, 60)}"`)
  }

  return violations
}

describe('server-function modules', () => {
  it('export server functions only, so db/client never reaches the browser', () => {
    const files = readdirSync(functionsDir).filter((name) => name.endsWith('.ts'))
    const violations = files.flatMap((name) =>
      violationsIn(join('src/server/functions', name), readFileSync(join(functionsDir, name), 'utf8')),
    )

    expect(violations, `Move these helpers out of src/server/functions:\n${violations.join('\n')}`).toEqual([])
  })
})
