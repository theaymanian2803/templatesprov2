# Static Template Preview Snapshots — Design

## Intent

Make the single-template page show its preview immediately. Today the inline
canvas is a live `<iframe>` of the remote demo, so visitors wait for a skeleton
data fetch, then for the demo site's HTML, JS, fonts and images before the
loading spinner clears. Replace that inline iframe with a pre-generated
snapshot image (AVIF + WebP, CDN-cached) that the router loader hands to the
page on first render. The live demo stays available behind the existing
Desktop/Phone controls.

## Goals

- `/template/$id` renders its preview from a pre-generated 1440×900 snapshot
  of the live demo, passed through the TanStack Router loader so the snapshot
  URL is in the SSR HTML (no client fetch waterfall, no iframe on first paint).
- Snapshot images are served as AVIF with a WebP fallback, both with `srcset`
  (`720w` + `1440w`), correct `Content-Type`, and aggressive immutable cache
  headers.
- A smooth CSS crossfade from the existing thumbnail/blurred placeholder to the
  snapshot, with no layout shift and reduced-motion support.
- Keep the existing overlay card (Desktop button, Phone button, Show fullscreen
  button) and its click/view-switch logic completely intact. Clicking them still
  opens the live iframe `FullScreenPreview` in desktop or phone mode.
- Fall back to the existing live iframe when a template has no snapshot or its
  snapshot fails to load.

## Non-goals

- Changing template card thumbnails, pricing, cart, purchase flow, or demo URLs.
- Removing the live iframe from `FullScreenPreview` or changing its modal
  behaviour.
- An admin UI for capturing snapshots (a CLI script covers publishing).

## Approaches considered

1. **Pre-generated snapshots + SSR loader + responsive `<picture>` — selected.**
   One cached image request, first paint from HTML, live demo only on click.
2. **Lazy-load the iframe on click (facade only).** Faster than today but adds a
   click before any preview is visible; still no SSR data.
3. **Keep the iframe and add a low-res placeholder.** Cheap, but the spinner and
   remote-site cost stay, which is the problem being fixed.

## Data model

- Add a nullable `snapshot` JSON column to `templates`:
  ```ts
  type TemplateSnapshot = {
    avif: { w720: string; w1440: string }
    webp: { w720: string; w1440: string }
    width: number // 1440
    height: number // 900
  }
  ```
- Update the Drizzle schema and add the column to the remote Turso database.
- Object keys are content-addressed, e.g.
  `snapshots/<templateId>-<hash>-1440.avif`, so re-snapshotting busts caches
  naturally.

## Snapshot pipeline

- New script `scripts/snapshot-templates.ts` (`npm run snapshot:templates`,
  flags `--id <id>` and `--only-missing`).
- On this machine: capture each template's `demo_url` with local headless Chrome
  at 1440×900 (`--hide-scrollbars`, temporary user-data-dir, bounded wait);
  encode via an image tool available locally (Pillow or a dev-only sharp) to:
  - 1440×900 and 720×450 AVIF (roughly quality 55–60)
  - 1440×900 and 720×450 WebP (roughly quality 80)
- Upload all four objects to R2 with `Content-Type: image/avif` /
  `image/webp` and `Cache-Control: public, max-age=31536000, immutable`.
- Write `snapshot` back to the template row. Capture failures leave `snapshot`
  null and log the template title; they never block publishing.
- Run it once for all 30 templates and verify every URL returns 200 with the
  right type, cache header, and dimensions.

## Route loader and component

- `src/routes/template.$id.tsx` gains a `loader` that fetches the template via
  the existing `getTemplate` server function and returns it (seeding the
  existing `useTemplate` query as `initialData`, so React Query invalidation
  still works after admin edits). `head` preloads the snapshot image
  (`imagesrcset`/`imagesizes`, AVIF preferred, high fetch priority).
- `TemplatePreviewFrame` accepts the snapshot and renders, inside the same
  browser frame and URL bar:
  - a blurred placeholder from the existing `imageUrl` underneath,
  - a `<picture>` (AVIF source, WebP source, `<img>` fallback with explicit
    width/height and alt text) that fades in on load via CSS opacity/transform
    transition (`prefers-reduced-motion` disables the transition).
  - No iframe, spinner, or slow-load timer while the snapshot is present.
- If the snapshot is missing or errors, render the current live iframe path
  unchanged.
- The overlay controls card and `FullScreenPreview` stay exactly as they are;
  only the inline preview surface changes.

## Cache headers

- R2 objects carry `Cache-Control: public, max-age=31536000, immutable` and the
  correct `Content-Type`; hashed filenames make that safe.
- The existing R2 public domain is Cloudflare-backed; a custom domain/cache
  rule can be added later without code changes.

## Constraints

- Use existing dependencies and conventions; the only possible addition is a
  dev-only image encoder if Pillow/ffmpeg are not used.
- Keep `previewUi` translations and all existing accessible names intact.
- Existing `TemplatePreviewFrame`, `FullScreenPreview`, and route tests must
  keep passing; add tests for the snapshot path.

## Acceptance checks

- SSR HTML for `/template/$id` contains the snapshot `<picture>`/preload URL and
  no inline demo iframe.
- All 30 templates have a `snapshot` row entry and all four URLs per template
  return 200 with the expected type, `Cache-Control: ... immutable`, and
  1440×900 / 720×450 dimensions.
- Crossfade runs from placeholder to snapshot; no layout shift; reduced motion
  respected.
- Desktop / Phone / Show fullscreen controls keep their existing behaviour and
  open the live iframe modal in the correct mode.
- A template without a snapshot (and a snapshot that fails to load) still shows
  the live iframe with its loading feedback.
- `npm run typecheck`, `lint`, `test`, and `build` pass.
