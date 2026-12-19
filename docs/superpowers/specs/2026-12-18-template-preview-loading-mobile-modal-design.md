# Template Preview Loading and Mobile Modal — Design

## Intent

Help shoppers understand that a template demo is loading, and make its mobile layout easy to inspect in a dedicated phone-shaped pop-up rather than the constrained inline preview.

## Goals

- Keep the desktop demo preview inline and working as it does today.
- Show a visible, localized loading indicator and “Website is loading…” copy while inline desktop, full-screen desktop, and phone-modal preview iframes load.
- Clicking **Mobile** opens the same template in a centered, phone-framed modal. Closing returns to the inline desktop preview.
- If loading takes unusually long, keep the loading state honest and offer to open the demo in a new tab; do not imply that it loaded when it did not.
- Preserve keyboard dismissal, accessible dialog labeling, and responsive behavior.
- Add user-facing copy in English, French, and Arabic, matching the existing preview translations. The shared `previewUi` strings live in `src/i18n/locales/{en,fr,ar}.components.ts`.

## Non-goals

- Changing the template product page, purchase flow, demo URLs, or `/store/$product` redirect.
- Changing desktop preview sizing or the existing full-screen desktop controls and full-viewport presentation.
- Detecting the embedded site's internal network or application errors; cross-origin iframe content cannot be inspected reliably.

## Approaches considered

1. **Extend the existing preview component for phone mode — selected.** Reuse its lifecycle and close behavior, while giving phone mode a centered modal and a simulated phone viewport. This avoids separate, drifting preview/loading implementations. Preserve the existing full-screen desktop controls and full-viewport presentation.
2. **Create a separate mobile preview modal.** This isolates phone styling but duplicates iframe loading, modal, and accessibility behavior.
3. **Keep switching the inline iframe to phone dimensions.** This is the current behavior and does not solve the cramped mobile preview problem.

## Interaction and presentation

- On the template detail page, the desktop preview stays inline. The **Desktop** control continues to show that preview.
- The **Mobile** control opens a modal containing a simulated phone frame with a 390 × 844 CSS-pixel iframe viewport. The frame scales down to fit shorter or narrower screens without changing the iframe's mobile viewport width.
- The phone modal has a clear title and close control, supports Escape, and prevents background scrolling while open. Closing it returns to the unchanged inline desktop state.
- Inline desktop, full-screen desktop, and phone-modal iframes show a spinner plus localized loading text until their `load` event fires. After a bounded wait, show a “taking longer” message and a new-tab link while leaving the preview state honest. Do not treat a timeout as a successful load.
- Reset loading state when the source URL or modal session changes. Keep iframe sandbox restrictions in place.

## Accessibility and localization

- Keep the dialog named and modal to assistive technology; ensure the close control has a localized accessible name and keyboard focus remains usable.
- Respect reduced motion for any loading or modal animation.
- Add and verify equivalent preview UI strings in `src/i18n/locales/{en,fr,ar}.components.ts`, alongside the existing `previewUi` entries.

## Constraints and implementation calls

- Relevant existing UI: `TemplatePreviewFrame.tsx`, `FullScreenPreview.tsx`, and `src/routes/template.$id.tsx`; component tests already exist for the first two.
- Use the project's existing React, Tailwind, Framer Motion, icon, and translation conventions; do not add dependencies.
- The `load` event only confirms that the iframe navigated; a cross-origin demo can still display its own error page. The delayed message is a wait-state hint, not a claim that the demo failed.
- The builder may choose the exact longer-wait threshold and concise translations, keeping the threshold bounded and the copy understandable.

## Acceptance checks

- Desktop remains inline; selecting Mobile opens the phone modal and does not replace the inline desktop preview.
- Loading feedback appears before iframe load and disappears on load in the inline desktop, full-screen desktop, and phone-modal previews; a slow preview shows the delayed hint and open-in-new-tab link.
- Closing by button or Escape returns to the product page without leaving a phone preview inline or body scrolling locked.
- English, French, and Arabic preview strings are present, including dialog and loading copy.
- Tests cover the mobile-button interaction, loading states, and close behavior; project tests, typecheck, lint, and build pass.
- UI verification checks the rendered modal and confirms no horizontal overflow at narrow and desktop widths.
