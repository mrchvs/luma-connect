# Design notes

## Tokens (taken from `src/index.css`)
| Role | Value |
|---|---|
| Coral (buttons, accent word) | `#FF5C2A` (`--luma-coral`) |
| Coral dark (small coral text on cream) | `#B8350A` |
| Lavender | `#CCA9EF` (`--luma-lavender`) |
| Lavender light | `#F2EBFA` (`--luma-lavender-light`) |
| Cream (page background) | `#FAF8F5` (`--luma-cream`) |
| Ink (text) | `#2A2321` |
| Soft dark (dark blocks, nav button) | `#3B3330` |
| Muted text | `#4A413D`, `#5C524D`, `#6B635C` |

## New soft tints (add to the theme)
- Peach `#FFE0D4`, peach accent circle `#FFB9A0`
- Lavender soft `#EADDF8`
- Borders: `rgba(42,35,33,.08)` to `.14`; shadow `0 2px 10px rgba(42,35,33,.04)`; hover shadow `0 18px 40px -22px rgba(42,35,33,.25)`

## Type
- Display: Fraunces 400 to 600 (logo 400, headlines 600), tight tracking (`-.02em` to `-.025em`), accent word in italic coral.
- Body: Inter 400/500/600, 17 to 20px, line-height 1.6 to 1.7.
- Eyebrows: 13px, 600, uppercase, `.14em` tracking.

## Shape
Radii 20 / 28 / 32 / 40px, pills 999px. Buttons minimum 44px high. Page max width 1200px, 32px side padding.

## Motion
`float` (±10 to 14px, 5 to 6.5s), `spin` (dashed ring, 50s), `slide` (marquee, 30s), hover lift `translateY(-3 to -6px)`. All disabled under `prefers-reduced-motion`.

## Known prototype-only elements (do not port as data)
- "Coming soon" cards in Guides (drafts in the repo): render real entries only.
- The Blog "Our next articles are on their way" band: only show when there is a single article; use `cfg.empty` when none.
- Footer links in the prototype all point to placeholder anchors: wire them to `/tools`, `/guides`, `/blog`, `/privacy`, `/legal`, and keep "Site by Elma Lab".
