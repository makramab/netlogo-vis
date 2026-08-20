import type { Patch } from '#/lib/simulation/types'
import { setGridRange } from '#/lib/simulation/grid'

/**
 * Translates manhattan_stress_abm_v2.nlogo's `setup-noise-levels` verbatim.
 * These are manually-assigned street-level values, not raw NYC 311 complaint
 * counts — the file's own comment calls this "for now, set based on
 * location," but per-user decision this is being kept as the intended
 * assignment (311 complaint data is judged to undercount real noise).
 */
export function applyNoiseLevels(grid: Patch[][]) {
  // V1 W 3rd segment: moderate-high
  setGridRange(grid, (x, y) => y === 0 && x >= 1 && x <= 17, { comfortNoiseLevel: 4 })
  // V1 Lafayette: high
  setGridRange(grid, (x, y) => x === 17 && y >= 1 && y <= 16, { comfortNoiseLevel: 4 })
  // V1 Astor/top: high
  setGridRange(grid, (x, y) => y === 16 && x >= 18 && x <= 21, { comfortNoiseLevel: 4 })
  setGridRange(grid, (x, y) => x === 21 && y >= 17 && y <= 18, { comfortNoiseLevel: 4 })
  setGridRange(grid, (x, y) => y === 18 && x >= 5 && x <= 20, { comfortNoiseLevel: 4 })
  // V1 Greene: moderate
  setGridRange(grid, (x, y) => x === 5 && y >= 5 && y <= 17, { comfortNoiseLevel: 3 })
  // V1 W 4th: moderate
  setGridRange(grid, (x, y) => y === 5 && x >= 1 && x <= 4, { comfortNoiseLevel: 3 })
  // V2 park: low
  setGridRange(grid, (x, y) => x === -3 && y >= 7 && y <= 12, { comfortNoiseLevel: 2 })
  // V2 Mews area: low-moderate
  setGridRange(grid, (x, y) => x === -1 && y >= 12 && y <= 15, { comfortNoiseLevel: 2 })
  setGridRange(grid, (x, y) => y === 15 && x >= -7 && x <= -2, { comfortNoiseLevel: 3 })
  // V2 5th Ave: moderate
  setGridRange(grid, (x, y) => x === -7 && y >= 16 && y <= 23, { comfortNoiseLevel: 3 })
  // V2 W 9th/10th top: moderate-high
  setGridRange(grid, (x, y) => y === 23 && x >= -22 && x <= -8, { comfortNoiseLevel: 4 })
  // V2 6th Ave: high
  setGridRange(grid, (x, y) => x === -22 && y >= 7 && y <= 22, { comfortNoiseLevel: 5 })
  // V2 return: high
  setGridRange(grid, (x, y) => y === 7 && x >= -21 && x <= -3, { comfortNoiseLevel: 5 })
}
