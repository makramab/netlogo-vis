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

  // Crossing features
  hasSidewalk: boolean
  median: boolean
  hasTrafficLight: boolean
  complexCrossing: boolean

  // Binary attributes
  highTraffic: boolean
  bigRoad: boolean

  // Comfort levels (1-5)
  comfortNoiseLevel: number
  comfortSunExposureLevel: number
  comfortAirLevel: number
  comfortCrowdLevel: number
  comfortTreeLevel: number
  comfortSkyLevel: number
}

export interface Agent {
  x: number
  y: number
  heading: number
  phase: number
  stress: number // 0=relief, 1=baseline, 2=stress
  stressLevel: StressLevel
  stressTimer: number
  checkFarsideTraffic: number // 0 or 1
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
  if (stress === 0) return 'Relief'
  if (stress === 1) return 'Baseline'
  return 'Stress'
}

export function getStressColor(stressLevel: StressLevel): string {
  if (stressLevel === 'stress') return 'var(--stress-high)'
  if (stressLevel === 'relief') return 'var(--stress-relief)'
  return 'var(--stress-baseline)'
}

// Grid dimensions matching NetLogo world: -30 to 30 x, -25 to 25 y = 61x51
export const GRID_WIDTH = 61
export const GRID_HEIGHT = 51
export const MIN_X = -30
export const MAX_X = 30
export const MIN_Y = -25
export const MAX_Y = 25
