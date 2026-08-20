import type { Patch } from '#/lib/simulation/types'

/** Shared props to clear crossing variables on sidewalk patches. */
export const sidewalkClear: Partial<Patch> = {
  isSidewalk: true,
  highTraffic: false, bigRoad: false, hasTrafficLight: false,
  median: false, complexCrossing: false, highBuildingShadow: false,
  noFarsideVisibility: false,
}

/**
 * Shared props to clear sidewalk-only comfort variables on crossing patches.
 * comfortNoiseLevel is intentionally left alone — the paper's crossing risk
 * formula (§2.3.7) uses noise as one of its weighted terms, so crossings need
 * a real noise value rather than a forced zero.
 */
export const crossingClear: Partial<Patch> = {
  isSidewalk: false,
  comfortSunExposureLevel: 0, comfortAirLevel: 0, comfortCrowdLevel: 0,
  noFarsideVisibility: false,
}
