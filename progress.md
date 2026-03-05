# Manhattan Stress ABM — Progress Tracker

> Source of truth for what exists, what's verified, and what's planned.
> Updated alongside code changes. See git history for diffs.

---

## Current State

**Status:** Deck.gl + MapLibre renderer on real Manhattan map tiles with 3D extruded buildings from OpenFreeMap (OSM data). Simulation grid removed — now using real-world geo-coordinates for route and agent. Route traced from OSM intersection data (W 3rd & LaGuardia → Mercer → E 8th → University Pl → Washington Sq South). Agent walks 200-tick route with lerp animation + trail. View controls: zoom, pitch, rotate. Old NetLogo grid engine retained but not rendered (available for future mapping).
**Last verified:** `bun run test` (8/8 pass), `bun run build` (success)

---

## Architecture

```
Browser → TanStack Router (client-side only)
  → Route Simulation (geo-coordinate waypoints, 200 ticks)
  → Deck.gl + MapLibre renderer (real Manhattan map tiles)
  → Playback controls (scrub, step, play/pause, speed)
```

- **Route-based simulation:** 6 waypoints from OSM intersection data, 200 ticks distributed proportionally to segment distance. Agent position interpolated along real streets.
- **Deck.gl + MapLibre rendering:** Route path (PathLayer), waypoint markers + labels, agent with lerp animation + fading trail. CartoCDN free tiles (Dark Matter / Positron), no API key needed. 3D extruded buildings from OpenFreeMap vector tiles (OSM building height data).
- **View controls:** Zoom in/out, pitch up/down, rotate, reset. Right-click drag for pitch/rotate.
- **Dark theme default** with light toggle via shadcn CSS variables.
- **UI components:** shadcn/ui primitives (Button, Card, Slider, Sheet) + Tailwind theme classes. No custom CSS variables for colors — uses shadcn tokens (`--background`, `--card`, `--border`, etc.).

---

## File Inventory

### Simulation Engine (`src/lib/simulation/`)

| File | Purpose | Lines | Status |
|------|---------|-------|--------|
| `types.ts` | Patch (with `isSidewalk`, `highBuildingShadow`), Agent, SimulationSnapshot, Landuse, StressLevel, `getStressColor()`, `getStressLabel()`, grid constants | ~85 | Done |
| `grid.ts` | `createGrid()`, `applyLanduseZones()`, `applyLanduseDefaults()`, `getColorForPatch()` | ~200 | Done |
| `path.ts` | 15 path segments, `getPathPatches()`, `applyPathToGrid()`, `applyRoofOverlay()` | ~75 | Done |
| `environment-data.ts` | V1 overrides — phases 1-7 (12 sidewalks + 12 crossings) | ~240 | Done |
| `environment-data-v2.ts` | V2 overrides — phases 8-15 (11 sidewalks + 8 crossings) | ~200 | Done |
| `movement.ts` | 15 `PhaseConfig` entries, `moveAgent()` pure function | ~60 | Done |
| `stress.ts` | `isAtCrossing()`, `perceivedSafetyState()` (Q1-Q7 with `highBuildingShadow` at Q5), `comfortState()`, `updateStress()` | ~90 | Done |
| `engine.ts` | `createInitialGrid()`, `createInitialAgent()`, `computeFullSimulation()` | ~75 | Done |
| `environment-constants.ts` | Shared `sidewalkClear` and `crossingClear` patch presets | ~15 | Done |
| `engine.test.ts` | 8 tests: grid structure, path, landuse, env data, full sim run, stress history | ~70 | Done |
| `geo-coords.ts` | Affine transform NetLogo ↔ lat/lng (fitted to WSP OSM boundary), `initialViewState()` | ~85 | Done |
| `patch-colors.ts` | Renderer-agnostic patch color helpers: `getPatchColorHex`, `isBuilding`, `getBuildingExtrusion`, `hexToRgba` | ~75 | Done |
| `route-geo.ts` | Real-world route waypoints from OSM intersections, `ROUTE_PATH` polyline | ~25 | Done |

### Hooks (`src/hooks/simulation/`)

| File | Purpose | Status |
|------|---------|--------|
| `useSimulation.ts` | Pre-computed NetLogo sim (retained, not currently rendered) | Done |
| `useRouteSimulation.ts` | Route-based simulation: 200 ticks along 6 OSM waypoints, proportional interpolation | Done |
| `usePlayback.ts` | `setInterval`-based animation, speed slider (1-30 tps), auto-pause at end | Done |
| `useDeckLayers.ts` | Builds Deck.gl layer array: route path, waypoints, labels, agent trail, agent marker | Done |
| ~~`useGridRenderer.ts`~~ | _(Deleted — replaced by Deck.gl controller)_ | Removed |
| `useTheme.ts` | `useTheme()` read-write (Sidebar), `useIsDark()` read-only (anywhere), synced via custom event | Done |
| `useComfortTimeline.ts` | Hover/tooltip state, dynamic barWidth via ResizeObserver, mouse event handlers | Done |
| `useBarMetrics.ts` | Shared bar calculations: maxTick, progressX, hoverX (used by ComfortBar + BooleanBar) | Done |
| `useSidebarCollapsed.ts` | localStorage-persisted sidebar collapsed state (extracted from Sidebar) | Done |

### Components (`src/components/simulation/`)

| File | Purpose | Status |
|------|---------|--------|
| `SimulationPage.tsx` | Main layout composer — DeckGrid, playback controls, agent info panel | Done |
| `DeckGrid.tsx` | Deck.gl + MapLibre renderer — route path, agent lerp animation, trail, zoom/pitch/rotate controls | Done |
| ~~`GridCanvas.tsx`~~ | _(Deleted — replaced by DeckGrid)_ | Removed |
| ~~`AgentOverlay.tsx`~~ | _(Deleted — replaced by DeckGrid)_ | Removed |
| `PlaybackControls.tsx` | shadcn Button + Slider — play/pause, skip ±10 (auto-pause), reset, speed, scrub | Done |
| `StressChart.tsx` | Recharts LineChart in PanelCard — stress timeline, playhead, click-to-seek | Done |
| `PatchInspector.tsx` | Always-mounted Card with animated expand/collapse (grid-template-rows transitions), shows patch coords, landuse, comfort levels, crossing attrs | Done |
| `PanelCard.tsx` | Shared Card+Header+Title+Content wrapper + `InfoRow` key-value display | Done |
| `ComfortTimeline.tsx` | Config, tooltip, main layout — delegates bars to ComfortBar/BooleanBar | Done |
| `ComfortBar.tsx` | Single comfort blob bar (SVG, Catmull-Rom spline via svg-utils) | Done |
| `BooleanBar.tsx` | Single boolean crossing bar (SVG, contiguous true segments) | Done |
| `BarShell.tsx` | Shared bar layout: icon label + SVG viewBox + centerline + hover crosshair | Done |

### Routes & Navigation

| File | Purpose | Status |
|------|---------|--------|
| `routes/simulation.tsx` | `/simulation` route composing `SimulationPage` | Done |
| `routes/index.tsx` | Landing page with description + "Launch Simulation" link | Done |
| `routes/__root.tsx` | Root layout — dark class on `<html>`, title "Manhattan Stress ABM" | Done |
| `components/layout/Sidebar.tsx` | Persistent collapsible sidebar (desktop) + Sheet overlay (mobile), theme toggle, localStorage state | Done |
| ~~`components/Header.tsx`~~ | _(Deleted — replaced by Sidebar.tsx)_ | Removed |

### Config & Styles

| File | Change | Status |
|------|--------|--------|
| `tsconfig.json` | Path alias `@/*` → `#/*` | Done |
| `styles.css` | shadcn theme variables (dark/light) + simulation-specific vars (`--chart-accent`, `--stress-*`) | Done |
| `vitest.config.ts` | Isolated test config (avoids TanStack Start plugin conflicts) | Done |
| `package.json` | Added `recharts@^3.7.0`, `lucide-react`, shadcn deps, Deck.gl (`@deck.gl/core`, `@deck.gl/react`, `@deck.gl/layers`, `@deck.gl/mapbox`), `maplibre-gl`, `react-map-gl` | Done |
| `components.json` | shadcn/ui config (New York style, neutral base) | Done |
| `lib/svg-utils.ts` | `catmullRomToBezierPath()`, `buildBlobPath()` — pure SVG path utilities | Done |

---

## Verified Behaviors

- Agent follows exact 15-phase route: (-5,-18) → ... → (-11,-10)
- Stress decision trees match NetLogo 1:1 (perceived safety Q1-Q7 with building shadow at Q5, comfort thresholds)
- Hold timer: stress/relief apply immediately with 3-tick hold; baseline only after timer expires
- `check-farside-traffic` auto-updates at crossings 9 and 10 (clear_visibility=False)
- Environment data (V1 + V2) matches NetLogo `setup-environment-from-data` and `setup-environment-from-data-v2` line-by-line
- Execution order matches NetLogo: defaults → landuse zones → path → roof → landuse defaults → env data V1 → env data V2
- Roof/road overlap at (-13,24) and (-12,24): roof overwrites local road (same as NetLogo)
- PatchInspector shows full properties for path patches and non-neutral landuse patches
- Comfort timeline bars show 4 metrics along route with smooth Catmull-Rom blob shapes, shared hover tooltip, crosshair, and click-to-seek
- Visited path segments turn teal as agent traverses the route (red = upcoming, teal = visited)

---

## Known Quirks (Matching NetLogo, Not Bugs)

1. **Crossing 10 (x=1, y=12-13):** These patches are NOT in a local road landuse zone (the y=12-13 road only runs x=12-30). Environment data sets crossing properties, but `isAtCrossing()` returns false since landuse is "neutral". Comfort-state is used instead. Same behavior as NetLogo.

2. **V2 Crossing 4 (y=24, x=-13 to -12):** Roof overlay overwrites local road landuse, so these patches have landuse="roof". Crossing properties are set but won't trigger crossing logic. Same as NetLogo.

3. **Crossing 5 x=28:** x=28 is not in collector road 2 range (x=24-27), so landuse is "neutral" there. Crossing properties set but crossing logic won't trigger for that single patch. Same as NetLogo.

4. **`isSidewalk` on non-path patches:** Only path patches touched by environment data get `isSidewalk` set. All other patches retain the default `false`.

---

## Changelog

### 2026-03-05 — 3D Extruded Buildings via OpenFreeMap

- **3D buildings** added to MapLibre renderer using OpenFreeMap vector tiles (free, OSM-derived building data)
- **`fill-extrusion` layer:** Buildings extrude from zoom 15→16 using `render_height` / `render_min_height` from OSM
- **Theme-aware colors:** Dark mode `#2a2a2a`, light mode `#d4d4d4`, 70% opacity
- **Style swap handling:** Persistent `styledata` listener re-adds buildings after MapLibre wipes custom layers on theme switch. Only adds when source is missing (no flicker).
- **No new dependencies:** Uses MapLibre's built-in `fill-extrusion` layer type + free OpenFreeMap tiles
- **Files changed:** `DeckGrid.tsx` (~55 lines added)

### 2026-03-04 — Real-World Route + Geo-Coordinate Renderer

- **Deck.gl + MapLibre renderer** replaces Canvas+SVG, renders on real Manhattan map tiles
- **Real-world route from OSM:** 6 waypoints traced from actual intersection coordinates (W 3rd & LaGuardia → Mercer → E 8th → University Pl → Washington Sq South)
- **Affine geo-coordinate transform:** Fitted to WSP OSM boundary (4-corner least-squares, 0.3m error)
- **Route simulation:** 200 ticks, agent positions interpolated proportionally to segment distance
- **Agent animation:** Lerp interpolation via requestAnimationFrame with smoothstep easing, 12-position fading trail
- **View controls:** Zoom in/out, pitch up/down (0–60°), rotate (15° steps), reset. Right-click drag for pitch/rotate.
- **CartoCDN free tiles:** Dark Matter (dark) ↔ Positron (light), no API key needed
- **Grid overlay removed:** Old 61x51 grid no longer rendered. SimulationPage simplified to route agent + playback controls + agent info panel.
- **New files:** `geo-coords.ts`, `patch-colors.ts`, `route-geo.ts`, `useRouteSimulation.ts`, `useDeckLayers.ts`, `DeckGrid.tsx`
- **Deleted files:** `GridCanvas.tsx`, `AgentOverlay.tsx`, `useGridRenderer.ts`
- **Dependencies added:** `@deck.gl/core`, `@deck.gl/react`, `@deck.gl/layers`, `@deck.gl/mapbox`, `maplibre-gl`, `react-map-gl`

### 2026-03-04 — Skip ±10 Tick Buttons with Auto-Pause

- **Replaced single-step (±1)** with skip ±10 on SkipBack/SkipForward buttons, clamped to `[0, maxTick]`
- **Auto-pause on skip:** Both skip buttons always pause playback via dedicated `pause` callback in `usePlayback`
- **Removed `onStepForward`/`onStepBackward` props** from `PlaybackControls`; removed unused `stepBackward` destructuring from `SimulationPage`
- **Files changed:** `usePlayback.ts` (+`pause` callback), `PlaybackControls.tsx` (skip logic), `SimulationPage.tsx` (wiring cleanup)

### 2026-03-04 — Initial Implementation

- Implemented full 8-phase plan: types, grid, path, environment data (V1+V2), movement, stress, engine, hooks, components, routes
- Pre-computed simulation (~238 ticks, deterministic, single agent)
- Canvas + SVG layered renderer with zoom/pan
- Recharts stress-over-time chart with playhead + click-to-seek
- Full playback controls (play/pause, step fwd/back, reset, speed slider, scrub bar)
- Patch inspector (hover/click to see properties)
- Dark/light theme toggle
- Landing page + `/simulation` route

### 2026-03-04 — Bugfix: Infinite re-render loop

- **Problem:** `GridCanvas` used `useEffect` + callback props to sync internal state (cellSize, zoom) up to parent, causing infinite render loop.
- **Fix:** Lifted `useGridRenderer()` hook into `SimulationPage`. `GridCanvas` now receives all values as props.

### 2026-03-04 — Bugfix: PatchInspector hiding sidewalk properties

- **Problem:** `patch.landuse !== 'neutral'` condition hid all comfort/crossing values for sidewalk patches (which have landuse="neutral").
- **Fix:** Changed to `patch.isPath || patch.landuse !== 'neutral'`. Path patches and non-neutral patches show full properties.

### 2026-03-04 — Extensibility: Loosened helper type signatures

- **Change:** `setComfortRange` and `setCrossingRange` in both environment-data files: `Partial<Pick<Patch, ...>>` → `Partial<Patch>`.
- **Why:** Adding new Patch fields no longer requires updating helper type signatures.

### 2026-03-04 — shadcn/ui Component Migration

- **Scope:** Replaced all hand-rolled buttons, cards, sliders, and sidebar with shadcn/ui primitives. Eliminated 6 custom CSS variables that duplicated shadcn tokens.
- **Components migrated:**
  - `ThemeToggle` → shadcn `Button` (ghost, icon)
  - `PatchInspector` → shadcn `Card` via shared `PanelCard` wrapper
  - `StressChart` → `PanelCard` wrapper, removed `isDark` prop (uses CSS vars directly)
  - `PlaybackControls` → shadcn `Button` + `Slider` + `Card`, deleted `ControlButton` helper
  - `SimulationPage` → `Card` for grid container, `PanelCard`+`InfoRow` for agent info, Tailwind theme classes
  - `Header` → shadcn `Sheet` (left side) + `Button`, replaces manual translate-x sidebar
  - `index.tsx` → shadcn `Button` (lg, asChild) for CTA
- **Shared components added:** `PanelCard` (Card+Header+Title+Content shell) and `InfoRow` (label-value grid row) in `src/components/simulation/PanelCard.tsx`
- **Domain utility added:** `getStressLabel()` in `types.ts` alongside existing `getStressColor()`
- **CSS cleanup:** Removed `--bg-primary`, `--bg-secondary`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--border-color` from both `:root` and `html.light`. Kept simulation-specific: `--chart-accent`, `--stress-high`, `--stress-baseline`, `--stress-relief`.
- **Simplify pass:** Removed unnecessary `cn()` wrapper, deduplicated Card shell (3x → `PanelCard`), deduplicated `Row` component (2x → `InfoRow`), deduplicated stress label mapping (2x → `getStressLabel`), fixed inconsistent `boolStr` usage.

### 2026-03-04 — Building Shadow Update

- **Source:** Updated NetLogo model (`manhattan_stress_abm_building_shadow_update.nlogo`) + `CHANGELOG_building_shadow_update.md`
- **Patch interface changes:**
  - Added `isSidewalk: boolean` — explicitly marks path patches as sidewalk or crossing
  - Added `highBuildingShadow: boolean` — >=60% building shadow coverage at crossings
  - Removed `hasSidewalk` (replaced by `isSidewalk`), `comfortTreeLevel`, `comfortSkyLevel` (unused)
- **Perceived safety flowchart updated (Q5→Q7):**
  - New Q5: `highBuildingShadow = true → baseline` (shadow provides safety on big roads)
  - Old Q5 (median) → Q6, old Q6 (complex) → Q7
- **Environment data (V1 + V2):**
  - Every sidewalk block now sets `isSidewalk: true` + clears all crossing vars
  - Every crossing block now sets `isSidewalk: false` + clears all comfort vars to 0 + sets `highBuildingShadow`
  - `highBuildingShadow` values assigned per satellite image analysis (6 true, 14 false across 20 crossings)
- **V2 range changes:**
  - V2 Sidewalk 4: y=9-13 → y=9-16 (extended)
  - V2 Crossing 2: y=14-15 → y=17-18 (moved to local road band)
  - V2 Sidewalk 5: y=16-21 → y=19-21 (shortened)
  - V2 Sidewalk 5 crowd override: patch (-11,17) → (-11,20)
- **Grid:** Removed `y=14-15, x=-15 to -8` local road zone (not in updated NetLogo)
- **PatchInspector:** Shows `isSidewalk` and `highBuildingShadow`, removed `comfortSkyLevel`

### 2026-03-04 — Comfort Timeline Bars

- **New component:** `ComfortTimeline.tsx` — 4 horizontal SVG blob bars (Noise, Sun, Air, Crowd) placed below playback controls in left column
- **Visual:** Catmull-Rom spline smoothing for organic blob shapes, height proportional to comfort value (1-5 scale), centered on bar midline
- **Colors:** Noise=purple, Sun=amber, Air=sky blue, Crowd=rose
- **Interaction:** Shared hover tooltip (fixed-positioned) shows all 4 values with qualitative labels, vertical crosshair across all bars, click-to-seek
- **Icons:** Lucide React icons (Volume2, Sun, Wind, Users) replacing emoji stickers
- **Data:** `comfortHistory` memoized array in `useSimulation` — looks up patch comfort levels at agent position per tick
- **Dependency added:** `lucide-react@0.577.0`

### 2026-03-04 — Dark Theme + UI Polish

- **Dark theme:** Switched from purple-tinted Catppuccin palette to shadcn default neutral/zinc (`oklch` values). Card background slightly lighter than page background for visual separation.
- **Grid colors:** Updated dark mode patch colors to neutral grays (`#171717` default, `#525252` roads, `#0a0a0a` roof)
- **Stress badge:** Changed from saturated solid background + white text to soft tinted background (15% color-mix) + colored text, easier on eyes in dark mode

### 2026-03-04 — Persistent Collapsible Sidebar

- **New component:** `Sidebar.tsx` replaces `Header.tsx`
- **Desktop (>=1024px):** Persistent left sidebar, toggles between collapsed (60px, icons only) and expanded (200px, icons + labels). Collapsed by default for first-time visitors. State persisted in localStorage.
- **Collapsed hover behavior:** Logo area swaps to expand icon on hover, acting as the expand trigger
- **Mobile (<1024px):** Sheet overlay with hamburger button (unchanged UX)
- **Theme toggle** moved from SimulationPage header to sidebar bottom. `useTheme` refactored: `useTheme()` (read-write, Sidebar only) + `useIsDark()` (read-only, synced via custom event)
- **Canvas resize fix:** Added `resizeKey` counter in `useGridRenderer` that increments on every `ResizeObserver` callback. `GridCanvas` draw effect depends on it, ensuring redraws after sidebar transitions. Spacer div dispatches `window.resize` on `transitionend`.
- **Root layout:** `__root.tsx` uses flex layout with Sidebar + main content area

### 2026-03-04 — Boolean Crossing Bars in Comfort Timeline

- **6 boolean bars** added below comfort blobs in `ComfortTimeline.tsx`: High Traffic, Big Road, Bld. Shadow, Trf. Light, Median, Complex
- Thin (14px) flat rectangular segments for contiguous true ranges, separated by a border
- Tooltip extended: active booleans shown in a "Crossing" section when hovered
- `ComfortDataPoint` extended with 6 boolean fields from patch lookup

### 2026-03-04 — Stress Chart Tooltip Fix

- Added `labelFormatter` to Recharts Tooltip to prefix tick number with "Tick", matching comfort timeline tooltip

### 2026-03-04 — PatchInspector Animated Transitions + Scrub/Comfort Bar Alignment

- **PatchInspector animated expand/collapse:** Replaced hard conditional swap (null↔data) with always-mounted Card using CSS `grid-template-rows: 0fr/1fr` transitions. Three smooth animations: placeholder↔details swap, extra detail rows expand/collapse, content fade in/out. Uses `useRef` to preserve last patch during shrink-out animation. No new dependencies — pure CSS transitions (200ms).
- **Scrub bar ↔ comfort bar alignment:** Matched horizontal alignment between PlaybackControls scrub bar and ComfortTimeline comfort bars so tick positions are 1:1.
  - PlaybackControls: replaced left/right tick labels with single `{tick}/{maxTick}` label using same `w-[60px] sm:w-[70px]` spacer as comfort bar labels. Removed right-side maxTick label.
  - ComfortBar/BooleanBar: added 8px virtual padding on each side via `viewBox` offset (`-8 0 ${barWidth+16} ${height}`) to match Radix Slider thumb inset. Centerlines extended to full viewBox width.
  - useComfortTimeline: mouse-to-tick calculation adjusted to account for viewBox inset fraction.

### 2026-03-04 — CLAUDE.md Compliance Refactor (Round 4)

- **Type promotion:** Moved `MetricConfig`, `BooleanKey`, `BooleanMetricConfig` from `ComfortTimeline.tsx` to `src/types/simulation.ts` (cross-domain types imported by ComfortBar + BooleanBar).
- **Dead export removed:** Deleted unused `MAX_X` constant from `lib/simulation/types.ts`.
- **Import fix:** Changed `router.tsx` relative import `'./routeTree.gen'` → `'#/routeTree.gen'`.
- **Bar deduplication:** Extracted shared bar logic into `useBarMetrics` hook (maxTick, progressX, hoverX calculations) and `BarShell` component (icon label + SVG viewBox + centerline + hover crosshair). `ComfortBar` and `BooleanBar` now compose these shared pieces instead of duplicating them.

### 2026-03-04 — CLAUDE.md Compliance Refactor (Round 3)

- **Sidebar moved:** `src/components/Sidebar.tsx` → `src/components/layout/Sidebar.tsx` per folder organization rule ("Layout components: `src/components/layout/`"). Updated import in `__root.tsx`.
- **Removed re-export:** Deleted `export { buildBlobPath }` from `ComfortTimeline.tsx` (was a barrel-style re-export; `ComfortBar` already imports directly from `#/lib/svg-utils`). Also removed the unused `buildBlobPath` import.
- **Made internal functions private:** `isAtCrossing()`, `perceivedSafetyState()`, `comfortState()` in `stress.ts` changed from `export function` to `function` — only used internally by `updateStress()`.

### 2026-03-04 — CLAUDE.md Compliance Refactor (Round 2)

- **Type promotion:** Moved `ComfortDataPoint` from `useSimulation.ts` to `src/types/simulation.ts` (cross-domain type used by hooks + 3 component files). `useSimulation` re-exports for backward compat.
- **Hook extraction:** Moved inline `useCollapsed()` from `Sidebar.tsx` to `src/hooks/useSidebarCollapsed.ts`.
- **Responsive grid fixes:** Changed `grid-cols-2` → `grid-cols-1 sm:grid-cols-2` in `PatchInspector.tsx` and `SimulationPage.tsx` Agent info card.
- **Mobile label widths:** Changed `w-[70px]` → `w-[60px] sm:w-[70px]` in `ComfortBar.tsx` and `BooleanBar.tsx`.
- **Playback responsive tweaks:** Scrub labels `min-w-[3rem]` → `min-w-[2.5rem] sm:min-w-[3rem]`, speed slider `w-20 md:w-28` → `w-16 sm:w-20 md:w-28`.

### 2026-03-04 — CLAUDE.md Compliance Refactor

- **ComfortTimeline.tsx** (431→151 lines): Extracted `ComfortBar` and `BooleanBar` to separate component files. Extracted SVG path utilities (`catmullRomToBezierPath`, `buildBlobPath`) to `src/lib/svg-utils.ts`. Extracted hover/tooltip/barWidth state to `useComfortTimeline` hook. Fixed hardcoded `barWidth=600` — now dynamically measured via `ResizeObserver` for mobile responsiveness.
- **Environment data dedup:** Extracted shared `sidewalkClear` and `crossingClear` constants from `environment-data.ts` and `environment-data-v2.ts` into `environment-constants.ts`.
- **Dead code removal:** Deleted unused `Header.tsx` (replaced by Sidebar) and `ThemeToggle.tsx` (theme toggle in Sidebar).

### 2026-03-04 — Visited Path Coloring + Sidebar Reorder

- **Visited path:** Path patches turn from red to teal (`#2dd4bf`/`#14b8a6`) as the agent walks over them. Tracked via a `Set<string>` of `"x,y"` keys derived from pre-computed agent positions.
- **Files changed:** `grid.ts` (`getColorForPatch` gains `visited` param), `useSimulation.ts` (adds `agentPositionKeys` + `visitedPatches`), `GridCanvas.tsx` (accepts + uses `visitedPatches`), `SimulationPage.tsx` (wiring)
- **Sidebar reorder:** Swapped Agent info card and PatchInspector — Agent is now above, variable-height PatchInspector sits at the bottom

---

## Planned / Future Work

> Items below are anticipated based on the user's stated intent to add more features and parameters. Prioritize and scope as requirements become clear.

### Near-term (model enhancements)

- [ ] **New patch properties** — When new fields are added to the NetLogo model:
  - Add field to `Patch` interface in `types.ts`
  - Set default in `createDefaultPatch()` in `grid.ts`
  - Add overrides in `environment-data.ts` / `environment-data-v2.ts` (helpers already accept `Partial<Patch>`)
  - Display in `PatchInspector.tsx`
  - If stress-relevant, update `comfortState()` or `perceivedSafetyState()` in `stress.ts`

- [ ] **New stress decision branches** — If the comfort or perceived-safety logic is extended (new questions, new thresholds), update `stress.ts`.

- [ ] **New landuse types** — If new zones are added: update `Landuse` union, `CROSSING_LANDUSES` if road-type, `applyLanduseZones()`, `applyLanduseDefaults()`, `getColorForPatch()`.

### Renderer Polish — Exploration Paths

> Goal: Make the simulator screen look more polished and professional. Evaluating multiple approaches before committing. Current renderer draws flat solid-color rectangles on HTML Canvas + SVG agent overlay.
>
> **Branching pattern:** Each path is explored on its own branch off `main`. Compare results, then merge the winner.
> - Path 1 → `feat/renderer-canvas-polish`
> - Path 2 → `feat/renderer-pixijs`
> - Path 3 → `feat/renderer-deckgl`
> - Path 4 → `feat/renderer-threejs`

#### Path 1: Polish existing Canvas 2D (Low effort, moderate ceiling)

- [ ] Keep `<canvas>` but improve the drawing pass
- Rounded corners on road/building patches (clip paths or manual arc drawing)
- Subtle gradients/shadows — buildings get inner shadow, roads get lighter center stripe
- Grid lines — faint borders between patches for visual structure
- Better color palette — softer, map-like colors (muted grays, warm tones, textured greens)
- Agent glow/trail — radial gradient around agent, fading trail of recent positions
- Smooth animation — interpolate agent position between ticks via `requestAnimationFrame`
- **Ceiling:** Clean indie game / polished data viz. Still fundamentally a colored grid.
- **Status:** Not started

#### Path 2: PixiJS (Medium effort, high ceiling) — Recommended

- [ ] Replace Canvas 2D with [PixiJS](https://pixijs.com/) (GPU-accelerated 2D). React integration via `@pixi/react`.
- Sprite-based patches — small textures for roads, buildings, parks, sidewalks instead of flat fills
- GPU filters — bloom, drop shadow, blur natively
- Smooth zoom/pan — built-in camera with easing
- Agent animation — sprite sheets, particle trail effects, smooth interpolation
- Post-processing — vignette, color grading (warmer in parks, cooler in shadows)
- **Ceiling:** Polished simulation game aesthetic (Mini Metro / Mini Motorways). Very high visual quality.
- **Tradeoff:** New dependency (~200KB), learning curve, but 2D mental model stays the same.
- **Status:** Not started

#### Path 3: Deck.gl / Map overlay (Medium effort, very polished for geo data) — IMPLEMENTED

- [x] Use [Deck.gl](https://deck.gl/) to render grid as geospatial layer on real Manhattan map tiles
- Grid patches → `PolygonLayer` + `SolidPolygonLayer` (extruded buildings) with geo projection
- Agent → `ScatterplotLayer` with lerp animation + trail
- Built-in smooth transitions, picking (hover/click), camera controls
- MapLibre basemap with CartoCDN Dark Matter / Positron tiles
- **Status:** Done — `feat/renderer-deckgl` branch

#### Path 4: Three.js 2D / Isometric (High effort, highest ceiling)

- [ ] Use Three.js with orthographic camera for 2.5D or isometric look
- Patches as textured planes with slight elevation (buildings taller than roads)
- Real-time lighting/shadows matching `highBuildingShadow` data
- Agent as 3D model or animated sprite
- Camera transitions, depth of field
- **Ceiling:** SimCity / Cities Skylines lite. Stunning but significant effort.
- **Status:** Not started

---

### UI improvements

- [ ] **Responsive testing** — Verify mobile viewport layout works
- [ ] **Keyboard shortcuts** — Space for play/pause, arrow keys for step
- [ ] **Legend** — Color legend for the grid (road, park, path, roof, neutral)
- [x] **Tooltip on chart** — Comfort timeline has shared hover tooltip showing all 4 metrics with qualitative labels
- [ ] **URL state** — Persist tick/speed in URL query params for shareable links
- [ ] **Performance** — Canvas rendering could skip unchanged frames during playback

### Infrastructure

- [ ] **Biome** — Linting and formatting (referenced in CLAUDE.md but not yet configured)
- [ ] **Lefthook** — Git hooks for pre-commit lint + typecheck
- [ ] **GitHub Actions** — CI pipeline
- [ ] **More tests** — Component smoke tests (jsdom), stress decision tree unit tests, movement edge cases
- [ ] **Data-driven environment setup** — `environment-data.ts` (210 lines) and `environment-data-v2.ts` (178 lines) are structurally identical procedural scripts (50+ `setGridRange`/`setPatchProps` calls each). Could be refactored into a declarative config array + single `applyEnvironmentData(grid, phases)` applicator (~130 LOC savings). **Tradeoff:** current code maps 1:1 to NetLogo `setup-environment-from-data` / `setup-environment-from-data-v2` procedures, making verification straightforward. Worth doing if more phases (V3+) are added; otherwise the risk of breaking verified data outweighs the savings.
