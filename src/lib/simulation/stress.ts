import type { Agent, Patch, StressLevel } from '#/lib/simulation/types'
import { CROSSING_LANDUSES } from '#/lib/simulation/types'

export function isAtCrossing(patch: Patch): boolean {
  return CROSSING_LANDUSES.includes(patch.landuse)
}

/**
 * Perceived safety decision tree for crossings (Q1-Q7).
 */
export function perceivedSafetyState(agent: Agent, patch: Patch): StressLevel {
  // Q1: High traffic?
  if (!patch.highTraffic) return 'baseline'

  // Q2: Check far side?
  if (agent.checkFarsideTraffic === 0) return 'stress'

  // Q3: Traffic light?
  if (!patch.hasTrafficLight) return 'stress'

  // Q4: Big road?
  if (!patch.bigRoad) return 'baseline'

  // Q5: High building shadow? (>=60% coverage provides safety)
  if (patch.highBuildingShadow) return 'baseline'

  // Q6: Median?
  if (!patch.median) return 'stress'

  // Q7: Complex crossing?
  if (patch.complexCrossing) return 'stress'

  return 'baseline'
}

/**
 * Comfort state decision tree for sidewalks/parks.
 */
export function comfortState(patch: Patch): StressLevel {
  if (patch.comfortAirLevel >= 4) return 'stress'
  if (patch.comfortNoiseLevel >= 4) return 'stress'
  if (patch.comfortCrowdLevel >= 4) return 'stress'
  if (patch.comfortSunExposureLevel <= 1) return 'relief'
  return 'baseline'
}

/**
 * Update agent stress based on current patch.
 * Mutates agent in place.
 */
export function updateStress(agent: Agent, patch: Patch) {
  // Auto-update check-farside-traffic based on video data
  // Crossing 9 (x=1, y=17-18) and Crossing 10 (x=1, y=12-13): clear_visibility=False
  if (
    (agent.x === 1 && agent.y >= 17 && agent.y <= 18) ||
    (agent.x === 1 && agent.y >= 12 && agent.y <= 13)
  ) {
    agent.checkFarsideTraffic = 0
  } else {
    agent.checkFarsideTraffic = 1
  }

  // Determine environment state
  const state: StressLevel = isAtCrossing(patch)
    ? perceivedSafetyState(agent, patch)
    : comfortState(patch)

  // Count down hold timer
  if (agent.stressTimer > 0) {
    agent.stressTimer--
  }

  // Map state to numeric target
  const targetStress = state === 'stress' ? 2 : state === 'relief' ? 0 : 1

  if (targetStress === 1) {
    // Baseline: only return to baseline once hold timer expires
    if (agent.stressTimer === 0 && agent.stress !== 1) {
      agent.stress = 1
    }
  } else {
    // Stress or relief: apply immediately, refresh hold timer
    agent.stress = targetStress
    agent.stressTimer = 3
  }

  // Update label
  if (agent.stress === 2) agent.stressLevel = 'stress'
  else if (agent.stress === 1) agent.stressLevel = 'baseline'
  else agent.stressLevel = 'relief'
}
