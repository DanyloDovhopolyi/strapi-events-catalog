# ADR 0005: visual design

**Status:** accepted

Process: a short design plan (palette, type, layout) reviewed against generic defaults before any code; then Chrome's modern web guidance for dark mode, typography and accordions, and Vercel's React performance rules.

## Direction

- **Subject:** a catalog of events and venues in Ukrainian cities. People scan it by date, so the date is the loudest element: a ticket-stub row with a large day number and a dashed perforation, instead of a grid of identical cards.
- **Colour:** concrete grey paper, one ultramarine accent, no cream/terracotta and no blue-yellow pair. The category colour that editors set in the CMS becomes the stripe on the row (`safeHexColor` allows only `#rrggbb` because it ends up in a `style` attribute).
- **Type:** Unbounded for dates and headings, Onest for text; both have Cyrillic. Sizes in `rem` with `clamp()`, `text-wrap: balance` on headings and `pretty` on paragraphs.
- **No grey placeholders:** an event without a cover is simply a row without a picture.

## Decisions from the guides

- Dark mode: `color-scheme: light dark`, `light-dark()` token pairs with a `prefers-color-scheme` fallback, and `viewport.colorScheme` for the `<meta>`. System theme only, no toggle.
- FAQ block: plain `<details>` in a labelled `<section>`, no heading inside `<summary>`, not exclusive.
- Not applied: customizable `<select>` (`appearance: base-select`). Firefox lacks it and React does not yet allow the required `<button>` child of `<select>` cleanly; native selects with `accent-color` are used.
- Vercel rules applied: Suspense around the upcoming-events block so the hero does not wait for the events request (`async-suspense-boundaries`); sibling requests in the events page run in parallel (`server-parallel-fetching`). `React.cache` was not added: `'use cache'` already deduplicates published reads, and draft reads are rare.
