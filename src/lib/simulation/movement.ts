import type { Agent } from '#/lib/simulation/types'

interface PhaseConfig {
  phase: number
  axis: 'x' | 'y'
  target: number
  direction: 1 | -1
  heading: number
  nextPhase: number
}

const PHASES: PhaseConfig[] = [
  { phase: 1, axis: 'x', target: 23, direction: 1, heading: 90, nextPhase: 2 },
  { phase: 2, axis: 'y', target: 11, direction: 1, heading: 0, nextPhase: 3 },
  { phase: 3, axis: 'x', target: 28, direction: 1, heading: 90, nextPhase: 4 },
  { phase: 4, axis: 'y', target: 19, direction: 1, heading: 0, nextPhase: 5 },
  { phase: 5, axis: 'x', target: 1, direction: -1, heading: 270, nextPhase: 6 },
  { phase: 6, axis: 'y', target: -13, direction: -1, heading: 180, nextPhase: 7 },
  { phase: 7, axis: 'x', target: -9, direction: -1, heading: 270, nextPhase: 8 },
  { phase: 8, axis: 'y', target: -4, direction: 1, heading: 0, nextPhase: 9 },
  { phase: 9, axis: 'x', target: -2, direction: 1, heading: 90, nextPhase: 10 },
  { phase: 10, axis: 'y', target: 8, direction: 1, heading: 0, nextPhase: 11 },
  { phase: 11, axis: 'x', target: -11, direction: -1, heading: 270, nextPhase: 12 },
  { phase: 12, axis: 'y', target: 24, direction: 1, heading: 0, nextPhase: 13 },
  { phase: 13, axis: 'x', target: -22, direction: -1, heading: 270, nextPhase: 14 },
  { phase: 14, axis: 'y', target: -10, direction: -1, heading: 180, nextPhase: 15 },
  { phase: 15, axis: 'x', target: -11, direction: 1, heading: 90, nextPhase: -1 },
]

/**
 * Move agent one step. Returns true if the simulation should continue,
 * false if the agent has reached its final destination.
 */
export function moveAgent(agent: Agent): boolean {
  const config = PHASES.find(p => p.phase === agent.phase)
  if (!config) return false

  const current = config.axis === 'x' ? agent.x : agent.y
  const notAtTarget = config.direction === 1
    ? current < config.target
    : current > config.target

  if (notAtTarget) {
    agent.heading = config.heading
    if (config.axis === 'x') {
      agent.x += config.direction
    } else {
      agent.y += config.direction
    }
    return true
  }

  // At target: advance to next phase
  if (config.nextPhase === -1) {
    // Final destination reached
    return false
  }

  agent.phase = config.nextPhase
  return true
}
