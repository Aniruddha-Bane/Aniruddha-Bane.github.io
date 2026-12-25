# Aniruddha Bane: data analyst portfolio

Live site: https://aniruddha-bane.github.io

Two complete data analysis projects, told from the business question to the recommendation:

- [Customer Retention & Revenue Health](https://github.com/Aniruddha-Bane/customer-retention-revenue-health)
- [Marketplace Delivery Experience](https://github.com/Aniruddha-Bane/marketplace-delivery-experience)

Every number on the site comes from those repositories. The charts are drawn from their result tables (`src/data/charts.json`), the row counts from their cleaning logs (`src/data/cleaning.ts`), and the report images are real Power BI pages. The 3D opening is drawn live in the browser from the real monthly order counts (`src/scene/orders.ts`): 963 blocks, each about 100 orders, orange for late.

## Stack
React, TypeScript, Vite, Tailwind CSS, Motion, three.js, React Router. Fonts are self-hosted: Anybody (headings), Schibsted Grotesk (text), IBM Plex Mono (code).

## Run locally
```powershell
npm install
npm run dev
```

## Where things are
| Path | What it holds |
|---|---|
| `src/content.ts` | Project text and profile links. Fill in `linkedin`, `email` or `resume` and the buttons appear in the footer |
| `src/home/` | Homepage sections, in page order in `Home.tsx` |
| `src/case/` | Case-study page |
| `src/ui/` | Navigation, charts, shared parts |
| `src/scene/` | The 3D order blocks (three.js) |
| `scripts/build-photos.py` | Colours and sizes the images in `public/photo/` |
| `DESIGN.md` | Colours, type, layout and motion rules |
