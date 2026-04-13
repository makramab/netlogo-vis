import { useState, useCallback, useRef, useEffect } from 'react'
import { Map, type MapRef } from 'react-map-gl/maplibre'
import DeckGL from '@deck.gl/react'
import type { MapViewState } from '@deck.gl/core'
import type maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

import type { RouteAgent, StressSegment } from '#/hooks/simulation/useRouteSimulation'
import { initialViewState } from '#/lib/simulation/geo-coords'
import { useDeckLayers } from '#/hooks/simulation/useDeckLayers'
import { RotateCcw, ZoomIn, ZoomOut, ChevronUp, ChevronDown, RotateCw } from 'lucide-react'
import { Button } from '#/components/ui/button'

const DARK_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
const LIGHT_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

const TRAIL_LENGTH = 12

interface DeckGridProps {
  agent: RouteAgent
  tick: number
  isDark: boolean
  isPlaying: boolean
  stressSegments: StressSegment[]
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

function add3DBuildings(map: maplibregl.Map, isDark: boolean) {
  if (map.getSource('openfreemap')) return

  map.addSource('openfreemap', {
    type: 'vector',
    url: 'https://tiles.openfreemap.org/planet',
  })

  map.addLayer({
    id: '3d-buildings',
    source: 'openfreemap',
    'source-layer': 'building',
    type: 'fill-extrusion',
    minzoom: 15,
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': isDark ? '#2a2a2a' : '#d4d4d4',
      'fill-extrusion-height': [
        'interpolate', ['linear'], ['zoom'],
        15, 0,
        16, ['get', 'render_height'],
      ],
      'fill-extrusion-base': [
        'interpolate', ['linear'], ['zoom'],
        15, 0,
        16, ['get', 'render_min_height'],
      ],
      'fill-extrusion-opacity': 0.7,
    },
  })
}

export function DeckGrid({ agent, tick, isDark, isPlaying, stressSegments }: DeckGridProps) {
  const mapRef = useRef<MapRef>(null)
  const [viewState, setViewState] = useState<MapViewState>(initialViewState() as MapViewState)

  // Agent lerp animation
  const prevAgentRef = useRef({ lng: agent.lng, lat: agent.lat, tick })
  const lerpRef = useRef({ progress: 1, startPos: [agent.lng, agent.lat] as [number, number] })
  const [agentPos, setAgentPos] = useState<[number, number]>([agent.lng, agent.lat])

  // Trail tracking
  const trailRef = useRef<Array<{ lng: number; lat: number }>>([])

  // Detect agent movement
  useEffect(() => {
    const prev = prevAgentRef.current
    if (prev.lng !== agent.lng || prev.lat !== agent.lat) {
      trailRef.current = [
        { lng: prev.lng, lat: prev.lat },
        ...trailRef.current,
      ].slice(0, TRAIL_LENGTH)

      lerpRef.current = {
        progress: 0,
        startPos: [prev.lng, prev.lat],
      }
      prevAgentRef.current = { lng: agent.lng, lat: agent.lat, tick }
    }

    if (!isPlaying) {
      setAgentPos([agent.lng, agent.lat])
      lerpRef.current.progress = 1
    }
  }, [agent.lng, agent.lat, tick, isPlaying])

  // Animation frame for lerp
  useEffect(() => {
    if (!isPlaying) return

    let frameId: number
    const startTime = performance.now()
    const duration = 200

    function animate() {
      const elapsed = performance.now() - startTime
      const t = Math.min(elapsed / duration, 1)
      const eased = smoothstep(t)
      lerpRef.current.progress = eased

      const start = lerpRef.current.startPos
      const lng = start[0] + (agent.lng - start[0]) * eased
      const lat = start[1] + (agent.lat - start[1]) * eased
      setAgentPos([lng, lat])

      if (t < 1) {
        frameId = requestAnimationFrame(animate)
      }
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [agent.lng, agent.lat, isPlaying])

  const layers = useDeckLayers({
    agent,
    agentPos,
    isDark,
    trailPositions: trailRef.current,
    stressSegments,
  })

  // Ref so the persistent styledata listener always reads the current theme
  const isDarkRef = useRef(isDark)
  isDarkRef.current = isDark

  // On initial load: add buildings + register styledata listener for style swaps
  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap()
    if (!map) return

    add3DBuildings(map, isDarkRef.current)

    map.on('styledata', () => {
      if (!map.getSource('openfreemap')) {
        add3DBuildings(map, isDarkRef.current)
      }
    })
  }, [])

  // Zoom controls
  const handleResetView = useCallback(() => {
    setViewState(initialViewState() as MapViewState)
  }, [])

  const handleZoomIn = useCallback(() => {
    setViewState(v => ({ ...v, zoom: Math.min(v.zoom + 0.5, 19) }))
  }, [])

  const handleZoomOut = useCallback(() => {
    setViewState(v => ({ ...v, zoom: Math.max(v.zoom - 0.5, 14) }))
  }, [])

  const handlePitchUp = useCallback(() => {
    setViewState(v => ({ ...v, pitch: Math.min((v.pitch ?? 0) + 10, 60) }))
  }, [])

  const handlePitchDown = useCallback(() => {
    setViewState(v => ({ ...v, pitch: Math.max((v.pitch ?? 0) - 10, 0) }))
  }, [])

  const handleRotate = useCallback(() => {
    setViewState(v => ({ ...v, bearing: (v.bearing ?? 0) + 15 }))
  }, [])

  if (typeof window === 'undefined') {
    return <div className="w-full h-full bg-muted animate-pulse" />
  }

  return (
    <div className="relative w-full h-full">
      <DeckGL
        viewState={viewState}
        onViewStateChange={({ viewState: vs }) => setViewState(vs as MapViewState)}
        controller={{ dragRotate: true, touchRotate: true, keyboard: true }}
        layers={layers}
        getTooltip={() => null}
      >
        <Map
          ref={mapRef}
          mapStyle={isDark ? DARK_STYLE : LIGHT_STYLE}
          reuseMaps
          attributionControl={false}
          onLoad={handleMapLoad}
        />
      </DeckGL>

      {/* View controls */}
      <div className="absolute top-2 right-2 flex flex-col gap-1">
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handleResetView} title="Reset view">
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handleZoomIn} title="Zoom in">
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handleZoomOut} title="Zoom out">
          <ZoomOut className="h-4 w-4" />
        </Button>
        <div className="h-px bg-border my-0.5" />
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handlePitchUp} title="Tilt up (more 3D)">
          <ChevronUp className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handlePitchDown} title="Tilt down (top view)">
          <ChevronDown className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={handleRotate} title="Rotate 15°">
          <RotateCw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
