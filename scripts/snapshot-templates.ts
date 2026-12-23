/*
  snapshot-templates.ts — generate static preview snapshots for templates.

  What it does:
    1. Finds templates with a demo_url (optionally one --id or only --only-missing).
    2. Captures the live demo at 1440x900 with local headless Chrome.
    3. Encodes 1440x900 + 720x450 AVIF and WebP variants with sharp.
    4. Uploads them to Cloudflare R2 under content-hashed keys with immutable cache headers.
    5. Saves the resulting URLs to `templates.snapshot` in Turso.

  Usage:
    npm run snapshot:templates
    npm run snapshot:templates -- --id <templateId>
    npm run snapshot:templates -- --only-missing
    npm run snapshot:templates -- --url <demoUrl> --prefix <name> [--dismiss-aria <label>]

  `--url ... --prefix ...` captures a standalone preview (for example the
  landing-page showcase image) without touching the templates table and prints
  its snapshot URLs as JSON. Pass `--dismiss-aria` to click a dismiss control
  (for example a guided-tour skip button) before the screenshot.

  Never prints secret values.
*/

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { eq } from 'drizzle-orm'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import sharp from 'sharp'
import { templates } from '../src/server/db/schema'
import type { TemplateSnapshot } from '../src/lib/snapshot'

/* ------------------------------------------------------------------ args */

type Args = {
  id?: string
  onlyMissing: boolean
  url?: string
  prefix?: string
  dismissAria?: string
}

function parseArgs(argv: string[]): Args {
  const out: Args = { onlyMissing: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const next = () => argv[++i]
    switch (a) {
      case '--id': out.id = next(); break
      case '--only-missing': out.onlyMissing = true; break
      case '--url': out.url = next(); break
      case '--prefix': out.prefix = next(); break
      case '--dismiss-aria': out.dismissAria = next(); break
      default: break
    }
  }
  return out
}

/* ------------------------------------------------------------------- env */

function loadEnv(path: string) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = v
  }
}

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required env var: ${name}`)
  return value
}

/* ---------------------------------------------------------------- chrome */

function findChrome(): string {
  const localAppData = process.env.LOCALAPPDATA ?? ''
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    localAppData ? join(localAppData, 'Google\\Chrome\\Application\\chrome.exe') : '',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean) as string[]
  const found = candidates.find((candidate) => existsSync(candidate))
  if (!found) throw new Error('Chrome/Edge not found. Set CHROME_PATH to a Chromium executable.')
  return found
}

/* ---------------------------------------------------------------- guards */

/** Best-effort temp cleanup: Windows can briefly lock Chrome's profile dir. */
export function safeRemove(target: string, remove: typeof rmSync = rmSync) {
  try {
    remove(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  } catch {
    // Cleanup must never abort the run or turn a good capture into a failure.
  }
}

/** Fail before capturing when the demo URL itself is down or returns an HTTP error. */
export async function assertDemoReachable(url: string): Promise<void> {
  let response: Response
  try {
    response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml',
      },
    })
  } catch (error) {
    throw new Error(`Demo URL unreachable: ${error instanceof Error ? error.message : String(error)}`)
  }
  await response.body?.cancel().catch(() => {})
  if (!response.ok) throw new Error(`Demo URL responded with HTTP ${response.status}`)
}

/** Reject empty or blank captures before they reach R2. */
export async function validateCapturedImage(buffer: Buffer): Promise<void> {
  const meta = await sharp(buffer).metadata()
  if (!meta.width || !meta.height || meta.width < 100 || meta.height < 100) {
    throw new Error('Captured snapshot has invalid dimensions')
  }
  const stats = await sharp(buffer).stats()
  const maxStdev = Math.max(...stats.channels.map((channel) => channel.stdev))
  if (!Number.isFinite(maxStdev) || maxStdev < 1) {
    throw new Error('Captured snapshot looks blank')
  }
}

function captureScreenshot(chromePath: string, url: string, outPath: string) {
  const userDataDir = mkdtempSync(join(tmpdir(), 'snapshot-chrome-'))
  try {
    const result = spawnSync(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--mute-audio',
        `--user-data-dir=${userDataDir}`,
        '--window-size=1440,900',
        '--force-device-scale-factor=1',
        '--virtual-time-budget=8000',
        `--screenshot=${outPath}`,
        url,
      ],
      { encoding: 'utf8', timeout: 60000, windowsHide: true },
    )
    if (result.error) throw result.error
    if (result.status !== 0) {
      throw new Error(`Chrome exited with status ${result.status}`)
    }
    if (!existsSync(outPath) || statSync(outPath).size === 0) {
      const tail = (result.stderr || '').trim().split(/\r?\n/).slice(-3).join(' | ')
      throw new Error(`Chrome produced no screenshot (exit ${result.status}). ${tail}`)
    }
  } finally {
    safeRemove(userDataDir)
  }
}

/* ---------------------------------------------------------------- encode */

/** Capture via DevTools Protocol so we can wait and dismiss overlays first. */
async function captureScreenshotWithCdp(
  chromePath: string,
  url: string,
  outPath: string,
  options: { dismissAria?: string } = {},
): Promise<void> {
  const userDataDir = mkdtempSync(join(tmpdir(), 'snapshot-cdp-'))
  const proc = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--mute-audio',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--window-size=1440,900',
      'about:blank',
    ],
    { windowsHide: true, stdio: 'ignore' },
  )

  try {
    const portFile = join(userDataDir, 'DevToolsActivePort')
    const deadline = Date.now() + 15000
    while (!existsSync(portFile)) {
      if (Date.now() > deadline) throw new Error('Chrome DevTools port not available')
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    const [port, wsPath] = readFileSync(portFile, 'utf8').trim().split(/\r?\n/)
    const ws = new (globalThis as any).WebSocket(`ws://127.0.0.1:${port}${wsPath}`) as any

    const pending = new Map<
      number,
      { resolve: (value: any) => void; reject: (error: Error) => void }
    >()
    const listeners = new Map<string, (() => void)[]>()
    let nextId = 0

    ws.onmessage = (event: any) => {
      const msg = JSON.parse(event.data)
      if (msg.id && pending.has(msg.id)) {
        const entry = pending.get(msg.id)!
        pending.delete(msg.id)
        if (msg.error) entry.reject(new Error(msg.error.message))
        else entry.resolve(msg.result)
      } else if (msg.method) {
        for (const listener of listeners.get(msg.method) ?? []) listener()
      }
    }

    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve()
      ws.onerror = () => reject(new Error('Could not connect to Chrome DevTools'))
    })

    const send = (
      method: string,
      params: Record<string, unknown> = {},
      sessionId?: string,
    ): Promise<any> =>
      new Promise((resolve, reject) => {
        const id = ++nextId
        pending.set(id, { resolve, reject })
        ws.send(JSON.stringify({ id, method, params, sessionId }))
      })

    const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    await send('Page.enable', {}, sessionId)
    await send('Runtime.enable', {}, sessionId)
    await send(
      'Emulation.setDeviceMetricsOverride',
      { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
      sessionId,
    )

    const loaded = new Promise<void>((resolve) => {
      const list = listeners.get('Page.loadEventFired') ?? []
      list.push(() => resolve())
      listeners.set('Page.loadEventFired', list)
    })
    await send('Page.navigate', { url }, sessionId)
    await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 20000))])
    await new Promise((resolve) => setTimeout(resolve, 2000))

    if (options.dismissAria) {
      const selector = `[aria-label=${JSON.stringify(options.dismissAria)}]`
      await send(
        'Runtime.evaluate',
        {
          expression: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) el.click(); return !!el })()`,
          returnByValue: true,
        },
        sessionId,
      )
      await new Promise((resolve) => setTimeout(resolve, 700))
    }

    const shot = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
    writeFileSync(outPath, Buffer.from(shot.data, 'base64'))
    ws.close()
  } finally {
    proc.kill()
    await new Promise((resolve) => setTimeout(resolve, 300))
    safeRemove(userDataDir)
  }
}

type EncodedVariants = {
  hash: string
  files: {
    key: string
    body: Buffer
    contentType: string
    url: string
  }[]
  snapshot: TemplateSnapshot
}

async function encodeVariants(templateId: string, pngPath: string, publicDomain: string): Promise<EncodedVariants> {
  const original = readFileSync(pngPath)
  const hash = createHash('sha256').update(original).digest('hex').slice(0, 10)
  const baseKey = `snapshots/${templateId}-${hash}`

  const render = (width: number, height: number) =>
    sharp(original).resize(width, height, { fit: 'cover', position: 'top' })

  const [avif1440, avif720, webp1440, webp720] = await Promise.all([
    render(1440, 900).avif({ quality: 55, effort: 4 }).toBuffer(),
    render(720, 450).avif({ quality: 55, effort: 4 }).toBuffer(),
    render(1440, 900).webp({ quality: 80, effort: 4 }).toBuffer(),
    render(720, 450).webp({ quality: 80, effort: 4 }).toBuffer(),
  ])

  const make = (suffix: string, body: Buffer, contentType: string) => {
    const key = `${baseKey}-${suffix}`
    return { key, body, contentType, url: `${publicDomain}/${key}` }
  }

  const files = [
    make('1440.avif', avif1440, 'image/avif'),
    make('720.avif', avif720, 'image/avif'),
    make('1440.webp', webp1440, 'image/webp'),
    make('720.webp', webp720, 'image/webp'),
  ]

  const urlOf = (suffix: string) => `${publicDomain}/${baseKey}-${suffix}`

  return {
    hash,
    files,
    snapshot: {
      avif: { w720: urlOf('720.avif'), w1440: urlOf('1440.avif') },
      webp: { w720: urlOf('720.webp'), w1440: urlOf('1440.webp') },
      width: 1440,
      height: 900,
    },
  }
}

/* ------------------------------------------------------------------ main */

async function main() {
  loadEnv('.env')
  const args = parseArgs(process.argv.slice(2))

  const publicDomain = requireEnv('R2_PUBLIC_DOMAIN').replace(/\/$/, '')
  const bucket = requireEnv('R2_BUCKET_NAME')
  const accountId = requireEnv('R2_ACCOUNT_ID')

  const chromePath = findChrome()
  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requireEnv('R2_ACCESS_KEY_ID'),
      secretAccessKey: requireEnv('R2_SECRET_ACCESS_KEY'),
    },
    forcePathStyle: true,
  })

  const uploadFiles = async (files: { key: string; body: Buffer; contentType: string }[]) => {
    for (const file of files) {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: file.key,
          Body: file.body,
          ContentType: file.contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      )
    }
  }

  if (args.url) {
    const prefix = (args.prefix || 'showcase').replace(/[^a-z0-9-]/gi, '-').toLowerCase()
    const workDir = mkdtempSync(join(tmpdir(), 'snapshot-work-'))
    const pngPath = resolve(workDir, 'capture.png')
    try {
      await assertDemoReachable(args.url)
      if (args.dismissAria) {
        await captureScreenshotWithCdp(chromePath, args.url, pngPath, {
          dismissAria: args.dismissAria,
        })
      } else {
        captureScreenshot(chromePath, args.url, pngPath)
      }
      await validateCapturedImage(readFileSync(pngPath))
      const encoded = await encodeVariants(prefix, pngPath, publicDomain)
      await uploadFiles(encoded.files)
      console.log(JSON.stringify(encoded.snapshot, null, 2))
    } finally {
      safeRemove(workDir)
    }
    return
  }

  const tursoUrl = requireEnv('TURSO_URL')
  const tursoToken = process.env.TURSO_AUTH_TOKEN
  const client = createClient({ url: tursoUrl, authToken: tursoToken })
  const db = drizzle(client)

  const rows = args.id
    ? await db.select().from(templates).where(eq(templates.id, args.id))
    : await db.select().from(templates)

  const targets = rows.filter((row) => {
    if (!row.demo_url || !row.demo_url.trim()) return false
    if (args.onlyMissing && row.snapshot) return false
    return true
  })

  if (targets.length === 0) {
    console.log('No templates with a demo_url matched.')
    return
  }

  console.log(`Generating snapshots for ${targets.length} template(s) with ${chromePath}`)

  const failures: { title: string; reason: string }[] = []
  let done = 0

  for (const [index, row] of targets.entries()) {
    const label = `[${index + 1}/${targets.length}] ${row.title}`
    const workDir = mkdtempSync(join(tmpdir(), 'snapshot-work-'))
    const pngPath = resolve(workDir, 'capture.png')
    try {
      const demoUrl = row.demo_url!.trim()
      console.log(`${label} — capturing ${demoUrl}`)
      await assertDemoReachable(demoUrl)
      captureScreenshot(chromePath, demoUrl, pngPath)
      await validateCapturedImage(readFileSync(pngPath))
      const encoded = await encodeVariants(row.id, pngPath, publicDomain)
      await uploadFiles(encoded.files)

      await db.update(templates).set({ snapshot: encoded.snapshot }).where(eq(templates.id, row.id))
      done++
      const totalKb = encoded.files.reduce((sum, file) => sum + file.body.length, 0) / 1024
      console.log(`  ok — hash ${encoded.hash}, 4 files (${totalKb.toFixed(0)} KB total)`)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      failures.push({ title: row.title, reason })
      console.log(`  FAILED — ${reason}`)
    } finally {
      safeRemove(workDir)
    }
  }

  console.log(`\nDone: ${done}/${targets.length} snapshotted, ${failures.length} failed.`)
  if (failures.length) {
    for (const failure of failures) console.log(`- ${failure.title}: ${failure.reason}`)
    process.exitCode = 1
  }
}

const isDirectRun = /snapshot-templates\.(ts|js|mjs)$/.test(process.argv[1] ?? '')
if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
