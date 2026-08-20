import type { Patch } from '#/lib/simulation/types'
import { setGridRange, setPatchProps } from '#/lib/simulation/grid'
import { sidewalkClear, crossingClear } from '#/lib/simulation/environment-constants'

/**
 * Translates manhattan_stress_abm_v2.nlogo's `setup-environment-from-data`
 * (V1 loop, phases 1-7). 15 sidewalks + 15 crossings from video 1 analysis.
 */
export function applyEnvironmentData(grid: Patch[][]) {
  // V1 SIDEWALK 1: y=0, x=1 to 6
  setGridRange(grid,
    (x, y) => y === 0 && x >= 1 && x <= 6,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, 1, 0, { comfortCrowdLevel: 1 })

  // V1 CROSSING 1: patch (7,0) — Mercer St
  setPatchProps(grid, 7, 0, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 2: y=0, x=8 to 11
  setGridRange(grid,
    (x, y) => y === 0 && x >= 8 && x <= 11,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // V1 CROSSING 2: patch (12,0) — Broadway
  setPatchProps(grid, 12, 0, {
    ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 3: y=0, x=13 to 17 — scaffolding shade at x=13-15
  setGridRange(grid,
    (x, y) => y === 0 && x >= 13 && x <= 17,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid, (x, y) => y === 0 && x >= 13 && x <= 15, { comfortSunExposureLevel: 1 })

  // V1 CROSSING 3: patch (17,1) — W 3rd St / Lafayette
  setPatchProps(grid, 17, 1, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 4: x=17, y=2 to 5
  setGridRange(grid,
    (x, y) => x === 17 && y >= 2 && y <= 5,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V1 CROSSING 4: patch (17,6) — W 4th St / Lafayette
  setPatchProps(grid, 17, 6, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 5: x=17, y=7 to 16 — scaffolding y=8-10, moderate crowd y=11-14, low odor at y=15 (Astor)
  setGridRange(grid,
    (x, y) => x === 17 && y >= 7 && y <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid, (x, y) => x === 17 && y >= 8 && y <= 10, { comfortSunExposureLevel: 1 })
  setGridRange(grid, (x, y) => x === 17 && y >= 11 && y <= 14, { comfortCrowdLevel: 3 })
  setPatchProps(grid, 17, 15, { comfortAirLevel: 2 })

  // V1 CROSSING 5: y=16, x=18 to 21 — Lafayette / Astor Place
  setGridRange(grid,
    (x, y) => y === 16 && x >= 18 && x <= 21,
    { ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: true, highBuildingShadow: false },
  )

  // V1 SIDEWALK 6: patch (21,17) — pedestrian plaza
  setPatchProps(grid, 21, 17, {
    ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3,
  })

  // V1 SIDEWALK 7: y=18, x=18 to 20
  setGridRange(grid,
    (x, y) => y === 18 && x >= 18 && x <= 20,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V1 CROSSING 8: patch (17,18) — Lafayette (westbound)
  setPatchProps(grid, 17, 18, {
    ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 8: y=18, x=13 to 16 — odor spike at (14,18)
  setGridRange(grid,
    (x, y) => y === 18 && x >= 13 && x <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, 14, 18, { comfortAirLevel: 3 })

  // V1 CROSSING 9: patch (12,18) — Broadway (westbound)
  setPatchProps(grid, 12, 18, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 9: y=18, x=8 to 11
  setGridRange(grid,
    (x, y) => y === 18 && x >= 8 && x <= 11,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // V1 CROSSING 10: patch (7,18) — Mercer St (westbound)
  setPatchProps(grid, 7, 18, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 10: y=18, x=5 to 6
  setGridRange(grid,
    (x, y) => y === 18 && x >= 5 && x <= 6,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 1 },
  )

  // V1 CROSSING 11: patch (5,17) — E 8th St / Greene
  setPatchProps(grid, 5, 17, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V1 SIDEWALK 11: x=5, y=14 to 16 — odor spike at (5,14)
  setGridRange(grid,
    (x, y) => x === 5 && y >= 14 && y <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 1 },
  )
  setPatchProps(grid, 5, 14, { comfortAirLevel: 3 })

  // V1 CROSSING 12: patch (5,13) — Waverly Pl / Greene (no signal)
  setPatchProps(grid, 5, 13, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 12: x=5, y=11 to 12
  setGridRange(grid,
    (x, y) => x === 5 && y >= 11 && y <= 12,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V1 CROSSING 13: patch (5,10) — Washington Pl / Greene (no signal)
  setPatchProps(grid, 5, 10, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 13: x=5, y=7 to 9 — low odor at (5,7)
  setGridRange(grid,
    (x, y) => x === 5 && y >= 7 && y <= 9,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, 5, 7, { comfortAirLevel: 2 })

  // V1 CROSSING 14: patch (5,6) — W 4th St / Greene (no signal)
  setPatchProps(grid, 5, 6, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 14: patch (5,5)
  setPatchProps(grid, 5, 5, {
    ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2,
  })

  // V1 CROSSING 15: patch (4,5) — Greene St / W 4th
  setPatchProps(grid, 4, 5, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V1 SIDEWALK 15: y=5, x=1 to 3 — food cart odor at x=1-2
  setGridRange(grid,
    (x, y) => y === 5 && x >= 1 && x <= 3,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )
  setGridRange(grid, (x, y) => y === 5 && x >= 1 && x <= 2, { comfortAirLevel: 2 })
}
