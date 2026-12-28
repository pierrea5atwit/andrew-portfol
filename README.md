# portfolio

Personal site and testing ground — https://github.com/pierrea5atwit

A single-page React site with no UI framework, no animation library, and two
runtime dependencies. It doubles as a sandbox: things get tried here first.

## What is in it

- A wireframe globe drawn on a single canvas, without a 3D library
- A gecko that walks the globe's surface, following the cursor along great circles
- Case studies for each project, a filterable resume and a picture gallery
- Light and dark themes

## Content

Everything the page says lives in `src/data.ts` — projects, roles, and links.
Edit that file, not the components. A project with no `repo` or `live` renders
as private rather than dead-linking.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build -> dist/
npm run preview
```

## Stack

React 18 · Vite 5 · TypeScript 5 · plain CSS (custom properties, no preprocessor)
