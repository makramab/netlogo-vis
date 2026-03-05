import { useMemo, useState, useCallback } from 'react'
import { ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'

export interface RouteAgent {
  lng: number
  lat: number
  segmentIndex: number // which segment (0 = wp0→wp1, 1 = wp1→wp2, ...)
  segmentProgress: number // 0–1 within segment
}

interface RouteSnapshot {
  tick: number
  agent: RouteAgent
}

function distance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dlat = (lat2 - lat1) * 111_000
  const dlng = (lng2 - lng1) * 111_000 * Math.cos(((lat1 + lat2) / 2) * Math.PI / 180)
  return Math.sqrt(dlat * dlat + dlng * dlng)
}

function computeRouteSnapshots(totalTicks: number): RouteSnapshot[] {
  const wps = ROUTE_WAYPOINTS

  // Compute segment lengths
  const segLengths: number[] = []
  let totalLength = 0
  for (let i = 0; i < wps.length - 1; i++) {
    const d = distance(wps[i]!.lat, wps[i]!.lng, wps[i + 1]!.lat, wps[i + 1]!.lng)
    segLengths.push(d)
    totalLength += d
  }

  // Distribute ticks proportionally to segment length
  const ticksPerSeg = segLengths.map(l => Math.round((l / totalLength) * totalTicks))
  // Adjust rounding to hit exact total
  const tickSum = ticksPerSeg.reduce((a, b) => a + b, 0)
  ticksPerSeg[ticksPerSeg.length - 1]! += totalTicks - tickSum

  // Build snapshots: interpolate within each segment
  const snapshots: RouteSnapshot[] = []
  let tickCounter = 0

  for (let seg = 0; seg < wps.length - 1; seg++) {
    const from = wps[seg]!
    const to = wps[seg + 1]!
    const segTicks = ticksPerSeg[seg]!

    for (let t = 0; t < segTicks; t++) {
      const progress = segTicks > 1 ? t / (segTicks - 1) : 0
      snapshots.push({
        tick: tickCounter,
        agent: {
          lng: from.lng + (to.lng - from.lng) * progress,
          lat: from.lat + (to.lat - from.lat) * progress,
          segmentIndex: seg,
          segmentProgress: progress,
        },
      })
      tickCounter++
    }
  }

  // Ensure last waypoint is included
  const lastWp = wps[wps.length - 1]!
  if (snapshots.length === 0 || snapshots[snapshots.length - 1]!.tick < totalTicks) {
    // Trim to totalTicks + 1 (tick 0 to totalTicks)
  }

  return snapshots.slice(0, totalTicks + 1)
}

const TOTAL_TICKS = 200

export function useRouteSimulation() {
  const snapshots = useMemo(() => computeRouteSnapshots(TOTAL_TICKS), [])
  const [tick, setTick] = useState(0)

  const maxTick = snapshots.length - 1
  const agent = snapshots[Math.min(tick, maxTick)]!.agent

  const goToTick = useCallback(
    (t: number) => setTick(Math.max(0, Math.min(t, maxTick))),
    [maxTick],
  )

  const stepForward = useCallback(
    () => setTick(t => Math.min(t + 1, maxTick)),
    [maxTick],
  )

  const reset = useCallback(() => setTick(0), [])

  return { tick, maxTick, agent, goToTick, stepForward, reset }
}
