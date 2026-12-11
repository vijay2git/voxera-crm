# VOXERA CRM / The Living Ocean

VOXERA is a React 18, TypeScript and Vite presentation with a separate cinematic landing page and one continuous Three.js / React Three Fiber ocean route through seven CRM worlds. The existing CRM explanations, interactions, charts and exports remain available as readable HTML overlays.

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

The production build runs TypeScript, creates the app in `dist/`, and writes `dist/voxera-offline.zip`. The export menu provides a seven-page PDF, a seven-slide static PowerPoint, and an offline production bundle. PDF and PowerPoint slides are raster captures of the live presentation, not editable 3D shapes.

To use the offline package, extract it and serve the extracted folder with `python -m http.server 8000`, then open `http://localhost:8000`.

## The experience

- The landing view presents a cinematic ocean gate before the user dives in.
- A single WebGL canvas follows a connected route through seven CRM compositions: the vision gate, student profile reef, paired learner/tutor current, automation engine, skill-demand observatory, implementation ascent, and governance heart.
- Each world has its own architecture, materials, atmospheric particles and illuminated CRM nodes. Drag to orbit, pan with the controls, select active-world nodes to approach them, or use scroll / navigation controls to move through the route.
- HTML overlays carry the CRM descriptions, charts, labels and controls. The supplied skill-request values are illustrative. Live operational metrics and unsupported breakdowns remain unavailable.
- Pause Motion and reduced-motion preferences control animated scene motion. If WebGL is unavailable, CRM information remains accessible.

## Data note

Python 88, Design 66, Video Editing 53 and Data Analytics 39 are supplied illustrative skill-request values, not live results. Filters do not invent operational values. Airtable remains an option to evaluate, not a confirmed platform decision.

## Deliverables

- `exports/voxera-crm-blueprint.pdf` — previously generated seven-page presentation.
- `exports/voxera-crm-blueprint.pptx` — previously generated seven-slide static presentation.
- `exports/voxera-offline.zip` — latest production bundle.
- `FINAL_VISUAL_REDESIGN_QA.md` — build and offline-package verification record.
