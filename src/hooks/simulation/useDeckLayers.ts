import { useMemo } from 'react'
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers'
import { ROUTE_PATH, ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'
import type { RouteAgent } from '#/hooks/simulation/useRouteSimulation'

interface TrailPosition {
  lng: number
  lat: number
}

interface UseDeckLayersProps {
  agent: RouteAgent
  agentPos: [number, number]
  isDark: boolean
  trailPositions: TrailPosition[]
}

export function useDeckLayers({
  agent,
  agentPos,
  isDark,
  trailPositions,
}: UseDeckLayersProps) {
  return useMemo(() => {
    const layers = []

    // 1. Route path — polyline on streets
    layers.push(
      new PathLayer({
        id: 'route-path',
        data: [{ path: ROUTE_PATH }],
        getPath: d => d.path,
        getColor: isDark ? [0, 200, 255, 160] : [0, 120, 200, 180],
        getWidth: 3,
        widthUnits: 'meters' as const,
        pickable: false,
        jointRounded: true,
        capRounded: true,
      }),
    )

    // 2. Route waypoint markers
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

    // 3. Waypoint labels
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
  }, [agent, agentPos, isDark, trailPositions])
}
