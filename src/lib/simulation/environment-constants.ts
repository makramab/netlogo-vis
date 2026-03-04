import type { Patch } from '#/lib/simulation/types'

/** Shared props to clear crossing variables on sidewalk patches. */
export const sidewalkClear: Partial<Patch> = {
  isSidewalk: true,
  highTraffic: false, bigRoad: false, hasTrafficLight: false,
  median: false, complexCrossing: false, highBuildingShadow: false,
}

/** Shared props to clear comfort variables on crossing patches. */
export const crossingClear: Partial<Patch> = {
  isSidewalk: false,
  comfortSunExposureLevel: 0, comfortAirLevel: 0,
  comfortCrowdLevel: 0, comfortNoiseLevel: 0,
}
