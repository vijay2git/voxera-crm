# VOXERA final visual redesign QA

## Production build

- `corepack pnpm build` completed successfully on 2026-12-12.
- TypeScript check passed and Vite created the production bundle plus offline ZIP.
- Initial application bundle: 208.77 kB minified (65.65 kB gzip).
- Lazy analytics scene bundle: 493.14 kB (168.91 kB gzip).

## Browser checks

- Seven presentation scenes were inspected at desktop size (1440x900); final platform scene was spot-checked after the latest layout adjustment.
- Mobile viewport check at 390x844: document width remained 390px with no horizontal page overflow. This was checked on the platform scene; a full seven-scene mobile visual pass was not completed.
- Browser console returned no warnings or errors during the final platform/mobile check.
- Analytics Engineering filter showed the explicit no-source-breakdown state. Analytics values remain marked as supplied illustration; operational KPIs remain unavailable without CRM records.

## Export checks

- PDF export contains seven page objects (5,074,870 bytes). Its pages are generated from static WebGL captures. A PDF renderer was unavailable for a final pixel-level review.
- PPTX archive integrity passed; it contains seven slides and eight media assets.
- Offline ZIP archive integrity passed. It was extracted into a temporary folder and served independently from a Python static server: `index.html` returned HTTP 200 and the app bundle returned HTTP 200.
- Updated deliverables are in `exports/`.

## Remaining limitation

- Vite reports that the lazy `SpatialSceneCanvas` chunk is 973.63 kB minified (273.53 kB gzip), over its 500 kB warning threshold. It is code-split from the initial download, but further Three.js chunk splitting is still warranted.
- WebGL can be unavailable on constrained devices; accessible section content remains available below each canvas.
