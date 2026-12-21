# Coordinates in an Ordered Basis

## Run locally (Node 22)
    npm install
    npm run dev

## Deploy
1. Push this folder (including `package-lock.json` and `.github`) to the `main` branch of a GitHub repo.
2. In the repo, open Settings → Pages and set Source to **GitHub Actions**.
3. Push again, or run the workflow from the Actions tab.

## Where things are
- `src/routes/+page.svelte`: the page
- `src/routes/+layout.svelte`: global CSS wrapper
- `src/lib/math.js`: parsing and elimination (plain JavaScript)
- `src/lib/Tex.svelte`: KaTeX component
- `vite.config.js`: static output and base path
