# FFVI HD-2D visual development

## Reference library

The standing reference is **FFVI_HD2D_Project_Reference_Library.zip** in the project's private files. Extract it into `narshe-opening-hd2d-rebuild/reference-library/` for local work. The archive contains the original `FFVI_HD2D_Reference_Kit/` and project addenda. Open `FFVI_HD2D_Reference_Kit/START_HERE.md` and `CLAUDE.md`, then read the style bible, relevant case studies, asset catalog, rendering playbook, and QA gate before editing. The reference files live outside the public site and Git history.

| Use | Kit location |
| --- | --- |
| Research and original source hierarchy | `docs/01_RESEARCH.md` |
| Art direction and scene-specific decisions | `docs/02_STYLE_BIBLE.md`, `docs/03_NARSHE_CASE_STUDY.md` |
| Rendering, effects, and mobile budgets | `docs/04_RENDERING_PLAYBOOK.md`, `presets/` |
| Direct visual comparison and review criteria | `docs/05_QA_GATE.md`, `tools/compare.html` |
| Provenance, reusable assets, and historical examples | `docs/06_ASSET_CATALOG.md`, `assets/`, `references/` |

## Working procedure

1. Locate the current implementation and an original SNES capture for the exact scene and version. Save a before frame. Record source dimensions, display ratio, crop, timestamp, and the landmarks that define the shot, subject, or interface. Use source captures to evaluate composition, silhouette, proportions, geometry, and visual identity. Keep existing approved assets and preserve behavior and timing.
2. Work in a reversible change. Establish silhouette, spatial relationships, route, contact, and occlusion first. Then build the diorama treatment with intentional pixel clusters, directional lighting, physically plausible contact and cast shadows, localized spill, distinct depth planes, restrained focus, and coherent environmental animation. Keep characters and interface legible. Treat atlases, masks, and preset values as references until validated for the scene.
3. Run the kit's entire QA gate before accepting a revision. Capture original, candidate with effects off, candidate with effects on, and final motion. Register the frames at the same view and time before comparing, and inspect at 1× and magnified. Record landmark and silhouette evidence, motion and continuity, applicable functionality, desktop and mobile checks, and provenance. Mark each check PASS, FAIL, or NOT TESTED with evidence. Fix failed applicable checks and compare again before acceptance. Log missing source evidence or unavailable device checks as NOT TESTED.
4. Add useful source metadata, comparison captures, QA records, and approved decisions to the private reference library. Update the addenda index with the scene, date, source or build revision, provenance, and status. Keep prior approved references available for comparison.

## Current Narshe entry point

The current source is [index.html](index.html). At integration the runtime constant was `DURATION=124` seconds. V3 and V4 in the kit use approximately 114 seconds and serve as historical references. For a new change, recheck the current file and preserve its animation, credits, timing, audio behavior, seek and replay, camera, and rendering options unless the task calls for a change.
