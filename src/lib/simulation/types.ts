import { RELIEF_THRESHOLD, STRESS_THRESHOLD } from '#/lib/simulation/calibrated-params'

export type StressLevel = 'stress' | 'baseline' | 'relief'

export type Landuse =
  | 'neutral'
  | 'arterial road'
  | 'collector road'
  | 'collector road 2'
  | 'local road'
  | 'park'
  | 'park-2'
  | 'roof'
  | 'mix use'
  | 'commercial'

export const CROSSING_LANDUSES: Landuse[] = [
  'local road',
  'collector road',
  'arterial road',
  'collector road 2',
]

export interface Patch {
  x: number
  y: number
  landuse: Landuse
  isPath: boolean
  isSidewalk: boolean

  // Crossing features
  highTraffic: boolean
  bigRoad: boolean
  highBuildingShadow: boolean
  median: boolean
  hasTrafficLight: boolean
  complexCrossing: boolean
  /**
   * True where a pedestrian cannot see oncoming traffic from the far side
   * (paper §2.3.7 crossing risk term). manhattan_stress_abm_v2.nlogo hardcodes
   * this to always-clear for every crossing, so it's never set true here —
   * kept as a field for structural fidelity to the formula, not because any
   * patch currently uses it.
   */
  noFarsideVisibility: boolean
  /** NetLogo `park-narrow?` — narrow park path segment, grants an extra sun-relief bonus (paper §2.3.7). */
  parkNarrow: boolean

  // Comfort levels (1-5)
  comfortNoiseLevel: number
  comfortSunExposureLevel: number
  comfortAirLevel: number
  comfortCrowdLevel: number
}

export interface Agent {
  x: number
  y: number
  heading: number
  phase: number
  stress: number // continuous, 0.0 (full relief) – 2.0 (full stress), neutral = 1.0
  stressLevel: StressLevel
  /** Running total of (stress - 1.0) each tick, used for the fatigue term (paper §2.3.7). */
  cumulativeStress: number
  ticksWalked: number
}

export interface SimulationSnapshot {
  tick: number
  agent: Agent
  grid: Patch[][]
}

export interface SimulationResult {
  snapshots: SimulationSnapshot[]
}

export function getStressLabel(stress: number): string {
  if (stress >= STRESS_THRESHOLD) return 'Stress'
  if (stress <= RELIEF_THRESHOLD) return 'Relief'
  return 'Baseline'
}

export function getStressColor(stressLevel: StressLevel): string {
  if (stressLevel === 'stress') return 'var(--stress-high)'
  if (stressLevel === 'relief') return 'var(--stress-relief)'
  return 'var(--stress-baseline)'
}

// Grid dimensions matching manhattan_stress_abm_v2.nlogo's world (route spans
// x: -23..21, y: 0..23), with a margin for rendering context.
export const GRID_WIDTH = 54
export const GRID_HEIGHT = 34
export const MIN_X = -28
export const MIN_Y = -5
export const MAX_Y = 28
