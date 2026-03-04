import { useMemo, useState, useCallback } from 'react'
import { computeFullSimulation } from '#/lib/simulation/engine'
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
    goToTick,
    stepForward,
    stepBackward,
    reset,
  }
}
