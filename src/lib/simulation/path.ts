import type { Patch } from '#/lib/simulation/types'
import { getPatch } from '#/lib/simulation/grid'

interface PathSegment {
  xRange: [number, number]
  yRange: [number, number]
}

// 15 path segments matching the NetLogo route exactly
const PATH_SEGMENTS: PathSegment[] = [
  { xRange: [-5, 23], yRange: [-18, -18] },   // Phase 1: right along bottom
  { xRange: [23, 23], yRange: [-18, 11] },     // Phase 2: up
  { xRange: [23, 28], yRange: [11, 11] },      // Phase 3: right
  { xRange: [28, 28], yRange: [11, 19] },      // Phase 4: up
  { xRange: [1, 28], yRange: [19, 19] },       // Phase 5: left (stored min,max)
  { xRange: [1, 1], yRange: [-13, 19] },       // Phase 6: down
  { xRange: [-9, 1], yRange: [-13, -13] },     // Phase 7: left
  { xRange: [-9, -9], yRange: [-13, -4] },     // Phase 8: up
  { xRange: [-9, -2], yRange: [-4, -4] },      // Phase 9: right
  { xRange: [-2, -2], yRange: [-4, 8] },       // Phase 10: up
  { xRange: [-11, -2], yRange: [8, 8] },       // Phase 11: left
  { xRange: [-11, -11], yRange: [8, 24] },     // Phase 12: up
  { xRange: [-22, -11], yRange: [24, 24] },    // Phase 13: left
  { xRange: [-22, -22], yRange: [-10, 24] },   // Phase 14: down
  { xRange: [-22, -11], yRange: [-10, -10] },  // Phase 15: right (final)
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

// Roof overlay: specific patches that are roof landuse on the path
const ROOF_SEGMENTS: PathSegment[] = [
  { xRange: [15, 18], yRange: [-18, -18] },
  { xRange: [-20, -12], yRange: [24, 24] },
]

export function applyRoofOverlay(grid: Patch[][]) {
  for (const seg of ROOF_SEGMENTS) {
    for (let x = seg.xRange[0]; x <= seg.xRange[1]; x++) {
      for (let y = seg.yRange[0]; y <= seg.yRange[1]; y++) {
        const patch = getPatch(grid, x, y)
        if (patch) {
          patch.landuse = 'roof'
          // Roof landuse sets sun exposure to 1
          patch.comfortSunExposureLevel = 1
        }
      }
    }
  }
}
