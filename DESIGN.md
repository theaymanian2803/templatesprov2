# Design

<!-- impeccable:design-schema 1 -->

## World

The developer's clean workshop — a bright, open marketplace where curated templates are presented as crafted artifacts on a warm, breathable ground. Refuses the dark, moody aesthetic the category defaults to. Light is ambient and even, not dramatic.

## Color strategy

Restrained. A warm off-white ground carries the page. The orange accent appears sparingly — in brand marks, active states, and one directional glow per section. No section owns color; color punctuates.

## Palette

- Ground: warm off-white — `#FBFBFA` base, with `#F5F4F0` for subtle section differentiation.
- Surface (cards): pure white `#FFFFFF` with `1px solid #EAEAEA` borders.
- Accent: cold orange — `#e85a2d` (brand-500), `#ef7a52` (brand-400), darker `#d94523`.
- Secondary: muted violet `#7c69b7` (hero motifs only).
- Ink (text): charcoal `#111111`, secondary `#2F3437`, muted `#787774`.
- Borders: ultra-light `#EAEAEA`.

## Typography

- Display (h1–h2, hero, section titles): **Bricolage Grotesque** — a contemporary grotesque with optical size and width axes. Set at weight 700, balanced (`text-wrap: balance`), tracked tight (`-0.025em`; hero `-0.032em`). It gives the marketplace a studio voice instead of the editorial-serif default.
- Body / UI: **Hanken Grotesk**, humanist sans — open apertures and a warmer tone than Inter, still clean at 14–16px. `text-wrap: pretty` on paragraphs, 1.55 line height on the base.
- Numbers, URLs and code-adjacent labels: **JetBrains Mono** (`font-mono`).
- h3–h6 stay in Hanken Grotesk for a clean interface voice.
- The hero's second line is Hanken Grotesk italic in the accent orange.
- Arabic uses Amiri (display) and Cairo (body), unchanged.
- Never use mono for display in this world.

## Icons

- One family: **Phosphor Icons** (`@phosphor-icons/react`), drawn as `duotone` by default so an icon reads as an outline with a soft fill rather than a thin stroke.
- Exported through `src/components/ui/icons.tsx` under the names the app already uses. Call sites can override the weight (`weight="fill"` for an earned star, favourite heart, or selected dot).

## Layout devices

- Warm off-white ground with generous breathing room between sections.
- White cards with ultra-light `#EAEAEA` borders — clean, flat, no heavy shadows.
- Orange accent used sparingly for brand marks, active states, and subtle directional glows.
- Macro-whitespace: sections separated by `py-24` to `py-32`.

## Motion

- One orchestrated entrance: headline resolves, search instrument lights, artifact develops (fade + slight scale + blur settle) in sequence. No perpetual hover theatrics.
- Motion is material to the darkroom metaphor (developing), not decoration.

## What this world does not use

- Dark, moody backgrounds or heavy dramatic lighting.
- Scattered colorful tile collages (the category rut).
- Grid patterns, dot patterns, or texture overlays as background decoration.
- Heavy drop shadows or 3D glassmorphism.