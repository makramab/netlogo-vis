import type { Patch } from '#/lib/simulation/types'
import { setGridRange, setPatchProps } from '#/lib/simulation/grid'

/**
 * Translates NetLogo `setup-environment-from-data-v2` (phases 8-15).
 * 11 sidewalks + 8 crossings from video 2 analysis.
 */
export function applyEnvironmentDataV2(grid: Patch[][]) {
  // V2 SIDEWALK 1: park area (-9,-9)→(-9,-4)→(-2,-4)
  setGridRange(grid,
    (x, y) => (x === -9 && y >= -9 && y <= -4) || (y === -4 && x >= -8 && x <= -2),
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -9, -8, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -6, -4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -5, -4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -4, -4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -3, -4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -2, -4, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -9, -5, { comfortAirLevel: 2 })
  setPatchProps(grid, -6, -4, { comfortAirLevel: 2 })
  setPatchProps(grid, -3, -4, { comfortAirLevel: 2 })
  setPatchProps(grid, -2, -4, { comfortAirLevel: 2 })

  // V2 CROSSING 1: (-2,-3) to (-2,-2)
  setGridRange(grid,
    (x, y) => x === -2 && y >= -3 && y <= -2,
    { highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 2: x=-2, y=-1 to y=8
  setGridRange(grid,
    (x, y) => x === -2 && y >= -1 && y <= 8,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => x === -2 && y >= -1 && y <= 1,
    { comfortCrowdLevel: 3 },
  )
  setGridRange(grid,
    (x, y) => x === -2 && y >= 6 && y <= 8,
    { comfortAirLevel: 2 },
  )

  // V2 SIDEWALK 3: y=8, x=-3 to x=-11
  setGridRange(grid,
    (x, y) => y === 8 && x >= -11 && x <= -3,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => y === 8 && x >= -7 && x <= -5,
    { comfortCrowdLevel: 1 },
  )
  setPatchProps(grid, -9, 8, { comfortAirLevel: 2 })

  // V2 SIDEWALK 4: x=-11, y=9 to y=13
  setGridRange(grid,
    (x, y) => x === -11 && y >= 9 && y <= 13,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V2 CROSSING 2: (-11,14) to (-11,15)
  setGridRange(grid,
    (x, y) => x === -11 && y >= 14 && y <= 15,
    { highTraffic: false, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 5: x=-11, y=16 to y=21
  setGridRange(grid,
    (x, y) => x === -11 && y >= 16 && y <= 21,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -11, 17, { comfortCrowdLevel: 3 })

  // V2 CROSSING 3: (-11,22) to (-11,23)
  setGridRange(grid,
    (x, y) => x === -11 && y >= 22 && y <= 23,
    { highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // Transition patch (-11,24): low sun
  setPatchProps(grid, -11, 24, { comfortSunExposureLevel: 1, comfortAirLevel: 1, comfortCrowdLevel: 2 })

  // V2 CROSSING 4: y=24, x=-13 to x=-12
  setGridRange(grid,
    (x, y) => y === 24 && x >= -13 && x <= -12,
    { highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 6: y=24, x=-14 to x=-22
  setGridRange(grid,
    (x, y) => y === 24 && x >= -19 && x <= -14,
    { comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -14, 24, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -20, 24, { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 })
  setPatchProps(grid, -21, 24, { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 })
  setPatchProps(grid, -22, 24, { comfortSunExposureLevel: 1, comfortAirLevel: 1, comfortCrowdLevel: 2 })

  // V2 CROSSING 5: (-22,23) to (-22,22)
  setGridRange(grid,
    (x, y) => x === -22 && y >= 22 && y <= 23,
    { highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 7: x=-22, y=19 to y=21
  setGridRange(grid,
    (x, y) => x === -22 && y >= 19 && y <= 21,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -22, 21, { comfortSunExposureLevel: 1, comfortCrowdLevel: 3 })

  // V2 CROSSING 6: (-22,18) to (-22,17)
  setGridRange(grid,
    (x, y) => x === -22 && y >= 17 && y <= 18,
    { highTraffic: false, bigRoad: true, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 8: x=-22, y=-1 to y=16
  setGridRange(grid,
    (x, y) => x === -22 && y >= -1 && y <= 16,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setGridRange(grid,
    (x, y) => x === -22 && y >= 7 && y <= 10,
    { comfortCrowdLevel: 3 },
  )
  setGridRange(grid,
    (x, y) => x === -22 && y >= 1 && y <= 3,
    { comfortCrowdLevel: 3 },
  )

  // V2 CROSSING 7: (-22,-2) to (-22,-3)
  setGridRange(grid,
    (x, y) => x === -22 && y >= -3 && y <= -2,
    { highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false },
  )

  // V2 SIDEWALK 9: x=-22, y=-4 to y=-6
  setGridRange(grid,
    (x, y) => x === -22 && y >= -6 && y <= -4,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 3 },
  )

  // V2 CROSSING 8: (-22,-7)
  setPatchProps(grid, -22, -7, {
    highTraffic: false, bigRoad: false, hasTrafficLight: true, median: false, complexCrossing: false,
  } as Partial<Patch>)

  // V2 SIDEWALK 10: x=-22, y=-8 to y=-10
  setGridRange(grid,
    (x, y) => x === -22 && y >= -10 && y <= -8,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -22, -10, { comfortAirLevel: 2, comfortCrowdLevel: 3 })

  // V2 SIDEWALK 11: y=-10, x=-21 to x=-11
  setGridRange(grid,
    (x, y) => y === -10 && x >= -21 && x <= -11,
    { comfortSunExposureLevel: 3, comfortAirLevel: 1, comfortCrowdLevel: 2 },
  )
  setPatchProps(grid, -20, -10, { comfortAirLevel: 3 })
  setPatchProps(grid, -14, -10, { comfortAirLevel: 3 })
  setPatchProps(grid, -19, -10, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -18, -10, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -16, -10, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -15, -10, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -13, -10, { comfortCrowdLevel: 3 })
  setPatchProps(grid, -12, -10, { comfortCrowdLevel: 1 })
}
