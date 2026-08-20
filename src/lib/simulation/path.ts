import type { Patch } from '#/lib/simulation/types'
import { getPatch } from '#/lib/simulation/grid'

interface PathSegment {
  xRange: [number, number]
  yRange: [number, number]
}

// 15 path segments — translates manhattan_stress_abm_v2.nlogo's `setup`
// path layout exactly (V1 phases 1-7, V2 phases 1-8).
const PATH_SEGMENTS: PathSegment[] = [
  { xRange: [1, 17], yRange: [0, 0] },     // V1 Phase 1: E on W 3rd
  { xRange: [17, 17], yRange: [1, 16] },   // V1 Phase 2: N on Lafayette
  { xRange: [18, 21], yRange: [16, 16] },  // V1 Phase 3: E cross Lafayette
  { xRange: [21, 21], yRange: [17, 18] },  // V1 Phase 4: N short
  { xRange: [5, 20], yRange: [18, 18] },   // V1 Phase 5: W on E 8th/9th
  { xRange: [5, 5], yRange: [5, 17] },     // V1 Phase 6: S on Greene
  { xRange: [1, 4], yRange: [5, 5] },      // V1 Phase 7: W on W 4th

  { xRange: [-3, -3], yRange: [7, 12] },   // V2 Phase 1: N through WSP
  { xRange: [-2, -1], yRange: [12, 12] },  // V2 Phase 2: E short jog
  { xRange: [-1, -1], yRange: [13, 15] },  // V2 Phase 3: N Washington Mews
  { xRange: [-7, -2], yRange: [15, 15] },  // V2 Phase 4: W short
  { xRange: [-7, -7], yRange: [16, 23] },  // V2 Phase 5: N on 5th Ave
  { xRange: [-22, -8], yRange: [23, 23] }, // V2 Phase 6: W to 6th Ave
  { xRange: [-22, -22], yRange: [7, 22] }, // V2 Phase 7: S on 6th Ave
  { xRange: [-21, -3], yRange: [7, 7] },   // V2 Phase 8: E back to start
]

export function getPathPatches(): Array<{ x: number; y: number }> {
  const patchSet = new Set<string>()
  const patches: Array<{ x: number; y: number }> = []

  for (const seg of PATH_SEGMENTS) {
    for (let x = seg.xRange[0]; x <= seg.xRange[1]; x++) {
      for (let y = seg.yRange[0]; y <= seg.yRange[1]; y++) {
        const key = `${x},${y}`
        if (!patchSet.has(key)) {
          patchSet.add(key)
          patches.push({ x, y })
        }
      }
    }
  }

  return patches
}

export function applyPathToGrid(grid: Patch[][]) {
  const pathPatches = getPathPatches()
  for (const { x, y } of pathPatches) {
    const patch = getPatch(grid, x, y)
    if (patch) patch.isPath = true
  }
}
