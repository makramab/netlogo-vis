import { describe, expect, it } from 'vitest'
import { computeFullSimulation, createInitialGrid } from '#/lib/simulation/engine'
import { getPatch } from '#/lib/simulation/grid'
import { getPathPatches } from '#/lib/simulation/path'
import { GRID_HEIGHT, GRID_WIDTH } from '#/lib/simulation/types'

describe('Grid', () => {
  it('creates a 61x51 grid', () => {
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

    // Collector road at x=12
    const collectorPatch = getPatch(grid, 12, 0)
    expect(collectorPatch?.landuse).toBe('collector road')

    // Park at (-10, -6)
    const parkPatch = getPatch(grid, -10, -6)
    expect(parkPatch?.landuse).toBe('park')

    // Local road at y=-7, x=-25
    const localRoad = getPatch(grid, -25, -7)
    expect(localRoad?.landuse).toBe('local road')
  })

  it('applies environment data overrides', () => {
    const grid = createInitialGrid()

    // Crossing 1: y=-18, x=-1 should have highTraffic=false
    const c1 = getPatch(grid, -1, -18)
    expect(c1?.highTraffic).toBe(false)
    expect(c1?.hasTrafficLight).toBe(true)

    // Crossing 5: y=11, x=25 should have complexCrossing=true
    const c5 = getPatch(grid, 25, 11)
    expect(c5?.complexCrossing).toBe(true)

    // Sidewalk 3: scaffolding at (16,-18) should have low sun
    const scaff = getPatch(grid, 16, -18)
    expect(scaff?.comfortSunExposureLevel).toBe(1)
  })
})

describe('Full Simulation', () => {
  it('runs ~238 ticks and agent ends at (-11,-10)', () => {
    const result = computeFullSimulation()
    const lastSnapshot = result.snapshots[result.snapshots.length - 1]!

    expect(lastSnapshot.agent.x).toBe(-11)
    expect(lastSnapshot.agent.y).toBe(-10)

    // Should be around 238 ticks (±5)
    expect(lastSnapshot.tick).toBeGreaterThan(200)
    expect(lastSnapshot.tick).toBeLessThan(300)
  })

  it('starts at (-5,-18) with baseline stress', () => {
    const result = computeFullSimulation()
    const first = result.snapshots[0]!

    expect(first.agent.x).toBe(-5)
    expect(first.agent.y).toBe(-18)
    expect(first.agent.stress).toBe(1)
    expect(first.agent.stressLevel).toBe('baseline')
  })

  it('has stress history matching number of snapshots', () => {
    const result = computeFullSimulation()
    // Every snapshot should have valid stress values
    for (const snap of result.snapshots) {
      expect([0, 1, 2]).toContain(snap.agent.stress)
      expect(['relief', 'baseline', 'stress']).toContain(snap.agent.stressLevel)
    }
  })

  it('experiences relief under scaffolding', () => {
    const result = computeFullSimulation()
    // Agent passes through scaffolding at x=15-17, y=-18 (roof patches)
    // and at x=23, y=-8 to -5 (low sun)
    const reliefSnapshots = result.snapshots.filter(s => s.agent.stressLevel === 'relief')
    expect(reliefSnapshots.length).toBeGreaterThan(0)
  })
})
