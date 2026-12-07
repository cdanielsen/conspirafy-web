# conspirafy-web

A web frontend for [conspirafy](https://github.com/cdanielsen/conspirafy) ([npm](https://www.npmjs.com/package/conspirafy)): type a claim and watch it land on a split-flap board, every letter flipping a coin between upper and lower case.

Installable as an app (PWA): add it to your home screen and it opens full screen and works offline. The app icon's source is `design/app-icon.svg`; the PNGs in `public/` are rendered from it.

## Development

```sh
npm install
npm run dev     # Vite dev server
npm run ci      # lint, typecheck, test, build
```

Live at <https://conspirafy.netlify.app>, hosted on Netlify. Every pull request, and every push to one, gets a deploy preview; `main` deploys to production.
