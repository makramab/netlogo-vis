import type { Agent, Patch, SimulationResult, SimulationSnapshot } from '#/lib/simulation/types'
import { applyLanduseDefaults, applyLanduseZones, createGrid, getPatch } from '#/lib/simulation/grid'
import { applyPathToGrid, applyRoofOverlay } from '#/lib/simulation/path'
import { applyEnvironmentData } from '#/lib/simulation/environment-data'
import { applyEnvironmentDataV2 } from '#/lib/simulation/environment-data-v2'
import { moveAgent } from '#/lib/simulation/movement'
import { updateStress } from '#/lib/simulation/stress'

export function createInitialGrid(): Patch[][] {
  const grid = createGrid()
  applyLanduseZones(grid)
  applyPathToGrid(grid)
  applyRoofOverlay(grid)
  applyLanduseDefaults(grid)
  applyEnvironmentData(grid)
  applyEnvironmentDataV2(grid)
  return grid
}

export function createInitialAgent(): Agent {
  return {
    x: -5,
    y: -18,
    heading: 270,
    phase: 1,
    stress: 1,
    stressLevel: 'baseline',
    stressTimer: 0,
    checkFarsideTraffic: 1,
  }
}

function cloneAgent(agent: Agent): Agent {
  return { ...agent }
}

/**
 * Pre-compute the entire simulation. The grid is static (never changes),
 * so we store it once. Each snapshot records the agent state after that tick.
 */
export function computeFullSimulation(): SimulationResult {
  const grid = createInitialGrid()
  const agent = createInitialAgent()
  const snapshots: SimulationSnapshot[] = []

  // Snapshot at tick 0 (initial state before any movement)
  snapshots.push({ tick: 0, agent: cloneAgent(agent), grid })

  const MAX_TICKS = 500 // Safety limit
  for (let tick = 1; tick <= MAX_TICKS; tick++) {
    const continues = moveAgent(agent)

    // Get current patch for stress update
    const patch = getPatch(grid, agent.x, agent.y)
    if (patch) {
      updateStress(agent, patch)
    }

    snapshots.push({ tick, agent: cloneAgent(agent), grid })

    if (!continues) break
  }

  return { snapshots }
}
