import { useMemo } from 'react'
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers'
import { ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'
import type { RouteAgent, StressSegment } from '#/hooks/simulation/useRouteSimulation'
import type { StressLevel } from '#/lib/simulation/types'

interface TrailPosition {
  lng: number
  lat: number
}

interface UseDeckLayersProps {
  agent: RouteAgent
  agentPos: [number, number]
  isDark: boolean
  trailPositions: TrailPosition[]
  stressSegments: StressSegment[]
}

const STRESS_COLORS: Record<StressLevel, [number, number, number, number]> = {
  baseline: [0, 150, 255, 220],
  relief: [34, 197, 94, 220],
  stress: [239, 68, 68, 220],
}

const showRouteLabels = import.meta.env.VITE_SHOW_ROUTE_LABELS !== 'false'

export function useDeckLayers({
  agent,
  agentPos,
  isDark,
  trailPositions,
  stressSegments,
}: UseDeckLayersProps) {
  return useMemo(() => {
    const layers = []

    // 1. Route path — stress-colored segments
    layers.push(
      new PathLayer({
        id: 'route-stress',
        data: stressSegments,
        getPath: d => d.path,
        getColor: d => STRESS_COLORS[d.stressLevel],
        getWidth: 4,
        widthUnits: 'meters' as const,
        pickable: false,
        jointRounded: true,
        capRounded: true,
      }),
    )

    // 2. Route waypoint markers + labels (toggled via VITE_SHOW_ROUTE_LABELS)
    if (showRouteLabels) {
      layers.push(
        new ScatterplotLayer({
          id: 'route-waypoints',
          data: ROUTE_WAYPOINTS,
          getPosition: d => [d.lng, d.lat],
          getRadius: 5,
          getFillColor: isDark ? [0, 200, 255, 255] : [0, 120, 200, 255],
          getLineColor: [255, 255, 255, 255],
          getLineWidth: 1,
          stroked: true,
          radiusUnits: 'meters' as const,
          lineWidthUnits: 'meters' as const,
          pickable: false,
        }),
      )

      layers.push(
        new TextLayer({
          id: 'route-labels',
          data: ROUTE_WAYPOINTS,
          getPosition: d => [d.lng, d.lat],
          getText: d => d.label,
          getSize: 12,
          getColor: isDark ? [255, 255, 255, 230] : [30, 30, 30, 230],
          getAngle: 0,
          getTextAnchor: 'start',
          getAlignmentBaseline: 'bottom',
          getPixelOffset: [8, -8],
          fontFamily: 'monospace',
          pickable: false,
        }),
      )
    }

    // 4. Agent trail — fading dots
    if (trailPositions.length > 0) {
      const trailData = trailPositions.map((pos, i) => ({
        position: [pos.lng, pos.lat] as [number, number],
        index: i,
        total: trailPositions.length,
      }))

      layers.push(
        new ScatterplotLayer({
          id: 'agent-trail',
          data: trailData,
          getPosition: d => d.position,
          getRadius: d => 4 * (1 - d.index / d.total),
          getFillColor: d => {
            const alpha = Math.round(200 * (1 - d.index / d.total))
            return [255, 100, 50, alpha] as [number, number, number, number]
          },
          radiusUnits: 'meters' as const,
          pickable: false,
        }),
      )
    }

    // 5. Agent marker
    layers.push(
      new ScatterplotLayer({
        id: 'agent',
        data: [{ position: agentPos }],
        getPosition: d => d.position,
        getRadius: 6,
        getFillColor: [255, 100, 50, 255],
        getLineColor: [255, 255, 255, 255],
        getLineWidth: 1.5,
        stroked: true,
        radiusUnits: 'meters' as const,
        lineWidthUnits: 'meters' as const,
        pickable: false,
      }),
    )

    return layers
  }, [agent, agentPos, isDark, trailPositions, stressSegments])
}
