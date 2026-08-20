import type { Agent, Patch } from '#/lib/simulation/types'
import { CROSSING_LANDUSES } from '#/lib/simulation/types'
import { CALIBRATED_PARAMS, RELIEF_THRESHOLD, STRESS_THRESHOLD } from '#/lib/simulation/calibrated-params'

const P = CALIBRATED_PARAMS

function isAtCrossing(patch: Patch): boolean {
  return CROSSING_LANDUSES.includes(patch.landuse)
}

/**
 * Crossing risk score (paper §2.3.7, submodel 1; matches
 * manhattan_stress_abm_v2.nlogo's `crossing-risk-score`).
 * Weighted sum of infrastructure risk factors, dampened by building shadow,
 * clamped to [1.0, 2.0] where 1.0 = no added risk.
 */
function crossingRiskScore(patch: Patch): number {
  let risk = 0
  if (patch.highTraffic) risk += P.wTraffic
  if (patch.noFarsideVisibility) risk += P.wVisibility
  if (!patch.hasTrafficLight) risk += P.wNoSignal
  if (patch.bigRoad) risk += P.wBigRoad
  if (patch.bigRoad && !patch.median) risk += P.wNoMedian
  if (patch.complexCrossing) risk += P.wComplex
  if (patch.comfortNoiseLevel > 2) risk += P.wNoise * ((patch.comfortNoiseLevel - 2) / 3)

  if (patch.highBuildingShadow) risk *= P.shadowDampen

  return Math.max(1, Math.min(2, 1 + risk))
}

/**
 * Sidewalk discomfort score (paper §2.3.7, submodel 2; matches
 * manhattan_stress_abm_v2.nlogo's `comfort-discomfort-score`).
 * Air/crowd/noise only contribute above a baseline threshold of 2; full
 * shade (sun exposure <= 1) subtracts relief, with an extra bonus in parks.
 * Clamped to [0.0, 2.0].
 */
function sidewalkDiscomfortScore(patch: Patch): number {
  let discomfort = 1
  if (patch.comfortAirLevel > 2) discomfort += P.wAir * ((patch.comfortAirLevel - 2) / 3)
  if (patch.comfortCrowdLevel > 2) discomfort += P.wCrowd * ((patch.comfortCrowdLevel - 2) / 3)
  if (patch.comfortNoiseLevel > 2) discomfort += P.wNoise * ((patch.comfortNoiseLevel - 2) / 3)
  if (patch.comfortSunExposureLevel <= 1) discomfort += P.wSunRelief
  if (patch.parkNarrow && patch.comfortSunExposureLevel < 5) discomfort += P.wSunRelief

  return Math.max(0, Math.min(2, discomfort))
}

/**
 * Update agent stress based on current patch, following the paper's stress
 * dynamics (§2.3.7, submodel 3; matches `update-stress-weighted`): stress is
 * pulled toward an environmental target (crossing risk or sidewalk
 * discomfort, plus a fatigue term) with inertia — rising faster than it
 * falls, and amplified across sharp environmental transitions (the "contrast
 * effect"). Mutates agent in place.
 */
export function updateStress(agent: Agent, patch: Patch) {
  const envScore = isAtCrossing(patch) ? crossingRiskScore(patch) : sidewalkDiscomfortScore(patch)

  let fatigue = 0
  if (agent.ticksWalked > 20) {
    fatigue = Math.max(0, Math.min(P.fatigueCap, agent.cumulativeStress / (agent.ticksWalked * 10)))
  }
  const target = Math.max(0, Math.min(2, envScore + fatigue))

  const gap = Math.abs(target - agent.stress)
  const contrastMultiplier = 1 + P.contrastStrength * gap
  const rate = target > agent.stress ? P.buildupRate : P.decayRate
  agent.stress += (target - agent.stress) * rate * contrastMultiplier
  agent.stress = Math.max(0, Math.min(2, agent.stress))

  agent.cumulativeStress += agent.stress - 1
  agent.ticksWalked += 1

  if (agent.stress >= STRESS_THRESHOLD) agent.stressLevel = 'stress'
  else if (agent.stress <= RELIEF_THRESHOLD) agent.stressLevel = 'relief'
  else agent.stressLevel = 'baseline'
}
