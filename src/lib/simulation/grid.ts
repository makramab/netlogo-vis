import type { Patch } from '#/lib/simulation/types'
import { GRID_HEIGHT, GRID_WIDTH, MIN_X, MIN_Y } from '#/lib/simulation/types'

export function createDefaultPatch(x: number, y: number): Patch {
  return {
    x,
    y,
    landuse: 'neutral',
    isPath: false,
    hasSidewalk: false,
    median: false,
    hasTrafficLight: false,
    complexCrossing: false,
    highTraffic: false,
    bigRoad: false,
    comfortNoiseLevel: 3,
    comfortSunExposureLevel: 3,
    comfortAirLevel: 3,
    comfortCrowdLevel: 2,
    comfortTreeLevel: 0,
    comfortSkyLevel: 3,
  }
}

export function createGrid(): Patch[][] {
  const grid: Patch[][] = []
  for (let col = 0; col < GRID_WIDTH; col++) {
    grid[col] = []
    for (let row = 0; row < GRID_HEIGHT; row++) {
      const x = col + MIN_X
      const y = row + MIN_Y
      grid[col]![row] = createDefaultPatch(x, y)
    }
  }
  return grid
}

export function getPatch(grid: Patch[][], x: number, y: number): Patch | undefined {
  const col = x - MIN_X
  const row = y - MIN_Y
  if (col < 0 || col >= GRID_WIDTH || row < 0 || row >= GRID_HEIGHT) return undefined
  return grid[col]![row]
}

/** Apply partial props to all patches matching a filter. */
export function setGridRange(
  grid: Patch[][],
  filter: (x: number, y: number) => boolean,
  props: Partial<Patch>,
) {
  for (let col = 0; col < GRID_WIDTH; col++) {
    for (let row = 0; row < GRID_HEIGHT; row++) {
      const p = grid[col]![row]!
      if (filter(p.x, p.y)) Object.assign(p, props)
    }
  }
}

/** Apply partial props to a single patch by coordinate. */
export function setPatchProps(grid: Patch[][], x: number, y: number, props: Partial<Patch>) {
  const p = getPatch(grid, x, y)
  if (p) Object.assign(p, props)
}

export function applyLanduseZones(grid: Patch[][]) {
  // Collector roads: x in [11,14] or [-26,-23]
  setGridRange(grid,
    (x) => (x >= 11 && x <= 14) || (x >= -26 && x <= -23),
    { landuse: 'collector road' },
  )

  // Collector road 2: x in [24,27]
  setGridRange(grid,
    (x) => x >= 24 && x <= 27,
    { landuse: 'collector road 2' },
  )

  // Local roads
  setGridRange(grid,
    (x, y) =>
      (x >= -1 && x <= 0) ||
      (y >= 22 && y <= 23) ||
      (y >= 17 && y <= 18) ||
      (y >= -12 && y <= -11) ||
      (y >= -17 && y <= -16) ||
      (y >= -3 && y <= -2),
    { landuse: 'local road' },
  )

  // Local road at y=12-13, x=12-30
  setGridRange(grid,
    (x, y) => y >= 12 && y <= 13 && x >= 12 && x <= 30,
    { landuse: 'local road' },
  )

  // Local road at y=-7, x=-30 to -18
  setGridRange(grid,
    (x, y) => y === -7 && x >= -30 && x <= -18,
    { landuse: 'local road' },
  )

  // Local road at x=-13 to -12, y>=-1
  setGridRange(grid,
    (x, y) => x >= -13 && x <= -12 && y >= -1,
    { landuse: 'local road' },
  )

  // Local road at y=14-15, x=-15 to -8
  setGridRange(grid,
    (x, y) => y >= 14 && y <= 15 && x >= -15 && x <= -8,
    { landuse: 'local road' },
  )

  // Park
  setGridRange(grid,
    (x, y) => x >= -17 && x <= -6 && y >= -9 && y <= -4,
    { landuse: 'park' },
  )
}

export function applyLanduseDefaults(grid: Patch[][]) {
  for (let col = 0; col < GRID_WIDTH; col++) {
    for (let row = 0; row < GRID_HEIGHT; row++) {
      const p = grid[col]![row]!
      switch (p.landuse) {
        case 'park':
          p.comfortNoiseLevel = 3
          p.comfortSunExposureLevel = 3
          p.comfortAirLevel = 3
          p.comfortSkyLevel = 3
          break
        case 'park-2':
          p.comfortNoiseLevel = 3
          p.comfortSunExposureLevel = 1
          p.comfortAirLevel = 3
          p.comfortSkyLevel = 3
          break
        case 'roof':
          p.comfortSunExposureLevel = 1
          break
        case 'arterial road':
          p.highTraffic = true
          p.bigRoad = true
          p.hasTrafficLight = true
          p.complexCrossing = true
          break
        case 'collector road':
          p.highTraffic = false
          p.bigRoad = true
          p.hasTrafficLight = true
          p.median = false
          p.complexCrossing = false
          break
        case 'collector road 2':
          p.highTraffic = true
          p.bigRoad = true
          p.hasTrafficLight = true
          p.median = false
          p.complexCrossing = false
          break
        case 'local road':
          p.highTraffic = true
          p.bigRoad = false
          p.hasTrafficLight = true
          p.complexCrossing = false
          break
        case 'mix use':
        case 'commercial':
          p.comfortNoiseLevel = 3
          p.comfortSunExposureLevel = 3
          p.comfortAirLevel = 3
          p.comfortTreeLevel = 3
          p.comfortSkyLevel = 3
          break
      }
    }
  }
}

export function getColorForPatch(patch: Patch, isDark: boolean): string {
  if (patch.isPath) return isDark ? '#e53935' : '#f44336'
  switch (patch.landuse) {
    case 'roof': return isDark ? '#12121f' : '#424242'
    case 'park':
    case 'park-2': return isDark ? '#2d6a30' : '#4caf50'
    case 'arterial road':
    case 'collector road':
    case 'collector road 2':
    case 'local road': return isDark ? '#5a5a6e' : '#b0b0b0'
    case 'mix use': return isDark ? '#9c4d7a' : '#e91e8c'
    case 'commercial': return isDark ? '#3a5fa0' : '#2196f3'
    default: return isDark ? '#1e1e2e' : '#f8f9fa'
  }
}
