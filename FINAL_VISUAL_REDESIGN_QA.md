# VOXERA original design restoration QA

Updated: 2026-12-12

## Restoration source

- Original pre-redesign revision: `8648c41` — `Complete VOXERA spatial CRM presentation`.
- Redesign began at `b0d7ff9` — `Build continuous VOXERA living ocean experience`.
- Before editing, the pre-restore state was checkpointed on branch `backup/voxera-before-old-design-restore-20261212` at commit `765c77a`.
- Restoration work is on `restore/voxera-original-design-20261212`.

## Files restored

- `src/App.tsx`
- `src/SpatialSceneCanvas.tsx`
- `src/styles.css`
- `src/SkillDemandChart.tsx`
- `src/model-data.ts`
- Removed the redesign-only `src/OceanWorldCanvas.tsx`, which otherwise caused TypeScript errors after restoring the original scene renderer.

`src/content.ts` and the CRM content were preserved. The existing seven-scene structure, navigation, interactions, presentation modes, analytics and PDF/PPTX/offline export code remain in the restored application.

## Verification results

| Check | Result | Notes |
| --- | --- | --- |
| Production build | PASS | `corepack pnpm build` completed. Vite still reports a 973.63 kB minified `SpatialSceneCanvas` chunk advisory. |
| Seven scene render | PASS | Ran the production preview at 1920×1080 and visually inspected The Vision, Platform Foundation, Participation Journeys, Workflow Automation, Performance Intelligence, Implementation Plan, and Governance & Operations. |
| WebGL rendering | PASS | 3D content appeared in the production preview; no console errors or warnings were captured. |
| Scene transitions/navigation | PASS | Next/previous controls and direct scene-menu selection changed scenes. Arrow-key navigation advanced a scene. |
| Presentation mode | PASS | Free mode toggled from Guided mode. |
| 3D selection and controls | PASS | A scene node could be selected; Reset and Zoom controls accepted clicks. Camera movement was not measured independently. |
| Mobile width / horizontal overflow | PARTIAL | At 390×844, document width stayed at 390px, but top-bar actions crowd/overlap. This is present in the restored baseline and was left untouched to avoid redesigning it. |
| PDF/PPTX export execution and visual review | NOT TESTED | Existing export implementation and source files remain. This restoration pass did not regenerate or inspect those documents. |
| Offline ZIP | PASS | Rebuilt from the restored production build at `exports/voxera-offline.zip`, extracted separately, served with Python's static HTTP server, and loaded independently with seven scene sections and a WebGL canvas. No browser console errors were captured. |

## Remaining differences and limitations

- The original source-level appearance was restored from `8648c41`; there is no pixel-diff screenshot set captured from that historical revision, so pixel-for-pixel comparison against a running checkout of the old commit was not performed.
- The restored original mobile top bar has crowded actions. Desktop inspection showed some 3D labels overlap their geometry, matching the restored scene layout; these were not adjusted because the task was to recover the approved original appearance.
- The Vite large-chunk advisory remains. PDF and PPTX output files were not regenerated or inspected during this restoration pass.
- No live CRM metrics or operational outcomes were added.
