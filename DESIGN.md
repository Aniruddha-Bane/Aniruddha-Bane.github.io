# Design notes

**Idea:** the data is the artwork. 963 blocks, each about 100 real orders, open the site, tell the delivery story, and come back at the end to spell the name. Late orders are always orange.

## Page rhythm
| Section | Ground | What carries it |
|---|---|---|
| Opening and story | night, ivory, night | Live 3D blocks that re-sort on scroll |
| Retention | orange, ivory | An image used as a data bar: 24% of customers, 80% of revenue. Report pages assemble from a stack |
| Delivery | night | A city photo that opens from a strip, a traced route, one giant 72% |
| 984 or 983 | ivory | Two numbers set as wide as the window. The wrong digit rolls away |
| About | night | The whole portrait, then four steps that light up while reading |
| Toolkit | orange | Tool names. The open one widens and shows its evidence |
| Software, contact | night | Type only, then the blocks spell the name and can be pushed |

No section repeats another section's layout.

## Colour
| Token | Hex | Use |
|---|---|---|
| night | `#062F30` | Main dark ground |
| deep | `#073D3B` | Navigation, mobile menu, code on night |
| teal / bright | `#116B65` / `#16A99B` | Focus rings on ivory / logo |
| orange | `#FF873D` | Late orders, the main action, and full sections where the page needs a change of pace |
| peach | `#FFB36B` | Button hover |
| ivory | `#F4F1E9` | Reading ground, and text on dark |

Charts on ivory use `#00856F` and `#DB6416`. That pair passes lightness, chroma, contrast and colour-blind separation checks on this background.

## Type
- **Anybody** (variable width) for headings. Width carries meaning: "complex data" is packed tight, "clear decisions" opens wide, the open tool is the wide one, the two checked numbers fill the window.
- **Schibsted Grotesk** for text, 17px, lines up to about 65 characters.
- **IBM Plex Mono** only for code.

## Motion
- One curve: `cubic-bezier(0.16, 1, 0.3, 1)`.
- Scroll drives the scenes. The page itself is never hijacked.
- The 3D scene draws only when something changes and stops when it is off screen.
- Project images morph into the case-study header (View Transitions, where supported).
- `prefers-reduced-motion` turns off movement. The scenes then switch between finished pictures.
- Without WebGL the opening shows a still, and the numbers appear as text.

## Images
- `gifts`: Igor Omilaev, `saopaulo`: Daniel Esteves, both Unsplash License, recoloured by `scripts/build-photos.py`.
- `aniruddha`: illustrated portrait, shown whole.
- `orders`: a still of the site's own 3D scene.

## Honesty rules
- Dashboards, charts and the 3D blocks show real project output. Photos are only atmosphere.
- No skill bars or percentages. Each tool points to something it was used for.
