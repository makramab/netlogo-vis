import { useMemo, useState, useCallback } from 'react'
import { computeFullSimulation } from '#/lib/simulation/engine'
import { getPatch } from '#/lib/simulation/grid'
import type { ComfortDataPoint } from '#/types/simulation'

export type { ComfortDataPoint }
export function useSimulation() {
  const simulation = useMemo(() => computeFullSimulation(), [])
  const [tick, setTick] = useState(0)

  const maxTick = simulation.snapshots.length - 1
  const snapshot = simulation.snapshots[tick]!
  const agent = snapshot.agent
  const grid = snapshot.grid

  const stressHistory = useMemo(
    () => simulation.snapshots.map(s => ({
      tick: s.tick,
      stress: s.agent.stress,
      stressLevel: s.agent.stressLevel,
    })),
    [simulation],
  )

  // Pre-compute agent position keys for all ticks (used to derive visited patches)
  const agentPositionKeys = useMemo(
    () => simulation.snapshots.map(s => `${s.agent.x},${s.agent.y}`),
    [simulation],
  )

  // Map of patch coordinate keys → tick of first visit (enables gradient fade)
  const visitedPatches = useMemo(() => {
    const map = new Map<string, number>()
    for (let i = 0; i <= tick; i++) {
      const key = agentPositionKeys[i]!
      if (!map.has(key)) map.set(key, i)
    }
    return map
  }, [agentPositionKeys, tick])

  const comfortHistory = useMemo(
    () => simulation.snapshots.map(s => {
      const patch = getPatch(s.grid, s.agent.x, s.agent.y)
      return {
        tick: s.tick,
        noise: patch?.comfortNoiseLevel ?? 0,
        sun: patch?.comfortSunExposureLevel ?? 0,
        air: patch?.comfortAirLevel ?? 0,
        crowd: patch?.comfortCrowdLevel ?? 0,
        highTraffic: patch?.highTraffic ?? false,
        bigRoad: patch?.bigRoad ?? false,
        highBuildingShadow: patch?.highBuildingShadow ?? false,
        hasTrafficLight: patch?.hasTrafficLight ?? false,
        median: patch?.median ?? false,
        complexCrossing: patch?.complexCrossing ?? false,
      }
    }),
    [simulation],
  )

  const goToTick = useCallback(
    (t: number) => setTick(Math.max(0, Math.min(t, maxTick))),
    [maxTick],
  )

  const stepForward = useCallback(
    () => setTick(t => Math.min(t + 1, maxTick)),
    [maxTick],
  )

  const stepBackward = useCallback(
    () => setTick(t => Math.max(t - 1, 0)),
    [],
  )

  const reset = useCallback(() => setTick(0), [])

  return {
    tick,
    maxTick,
    agent,
    grid,
    stressHistory,
    comfortHistory,
    visitedPatches,
    goToTick,
    stepForward,
    stepBackward,
    reset,
  }
}
