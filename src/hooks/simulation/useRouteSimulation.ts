import { useMemo, useState, useCallback } from 'react'
import { ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'
import { computeFullSimulation } from '#/lib/simulation/engine'
import { getPatch } from '#/lib/simulation/grid'
import type { StressLevel } from '#/lib/simulation/types'
import type { ComfortDataPoint } from '#/types/simulation'

export type { ComfortDataPoint }

export interface StressSegment {
  path: [number, number][]
  stressLevel: StressLevel
}

export interface RouteAgent {
  lng: number
  lat: number
  segmentIndex: number // which segment (0 = wp0→wp1, 1 = wp1→wp2, ...)
  segmentProgress: number // 0–1 within segment
}

/**
 * Build a polyline in patch-space from waypoints, with cumulative distances.
 * Used to project ABM agent positions onto the geo route.
 */
function buildPatchPolyline() {
  const wps = ROUTE_WAYPOINTS
  const segments: { fromIdx: number; dx: number; dy: number; len: number; cumStart: number }[] = []
  let cumDist = 0

  for (let i = 0; i < wps.length - 1; i++) {
    const dx = wps[i + 1]!.patchX - wps[i]!.patchX
    const dy = wps[i + 1]!.patchY - wps[i]!.patchY
    const len = Math.sqrt(dx * dx + dy * dy)
    segments.push({ fromIdx: i, dx, dy, len, cumStart: cumDist })
    cumDist += len
  }

  return { segments, totalLength: cumDist }
}

/**
 * Project a patch (x, y) onto the patch-space polyline.
 * Returns { segmentIndex, progress } — which segment and how far along (0–1).
 */
function projectPatchToRoute(px: number, py: number, polyline: ReturnType<typeof buildPatchPolyline>): { segmentIndex: number; progress: number } {
  const { segments } = polyline
  let bestSeg = 0
  let bestT = 0
  let bestDistSq = Infinity

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!
    const wp = ROUTE_WAYPOINTS[seg.fromIdx]!
    const ox = px - wp.patchX
    const oy = py - wp.patchY

    if (seg.len === 0) {
      const dSq = ox * ox + oy * oy
      if (dSq < bestDistSq) {
        bestDistSq = dSq
        bestSeg = i
        bestT = 0
      }
      continue
    }

    // Project onto segment, clamp to [0, 1]
    let t = (ox * seg.dx + oy * seg.dy) / (seg.len * seg.len)
    t = Math.max(0, Math.min(1, t))

    const projX = wp.patchX + seg.dx * t
    const projY = wp.patchY + seg.dy * t
    const dSq = (px - projX) ** 2 + (py - projY) ** 2

    if (dSq < bestDistSq) {
      bestDistSq = dSq
      bestSeg = i
      bestT = t
    }
  }

  return { segmentIndex: bestSeg, progress: bestT }
}

/**
 * Convert a segment index + progress to geo coordinates by interpolating
 * between the corresponding waypoints' lat/lng.
 */
function segmentToGeo(segmentIndex: number, progress: number): { lat: number; lng: number } {
  const from = ROUTE_WAYPOINTS[segmentIndex]!
  const to = ROUTE_WAYPOINTS[segmentIndex + 1] ?? from
  return {
    lat: from.lat + (to.lat - from.lat) * progress,
    lng: from.lng + (to.lng - from.lng) * progress,
  }
}

export function useRouteSimulation() {
  const simulation = useMemo(() => computeFullSimulation(), [])
  const polyline = useMemo(() => buildPatchPolyline(), [])
  const [tick, setTick] = useState(0)

  const maxTick = simulation.snapshots.length - 1

  // Map every ABM tick to a RouteAgent (geo position on the route)
  const routeAgents = useMemo(() => {
    return simulation.snapshots.map(s => {
      const { segmentIndex, progress } = projectPatchToRoute(s.agent.x, s.agent.y, polyline)
      const { lat, lng } = segmentToGeo(segmentIndex, progress)
      return { lng, lat, segmentIndex, segmentProgress: progress } satisfies RouteAgent
    })
  }, [simulation, polyline])

  const agent = routeAgents[Math.min(tick, maxTick)]!

  // Stress history from ABM
  const stressHistory = useMemo(
    () => simulation.snapshots.map(s => ({
      tick: s.tick,
      stress: s.agent.stress,
      stressLevel: s.agent.stressLevel,
    })),
    [simulation],
  )

  // Comfort history from ABM (patch lookup at agent position each tick)
  const comfortHistory: ComfortDataPoint[] = useMemo(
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

  // ABM agent data for the current tick (for display in Agent panel)
  const abmAgent = simulation.snapshots[Math.min(tick, maxTick)]!.agent

  // Stress-colored path segments for the entire route
  const stressSegments: StressSegment[] = useMemo(() => {
    const segments: StressSegment[] = []
    let currentLevel = stressHistory[0]!.stressLevel
    let currentPath: [number, number][] = [[routeAgents[0]!.lng, routeAgents[0]!.lat]]

    for (let t = 1; t < routeAgents.length; t++) {
      const level = stressHistory[t]!.stressLevel
      const pos: [number, number] = [routeAgents[t]!.lng, routeAgents[t]!.lat]

      if (level !== currentLevel) {
        currentPath.push(pos)
        segments.push({ path: currentPath, stressLevel: currentLevel })
        currentLevel = level
        currentPath = [pos]
      } else {
        currentPath.push(pos)
      }
    }

    if (currentPath.length > 1) {
      segments.push({ path: currentPath, stressLevel: currentLevel })
    }

    return segments
  }, [stressHistory, routeAgents])

  const goToTick = useCallback(
    (t: number) => setTick(Math.max(0, Math.min(t, maxTick))),
    [maxTick],
  )

  const stepForward = useCallback(
    () => setTick(t => Math.min(t + 1, maxTick)),
    [maxTick],
  )

  const reset = useCallback(() => setTick(0), [])

  return { tick, maxTick, agent, abmAgent, stressHistory, stressSegments, comfortHistory, goToTick, stepForward, reset }
}
