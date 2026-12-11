# VOXERA CRM spatial presentation

A React 18, TypeScript and Vite presentation with one active spatial canvas, seven navigable scenes (a cover plus six CRM sections), interactive 3D models, and illustrative analytics.

## Run it

Requirements: Node.js 20 or newer and pnpm 11 (the repository pins pnpm 11.25.0 through Corepack).

```powershell
corepack pnpm install
corepack pnpm dev
```

Open the local URL printed by Vite.

## Production build and exports

```powershell
corepack pnpm build
corepack pnpm preview
```

The production build runs the TypeScript check, creates the production app in `dist/`, and generates `dist/voxera-offline.zip`. The presentation Export menu provides:

- **Export PDF**: seven pages using static captures of the WebGL scenes.
- **Export PowerPoint**: seven static 16:9 scene images. The scene artwork is rasterized, not individually editable PowerPoint shapes.
- **Download Offline**: a self-contained production ZIP with bundled app assets, fonts, local logo and manifest.

To verify the offline package, extract it and run `python -m http.server 8000` from the extracted folder, then open `http://localhost:8000`.

## Rendering and navigation

- Each section has an interactive Three.js / React Three Fiber scene with orbit, camera controls, hover and node selection. When WebGL is unavailable, section information remains accessible below the scene.
- Performance Intelligence uses ECharts for the supplied illustrative skill-request values. Operational metrics remain unavailable until CRM records are connected.
- Use previous/next controls, the scene menu, minimap, keyboard, mouse wheel or touch to move between sections. Free mode allows dragging the presentation canvas; the 3D Model panel controls the active scene.
- Select a student domain, journey stage, automation, KPI, rollout stage or review cadence to inspect details.

## Data note

Python 88, Design 66, Video editing 53 and Data analytics 39 are supplied illustrative skill-request values, not live results. No operational KPI values are invented. Filters select a demonstration scope and do not imply that the illustrative values change. Airtable remains an option to evaluate, not a confirmed platform decision.

## Reviewed deliverables

- `exports/voxera-crm-blueprint.pdf` - seven-page presentation export.
- `exports/voxera-crm-blueprint.pptx` - seven-slide static presentation export.
- `exports/voxera-offline.zip` - offline production bundle.
- `FINAL_VISUAL_REDESIGN_QA.md` - final build, browser and export QA summary.
