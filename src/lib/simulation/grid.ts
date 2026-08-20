import type { Patch } from '#/lib/simulation/types'
import { GRID_HEIGHT, GRID_WIDTH, MIN_X, MIN_Y } from '#/lib/simulation/types'

export function createDefaultPatch(x: number, y: number): Patch {
  return {
    x,
    y,
    landuse: 'neutral',
    isPath: false,
    isSidewalk: false,
    highTraffic: false,
    bigRoad: false,
    highBuildingShadow: false,
    median: false,
    hasTrafficLight: false,
    complexCrossing: false,
    noFarsideVisibility: false,
    parkNarrow: false,
    comfortNoiseLevel: 3,
    comfortSunExposureLevel: 3,
    comfortAirLevel: 3,
    comfortCrowdLevel: 2,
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

/**
 * Landuse zones — translates manhattan_stress_abm_v2.nlogo's `setup`
 * (roads + Washington Square Park section).
 */
export function applyLanduseZones(grid: Patch[][]) {
  // Washington Square Park: x=-14 to -1, y=7 to 12
  setGridRange(grid,
    (x, y) => x >= -14 && x <= -1 && y >= 7 && y <= 12,
    { landuse: 'park' },
  )

  // ----- ROADS (E-W streets) -----
  setGridRange(grid, (_x, y) => y === 1, { landuse: 'local road' })   // W 3rd St
  setGridRange(grid, (_x, y) => y === 6, { landuse: 'local road' })   // W 4th St
  setGridRange(grid, (x, y) => y === 13 && x <= 12, { landuse: 'local road' }) // Waverly Pl / WSP North
  setGridRange(grid, (x, y) => y === 10 && x >= 2 && x <= 7, { landuse: 'local road' }) // Washington Pl (Greene)
  setGridRange(grid, (_x, y) => y === 17, { landuse: 'local road' })  // E 8th St
  setGridRange(grid, (_x, y) => y === 22, { landuse: 'local road' })  // W 9th St

  // ----- ROADS (N-S avenues) -----
  setGridRange(grid, (x, y) => x === 4 && y >= 6, { landuse: 'local road' })   // Greene St
  setGridRange(grid, (x, y) => x === 7 && y <= 17, { landuse: 'local road' })  // Mercer St
  setGridRange(grid, (x) => x === 12, { landuse: 'collector road' })          // Broadway
  setGridRange(grid, (x) => x === 18, { landuse: 'collector road' })          // Lafayette St
  setGridRange(grid, (x) => x === -8, { landuse: 'local road' })              // 5th Ave
  setGridRange(grid, (x) => x === -23, { landuse: 'collector road' })         // 6th Ave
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
          break
        case 'park-2':
          p.comfortNoiseLevel = 3
          p.comfortSunExposureLevel = 1
          p.comfortAirLevel = 3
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
          break
      }
    }
  }
}

export function getColorForPatch(patch: Patch, isDark: boolean, visited?: boolean): string {
  if (patch.isPath) {
    if (visited) return isDark ? '#2dd4bf' : '#14b8a6'
    return isDark ? '#e53935' : '#f44336'
  }
  switch (patch.landuse) {
    case 'roof': return isDark ? '#0a0a0a' : '#424242'
    case 'park':
    case 'park-2': return isDark ? '#2d6a30' : '#4caf50'
    case 'arterial road':
    case 'collector road':
    case 'collector road 2':
    case 'local road': return isDark ? '#525252' : '#b0b0b0'
    case 'mix use': return isDark ? '#9c4d7a' : '#e91e8c'
    case 'commercial': return isDark ? '#3a5f8a' : '#2196f3'
    default: return isDark ? '#171717' : '#f8f9fa'
  }
}
