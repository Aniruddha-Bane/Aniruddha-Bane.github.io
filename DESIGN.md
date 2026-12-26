# Design system: One Off

**Idea:** Python said 984 customers, SQL said 983. The site is about an analyst who checks twice. The visitor meets that story by finding the one person in a crowd of 984 who doesn't belong.

## Colour

| Token | Hex | Use |
|---|---|---|
| cobalt | `#1D35E0` | Main ground |
| mist | `#EDF0F7` | Reading ground, text on cobalt |
| ink | `#0A0F2C` | Text, one dark ground |
| yellow | `#FFD21F` | The odd one, main buttons, the scroll scene |
| pink | `#FF8FB1` | Shopping bags, the delivery section, the Pocket Trip panel |
| rose | `#E0457B` | Second colour in charts only, because pink is too pale on mist |

Text pairs that pass WCAG AA: ink on mist (16.5), ink on yellow (13.0), ink on pink (8.8), mist on cobalt (7.0), yellow on cobalt (5.5). Pink on cobalt (3.7) is for large type only. Yellow or pink on mist, and cobalt on ink, are never text.

Yellow means "look here". Use it for the odd one, the lens, the main action and the scene, and nothing else.

## Type

- **Darker Grotesque 900**, headlines. Tracking -0.03em to -0.045em, line height 0.74 to 0.85. It looks small for its point size, so set it large.
- **Instrument Sans**, text. 17px on phones, about 19px beside the hero headline, lines up to 65 characters.
- Sentence case everywhere. No small labels above headings.

## Shape and space

4px base, side gutter `clamp(1.25rem, 3.6vw, 4rem)`. Buttons are full pills. Images, bubbles and panels have square corners. No shadows or gradients.

## Motion

- `--ease-quick` for reveals, `--ease-spring` for hovers and the found figure.
- One pinned scene on the site. Everything else scrolls normally.
- The crowd draws only when something changes and stops when off screen.
- Reduced motion shows finished states straight away.

## The crowd (`src/field/`)

- Always exactly 984 people: 983 with a pink bag and one without. Unit tested.
- People are placed as large as the free space allows and follow each line of the headline.
- The odd one only hides where their speech bubble won't cover text.
- Mouse: the pointer is a magnifying lens. Touch: the first tap opens the lens, a tap inside it picks someone. Keyboard: "Show me".
- The count is real. Each person's look and position is random and doesn't represent a real customer.
- `?seed=11` in the address always gives the same crowd, for tests and screenshots.

## Sections

Each section has its own ground and layout: hero (cobalt), the 984 or 983 scene (yellow, pinned with CSS `position: sticky`), retention (mist, a bar made of 24 and 76 people), delivery (pink, a score that falls as the parcel gets later), toolkit (mist, giant rows that open), about (cobalt), Pocket Trip (ink and pink), the Red Bull recording (mist) and the résumé (yellow). Case studies share one template in `src/pages/projects/[slug].astro`.

## Speed

- Character images have 640px copies for phones, made before each build.
- The scroll animation library loads after the page is idle.
- On a fresh visit, sections further down are laid out one at a time while the browser is idle.

## Honesty rules

- Every number comes from the project repositories.
- No skill percentages, testimonials or invented facts. Missing facts are marked `[NEEDS CONTENT]`.
