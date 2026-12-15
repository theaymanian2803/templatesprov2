# Template Licensing Activation — Design

**Date:** 2026-10-16
**Status:** Approved in brainstorming; pending final spec review.
**Repos:** `dogocat/dogositeone`, `dogocat/dogositetwo`, `dogocat/dogositethree` (the three
templates) + companion notes for `templateprv2` (marketplace) and `dogcatpro` (license server).

## 1. Goal

Add a buyer-facing **license activation** to the three static templates so the
`/admin` dashboard stays locked until the buyer enters a product key that is
bound to the domain they deployed on. The public storefront is never gated.

This is the missing template-side half of the licensing system that already
exists for **Dog Cat Pro / PetPaw**:

- License model: `dogcatpro/docs/superpowers/specs/2026-10-05-licensing-and-pages-distribution-design.md`
- Marketplace key issuance: `templateprv2/docs/superpowers/specs/2026-10-07-marketplace-license-issuance-design.md`

Those docs assume the template is a server-backed app (`dogcatpro`). The three
new templates are **static Vite SPAs with no server** that talk to Turso directly
from the browser, so the same grant model is implemented **entirely
client-side**: the browser calls the license server directly, verifies the grant
locally with a baked public key, and stores it in the buyer's own database.

## 2. Decisions (confirmed with user)

| Topic | Decision |
|---|---|
| License server | Reuse the deployed PetPaw license Worker: `https://petpaw-license.sberechou.workers.dev` (its `/v1/*` sends CORS) |
| Signing key | Reuse the existing Ed25519 keypair; the public JWK is baked into each template, the private key stays on the Worker |
| Product ids | One per template: `dogositeone`, `dogositetwo`, `dogositethree` |
| What is gated | Admin only — `/admin` (and the admin login `/auth`). Public storefront, cart, checkout, customer auth stay open |
| Default state | ON out of the box (baked defaults), with `VITE_LICENSE_DISABLED=1` as a full bypass |
| Grant storage | Buyer's Turso `settings` table, under a **domain-scoped key** `license_grant:<host>` |
| Verification | `jose` (EdDSA) in the browser |
| Managed grants | Best-effort `POST /v1/heartbeat` on `/admin` load; `forever` grants never call out |
| Enforceability | Honest-buyer deterrent + paper trail, **not** DRM (buyer controls the shipped code) |

## 3. Non-goals (v1)

- No gating of the storefront, cart, checkout, `/login`, `/register`, `/account`,
  or `/track`.
- No buyer-facing license portal; no self-service domain moves (seller resets
  bindings on the license Worker's `/admin`).
- No offline/self-signed key mode.
- No encryption or obfuscation of the client check — a determined buyer can
  strip it (accepted, see §11).
- No change to the `dogcatpro` license server or to the marketplace issuance
  code beyond registering the new templates (see §9).

## 4. Architecture

```
Buyer deploys template to https://shop.example.com  (their Vercel/CF account)
        │
        ▼
Buyer opens /admin  →  useLicense() status check (client-side)
        │
        ├─ read grant:  settings["license_grant:shop.example.com"]   (their Turso)
        ├─ verify:      EdDSA signature + domain match + exp          (jose, local, no network)
        │
        ├─ unlicensed → <ActivateScreen/>  (key input)
        │                 │  POST {server}/v1/activate { key, domain, product }
        │                 ▼
        │            License Worker binds domain → returns Ed25519 grant
        │                 │
        │                 ▼
        │            write grant → settings["license_grant:shop.example.com"] → reload
        │
        └─ licensed (managed) → best-effort POST {server}/v1/heartbeat (refresh / detect revoke)
        └─ licensed (forever) → done, no network
```

Nothing about the storefront changes. The license check is additive and
fail-closed **only for `/admin`**.

## 5. Client modules (identical logic in all three templates)

Deliberately split so the verifier is a pure, node-testable unit with no Turso
or React imports.

### 5.1 `src/lib/licenseConfig.ts`

Baked `VITE_LICENSE_*` values with literal fallbacks, mirroring the existing
`src/lib/tursoConfig.ts` pattern. No localStorage override (env-only) — a buyer
cannot repoint the server to bypass anything because only the real Worker holds
the signing key.

```ts
export interface LicenseConfig {
  serverUrl: string;
  publicKey: string; // Ed25519 public JWK (JSON string)
  product: string;   // dogositeone | dogositetwo | dogositethree
  disabled: boolean;
}

const FALLBACK = {
  serverUrl: "https://petpaw-license.sberechou.workers.dev",
  publicKey: '{"crv":"Ed25519","kty":"OKP","x":"q2tMoDat1ek3FhSY-mBJp9FTwRQbwNSS-n8fC32REiI"}',
  product: "dogositeone", // per-template literal
} as const;

export function getLicenseConfig(): LicenseConfig { /* import.meta.env overrides, else FALLBACK */ }
```

Env keys: `VITE_LICENSE_SERVER_URL`, `VITE_LICENSE_PUBLIC_KEY`,
`VITE_LICENSE_PRODUCT`, `VITE_LICENSE_DISABLED` (`"1"` = bypass).

### 5.2 `src/lib/licenseVerify.ts` (pure — unit-tested)

```ts
export function normalizeHost(input: string): string; // lowercase, strip scheme/path/port/trailing dot
export type GrantMode = "forever" | "managed";
export interface GrantPayload { key: string; product: string; domain: string; mode: GrantMode; iat: number; exp?: number; }
export type VerifyReason = "domain" | "expired" | "bad_signature";
export function verifyGrant(token: string, host: string, publicJwk: string):
  Promise<{ ok: true; payload: GrantPayload } | { ok: false; reason: VerifyReason }>;
```

`verifyGrant` mirrors `dogcatpro/server/src/license.ts`: `jose.jwtVerify` with
`algorithms: ["EdDSA"]`, `normalizeHost(payload.domain) === normalizeHost(host)`,
and `exp` (if present) in the future. It must not import Turso, React, or config.

### 5.3 `src/lib/licenseStore.ts`

Grant persistence in the buyer's Turso `settings` table under a **domain-scoped
key** so buyers sharing the shipped demo DB never clobber each other:

```ts
const key = (host: string) => `license_grant:${normalizeHost(host)}`;
export async function ensureLicenseTable(): Promise<void>; // CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)
export async function readGrant(host: string): Promise<string | null>;
export async function writeGrant(host: string, token: string): Promise<void>; // INSERT ... ON CONFLICT(key) DO UPDATE
export async function clearGrant(host: string): Promise<void>;
```

Uses the existing `@/integrations/turso/client` proxy.

The `settings` table also exists in the shared demo DB and is created by
`Admin.ensureSchema`/`setupDatabase`, but nothing creates tables on page load
(`main.tsx` does not), so a **fresh buyer DB may not have it yet**. Therefore
`readGrant`/`writeGrant` call `ensureLicenseTable()` first (an idempotent
`CREATE TABLE IF NOT EXISTS`) so activation works on a brand-new database
without depending on the admin setup order. No migration is required.

Note: `useSettings` merges every `settings` row, so `license_grant:<host>` will
appear as an extra, unused property on the settings object. It is never
rendered and never overwritten (`saveSettings` iterates only known keys), so
this is harmless.

### 5.4 `src/hooks/useLicense.ts`

Orchestrates config + store + verifier + `fetch`, mirroring
`dogcatpro/src/hooks/useLicense.ts` so the API is familiar:

```ts
return { status, isLoading, refetch, activate, isActivating, activateError, resetActivate };
```

- `status` — TanStack Query `["license"]`:
  1. `disabled` → `{ licensed: true, mode: "disabled" }`.
  2. `readGrant(host)`; none → `{ licensed: false, reason: "missing" }`.
  3. `verifyGrant(token, host, publicKey)`; failure → `{ licensed: false, reason }`.
  4. success + `mode === "managed"` → best-effort `POST /v1/heartbeat {key, domain}`;
     on `200 {grant}` refresh the stored grant; on any network failure keep the
     cached grant (the 44-day grant TTL is the grace window).
  5. success + `mode === "forever"` → no network.
- `activate(key)` — `POST {serverUrl}/v1/activate { key, domain: host, product }`.
  On `{grant}` → `writeGrant` → invalidate `["license"]`. On error → throw the
  server's `error` code as the message (so the UI can map it).

`host = normalizeHost(window.location.host)`.

## 6. UI

### 6.1 `src/components/admin/ActivateScreen.tsx`

Ported from `dogcatpro/src/components/admin/AdminActivate.tsx`, styled with each
template's existing tokens (`ui/button`, `ui/input`, `ui/card`, accent color)
and taking a `brand` prop for the title. Friendly error map:

| server `error` | buyer copy |
|---|---|
| `invalid` | That key isn't valid. Check for typos or contact support. |
| `product` | That key is for a different product. Use your `<Brand>` key. |
| `domain_limit` | This key has reached its domain limit. Contact support to add another site. |
| `expired` | This key has expired. Contact support to renew it. |
| `revoked` | This key was revoked. Contact support. |
| `unreachable` | Could not reach the license server. Check your connection and try again. |

On success: `window.location.reload()`.

### 6.2 License card (admin Settings tab)

A small card in the existing Settings tab showing status, bound domain, and mode,
with a **Change key** action (`clearGrant` + reload) so a buyer can re-activate
after moving domains.

## 7. Wiring

### 7.1 `src/pages/Admin.tsx`

Gate at the very top, before the auth check:

```
loading            → spinner
!status.licensed   → <ActivateScreen brand="<Brand>" />
licensed           → existing auth / dashboard flow (unchanged)
```

The Activate screen is reachable without an admin session (there may be no admin
yet) — the key is the credential.

### 7.2 `src/pages/Auth.tsx`

Same gate so the admin login is not shown while unlicensed (parity with the
reference design §6.3). This does **not** affect `/login`, `/register`, or
`/account`, which are customer-facing.

## 8. Error handling & edge cases

- **License server down at activation** → `unreachable`, admin stays locked,
  storefront unaffected; the buyer retries.
- **Turso unreachable at status check** → show an explicit "Couldn't verify
  license — Retry" state. Never silently unlock; never dead-end.
- **Brand-new buyer DB with no tables** → `ensureLicenseTable()` creates
  `settings` first, so the buyer still sees the Activate screen (not an error).
- **Wrong-domain grant** (e.g. activated on `localhost`, deployed elsewhere) →
  treated as unlicensed; buyer activates on the live domain.
- **Managed revocation/expiry** → next heartbeat fails and clears the grant;
  admin locks. Public store never goes dark.
- **`VITE_LICENSE_DISABLED=1`** → `status` is licensed; gate skipped end to end.
- **Re-activation** is idempotent server-side (same `(key, domain)` is a free
  refresh), so clearing storage or re-entering a key is painless.
- **Shared demo DB** → the domain-scoped settings key means one buyer's grant
  never overwrites another's.

## 9. Seller / marketplace companion (outside the template code)

To actually hand a buyer a key:

- **Manual:** create keys on the license Worker at
  `https://petpaw-license.sberechou.workers.dev/admin` with `product` =
  `dogositeone` / `dogositetwo` / `dogositethree`.
- **Marketplace (automatic):** register each template in `templateprv2` and set
  `templates.license_product` to the matching id, so the existing
  `issueKeysForOrder` path (`2026-10-07` plan) mints and shows keys on the
  buyer's Downloads page. No marketplace code change is needed — it already
  issues keys for any template with a non-null `license_product`.

Template-side activation works with either channel; it only ever needs the key
string.

## 10. Testing

- **Unit (pure, node env):** `src/lib/licenseVerify.ts` — `normalizeHost` cases
  (scheme, port, trailing dot, case) and `verifyGrant` with a freshly generated
  Ed25519 keypair: accepts a valid grant, rejects a forged/garbage token, rejects
  a wrong-domain grant, rejects an expired `managed` grant, accepts a `forever`
  grant with no `exp`.
- **Manual E2E:** deploy/run a template → `/admin` shows Activate → paste a
  valid key → admin unlocks; a wrong/product/user key shows the mapped copy;
  `VITE_LICENSE_DISABLED=1` shows the dashboard with no gate.
- **Build/lint:** `npm run build` and `npm run lint` in each template.

Dev-only deps (not in the buyer's shipped bundle): `vitest` + a `test` script.

## 11. Security & accepted limitations

- The gate is **client-side**; a buyer can delete the check from their own
  build. Accepted — deterrent + paper trail, not DRM
  (consistent with `2026-10-05` §9).
- Grants cannot be **forged** for an arbitrary domain without the private key,
  and cannot be **reused** on a different domain (domain binding). The only
  bypass is editing the shipped code.
- The license **public** JWK is safe to publish and is baked into the client,
  exactly like the demo Turso token in `.env`. The **private** key never leaves
  the license Worker.
- Reusing the PetPaw Worker means template keys and PetPaw keys live in one D1
  database; they are cleanly separated by `product`.

## 12. Files touched (per template)

**New**
- `src/lib/licenseConfig.ts`
- `src/lib/licenseVerify.ts`
- `src/lib/licenseStore.ts`
- `src/hooks/useLicense.ts`
- `src/components/admin/ActivateScreen.tsx`
- `src/test/license-verify.test.ts` (dev-only)

**Edit**
- `src/pages/Admin.tsx` — license gate + License card in Settings
- `src/pages/Auth.tsx` — license gate
- `.env.example` — commented `VITE_LICENSE_*`
- `INSTRUCTIONS.md` — new buyer "Activate your license" section
- `package.json` — add `jose`; dev `vitest` + `test` script

Per template the only code differences are the **baked product id**
(`dogositeone` / `dogositetwo` / `dogositethree`) and the **brand string**
(`PetPals` / `PetPals` / `Hearth & Hound`).

## 13. Rollout

1. Implement the whole flow in **`dogositeone`** (reference); verify
   `npm run build`, `npm run lint`, and the unit tests.
2. Replicate to **`dogositetwo`** and **`dogositethree`**, changing only the
   baked product id and brand strings, then verify each.
3. Seller: create/register keys for the three product ids (§9).
4. Manual E2E on one deployed template.

## 14. Open items

- Confirm the license Worker's product rows (`dogositeone`, `dogositetwo`,
  `dogositethree`) are created before the first sale.
- Decide whether templates are also listed in the marketplace catalog now or
  later (affects automatic issuance only, not this work).
- Future: expose `max_domains`/`managed` choices per product in the license
  admin UI (already supported server-side).
