# Template Licensing Activation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lock each template's `/admin` behind a domain-bound product key, verified client-side, so a buyer unlocks the dashboard by activating the key they purchased — while the public storefront stays open.

**Architecture:** The three templates are static Vite SPAs with no server. The browser calls the existing PetPaw license Worker directly (`POST /v1/activate`), receives an Ed25519-signed JWT grant, verifies it locally with a baked public JWK (`jose`), and stores it in the buyer's Turso `settings` table under a domain-scoped key (`license_grant:<host>`). `/admin` (and `/auth`) render an Activate screen until a valid grant exists. `forever` grants never call home again; `managed` grants best-effort heartbeat on admin load.

**Tech Stack:** React 19 + Vite 7 + TypeScript, React Router 6, TanStack Query 5, Tailwind v4 + shadcn/ui, `@libsql/client` (Turso direct), `jose` (EdDSA), Vitest.

**Spec:** `docs/superpowers/specs/2026-10-16-template-licensing-activation-design.md`

## Global Constraints

- **Reference template:** `C:\Users\PC\Desktop\dogocat\dogositeone`. Implement the whole flow there first, verify, then replicate to `dogositetwo` and `dogositethree`.
- **Do not commit unless the user asks.** Treat every "Commit" step as a checkpoint only.
- **License server URL (baked default):** `https://petpaw-license.sberechou.workers.dev`
- **Public JWK (baked default, safe to publish):** `{"crv":"Ed25519","kty":"OKP","x":"q2tMoDat1ek3FhSY-mBJp9FTwRQbwNSS-n8fC32REiI"}`
- **Product ids (per template):** `dogositeone` / `dogositetwo` / `dogositethree`.
- **Gate only `/admin` and `/auth`.** Never gate `/`, `/shop`, `/product/*`, `/category/*`, `/cart`, `/checkout`, `/track`, `/login`, `/register`, `/account`, or info pages.
- **Toolchain:** `bun` (1.3.x) with `bun.lock`; Node 22 present. `bun run build` / `bun run lint` / `bun test` mirror the npm scripts buyers use.
- **jose version:** `^5.9.0` (matches the license server).
- Verified-shape facts (already read): `ui/card` exports `Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent`; `ui/button` exports `Button, buttonVariants`; `ui/input` exports `Input`; `ui/label` exports `Label`. `turso` is the Proxy in `@/integrations/turso/client`. `Admin.tsx` has `loading`/`user` guards starting at line 447; Settings tab ends at line 1897 with "Database connection" (1794-1834) and "Admin credentials" (1836-1895) sections.

---

## File Structure

**New**
- `src/lib/licenseVerify.ts` — pure host normalization + grant verification (`jose` only; unit-tested).
- `src/lib/licenseConfig.ts` — baked/env license config.
- `src/lib/licenseStore.ts` — Turso grant read/write/clear + idempotent table create.
- `src/hooks/useLicense.ts` — status query + activate mutation (TanStack Query).
- `src/components/admin/ActivateScreen.tsx` — key-input screen + friendly error map.
- `src/test/license-verify.test.ts` — unit tests for the pure verifier.

**Edit**
- `package.json` — add `jose`, dev `vitest`, `test` script.
- `src/pages/Admin.tsx` — license gate (before the auth guards) + License card in Settings.
- `src/pages/Auth.tsx` — license gate.
- `.env.example` — commented `VITE_LICENSE_*`.
- `INSTRUCTIONS.md` — buyer "Activate your license" section.

---

## Task 1: Add dependencies and the test script

**Files:**
- Modify: `package.json`

**Interfaces:**
- Produces: `jose` runtime dep, `vitest` dev dep, `bun test` / `npm test` script.

- [ ] **Step 1: Add the runtime dependency**

Run in `C:\Users\PC\Desktop\dogocat\dogositeone`:

```bash
bun add jose@^5.9.0
```

Expected: `jose` appears under `dependencies` in `package.json`.

- [ ] **Step 2: Add the dev dependency**

```bash
bun add -d vitest@^3.2.4
```

Expected: `vitest` appears under `devDependencies`.

- [ ] **Step 3: Add the `test` script**

In `package.json`, inside `"scripts"`, add after `"lint": "eslint .",`:

```json
    "test": "vitest run",
```

- [ ] **Step 4: Verify the script resolves**

Run:

```bash
bun run test --help
```

Expected: Vitest prints its help (no test files yet is fine; the command exists).

---

## Task 2: Pure grant verifier (`licenseVerify.ts`) — TDD

**Files:**
- Create: `src/lib/licenseVerify.ts`
- Test: `src/test/license-verify.test.ts`

**Interfaces:**
- Produces:
  - `normalizeHost(input: string): string`
  - `type GrantMode = "forever" | "managed"`
  - `interface GrantPayload { key: string; product: string; domain: string; mode: GrantMode; iat: number; exp?: number }`
  - `type VerifyReason = "domain" | "expired" | "bad_signature"`
  - `verifyGrant(token: string, host: string, publicJwk: string): Promise<{ ok: true; payload: GrantPayload } | { ok: false; reason: VerifyReason }>`

- [ ] **Step 1: Write the failing test**

Create `src/test/license-verify.test.ts`:

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { webcrypto } from "node:crypto";
import { SignJWT, generateKeyPair, exportJWK } from "jose";
import { normalizeHost, verifyGrant } from "@/lib/licenseVerify";

// jose needs WebCrypto. Node 20+ exposes it globally; guard for Node 18.
if (!(globalThis as { crypto?: unknown }).crypto) {
  (globalThis as { crypto?: unknown }).crypto = webcrypto;
}

let publicJwk = "";
let privateKey: CryptoKey;

beforeAll(async () => {
  const kp = await generateKeyPair("EdDSA", { crv: "Ed25519", extractable: true });
  privateKey = kp.privateKey as CryptoKey;
  publicJwk = JSON.stringify(await exportJWK(kp.publicKey));
});

async function sign(claims: Record<string, unknown>, exp?: number) {
  const jwt = new SignJWT(claims).setProtectedHeader({ alg: "EdDSA" }).setIssuedAt();
  if (exp) jwt.setExpirationTime(exp);
  return jwt.sign(privateKey);
}

const base = {
  key: "DOSITEON-A1B2-C3D4-E5F6",
  product: "dogositeone",
  domain: "shop.example.com",
  mode: "forever" as const,
};

describe("normalizeHost", () => {
  it("lowercases and strips scheme, port, path and trailing dot", () => {
    expect(normalizeHost("HTTPS://Shop.Example.com:8443/path")).toBe("shop.example.com");
    expect(normalizeHost("shop.example.com.")).toBe("shop.example.com");
    expect(normalizeHost("  Shop.Example.com  ")).toBe("shop.example.com");
    expect(normalizeHost("shop.example.com")).toBe("shop.example.com");
  });
});

describe("verifyGrant", () => {
  it("accepts a valid grant bound to the host", async () => {
    const token = await sign(base);
    const r = await verifyGrant(token, "shop.example.com", publicJwk);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.payload.key).toBe(base.key);
  });

  it("rejects a forged/garbage token", async () => {
    expect(await verifyGrant("not.a.jwt", "shop.example.com", publicJwk)).toEqual({
      ok: false,
      reason: "bad_signature",
    });
  });

  it("rejects a grant bound to another domain", async () => {
    const token = await sign({ ...base, domain: "other.example.com" });
    expect(await verifyGrant(token, "shop.example.com", publicJwk)).toEqual({
      ok: false,
      reason: "domain",
    });
  });

  it("rejects an expired managed grant", async () => {
    const past = Math.floor(Date.now() / 1000) - 60;
    const token = await sign({ ...base, mode: "managed" }, past);
    const r = await verifyGrant(token, "shop.example.com", publicJwk);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe("expired");
  });

  it("accepts a forever grant with no exp", async () => {
    const token = await sign({ ...base, mode: "forever" });
    expect((await verifyGrant(token, "shop.example.com", publicJwk)).ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
bun run test src/test/license-verify.test.ts
```

Expected: FAIL — cannot resolve `@/lib/licenseVerify`.

- [ ] **Step 3: Implement `src/lib/licenseVerify.ts`**

```ts
import { jwtVerify, importJWK } from "jose";

export type GrantMode = "forever" | "managed";

export type GrantPayload = {
  key: string;
  product: string;
  domain: string;
  mode: GrantMode;
  iat: number;
  exp?: number;
};

export type VerifyReason = "domain" | "expired" | "bad_signature";

/** Lowercases, strips scheme/path/port/trailing dot so bindings compare exactly. */
export function normalizeHost(input: string): string {
  let s = String(input ?? "").trim().toLowerCase();
  try {
    if (s.includes("://")) s = new URL(s).host;
  } catch {
    /* treat as a bare host */
  }
  return s.split("/")[0].replace(/:\d+$/, "").replace(/\.$/, "");
}

/**
 * Verifies a grant's signature and that it is bound to `host` and unexpired.
 * Pure and local — no network. Mirrors dogcatpro/server/src/license.ts.
 */
export async function verifyGrant(
  token: string,
  host: string,
  publicJwk: string,
): Promise<{ ok: true; payload: GrantPayload } | { ok: false; reason: VerifyReason }> {
  try {
    const key = await importJWK(JSON.parse(publicJwk), "EdDSA");
    const { payload } = await jwtVerify(token, key, { algorithms: ["EdDSA"] });
    const p = payload as unknown as GrantPayload;
    if (normalizeHost(p.domain) !== normalizeHost(host)) return { ok: false, reason: "domain" };
    if (p.exp && p.exp * 1000 < Date.now()) return { ok: false, reason: "expired" };
    return { ok: true, payload: p };
  } catch (e) {
    if ((e as { code?: string })?.code === "ERR_JWT_EXPIRED") return { ok: false, reason: "expired" };
    return { ok: false, reason: "bad_signature" };
  }
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run:

```bash
bun run test src/test/license-verify.test.ts
```

Expected: PASS (1 normalizeHost + 5 verifyGrant tests).

- [ ] **Step 5: Commit (checkpoint — only if the user asks)**

```bash
git -C C:\Users\PC\Desktop\dogocat\dogositeone add src/lib/licenseVerify.ts src/test/license-verify.test.ts package.json bun.lock
git -C C:\Users\PC\Desktop\dogocat\dogositeone commit -m "feat(license): pure Ed25519 grant verifier"
```

---

## Task 3: License config (`licenseConfig.ts`)

**Files:**
- Create: `src/lib/licenseConfig.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `interface LicenseConfig { serverUrl: string; publicKey: string; product: string; disabled: boolean }`; `getLicenseConfig(): LicenseConfig`.

- [ ] **Step 1: Implement `src/lib/licenseConfig.ts`** (product literal = `dogositeone`)

```ts
export interface LicenseConfig {
  serverUrl: string;
  publicKey: string; // Ed25519 public JWK (JSON string)
  product: string;
  disabled: boolean;
}

/**
 * Baked defaults so a fresh deployment works with zero configuration. Env vars
 * (VITE_LICENSE_*) override them. The public key is safe to publish; only the
 * license Worker holds the private key, so repointing the URL cannot bypass
 * verification.
 */
const FALLBACK = {
  serverUrl: "https://petpaw-license.sberechou.workers.dev",
  publicKey: '{"crv":"Ed25519","kty":"OKP","x":"q2tMoDat1ek3FhSY-mBJp9FTwRQbwNSS-n8fC32REiI"}',
  product: "dogositeone",
} as const;

export function getLicenseConfig(): LicenseConfig {
  const env = import.meta.env;
  return {
    serverUrl: (env.VITE_LICENSE_SERVER_URL ?? FALLBACK.serverUrl).replace(/\/$/, ""),
    publicKey: env.VITE_LICENSE_PUBLIC_KEY ?? FALLBACK.publicKey,
    product: env.VITE_LICENSE_PRODUCT ?? FALLBACK.product,
    disabled: env.VITE_LICENSE_DISABLED === "1",
  };
}
```

- [ ] **Step 2: Typecheck**

Run:

```bash
bunx tsc --noEmit
```

Expected: no errors.

---

## Task 4: Grant storage (`licenseStore.ts`)

**Files:**
- Create: `src/lib/licenseStore.ts`

**Interfaces:**
- Consumes: `turso` from `@/integrations/turso/client`; `normalizeHost` from `@/lib/licenseVerify`.
- Produces: `ensureLicenseTable(): Promise<void>`; `readGrant(host): Promise<string | null>`; `writeGrant(host, token): Promise<void>`; `clearGrant(host): Promise<void>`. All key the row as `license_grant:<normalizedHost>`.

- [ ] **Step 1: Implement `src/lib/licenseStore.ts`**

```ts
import { turso } from "@/integrations/turso/client";
import { normalizeHost } from "@/lib/licenseVerify";

/** Domain-scoped so buyers sharing the demo DB never clobber each other. */
const rowKey = (host: string) => `license_grant:${normalizeHost(host)}`;

/** Idempotent — a brand-new buyer DB may not have `settings` yet. */
export async function ensureLicenseTable(): Promise<void> {
  await turso.execute("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)");
}

export async function readGrant(host: string): Promise<string | null> {
  await ensureLicenseTable();
  const rs = await turso.execute({
    sql: "SELECT value FROM settings WHERE key = ?",
    args: [rowKey(host)],
  });
  if (rs.rows.length === 0) return null;
  const value = String(rs.rows[0].value ?? "");
  return value || null;
}

export async function writeGrant(host: string, token: string): Promise<void> {
  await ensureLicenseTable();
  await turso.execute({
    sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    args: [rowKey(host), token],
  });
}

export async function clearGrant(host: string): Promise<void> {
  await ensureLicenseTable();
  await turso.execute({ sql: "DELETE FROM settings WHERE key = ?", args: [rowKey(host)] });
}
```

- [ ] **Step 2: Typecheck**

Run:

```bash
bunx tsc --noEmit
```

Expected: no errors.

---

## Task 5: License hook (`useLicense.ts`)

**Files:**
- Create: `src/hooks/useLicense.ts`

**Interfaces:**
- Consumes: `getLicenseConfig` (Task 3); `normalizeHost`, `verifyGrant`, `GrantPayload` (Task 2); `readGrant`, `writeGrant`, `clearGrant` (Task 4).
- Produces: `useLicense()` →
  `{ status: LicenseStatus | undefined; isLoading: boolean; isError: boolean; refetch: () => void; activate: (key: string) => Promise<{ licensed: boolean; mode?: string }>; isActivating: boolean; activateError: Error | null; resetActivate: () => void }`
  where `LicenseStatus = { licensed: boolean; domain?: string; mode?: string; reason?: string }`.

- [ ] **Step 1: Implement `src/hooks/useLicense.ts`**

```ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getLicenseConfig } from "@/lib/licenseConfig";
import { normalizeHost, verifyGrant } from "@/lib/licenseVerify";
import { clearGrant, readGrant, writeGrant } from "@/lib/licenseStore";

export type LicenseStatus = {
  licensed: boolean;
  domain?: string;
  mode?: string;
  reason?: string;
};

const host = () => normalizeHost(window.location.host);

/** Local check + optional heartbeat for managed grants. Throws only if Turso is unreachable. */
async function fetchStatus(): Promise<LicenseStatus> {
  const cfg = getLicenseConfig();
  const h = host();
  if (cfg.disabled) return { licensed: true, domain: h, mode: "disabled" };

  const token = await readGrant(h);
  if (!token) return { licensed: false, domain: h, reason: "missing" };

  const v = await verifyGrant(token, h, cfg.publicKey);
  if (!v.ok) return { licensed: false, domain: h, reason: v.reason };

  if (v.payload.mode === "managed") {
    try {
      const res = await fetch(`${cfg.serverUrl}/v1/heartbeat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: v.payload.key, domain: h }),
      });
      const data = (await res.json().catch(() => ({}))) as { grant?: string };
      if (res.ok && data.grant) await writeGrant(h, data.grant);
      else if (!res.ok) await clearGrant(h);
    } catch {
      // License server unreachable: keep the cached grant (grace window).
    }
  }
  return { licensed: true, domain: h, mode: v.payload.mode };
}

export const useLicense = () => {
  const qc = useQueryClient();

  const status = useQuery<LicenseStatus>({
    queryKey: ["license"],
    queryFn: fetchStatus,
    retry: false,
    staleTime: 30_000,
  });

  const mutation = useMutation({
    mutationFn: async (key: string) => {
      const cfg = getLicenseConfig();
      const h = host();
      let res: Response;
      try {
        res = await fetch(`${cfg.serverUrl}/v1/activate`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: key.trim(), domain: h, product: cfg.product }),
        });
      } catch {
        throw new Error("unreachable");
      }
      const data = (await res.json().catch(() => ({}))) as {
        grant?: string;
        mode?: string;
        error?: string;
      };
      if (!res.ok || !data.grant) throw new Error(data.error ?? "invalid");
      await writeGrant(h, data.grant);
      return { licensed: true, mode: data.mode };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["license"] }),
  });

  return {
    status: status.data,
    isLoading: status.isLoading,
    isError: status.isError,
    refetch: status.refetch,
    activate: mutation.mutateAsync,
    isActivating: mutation.isPending,
    activateError: mutation.error as Error | null,
    resetActivate: mutation.reset,
  };
};
```

- [ ] **Step 2: Typecheck**

Run:

```bash
bunx tsc --noEmit
```

Expected: no errors.

---

## Task 6: Activate screen (`ActivateScreen.tsx`)

**Files:**
- Create: `src/components/admin/ActivateScreen.tsx`

**Interfaces:**
- Consumes: `useLicense` (Task 5); `ui/card`, `ui/button`, `ui/input`, `ui/label`.
- Produces: `<ActivateScreen brand?: string />`.

- [ ] **Step 1: Implement `src/components/admin/ActivateScreen.tsx`**

```tsx
import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLicense } from "@/hooks/useLicense";

const friendly = (raw: string | null | undefined, brand: string): string => {
  switch ((raw ?? "").trim()) {
    case "invalid":
      return "That key isn't valid. Check for typos or contact support.";
    case "product":
      return `That key is for a different product. Use your ${brand} key.`;
    case "domain_limit":
      return "This key has reached its domain limit. Contact support to add another site.";
    case "expired":
      return "This key has expired. Contact support to renew it.";
    case "revoked":
      return "This key was revoked. Contact support.";
    case "unreachable":
      return "Could not reach the license server. Check your connection and try again.";
    default:
      return raw || "Activation failed. Please try again.";
  }
};

export const ActivateScreen = ({ brand = "this template" }: { brand?: string }) => {
  const { activate, isActivating, activateError, resetActivate } = useLicense();
  const [key, setKey] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetActivate();
    try {
      await activate(key.trim());
      window.location.reload();
    } catch {
      // surfaced through activateError
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-secondary/50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-2xl font-bold text-foreground">
            <KeyRound className="h-7 w-7 text-accent" /> Activate {brand}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Enter your product key to unlock the admin dashboard.
          </p>
        </div>

        <Card className="rounded-2xl">
          <form onSubmit={onSubmit}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="h-5 w-5 text-accent" /> Product key
              </CardTitle>
              <CardDescription>Paste the key from your purchase receipt.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="license-key">Key</Label>
                <Input
                  id="license-key"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="DOSITEON-XXXX-XXXX-XXXX"
                  autoComplete="off"
                  className="font-mono"
                  required
                />
              </div>
              {activateError && (
                <p className="text-sm text-destructive">{friendly(activateError.message, brand)}</p>
              )}
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isActivating || !key.trim()}>
                {isActivating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Activate
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Build to verify it compiles**

Run:

```bash
bun run build
```

Expected: build succeeds.

---

## Task 7: Wire the gate into `Admin.tsx` and `Auth.tsx`

**Files:**
- Modify: `src/pages/Admin.tsx` (imports; add hook; insert gate before line 447's `if (loading)`)
- Modify: `src/pages/Auth.tsx` (imports; add hook; insert gate before `return (`)

**Interfaces:**
- Consumes: `useLicense` (Task 5); `ActivateScreen` (Task 6).

- [ ] **Step 1: Add imports to `Admin.tsx`**

Next to the existing `import { useAuth } from "@/hooks/useAuth";` add:

```ts
import { useLicense } from "@/hooks/useLicense";
import { ActivateScreen } from "@/components/admin/ActivateScreen";
import { clearGrant } from "@/lib/licenseStore";
```

- [ ] **Step 2: Call the hook in `Admin.tsx`**

Immediately after the line `const [guardPassword, setGuardPassword] = useState("");` add:

```ts
  const {
    status: license,
    isLoading: licenseLoading,
    isError: licenseError,
    refetch: refetchLicense,
  } = useLicense();
```

- [ ] **Step 3: Insert the gate in `Admin.tsx`**

Immediately before the existing `if (loading)` block (the one returning `Loading…`), insert:

```tsx
  if (licenseLoading)
    return (
      <div className="min-h-screen grid place-items-center bg-secondary/50 text-muted-foreground">
        Checking license…
      </div>
    );

  if (licenseError)
    return (
      <div className="min-h-screen grid place-items-center px-4 bg-secondary/50">
        <div className="text-center max-w-md">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Couldn't verify your license
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't reach your database to check the license. Check your connection and try
            again.
          </p>
          <button
            onClick={() => refetchLicense()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105"
          >
            <RotateCcw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );

  if (!license?.licensed) return <ActivateScreen brand="PetPals" />;
```

(`RotateCcw` is already imported in `Admin.tsx`.)

- [ ] **Step 4: Add imports to `Auth.tsx`**

After `import { useAuth } from "@/hooks/useAuth";` add:

```ts
import { useLicense } from "@/hooks/useLicense";
import { ActivateScreen } from "@/components/admin/ActivateScreen";
```

- [ ] **Step 5: Gate `Auth.tsx`**

After `const [loading, setLoading] = useState(false);` add:

```ts
  const { status: license, isLoading: licenseLoading } = useLicense();
```

Then immediately before the component's final `return (` insert:

```tsx
  if (licenseLoading)
    return (
      <div className="min-h-screen grid place-items-center bg-background text-muted-foreground">
        Checking license…
      </div>
    );

  if (!license?.licensed) return <ActivateScreen brand="PetPals" />;
```

- [ ] **Step 6: Build**

Run:

```bash
bun run build
```

Expected: build succeeds.

---

## Task 8: License card in the admin Settings tab

**Files:**
- Modify: `src/pages/Admin.tsx` (insert a `<section>` before the "Admin credentials" section at ~line 1836)

**Interfaces:**
- Consumes: `license` from Task 7 Step 2; `clearGrant` import from Task 7 Step 1; existing `toast`, `KeyRound`.

- [ ] **Step 1: Insert the License card**

In the Settings tab, immediately before the `<section data-tour="admin-creds" …>` block, insert:

```tsx
                <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    License
                  </h3>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    This store is activated with a product key bound to your domain.
                  </p>
                  <div className="mt-4 flex items-center gap-2 rounded-2xl border border-border bg-muted/50 px-3 py-2 font-mono text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {license?.mode === "disabled"
                      ? "Licensing disabled"
                      : `Licensed — ${license?.domain ?? ""} (${license?.mode ?? "forever"})`}
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={async () => {
                        await clearGrant(window.location.host);
                        toast.success("License cleared. Reloading…");
                        setTimeout(() => window.location.reload(), 700);
                      }}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-all hover:bg-secondary active:scale-[0.98]"
                    >
                      <KeyRound className="h-4 w-4" /> Change key
                    </button>
                  </div>
                </section>
```

- [ ] **Step 2: Build**

Run:

```bash
bun run build
```

Expected: build succeeds.

---

## Task 9: Buyer docs (`.env.example` and `INSTRUCTIONS.md`)

**Files:**
- Modify: `.env.example`
- Modify: `INSTRUCTIONS.md`

- [ ] **Step 1: Append license variables to `.env.example`**

Append to the end of `.env.example`:

```
# ---------------------------------------------------------------------------
# Licensing (optional — working defaults are already baked into the build)
# The admin dashboard stays locked until a product key is activated for your
# domain. Get a key from your seller. Only set these to override the defaults.
# ---------------------------------------------------------------------------
# VITE_LICENSE_SERVER_URL=https://petpaw-license.sberechou.workers.dev
# VITE_LICENSE_PUBLIC_KEY={"crv":"Ed25519","kty":"OKP","x":"q2tMoDat1ek3FhSY-mBJp9FTwRQbwNSS-n8fC32REiI"}
# VITE_LICENSE_PRODUCT=dogositeone
# Set to 1 to disable the license gate entirely (not recommended).
# VITE_LICENSE_DISABLED=1
```

- [ ] **Step 2: Add the buyer section to `INSTRUCTIONS.md`**

Insert a new section between "### 4.3 Admin login (change the password!)" and "## 5. Deploy on Vercel …":

```markdown
### 4.4 Activate your license

The admin dashboard is unlocked with the product key you received when you bought this
template. The key is bound to the domain you deploy on, so activate it **after** your site
is live on its final domain (activating on `localhost` binds it to `localhost`).

1. Open your site's `/admin` (or `/auth`). You'll see an **Activate** screen.
2. Paste your product key (looks like `DOSITEON-XXXX-XXXX-XXXX`) and click **Activate**.
3. The dashboard unlocks. The key allows a limited number of domains (usually 3); re-entering
   the same key on the same domain is always free.

If you move to a new domain later and the key reports a **domain limit**, contact your
seller to release the old binding. To re-enter a different key, open
**Admin → Settings → License → Change key**.
```

- [ ] **Step 3: Lint**

Run:

```bash
bun run lint
```

Expected: no errors.

---

## Task 10: Full verification in `dogositeone`

**Files:** none (verification only)

- [ ] **Step 1: Run the unit tests**

Run:

```bash
bun run test
```

Expected: all license-verify tests PASS.

- [ ] **Step 2: Typecheck, lint and build**

Run:

```bash
bunx tsc --noEmit
bun run lint
bun run build
```

Expected: all succeed.

- [ ] **Step 3: Manual smoke test (unlicensed)**

Run `bun run dev`, open `http://localhost:8080/admin`.

Expected: the **Activate PetPals** screen (not the login), because no grant exists for `localhost`. The storefront at `/` still loads normally.

- [ ] **Step 4: Manual smoke test (bypass)**

Create `.env.local` with `VITE_LICENSE_DISABLED=1`, restart `bun run dev`, reload `/admin`.

Expected: the normal admin flow (sign-in), and Admin → Settings shows “Licensing disabled”.

- [ ] **Step 5: Manual smoke test (real activation)**

Remove `VITE_LICENSE_DISABLED`, restart, and at `/admin` paste a real key created for product
`dogositeone` (license Worker `/admin`, or a marketplace-issued key).

Expected: admin unlocks; Admin → Settings → License shows `Licensed — localhost (forever)`.
Wrong key → mapped error copy. Unknown product key → “different product” copy.

- [ ] **Step 6: Commit (checkpoint — only if the user asks)**

```bash
git -C C:\Users\PC\Desktop\dogocat\dogositeone add -A
git -C C:\Users\PC\Desktop\dogocat\dogositeone commit -m "feat(license): client-side activation gate for admin"
```

---

## Task 11: Replicate to `dogositetwo` and `dogositethree`

**Files:**
- Copy the six new files into each repo; apply the same edits.

**Interfaces:**
- Consumes: the verified `dogositeone` implementation.
- Produces: identical behavior with each template's product id and brand.

- [ ] **Step 1: Copy the shared new files**

Copy verbatim from `dogositeone` to **both** `dogositetwo` and `dogositethree` (these contain no per-template literals):

```
src/lib/licenseVerify.ts
src/lib/licenseStore.ts
src/hooks/useLicense.ts
src/test/license-verify.test.ts
```

- [ ] **Step 2: Copy `ActivateScreen.tsx` and set the brand + placeholder**

Copy `src/components/admin/ActivateScreen.tsx` into each repo, then change only the two literals:

| Repo | `placeholder` | (brand is passed by the caller) |
|---|---|---|
| `dogositetwo` | `DOSITETW-XXXX-XXXX-XXXX` | |
| `dogositethree` | `DOSITETH-XXXX-XXXX-XXXX` | |

- [ ] **Step 3: Copy `licenseConfig.ts` and set the product id**

Copy `src/lib/licenseConfig.ts` into each repo, then change the `FALLBACK.product` literal:

| Repo | `product` |
|---|---|
| `dogositetwo` | `"dogositetwo"` |
| `dogositethree` | `"dogositethree"` |

- [ ] **Step 4: Add dependencies and script to each `package.json`**

In each repo run:

```bash
bun add jose@^5.9.0
bun add -d vitest@^3.2.4
```

Then add `"test": "vitest run",` to each `package.json` `scripts`.

- [ ] **Step 5: Apply the `Admin.tsx` edits**

In each repo, apply Task 7 Steps 1-3 and Task 8 Step 1, setting the brand:

- `dogositetwo`: `<ActivateScreen brand="PetPals" />`
- `dogositethree`: `<ActivateScreen brand="Hearth & Hound" />`

- [ ] **Step 6: Apply the `Auth.tsx` edits**

In each repo, apply Task 7 Steps 4-5 with the same brand values as Step 5.

- [ ] **Step 7: Apply the docs edits**

In each repo, apply Task 9 with the matching values:

| Repo | `.env.example` `VITE_LICENSE_PRODUCT` | `INSTRUCTIONS.md` key example |
|---|---|---|
| `dogositetwo` | `dogositetwo` | `DOSITETW-XXXX-XXXX-XXXX` |
| `dogositethree` | `dogositethree` | `DOSITETH-XXXX-XXXX-XXXX` |

- [ ] **Step 8: Verify each repo**

For **each** of `dogositetwo` and `dogositethree`, run:

```bash
bun run test
bunx tsc --noEmit
bun run lint
bun run build
```

Expected: all succeed. Then smoke-test `/admin` shows the correct brand's Activate screen.

- [ ] **Step 9: Commit (checkpoint — only if the user asks)**

```bash
git -C C:\Users\PC\Desktop\dogocat\dogositetwo add -A
git -C C:\Users\PC\Desktop\dogocat\dogositetwo commit -m "feat(license): client-side activation gate for admin"
git -C C:\Users\PC\Desktop\dogocat\dogositethree add -A
git -C C:\Users\PC\Desktop\dogocat\dogositethree commit -m "feat(license): client-side activation gate for admin"
```

---

## Self-Review

**Spec coverage:**
- §2 decisions → Task 1 (deps), Task 3 (baked server/key/product/disabled), Task 4 (Turso domain-scoped), Task 2/5 (jose + heartbeat), Task 6/7 (admin gate).
- §4 architecture → Tasks 5-7.
- §5 modules → Tasks 2 (`licenseVerify`), 3 (`licenseConfig`), 4 (`licenseStore`), 5 (`useLicense`).
- §6 UI → Task 6 (`ActivateScreen`) + Task 8 (License card).
- §7 wiring → Task 7 (`Admin.tsx`, `Auth.tsx`).
- §8 edge cases → Task 5 (`isError`/retry path), Task 4 (`ensureLicenseTable`), Task 10 Step 5 (wrong key/domain copy).
- §9 seller companion → referenced, no template code needed (documented in the spec, not this plan).
- §10 testing → Task 2 (unit), Task 10 (manual + build/lint), Task 11 (per-repo verify).
- §12 files touched → File Structure + Tasks 2-9 match.

**Placeholder scan:** No "TBD/TODO"; all code blocks are literal. The only operator-supplied values are a real key (Task 10 Step 5) and the brand/product literals in Task 11, which are given explicitly per row.

**Type consistency:** `normalizeHost`, `verifyGrant`, `GrantPayload`, `LicenseConfig`, `LicenseStatus`, and the `useLicense()` return object are defined in Tasks 2/3/5 and consumed unchanged in Tasks 6/7/8. `rowKey`/`license_grant:<host>` is written and read through the same helper in Task 4. The `useLicense` return includes `isError` (Task 5) and is destructured with `licenseError` in Task 7 Step 2 — consistent.
