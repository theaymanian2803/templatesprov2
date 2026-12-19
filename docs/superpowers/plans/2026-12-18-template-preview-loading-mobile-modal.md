# Template Preview Loading and Mobile Modal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add honest loading feedback to template previews and open mobile previews in a phone-framed modal while keeping desktop preview inline.

**Architecture:** Keep `TemplatePreviewFrame` as the inline desktop preview and change its Mobile control into an open-modal action. Extend `FullScreenPreview` with a phone mode, retaining its existing desktop mode and close lifecycle; the template route selects the requested mode. Keep loading state local to each iframe and add shared localized copy to the existing `previewUi` translation namespace.

**Tech Stack:** React 18, TypeScript, TanStack Router, Tailwind CSS, Framer Motion, react-i18next, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-18-template-preview-loading-mobile-modal-design.md`

## Global Constraints

- Keep the desktop demo preview inline and working as it does today.
- The mobile iframe viewport is **390 × 844 CSS pixels**; scale its phone frame to fit available space without changing that viewport.
- Show loading feedback until the iframe's `load` event; after a bounded wait, show a delayed hint and a new-tab link without claiming success.
- Keep iframe sandbox restrictions, keyboard dismissal, accessible dialog labeling, and responsive behavior.
- Add user-facing copy in English, French, and Arabic; the shared `previewUi` strings live in `src/i18n/locales/{en,fr,ar}.components.ts`.
- Use existing dependencies and conventions; add no dependencies.

## Review Focus

- **A slow or blocked cross-origin demo must not be declared loaded by a timer.** Pin the test to both iframe previews: after eight seconds the delayed hint and new-tab link are visible; only the iframe `load` event removes the loading state.
- **A URL change or a new modal session must not reuse stale loaded state.** Pin with rerender/reopen tests that show loading again for the new iframe navigation.
- **The phone preview must preserve a real mobile breakpoint while fitting narrow screens.** Pin the 390 × 844 iframe dimensions in component tests and check the rendered phone frame at narrow and desktop viewports during UI verification.
- **Closing the phone modal must restore page interaction and scrolling.** Pin close-button and Escape behavior, including body overflow restoration.
- **All supported locales need meaningful loading and mobile-dialog labels.** Pin translation resource assertions for English, French, and Arabic.

---

### Task 1: Inline desktop preview and mobile launch action

**Files:**
- Modify: `src/components/preview/TemplatePreviewFrame.tsx`
- Test: `src/components/preview/TemplatePreviewFrame.test.tsx`
- Modify: `src/routes/template.$id.tsx`
- Modify: `src/i18n/locales/en.components.ts`
- Modify: `src/i18n/locales/fr.components.ts`
- Modify: `src/i18n/locales/ar.components.ts`

**Interfaces:**
- `TemplatePreviewFrame` receives `onMobilePreview: () => void` in addition to its existing props.
- The desktop button remains selected and the only iframe rendered inline uses the 1440 × 900 desktop viewport.
- The Mobile button calls `onMobilePreview` and does not change or resize the inline iframe.
- The route passes the Mobile action through to the existing preview modal. Task 2 adds mode selection once `FullScreenPreview` exposes that interface.

- [x] **Step 1: Write failing component tests** named `calls the mobile preview callback without changing the inline desktop iframe`, `shows loading feedback until the desktop iframe loads`, and `resets loading feedback when the demo URL changes`. Assert the callback, iframe viewport dimensions, visible status before `load`, and hidden status after `load`.
- [x] **Step 2: Run the focused test file and confirm the new assertions fail for the missing mobile callback/loading behavior.**

  Run: `npm test -- src/components/preview/TemplatePreviewFrame.test.tsx`

  Expected: the new behavior assertions fail; existing test infrastructure runs successfully.
- [x] **Step 3: Implement the desktop-only inline frame and Mobile callback.** Remove inline phone sizing/switching, retain the 1440 × 900 desktop iframe, and wire the route's mobile callback to open the existing preview modal. Task 2 selects its phone mode.
- [x] **Step 4: Add inline iframe loading feedback.** Show an accessible spinner/status with `previewUi.fsLoading` until `onLoad`; after eight seconds show `previewUi.fsLoadingSlow` and a link using the existing `previewUi.fsOpenTab` translation. Clear the timer on load, URL change, or unmount.
- [x] **Step 5: Add and test `previewUi.fsLoading` and `previewUi.fsLoadingSlow` in English, French, and Arabic.** Import locale resource objects directly and assert meaningful values; do not create shared i18next instances inside component tests (see Task 1 ruling in the execution ledger).
- [x] **Step 6: Run the focused test file and confirm all assertions pass.**

  Run: `npm test -- src/components/preview/TemplatePreviewFrame.test.tsx`

  Expected: PASS.

### Task 2: Extend the preview modal with phone mode

**Files:**
- Modify: `src/components/preview/FullScreenPreview.tsx`
- Test: `src/components/preview/FullScreenPreview.test.tsx`
- Modify: `src/routes/template.$id.tsx`
- Modify: `src/i18n/locales/en.components.ts`
- Modify: `src/i18n/locales/fr.components.ts`
- Modify: `src/i18n/locales/ar.components.ts`

**Interfaces:**
- Add an optional `mode?: 'desktop' | 'phone'` prop to `FullScreenPreview`, defaulting to `'desktop'` so existing callers retain current behavior.
- The template route owns preview mode: Mobile opens the modal in `'phone'` mode; the existing full-screen action explicitly opens it in `'desktop'` mode.
- Desktop mode keeps its current full-viewport presentation and controls, with improved loading copy and delayed hint.
- Phone mode renders a centered, responsive phone frame around a 390 × 844 iframe viewport, with a localized dialog title, open-in-new-tab action, and close control.

- [x] **Step 1: Write failing tests** named `renders a phone-sized iframe in phone mode`, `shows loading feedback until the modal iframe loads`, `shows a delayed hint without hiding the iframe after eight seconds`, `resets loading when the phone preview reopens`, and `restores body scrolling when phone preview closes`. Assert dialog labeling, 390 × 844 iframe size, status transitions, link destination, and body overflow restoration for the close button. Escape dismissal is tested separately. Use fake timers for the eight-second threshold and restore real timers after each test.
- [x] **Step 2: Run the focused test file and confirm the new mode/loading assertions fail for the expected missing behavior.**

  Run: `npm test -- src/components/preview/FullScreenPreview.test.tsx`

  Expected: the new assertions fail; existing test infrastructure runs successfully.
- [x] **Step 3: Extend `FullScreenPreview` with the optional mode and wire the route.** Keep desktop mode's existing full-screen structure; add a centered phone-modal presentation that scales the outer phone shell to available viewport bounds without changing the iframe viewport dimensions. In `src/routes/template.$id.tsx`, set the mode to `'phone'` from Mobile and `'desktop'` from the full-screen action.
- [x] **Step 4: Replace the timeout-as-success behavior with honest loading states.** Reset on opening or URL change; keep the overlay until `onLoad`; after eight seconds show `previewUi.fsLoadingSlow` and the existing `previewUi.fsOpenTab` action. Clear timers on load and cleanup.
- [x] **Step 5: Add `previewUi.fsPhoneAria` and `previewUi.fsPhoneIframeTitle` in all three `components` locale files.** Verify desktop labels remain valid and all three locales provide the new keys by inspecting the resource objects.
- [x] **Step 6: Run the focused test file and confirm all assertions pass.**

  Run: `npm test -- src/components/preview/FullScreenPreview.test.tsx`

  Expected: PASS, including existing close, Escape, controls, and desktop preview tests.

### Task 3: Regression and project verification

**Files:**
- Verify: `src/components/preview/TemplatePreviewFrame.test.tsx`
- Verify: `src/components/preview/FullScreenPreview.test.tsx`
- Verify: `src/routes/template.$id.tsx`

- [x] **Step 1: Run the complete test suite.**

  Run: `npm test`

  Expected: PASS.
- [x] **Step 2: Run TypeScript validation, lint, and production build.**

  Run: `npm run typecheck`

  Expected: PASS with no type errors.

  Run: `npm run lint`

  Expected: PASS with no lint errors.

  Run: `npm run build`

  Expected: PASS.
- [x] **Step 3: Verify the rendered phone modal at a narrow viewport (~390px) and desktop viewport (~1024px), including horizontal overflow (`scrollWidth - clientWidth === 0`), iframe fit, loading overlay, and close behavior.** Leave any Perch-managed dev server running as found; do not start a second server.
