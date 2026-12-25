# Aniruddha Bane: portfolio

Static site built with Astro, TypeScript and Tailwind CSS.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build
npm run check      # types
npm run lint
npm test           # crowd layout
npm run test:e2e   # browser tests, needs a build and Google Chrome
npm run ready      # last check before publishing, needs a build
```

- Text and numbers: `src/content/`. Chart data: `src/data/`.
- Résumé: replace `public/resume.pdf`.
- Character images: replace the files in `public/images/character/`, keeping the names. Phone sizes are made by the build.
- Share images: run `node scripts/make-share-images.mjs` after changing a headline or character image.

`.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `main`.

See `DESIGN.md` for the design system.
