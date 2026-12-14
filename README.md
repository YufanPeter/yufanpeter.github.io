# Yufan (Peter) Shi — Personal Homepage & Portfolio

Personal website and engineering portfolio built from scratch with **Astro**, **Tailwind CSS v4**, and **TypeScript**, deployed to GitHub Pages via GitHub Actions.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:4321`.

## Production Build & Type Check

```bash
npm run check
npm run build
npm run preview
```

## Adding a Portfolio Project

Create a new Markdown file under `src/content/projects/<slug>.md` following the schema in `src/content.config.ts`. It will automatically appear on the homepage, the `/projects` archive, and its own `/projects/<slug>` case study page.
