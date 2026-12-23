# Static Template Preview Snapshots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the inline live iframe on `/template/$id` with a pre-generated AVIF/WebP snapshot served from R2 and passed through the route loader, while keeping the Desktop/Phone/Fullscreen controls opening the live iframe modal.

**Architecture:** Add a `snapshot` JSON column on `templates`, generate 1440×900 / 720×450 AVIF + WebP captures of every `demo_url` with a script (headless Chrome + sharp → R2), pass the template from the route loader so SSR renders a `<picture>` immediately, and crossfade it over the existing thumbnail. Missing/broken snapshots fall back to the existing iframe.

**Tech Stack:** React 18, TypeScript, TanStack Start/Router, Drizzle + Turso, Cloudflare R2 (S3 SDK), sharp (dev-only), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-21-static-template-preview-design.md`

## Global Constraints

- Keep overlay controls (`Desktop`, `Phone`, `Show fullscreen`) and all click/view-switch logic identical; `FullScreenPreview` stays a live iframe modal.
- Snapshot objects: `Cache-Control: public, max-age=31536000, immutable`, correct `Content-Type: image/avif` / `image/webp`, content-hashed keys.
- Crossfade with no layout shift; honor reduced motion.
- No new runtime dependencies; sharp is dev-only for the snapshot script.
- `npm run typecheck`, `lint`, `test`, `build` must pass.

## Review Focus

- A snapshot whose AVIF/WebP fails to load must fall back to the live iframe (with its spinner/slow timer), not leave a blank frame.
- Embedded cross-fade image must render at `opacity-0` until loaded, then transition to `opacity-100`; cached images that fire `load` synchronously still end visible.
- The route `head` preload must not break when `snapshot` is null or the template is not found.
- `useTemplate` with `initialData` from the loader must still refetch/invalidate like before, and a null loader result must show the existing not-found UI.
- Headless capture must produce non-blank 1440×900 frames; capture failures must leave `snapshot` null instead of crashing the script.

---

### Task 1: Snapshot type, DB column, migration

**Files:**
- Create: `src/lib/snapshot.ts`
- Modify: `src/server/db/schema.ts`
- Modify: `src/hooks/useTemplates.ts`
- Create: new drizzle SQL migration under `drizzle/` (generate with drizzle-kit, then apply column to remote Turso)

**Interfaces:**
- `export interface TemplateSnapshot { avif: { w720: string; w1440: string }; webp: { w720: string; w1440: string }; width: number; height: number }`
- `templates.snapshot: TemplateSnapshot | null` (sqlite `text` JSON mode, nullable)

- [ ] Add `src/lib/snapshot.ts` with the interface and `isTemplateSnapshot(value: unknown): value is TemplateSnapshot`.
- [ ] Add nullable `snapshot` JSON column to `templates` in `src/server/db/schema.ts`; add `snapshot?: TemplateSnapshot | null` to the `Template` interface in `useTemplates.ts`.
- [ ] Run `npx drizzle-kit generate` to create the migration; apply `ALTER TABLE templates ADD COLUMN snapshot text` to remote Turso and verify the column exists.

### Task 2: Route loader, preload head, useTemplate initialData

**Files:**
- Modify: `src/hooks/useTemplates.ts`
- Modify: `src/routes/template.$id.tsx`

**Interfaces:**
- `useTemplate(id: string, initialData?: Template | null)` seeds React Query with `initialData` when provided.
- Route loader returns `{ template: Template | null }` from `getTemplate({ data: params.id })`.

- [ ] Add loader to `/template/$id` returning the template via `getTemplate`; call `Route.useLoaderData()` in the component and pass `initialData` to `useTemplate`.
- [ ] Add route `head` returning a `<link rel="preload" as="image" type="image/avif">` with `imageSrcSet` (`w720 720w`, `w1440 1440w`), `imageSizes` matching the preview frame, and high fetch priority when `loaderData.template?.snapshot` exists; otherwise `{}`.
- [ ] Verify typecheck/build.

### Task 3: Static snapshot in TemplatePreviewFrame with crossfade + fallback

**Files:**
- Modify: `src/components/preview/TemplatePreviewFrame.tsx`
- Test: `src/components/preview/TemplatePreviewFrame.test.tsx`

**Interfaces:**
- New prop `snapshot?: TemplateSnapshot | null`.

- [ ] Add failing tests: snapshot renders `<picture>` with AVIF + WebP `<source>` srcsets and `720w`/`1440w` descriptors, and no iframe/status; snapshot `img` starts `opacity-0` and becomes `opacity-100` after `load`; snapshot `img` error falls back to the live iframe; Desktop/Phone/Fullscreen callbacks still fire with a snapshot present.
- [ ] Implement snapshot path inside the same scaled 1440×900 frame: blurred `imageUrl` placeholder underneath, `<picture>` (AVIF source, WebP source, fallback `<img>` with `src`, `srcSet`, `sizes`, width/height 1440/900, alt via existing `preview.previewImageAlt`, `decoding="async"`, high fetch priority) crossfading opacity `duration-500 motion-reduce:transition-none`; skip iframe spinner/timer while snapshot is shown; on error switch to iframe.
- [ ] Keep the browser chrome, URL bar, controls card, and iframe fallback markup/behaviour unchanged.
- [ ] Run focused tests and full suite.

### Task 4: Snapshot pipeline script

**Files:**
- Create: `scripts/snapshot-templates.ts`
- Modify: `package.json` (add `sharp` devDependency and `snapshot:templates` script)

**Interfaces:**
- CLI: `npm run snapshot:templates -- [--id <templateId>] [--only-missing]`
- Captures each template with `demo_url` using headless Chrome (`CHROME_PATH` env override, else common Windows install paths) at 1440×900 into a temp dir; encodes with sharp to 1440×900 and 720×450 AVIF (q≈55) and WebP (q≈80); uploads `snapshots/<id>-<hash>-<w>.<ext>` to R2 with immutable cache headers; updates `templates.snapshot` JSON; logs failures and continues.

- [ ] Install `sharp` as devDependency and add npm script.
- [ ] Implement env loading, arg parsing, Chrome capture (temp user-data-dir, `--headless=new`, `--hide-scrollbars`, `--window-size=1440,900`, bounded virtual time budget), sharp encode, R2 upload, Turso update.
- [ ] Verify script compiles/typechecks.

### Task 5: Generate snapshots for all 30 templates and verify

- [ ] Run `npm run snapshot:templates`.
- [ ] Verify DB rows all have `snapshot` with 4 URLs; HEAD/GET each URL returns 200, correct `Content-Type`, `Cache-Control: public, max-age=31536000, immutable`; dimensions 1440×900 and 720×450.
- [ ] Visually inspect a few captured snapshots (not blank, no broken layout).

### Task 6: Final verification and docs

- [ ] Update `docs/RUNBOOK.md` with the snapshot command (optional short section).
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
