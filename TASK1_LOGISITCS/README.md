# Relay Logistics

Task 1 for the Moki Systems practical. Scroll from a container yard through road transport to an aerial view of a cargo ship. The scroll button also advances through the story.

## Run locally

Use Node.js 22.12+ or a newer supported release. From the repository root run the following commands.

```sh
cd TASK1_LOGISITCS
npm ci
npm run dev
```

## Build and verify

- `npm run build` generates a static site under `dist/` with relative URLs.
- `npm run preview` serves that output locally.
- `npm test` builds and starts a temporary preview, then runs Playwright against installed Microsoft Edge. Set `BROWSER_CHANNEL` to `chrome` to use installed Chrome instead. Screenshots go in the ignored `.playwright/` directory.

For static hosting, choose `TASK1_LOGISITCS` as the project root, use `npm run build`, and publish `dist`. The sample email uses the reserved .example domain. Replace it in index.html before using this as a real contact page.

## Implementation

- Vite, vanilla JavaScript, CSS and locally bundled Inter via Fontsource.
- `main.js` maps native scroll progress to a 13-unit timeline. Animation frames stop when the view catches up to the scroll position.
- `scene.js` coordinates the lift, trailer handoff and camera rotation. `models.js` builds the vehicles and containers from Three.js geometry.
- `chapters.js` lays out the services and milestone copy. The portrait layout was designed for this project.
- `sea.js` builds the ship and shades the sea, foam and clouds using procedural noise.
- Browsers with reduced motion enabled or without WebGL 2 use still renders from the same scenes in `public/`.

The brand, text and models are original stand-ins. The reference clip is excluded from the repository.
