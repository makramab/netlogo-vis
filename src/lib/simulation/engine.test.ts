import { describe, expect, it } from 'vitest'
import { computeFullSimulation, createInitialGrid } from '#/lib/simulation/engine'
import { getPatch } from '#/lib/simulation/grid'
import { getPathPatches } from '#/lib/simulation/path'
import { GRID_HEIGHT, GRID_WIDTH } from '#/lib/simulation/types'

describe('Grid', () => {
  it('creates a grid matching GRID_WIDTH x GRID_HEIGHT', () => {
    const grid = createInitialGrid()
    expect(grid.length).toBe(GRID_WIDTH)
    expect(grid[0]!.length).toBe(GRID_HEIGHT)

    let count = 0
    for (const col of grid) {
      count += col.length
    }
    expect(count).toBe(GRID_WIDTH * GRID_HEIGHT)
  })

  it('assigns path patches correctly', () => {
    const grid = createInitialGrid()
    const pathPatches = getPathPatches()
    for (const { x, y } of pathPatches) {
      const patch = getPatch(grid, x, y)
      expect(patch?.isPath, `Patch (${x},${y}) should be on path`).toBe(true)
    }
  })

  it('assigns landuse zones correctly', () => {
    const grid = createInitialGrid()

    // Collector road on Broadway, x=12
    const collectorPatch = getPatch(grid, 12, 10)
    expect(collectorPatch?.landuse).toBe('collector road')

    // Washington Square Park: x=-14..-1, y=7..12
    const parkPatch = getPatch(grid, -10, 10)
    expect(parkPatch?.landuse).toBe('park')

    // Local road on W 3rd St, y=1
    const localRoad = getPatch(grid, 0, 1)
    expect(localRoad?.landuse).toBe('local road')
  })

  it('applies environment data overrides', () => {
    const grid = createInitialGrid()

    // V1 Crossing 1 (Mercer St): highTraffic=false, hasTrafficLight=true
    const c1 = getPatch(grid, 7, 0)
    expect(c1?.highTraffic).toBe(false)
    expect(c1?.hasTrafficLight).toBe(true)

    // V1 Crossing 5 (Astor Place): complexCrossing=true
    const c5 = getPatch(grid, 18, 16)
    expect(c5?.complexCrossing).toBe(true)

    // V1 Sidewalk 3: scaffolding at (14,0) should have low sun
    const scaff = getPatch(grid, 14, 0)
    expect(scaff?.comfortSunExposureLevel).toBe(1)
  })
})

describe('Full Simulation', () => {
  it('runs the full v2.nlogo route and ends at (-3,7)', () => {
    const result = computeFullSimulation()
    const lastSnapshot = result.snapshots[result.snapshots.length - 1]!

    expect(lastSnapshot.agent.x).toBe(-3)
    expect(lastSnapshot.agent.y).toBe(7)
    expect(lastSnapshot.tick).toBe(146)
    expect(result.snapshots.length).toBe(147)
  })

  it('starts at (1,0) with baseline stress', () => {
    const result = computeFullSimulation()
    const first = result.snapshots[0]!

    expect(first.agent.x).toBe(1)
    expect(first.agent.y).toBe(0)
    expect(first.agent.stress).toBe(1)
    expect(first.agent.stressLevel).toBe('baseline')
  })

  it('has a valid continuous stress value at every tick', () => {
    const result = computeFullSimulation()
    for (const snap of result.snapshots) {
      expect(snap.agent.stress).toBeGreaterThanOrEqual(0)
      expect(snap.agent.stress).toBeLessThanOrEqual(2)
      expect(['relief', 'baseline', 'stress']).toContain(snap.agent.stressLevel)
    }
  })

  it('experiences relief under shade (scaffolding / low sun exposure)', () => {
    const result = computeFullSimulation()
    const reliefSnapshots = result.snapshots.filter(s => s.agent.stressLevel === 'relief')
    expect(reliefSnapshots.length).toBeGreaterThan(0)
  })

  it('teleports from V1 end to V2 start (two separate recorded walks)', () => {
    const result = computeFullSimulation()
    const v1EndIndex = result.snapshots.findIndex(s => s.agent.x === 1 && s.agent.y === 5)
    expect(v1EndIndex).toBeGreaterThan(-1)
    // The very next snapshot should already be past the teleport point (-3,7),
    // since the teleport and the first V2 move cascade within one tick.
    const afterTeleport = result.snapshots[v1EndIndex + 1]!
    expect(afterTeleport.agent.x).toBe(-3)
    expect(afterTeleport.agent.y).toBeGreaterThanOrEqual(7)
  })
})
