import type { Patch } from '#/lib/simulation/types'
import { setGridRange, setPatchProps } from '#/lib/simulation/grid'

/** Shared props to clear crossing variables on sidewalk patches. */
const sidewalkClear: Partial<Patch> = {
  isSidewalk: true,
  highTraffic: false, bigRoad: false, hasTrafficLight: false,
  median: false, complexCrossing: false, highBuildingShadow: false,
}

/** Shared props to clear comfort variables on crossing patches. */
const crossingClear: Partial<Patch> = {
  isSidewalk: false,
  comfortSunExposureLevel: 0, comfortAirLevel: 0,
  comfortCrowdLevel: 0, comfortNoiseLevel: 0,
}

/**
 * Translates NetLogo `setup-environment-from-data` (phases 1-7).
 * 12 sidewalks + 12 crossings from video analysis.
 */
export function applyEnvironmentData(grid: Patch[][]) {
  // SIDEWALK 1: y=-18, x=-5 to -2
  setGridRange(grid,
    (x, y) => y === -18 && x >= -5 && x <= -2,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -5, -18, { comfortCrowdLevel: 1 })
  setPatchProps(grid, -3, -18, { comfortCrowdLevel: 3 })

  // CROSSING 1: y=-18, x=-1 to 0 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => y === -18 && x >= -1 && x <= 0,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false },
  )

  // SIDEWALK 2: y=-18, x=1 to 10
  setGridRange(grid,
    (x, y) => y === -18 && x >= 1 && x <= 10,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // CROSSING 2: y=-18, x=11 to 14 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => y === -18 && x >= 11 && x <= 14,
    { ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 3: y=-18, x=15 to 23
  setGridRange(grid,
    (x, y) => y === -18 && x >= 15 && x <= 23,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => y === -18 && x >= 15 && x <= 17,
    { comfortSunExposureLevel: 1 },
  )
  setPatchProps(grid, 23, -18, { comfortCrowdLevel: 3 })

  // CROSSING 3: x=23, y=-17 to -16 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => x === 23 && y >= -17 && y <= -16,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false },
  )

  // SIDEWALK 4: x=23, y=-15 to -13
  setGridRange(grid,
    (x, y) => x === 23 && y >= -15 && y <= -13,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )
  setGridRange(grid,
    (x, y) => x === 23 && y >= -14 && y <= -13,
    { comfortCrowdLevel: 2 },
  )

  // CROSSING 4: x=23, y=-12 to -11 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => x === 23 && y >= -12 && y <= -11,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 5: x=23, y=-10 to 10
  setGridRange(grid,
    (x, y) => x === 23 && y >= -10 && y <= 10,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => x === 23 && y >= -8 && y <= -5,
    { comfortSunExposureLevel: 1 },
  )
  setPatchProps(grid, 23, -7, { comfortCrowdLevel: 1 })
  setGridRange(grid,
    (x, y) => x === 23 && y >= -6 && y <= -5,
    { comfortCrowdLevel: 3 },
  )
  setGridRange(grid,
    (x, y) => x === 23 && y >= -4 && y <= 0,
    { comfortCrowdLevel: 3 },
  )
  setPatchProps(grid, 23, -1, { comfortCrowdLevel: 2 })
  setPatchProps(grid, 23, 1, { comfortSunExposureLevel: 1, comfortAirLevel: 2, comfortCrowdLevel: 2 })
  setGridRange(grid,
    (x, y) => x === 23 && y >= 2 && y <= 4,
    { comfortSunExposureLevel: 1 },
  )
  setPatchProps(grid, 23, 4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, 23, 5, { comfortSunExposureLevel: 1, comfortCrowdLevel: 3 })

  // CROSSING 5: y=11, x=24 to 28 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => y === 11 && x >= 24 && x <= 28,
    { ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: true, highBuildingShadow: false },
  )

  // SIDEWALK 6: x=28, y=12 to 16
  setGridRange(grid,
    (x, y) => x === 28 && y >= 12 && y <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )
  setPatchProps(grid, 28, 12, { comfortAirLevel: 2 })

  // CROSSING 6: x=28, y=17 to 18 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => x === 28 && y >= 17 && y <= 18,
    { ...crossingClear, highTraffic: false, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: true, highBuildingShadow: false },
  )

  // CROSSING 7: y=19, x=24 to 27 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => y === 19 && x >= 24 && x <= 27,
    { ...crossingClear, highTraffic: true, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: true, highBuildingShadow: false },
  )

  // SIDEWALK 7: y=19, x=15 to 23
  setGridRange(grid,
    (x, y) => y === 19 && x >= 15 && x <= 23,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => y === 19 && x >= 20 && x <= 23,
    { comfortCrowdLevel: 3 },
  )
  setPatchProps(grid, 17, 19, { comfortCrowdLevel: 3 })

  // CROSSING 8: y=19, x=11 to 14 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => y === 19 && x >= 11 && x <= 14,
    { ...crossingClear, highTraffic: true, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 8: y=19, x=2 to 10
  setGridRange(grid,
    (x, y) => y === 19 && x >= 2 && x <= 10,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, 7, 19, { comfortCrowdLevel: 3 })
  setPatchProps(grid, 4, 19, { comfortCrowdLevel: 3 })
  setPatchProps(grid, 6, 19, { comfortAirLevel: 3 })

  // CROSSING 9: x=1, y=17 to 18 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => x === 1 && y >= 17 && y <= 18,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 9: x=1, y=14 to 16
  setGridRange(grid,
    (x, y) => x === 1 && y >= 14 && y <= 16,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, 1, 16, { comfortCrowdLevel: 1 })
  setPatchProps(grid, 1, 14, { comfortAirLevel: 3 })

  // CROSSING 10: x=1, y=12 to 13 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => x === 1 && y >= 12 && y <= 13,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 10: x=1, y=-1 to 11
  setGridRange(grid,
    (x, y) => x === 1 && y >= -1 && y <= 11,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )

  // CROSSING 11: x=1, y=-3 to -2 — highBuildingShadow: true
  setGridRange(grid,
    (x, y) => x === 1 && y >= -3 && y <= -2,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: false, median: false, complexCrossing: false, highBuildingShadow: true },
  )

  // SIDEWALK 11: x=1, y=-10 to -4
  setGridRange(grid,
    (x, y) => x === 1 && y >= -10 && y <= -4,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 1 },
  )
  setPatchProps(grid, 1, -7, { comfortAirLevel: 3 })
  setPatchProps(grid, 1, -9, { comfortAirLevel: 2 })

  // CROSSING 12: x=1, y=-12 to -11 — highBuildingShadow: false
  setGridRange(grid,
    (x, y) => x === 1 && y >= -12 && y <= -11,
    { ...crossingClear, highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false, highBuildingShadow: false },
  )

  // SIDEWALK 12: y=-13, x=-9 to 0
  setGridRange(grid,
    (x, y) => y === -13 && x >= -9 && x <= 0,
    { ...sidewalkClear, comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )
  setGridRange(grid,
    (x, y) => y === -13 && x >= -9 && x <= -6,
    { comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => y === -13 && x >= -3 && x <= 0,
    { comfortAirLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => y === -13 && x >= -7 && x <= -6,
    { comfortAirLevel: 2 },
  )
}
