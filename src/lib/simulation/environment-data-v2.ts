import type { Patch } from '#/lib/simulation/types'
import { setGridRange, setPatchProps } from '#/lib/simulation/grid'
import { sidewalkClear, crossingClear } from '#/lib/simulation/environment-constants'

/**
 * Translates manhattan_stress_abm_v2.nlogo's `setup-environment-from-data-v2`
 * (V2 loop, phases 9-16). Video 2 analysis, through Washington Square Park,
 * University Pl, Washington Mews, 5th Ave, W 9th St, and 6th Ave.
 */
export function applyEnvironmentDataV2(grid: Patch[][]) {
  // V2 SIDEWALK 1: x=-3, y=7 to 12 — narrow park path
  setGridRange(grid,
    (x, y) => x === -3 && y >= 7 && y <= 12,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2, parkNarrow: true },
  )
  setPatchProps(grid, -3, 8, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -3, 10, { comfortAirLevel: 2 })

  // V2 short E jog: y=12, x=-2 to -1 — NE corner of WSP, treated as sidewalk
  setGridRange(grid,
    (x, y) => y === 12 && x >= -2 && x <= -1,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V2 CROSSING 1: patch (-1,13) — Waverly Pl crossing north
  setPatchProps(grid, -1, 13, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 2: x=-1, y=14 to 15 — Washington Mews area
  setGridRange(grid,
    (x, y) => x === -1 && y >= 14 && y <= 15,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // V2 Phase 4: W short — y=15, x=-7 to -2 — not a formal road, treated as sidewalk
  setGridRange(grid,
    (x, y) => y === 15 && x >= -7 && x <= -2,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // V2 SIDEWALK 3: patch (-7,16) — below E 8th
  setPatchProps(grid, -7, 16, {
    ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2,
  })

  // V2 CROSSING 2: patch (-7,17) — E 8th St / 5th Ave
  setPatchProps(grid, -7, 17, {
    ...crossingClear, highTraffic: false, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true,
  })

  // V2 SIDEWALK 4: x=-7, y=18 to 21 — between E 8th and W 9th
  setGridRange(grid,
    (x, y) => x === -7 && y >= 18 && y <= 21,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -7, 19, { comfortCrowdLevel: 3 })

  // V2 CROSSING 3: patch (-7,22) — W 9th St / 5th Ave
  setPatchProps(grid, -7, 22, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 5: patch (-7,23) — above W 9th
  setPatchProps(grid, -7, 23, {
    ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2,
  })

  // V2 CROSSING 4: patch (-8,23) — 5th Ave / W 9th, heading west
  setPatchProps(grid, -8, 23, {
    ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 6: y=23, x=-9 to -22 — long westbound, scaffolding shade x=-18 to -13
  setGridRange(grid,
    (x, y) => y === 23 && x >= -22 && x <= -9,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid, (x, y) => y === 23 && x >= -18 && x <= -13, { comfortSunExposureLevel: 1 })
  setPatchProps(grid, -15, 23, { comfortCrowdLevel: 3 })

  // V2 CROSSING 5: patch (-22,22) — W 9th St / 6th Ave — first crossing on 6th Ave
  setPatchProps(grid, -22, 22, {
    ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 7: x=-22, y=18 to 21 — between W 9th and E 8th
  setGridRange(grid,
    (x, y) => x === -22 && y >= 18 && y <= 21,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -22, 21, { comfortSunExposureLevel: 1, comfortCrowdLevel: 3 })

  // V2 CROSSING 6: patch (-22,17) — E 8th St / 6th Ave
  setPatchProps(grid, -22, 17, {
    ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 8: x=-22, y=8 to 16 — moderate crowd y=10-12
  setGridRange(grid,
    (x, y) => x === -22 && y >= 8 && y <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid, (x, y) => x === -22 && y >= 10 && y <= 12, { comfortCrowdLevel: 3 })

  // V2 CROSSING 7: patch (-22,13) — Waverly / 6th Ave — overwrites the sidewalk set above
  setPatchProps(grid, -22, 13, {
    ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false,
  })

  // V2 SIDEWALK 8 adjustment: patch (-22,7) — last S patch before E turn
  setPatchProps(grid, -22, 7, {
    ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2,
  })

  // V2 Phase 8: E back to start — y=7, x=-21 to -3 — odor from trash at (-15,7), moderate crowd x=-10 to -8
  setGridRange(grid,
    (x, y) => y === 7 && x >= -21 && x <= -3,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -15, 7, { comfortAirLevel: 3 })
  setGridRange(grid, (x, y) => y === 7 && x >= -10 && x <= -8, { comfortCrowdLevel: 3 })
}
