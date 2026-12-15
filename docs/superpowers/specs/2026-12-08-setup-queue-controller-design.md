# Managed Setup Queue + Ops Dashboard — Design

Date: 2026-12-08
Status: awaiting approval
Approach chosen: **B — two apps, one database**

---

## 1. Intent

Buyers can already ask for "Done-For-You" hosting setup, but today that request disappears
into a WhatsApp thread (`capturePayPalOrder` → `contacts` row + notification). There is no
queue, no status, and nothing the buyer can look at.

Build a **separate operations app** that owns the setup queue and the buyer-facing portal,
while the storefront stays a lean shop. Both apps read and write **one Turso database**, so
there is no sync layer, no API keys, no webhooks and no reconciliation.

Why two apps rather than one:

- The operator wants a single place to live during the workday — queue, active setup, handoff —
  separate from the shop they sell from and deploy independently.
- The buyer portal is a different product surface with different access rules (tokens, not
  accounts) and should not share a deploy with the checkout.
- Deploys are decoupled: shipping a portal tweak cannot break checkout.

**This is not a performance change.** The shop's `/admin` route is already code-split into its
own chunk; a homepage visitor never downloads it. Ship speed work later, separately, if wanted.

## 2. Goals

1. A buyer can enter the queue from the storefront and immediately get a portal link.
2. The operator can run the whole queue from a dashboard: see the active slot, promote, hold,
   reorder, complete and hand off.
3. A buyer can see, without logging in, where they are, what is blocking them, and their live
   site once delivered.
4. The storefront can show honest live availability ("~24h, 2 ahead") with one cached query.
5. The shop and the ops app agree on state at all times — because there is one copy of it.

## 3. Non-goals

- **No multi-storefront abstraction.** No `storefronts` table, per-site API keys, per-site
  webhook secrets or connection-health panels. There is one shop. When a second is real, the
  tables get added then, informed by actual usage.
- **No webhooks, HMAC signing, API keys, retry queues or delivery logs.** They exist in the
  Gemini plan only because it assumes two databases. Approach B removes the need entirely.
- **No email sending.** No SMTP/ESP is configured. Portal delivery is on-screen + copy link +
  prefilled WhatsApp. Email is a later phase and a separate decision.
- **No catalogue-admin migration.** The existing `/admin` (templates, orders, coupons, reviews,
  refunds, users, audit) stays in the shop for v1. Moving it is a reversible follow-up.
- **No second authentication system for buyers.** No buyer accounts, no passwords.

## 4. Constraints

| Constraint | Consequence |
|---|---|
| Shop is TanStack Start 1.168 on Nitro, Drizzle 0.45, Turso/libsql, better-auth 1.7 | Ops app uses the identical stack so the schema and auth code transfer unchanged |
| Two apps, one SQLite file | **Schema ownership must be single-owner** (see §6) — two `drizzle-kit generate` runs against one DB will author migrations that drop each other's tables |
| Both apps deploy to Vercel | Two projects, two build pipelines, one shared `drizzle/` history |
| No email provider | Portal link must be useful the moment it is shown |
| Solo operator | Optimise for one person's throughput, not team permissions |
| libsql single-writer semantics | Keep writes short and single-statement; no long read-modify-write transactions |

## 5. Data model

All tables below are added to the **existing canonical** `src/server/db/schema.ts` in
`templateprv2`. Nothing else in that file changes.

### `setup_clients`
One row per buyer email. Owns the portal token, so a repeat buyer keeps one portal.

| column | type | notes |
|---|---|---|
| `id` | text PK | `crypto.randomUUID()` |
| `email` | text, notNull, unique | normalised lowercase |
| `name` | text, notNull | |
| `user_id` | text, nullable | better-auth `user.id` when known |
| `magic_token` | text, notNull, unique | 32 random bytes, base64url |
| `token_revoked_at` | integer(timestamp), nullable | |
| `created_at` | integer(timestamp), notNull | |
| `last_seen_at` | integer(timestamp), nullable | stamped on portal GET, not on every asset |

### `setup_jobs`
The unit of work. One buyer can have several over time.

| column | type | notes |
|---|---|---|
| `id` | text PK | |
| `client_id` | text, notNull → `setup_clients.id` | |
| `order_id` | text, nullable → `orders.id` | set only when entered via checkout |
| `entry_source` | text enum | `BOOKING_FORM` \| `CHECKOUT_ADDON` |
| `template_id` | text, nullable → `templates.id` | null when booked without a specific template |
| `template_name` | text, nullable | snapshot, survives template deletion. Null means "not chosen yet" |
| `status` | text enum | `QUEUED` \| `ACTIVE` \| `WAITING_ON_CLIENT` \| `ON_HOLD` \| `COMPLETED` \| `CANCELLED` (see §5.1) |
| `price_paid` | real, notNull default 0 | 0 for the free booking path |
| `queued_at` | integer(timestamp), notNull | **the queue order**. Set once, never rewritten by reordering UI |
| `priority` | integer, notNull default 0 | only for manual override by the operator; sorts before `queued_at` |
| `started_at` | integer(timestamp), nullable | stamped on → `ACTIVE` |
| `completed_at` | integer(timestamp), nullable | |
| `internal_notes` | text, nullable | operator-only, never sent to the portal |
| `created_at` / `updated_at` | integer(timestamp), notNull | |

Indexes: `(status, priority, queued_at)`, `(client_id)`, unique `(order_id)` where non-null
(SQLite permits many NULLs, so free bookings are unaffected).

There is **no `queue_position` column.** Position is derived at read time. A stored counter
that decrements on every promote produces gaps, races and wrong answers after a cancel.

### 5.1 Status semantics — waiting, held, and what is honest

Three states sit outside the running slot and they mean different things to the buyer, so they
are different states, not one flag:

| Status | Means | Portal copy | In the line? | Can be promoted? |
|---|---|---|---|---|
| `QUEUED` | waiting normally | "You're #n — ~{h}h" | yes | yes, if ready |
| `WAITING_ON_CLIENT` | **buyer** owes us something | "We need X from you" + form link | position held, not counted | no |
| `ON_HOLD` | **operator** paused it | "Paused — {reason}" | position held, not counted | no |
| `ACTIVE` | being built now | "We're building it now" | n/a | n/a |

Collapsing hold into `WAITING_ON_CLIENT` would tell a buyer to fill in a form that will not
unblock anything. They stay separate because the required action is different.

**Readiness ≠ slot occupancy.** A job is *ready* when `setup_credentials` exists with either an
`invite_email`, a `target_domain` or an `API_TOKEN`. Only ready `QUEUED` jobs can be promoted,
so an un-ready job never burns the slot and never blocks the line — but it **keeps its
`queued_at`**, so when it becomes ready it returns to the place it originally earned. That is
why `queued_at` is set once and never rewritten.

Consequence, accepted deliberately: an un-ready job is **not** counted in the buyer-facing
"#n in line" or in `estimated_wait_hours`, because including it would promise a start time that
the promotion rule will not honour. The portal says so plainly — "your place is being held
while we wait for your hosting details". Honest beats flattering.

### `setup_credentials`
One row per job, upserted on each portal submission.

| column | type | notes |
|---|---|---|
| `id` | text PK | |
| `job_id` | text, notNull, unique → `setup_jobs.id` | |
| `hosting_provider` | text | `VERCEL` \| `CLOUDFLARE` \| `NETLIFY` \| `OTHER` |
| `access_method` | text enum | `COLLABORATOR_INVITE` \| `DNS_ONLY` \| `API_TOKEN` \| `OTHER` |
| `invite_email` | text, nullable | what the buyer invited |
| `target_domain` | text, nullable | |
| `api_token_ciphertext` | text, nullable | AES-256-GCM, only for `API_TOKEN` |
| `brand_notes` | text, nullable | free text, buyer-visible |
| `submitted_at` / `updated_at` | integer(timestamp), notNull | |

Credential **secrets are never returned to any client**. The admin UI shows a masked indicator
and a "reveal" action that decrypts server-side and logs to `audit_log`.

### `setup_deliverables`
| column | type | notes |
|---|---|---|
| `id` | text PK | |
| `job_id` | text, notNull, unique | |
| `live_url` | text, notNull | validated as absolute https URL |
| `admin_notes` | text, nullable | shown to the buyer on the delivered card |
| `delivered_at` | integer(timestamp), notNull | |

### `setup_events`
Append-only timeline. Powers the portal's 4-step tracker and the job's audit trail.

| column | type | notes |
|---|---|---|
| `id` | text PK | |
| `job_id` | text, notNull, index | |
| `type` | text | `CREATED` `PROMOTED` `HELD` `RESUMED` `CREDENTIALS_SUBMITTED` `COMPLETED` `CANCELLED` `NOTE` |
| `from_status` / `to_status` | text, nullable | |
| `actor` | text | `buyer` \| `operator` \| `system` |
| `message` | text, nullable | |
| `created_at` | integer(timestamp), notNull | |

### Capacity settings — reuse, don't add a table

Stored in the existing `site_settings` row with key `setup_queue`:

```ts
{ accepting: boolean, max_active_slots: number, estimated_hours_per_setup: number }
```

Defaults `{ accepting: true, max_active_slots: 1, estimated_hours_per_setup: 24 }`.

**One switch controls the buyer's view — but two settings exist, so precedence must be stated.**
`hosting_platforms.pro_service` already carries `enabled` and `price` and is edited in the shop's
`SettingsPanel`. It is not removed. Effective availability is:

```
setupOffered = setup_queue.accepting && (pro_service.price === 0 || pro_service.enabled)
```

| `pro_service.enabled` | `pro_service.price` | `setup_queue.accepting` | Result |
|---|---|---|---|
| any | `0` | `true` | Offered, free booking path |
| any | `0` | `false` | Not offered — queue closed badge |
| `false` | `> 0` | any | Not offered — service switched off in the shop |
| `true` | `> 0` | `true` | Offered, paid checkout path |
| `true` | `> 0` | `false` | Not offered — queue closed badge |

`max_active_slots` is clamped to `1…3` on write. The dashboard renders one workspace card per
`ACTIVE` job, so a value above 1 is renderable rather than a state the UI cannot express.

The storefront's `getSetupAvailability()` returns this computed value, the dashboard's master
switch writes `setup_queue.accepting`, and `requestSetup` re-checks the same expression
server-side. One function, three call sites, no divergence.

## 6. Schema ownership — the one genuinely dangerous part

Two apps, one database, one shared `drizzle/` migration history. Naively, both repos run
`drizzle-kit generate`, each sees the other's tables as "not in my schema", and both author
`DROP TABLE`. This must be prevented structurally, not by discipline.

Rules:

1. **`src/server/db/schema.ts` in `templateprv2` is the only canonical schema.** Every table,
   old and new, is declared there.
2. The ops app holds a **byte-identical copy** at `src/server/db/schema.ts`.
3. A **checksum test** runs in both repos and fails if the two copies diverge
   (`sha256` of the file compared against a committed hash file). Divergence is a red test,
   not a surprise migration.
4. **Only `templateprv2` runs `drizzle-kit generate` and `drizzle-kit migrate`.** A
   `sync-schema` script copies the canonical file into the ops app and refreshes the hash.
5. The ops app's `drizzle.config.ts` is read-only against the shared history; its `package.json`
   has no `db:generate` script, and CI fails if `drizzle/` gains commits from that repo.
6. **Deploy order is always:** migrate (from `templateprv2`) → deploy shop → deploy ops.
   Both apps must tolerate the schema one migration ahead, so additive-only migrations are the
   norm. Destructive changes get a two-step rollout (add → backfill → drop later).

## 7. The ops app

New repository, sibling to `templateprv2`. Same stack, same shadcn primitives (copied), one
Vercel project.

### Routes

| Route | Access | Purpose |
|---|---|---|
| `/login` | public | better-auth sign-in, rejects non-admins |
| `/` | admin | Overview: KPI strip + active setup workspace |
| `/queue` | admin | Full queue with reorder, hold, cancel |
| `/clients` | admin | Client list, drill-in to history |
| `/settings` | admin | Capacity, queue open/closed, hours per setup |
| `/portal/[token]` | magic token | Buyer portal (public, no session) |

### Auth

better-auth is configured against the **same DB and same `BETTER_AUTH_SECRET`** as the shop, with
`crossSubDomainCookies` pinned to `.unccode.site` (registrable domain `unccode.site`; shop on
`unccode.site`, ops app on `ops.unccode.site`), so the operator signs in once and the session is
valid on both hosts. Authorisation is `user_roles.role = 'admin'` — the same check the shop uses.

Every admin server function re-checks the admin role **server-side**. The route guard is a UX
convenience, never the boundary.

*Fallback if cross-subdomain cookies prove unreliable:* the ops app issues its own session for
admin users only. Same DB, no user migration. This is a configuration change, not a rewrite.

### Admin UI

**Overview (`/`)**

- Master switch: **Accepting new setup requests** — writes `site_settings.setup_queue.accepting`.
  The shop reads the same row through the same availability function (§5), so the add-on flips
  on the storefront on the next 60s cache tick.
- KPI strip: `Active slots {used}/{max}`, `Queued (ready)`, `Waiting on client`, `On hold`,
  `~h until next free slot`, `Self-serve sales this week` (read from `orders`/`order_items` —
  self-serve buyers get no job rows).
- Active workspace: **one card per `ACTIVE` job** (usually one) — buyer, template, credentials
  summary, elapsed time against `estimated_hours_per_setup`, and **Complete & handoff**.

**Queue (`/queue`)**

- Rows for `QUEUED` and `WAITING_ON_CLIENT`, ordered by `priority desc, queued_at asc`.
- Readiness badge: `Ready — credentials submitted` vs `Pending client info`.
- Actions: move up/down (writes `priority`), hold, resume, cancel, open job.
- Reordering writes `priority`, **never** `queued_at`. Positions are recomputed on read, so a
  reorder is a single integer write and cannot corrupt the line.

### Modals (all destructive or irreversible actions are modal, and confirm the consequence in words)

1. **Complete & handoff** — live URL (required, https validated), launch notes, optional
   "notify buyer" toggle. On submit: job → `COMPLETED`, deliverable written, `setup_events` row,
   next queue entry auto-promoted (if a slot is free and the client is ready), buyers' portal
   immediately shows the delivered card.
2. **Hold job** — reason is required and surfaces on the buyer's portal, because a hold with no
   explanation is the single biggest source of "why has nothing happened" messages.
3. **Cancel job** — reason required, confirmation typed for a job with `price_paid > 0`.
4. **Reveal credential secret** — masked by default; revealing requires a modal confirm and
   writes to `audit_log`.
5. **Promote now / force into active slot** — warns if the slot is occupied and explains what
   happens to the current holder.

### Server functions

`createServerFn` + `.validator(zodSchema)` throughout:
`getQueueOverview`, `listQueue`, `reorderJob`, `holdJob`, `resumeJob`, `cancelJob`,
`promoteNext`, `completeJob`, `getJobDetail`, `getClientDetail`, `updateSetupSettings`,
`rotateClientToken`, `revealCredentialSecret`.

Each mutation writes a `setup_events` row in the same statement batch as the state change.

## 8. Storefront changes (deliberately small)

Six edits to `templateprv2`. Nothing added to the buyer bundle beyond what a product page
already loads.

1. **`getSetupAvailability()`** — new server function returning
   `{ accepting, queued, activeSlotsUsed, maxActiveSlots, estimatedWaitHours }`.
   Reads `site_settings.setup_queue` + two counts. Called with a 60s `staleTime` so a page view
   costs at most one cheap indexed query per minute per client.
2. **Product page / hosting page badge** — "Available — ~{h}h wait ({n} ahead)" or
   "Setup queue full — template + self-serve video guide still available".
   The add-on control is disabled when `accepting === false`.
3. **Intake, two paths, chosen by `setupOffered` (§5):**
   - `pro_service.price === 0` → **free booking**. A "Book my setup" action calls `requestSetup`,
     which creates `setup_clients` (upsert by email) + `setup_jobs` + a `CREATED` event, and
     returns `portal_url`. This is the path that matches today's site.
   - `price > 0` → the existing `checkout/pro-hosting.tsx` → `capturePayPalOrder({isProHosting})`
     gains a step that creates the same job with `entry_source = 'CHECKOUT_ADDON'` and
     `price_paid`, still writing the `contacts` row so nothing existing breaks.
   Both paths end in the same table, so the queue does not care where a job came from.

   **`requestSetup` requires a session.** Today the free CTA is reachable from anonymous pages
   via WhatsApp, but a public endpoint that mints a client, a queue position and a working portal
   token on every POST is a queue-flooding hole. So the booking form sits behind the same auth
   redirect as `checkout/pro-hosting.tsx`, and anonymous visitors keep exactly the WhatsApp path
   they have now. Intake rate-limited per user in addition to the per-token portal limit (§10).

   **Job creation must be idempotent and must survive PayPal retries.** `capturePayPalOrder`
   returns early when `paypal_order_id` already exists — *before* any post-payment side effects.
   Attaching job creation only to the happy path means a capture that succeeds but fails to write
   the job can never be repaired, because the retry short-circuits into that early return. So the
   write lives in one helper `ensureSetupJobForOrder(orderId)` called from **both** the normal path
   and the already-processed branch, and the unique `(order_id)` index makes it a true upsert.

   **Backfill:** today's pro-hosting purchases exist only as `contacts` rows with subject
   `Pro Hosting Request…` plus a "we'll contact you within 24 hours" notification. A one-shot
   script creates a client + job for each unclaimed one so a buyer who already paid is not
   invisible. It prints what it found before writing, and writes only with an explicit flag.
   If the count is zero — likely, since the price setting is currently unset — it reports zero
   and changes nothing.
4. **Post-checkout / booking confirmation** — always show the template download + setup videos;
   additionally a highlighted **"Manage your setup & view your place in line"** card linking to
   `portal_url`, plus a copy-link button (this is the email substitute).
5. **Order history / dashboard** — if a job exists for the user, show a link to the portal
   instead of a dead "we'll contact you within 24h" notification.
6. **Nothing else.** No new admin code, no new heavy dependency, no change to the existing
   `/admin`.

**Constraint on edits 1–5:** the shop is trilingual with a hard parity test
(`src/test/i18n-parity.test.ts`: `fr` must match `en`, `ar` must be a superset, `fallbackLng`
is `fr`, and Arabic sets `dir="rtl"`). Every new buyer-facing string in these edits needs keys
in all three locale files, or the existing suite goes red. That is a constraint, not a decision —
the portal's own language scope is §14.

Token minting happens server-side only. The portal URL is never guessable and never derived
from an order id.

## 9. Buyer portal (`/portal/[token]`)

Public, no login. Server-side: resolve token → client → their jobs. Revoked or unknown token
returns the same neutral 404 page (no "invalid vs expired" distinction, which leaks validity).

**Welcome & tracker.** "Welcome, {name}" with the template name beneath it, a one-line
statement of what happens next, and the 4-step tracker:
`Order confirmed → In setup queue → Deploying hosting → Live & delivered`, driven by
`setup_events`, not inferred from status alone.

**Queue card.** While `QUEUED`: "You're #{n} in line — estimated start in ~{h}h", with the
reason stated when the queue is paused. While `WAITING_ON_CLIENT`: what exactly is missing and
a direct link to the form. While `ACTIVE`: "We're setting up your site right now."

**Credentials form.** Hosting provider, access method, invite email, target domain, brand notes.
Copy is explicit that an invite is required and a password is not — the form has no password
field, by design. Re-submitting updates the same row and adds an event.

**Self-serve box.** Template source download and the setup video links, always visible — the
buyer is never blocked from doing it themselves while waiting.

**Delivery vault.** On `COMPLETED`: a handoff card with the live URL, operator notes, and the
completion date.

**Language: English only, for the portal and the ops app.** No i18n scaffold in the new app, no
locale files, no RTL. The shop's own new strings still go through its three locale files because
its parity test requires it (§8), but the portal and dashboard are written in plain English
literals. The brand name shown to the buyer is **Unccode** (`unccode.site`), regardless of what
`PRODUCT.md` or `package.json` still say.

## 10. Security

- Portal token: 32 CSPRNG bytes, base64url, `unique` index, constant-time-ish lookup by hash,
  rotatable and revocable from the dashboard.
- Portal writes are limited to `hosting_provider`, `access_method`, `invite_email`,
  `target_domain`, `brand_notes`. Status is never writable from the portal.
- `API_TOKEN` credentials are encrypted at rest with `SETUP_ENCRYPTION_KEY` (AES-256-GCM,
  random IV per record); ciphertext is never serialised to a client, and reveals are audited.
- All admin mutations re-check `user_roles` server-side.
- Rate limit portal submissions per token (simple counter in the DB; no Redis).
- `internal_notes` and `admin_notes` on deliverables are separate fields precisely so operator
  thoughts cannot leak into the buyer view.
- Nothing secret is ever logged; `.env` is already gitignored in the shop.

## 11. Phases

| # | Phase | Done when |
|---|---|---|
| 1 | Schema + migration in `templateprv2` | `db:generate` produces one additive migration; `db:migrate` clean; existing app still builds and its tests pass |
| 2 | Scaffold ops app + auth + schema mirror + checksum guard | `/login` works for admin, rejects non-admin; divergence test fails when the schema copy is edited |
| 3 | Ops admin (overview, queue, modals) | A job can be created by hand, promoted, held, resumed, reordered, completed; every action lands in `setup_events` |
| 4 | Buyer portal | Booking → portal → credentials → active → delivered, walked end to end with a real token |
| 5 | Storefront wiring | Badge reflects settings within 60s; both intake paths create jobs; confirmation shows the portal link |
| 6 | Verification | §12 passes in both repos |

Phases 1–2 are the only ones that can break the live shop; everything after is additive.

## 12. Verification

- `npm run typecheck`, `npm run lint`, `npm run test` green in both repos.
- Schema-parity checksum test green; deliberately edit the ops copy and confirm it goes red.
- A scripted walkthrough on the real DB: book → queued at #2 → promote → hold (portal shows the
  reason) → resume → credentials → complete → portal shows the live URL and the other job
  auto-promotes.
- Storefront bundle check: `/` and `/templates` chunk sizes unchanged (no admin code added).
- Portal token fuzz: unknown token, revoked token, malformed token all return the same 404.
- Confirm no secret round-trips: inspect the portal and admin XHR payloads for ciphertext or
  password fields.

## 13. Decisions taken here (correct these if wrong)

1. **Intake supports both free and paid** by branching on `pro_service.price`, rather than
   picking one. The free booking path is the default because that is what the site does today.
2. **No `clients` table separate from `setup_clients`** and no `order_id` requirement — a free
   booking has no order, and forcing one would mean inventing a $0 order for every request.
3. **Queue order is `priority desc, queued_at asc`**, computed into positions at read time.
4. **Portal is token-only, no login**, because buyers already have shop accounts and a second
   login for "watch my queue" is friction, not security.
5. **Catalogue admin stays in the shop** for v1.
6. **No email.** Portal link is shown, copyable and WhatsAppable on confirmation.
7. **`ON_HOLD` is its own status**, separate from `WAITING_ON_CLIENT`, because one asks the buyer
   to act and the other does not.
8. **Un-ready jobs do not occupy the slot and are not counted** in the buyer-facing position or
   ETA, but they keep their `queued_at` so becoming ready restores their original place.
9. **`template_name` is nullable** — a job can exist before a template is chosen, because the
   current entry points genuinely cannot supply one (`?template=` is a spoofable title string,
   and `HostingWizard` is opened with no title at all).
10. **`requestSetup` requires a session**; anonymous visitors keep the WhatsApp path.
11. **Job creation is idempotent on `order_id`** and runs on the PayPal retry path too, so a
    partially-failed capture is self-healing.
12. **One availability function** (`setupOffered`) is the single source of truth for the badge,
    the dashboard switch and the server-side intake check.
13. **`max_active_slots` clamps to 1–3** and the overview renders one card per active job, so the
    setting cannot configure something the UI cannot show.
14. **The catalogue admin stays in `templateprv2`.** It is already code-split into its own chunk,
    so it costs the storefront nothing, and migrating templates/orders/coupons/reviews/refunds/
    users out of a live selling site is a large, risky move that buys the buyer nothing. The ops
    app owns the queue, the credentials and the portal — not the catalogue. Revisit only if
    managing two admin surfaces becomes the actual daily friction.
15. **Portal and ops app are English-only.** No i18n, no RTL, no locale files in the new app.
16. **Hostnames:** shop `unccode.site`, ops `ops.unccode.site`, cookies scoped to `.unccode.site`.
17. **Buyer-facing brand is "Unccode"** — the name in the welcome screen, portal header and
    confirmation copy.

## 14. Resolved

| Question | Answer |
|---|---|
| Move the catalogue admin? | No — stays in the shop (decision 14) |
| Portal language | English only (decision 15) |
| Hostname | `ops.unccode.site`, shop `unccode.site` (decision 16) |
| Welcome-screen brand | Unccode (decision 17) |

## 15. Approaches considered

- **A. Two databases, synced by API** (Gemini's shape, trimmed) — total data isolation, at the
  cost of HMAC signing, retries, a sync-event ledger, a failed-syncs panel, replay and
  permanent split-brain debugging. Rejected: the isolation it buys is not needed for one
  operator, and every sync bug becomes a buyer-visible contradiction.
- **B. Two apps, one database** — chosen. Same deploy independence, no agreement problem,
  one migration path.
- **C. Ops app first, integration later** — fastest to a usable dashboard, but the storefront
  cannot show live wait time until phase two, which is half the point. Rejected as the plan,
  reasonable as a fallback if phase 5 slips.
