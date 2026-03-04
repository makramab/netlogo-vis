import { useMemo, useState, useCallback } from 'react'
import { computeFullSimulation } from '#/lib/simulation/engine'
import { getPatch } from '#/lib/simulation/grid'

export interface ComfortDataPoint {
  tick: number
  noise: number
  sun: number
  air: number
  crowd: number
}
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

  const comfortHistory = useMemo(
    () => simulation.snapshots.map(s => {
      const patch = getPatch(s.grid, s.agent.x, s.agent.y)
      return {
        tick: s.tick,
        noise: patch?.comfortNoiseLevel ?? 0,
        sun: patch?.comfortSunExposureLevel ?? 0,
        air: patch?.comfortAirLevel ?? 0,
        crowd: patch?.comfortCrowdLevel ?? 0,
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
    goToTick,
    stepForward,
    stepBackward,
    reset,
  }
}
