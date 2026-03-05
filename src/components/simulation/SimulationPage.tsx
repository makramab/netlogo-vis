import { useRouteSimulation } from '#/hooks/simulation/useRouteSimulation'
import { usePlayback } from '#/hooks/simulation/usePlayback'
import { useIsDark } from '#/hooks/simulation/useTheme'
import { DeckGrid } from '#/components/simulation/DeckGrid'
import { PlaybackControls } from '#/components/simulation/PlaybackControls'
import { PanelCard, InfoRow } from '#/components/simulation/PanelCard'
import { Card } from '#/components/ui/card'
import { ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'

export function SimulationPage() {
  const { tick, maxTick, agent, goToTick, stepForward, reset } = useRouteSimulation()

  const { isPlaying, speed, setSpeed, togglePlay, pause } = usePlayback({
    tick,
    maxTick,
    stepForward,
  })

  const isDark = useIsDark()

  // Current waypoint label
  const currentWaypoint = ROUTE_WAYPOINTS[agent.segmentIndex] ?? ROUTE_WAYPOINTS[0]!
  const nextWaypoint = ROUTE_WAYPOINTS[agent.segmentIndex + 1]

  return (
    <div className="min-h-screen p-2 md:p-4 lg:p-6 bg-background">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-3 md:mb-4 pl-10 lg:pl-0">
        <h1 className="text-lg md:text-xl font-bold">
          Manhattan Stress ABM
        </h1>
        <span className="text-xs font-mono px-2 py-1 rounded bg-secondary text-muted-foreground">
          Tick {tick} / {maxTick}
        </span>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-3 md:gap-4">
        {/* Left: Map + Controls */}
        <div className="flex flex-col gap-3 md:gap-4">
          <Card
            className="relative p-0 gap-0 overflow-hidden"
            style={{ aspectRatio: '4 / 3', maxHeight: '70vh' }}
          >
            <DeckGrid
              agent={agent}
              tick={tick}
              isDark={isDark}
              isPlaying={isPlaying}
            />
          </Card>

          <PlaybackControls
            tick={tick}
            maxTick={maxTick}
            isPlaying={isPlaying}
            speed={speed}
            onTogglePlay={togglePlay}
            onPause={pause}
            onReset={reset}
            onSpeedChange={setSpeed}
            onScrub={goToTick}
          />
        </div>

        {/* Right: Agent info */}
        <div className="flex flex-col gap-3 md:gap-4">
          <PanelCard title="Agent">
            <div className="grid grid-cols-1 gap-y-1">
              <InfoRow label="Position" value={`${agent.lat.toFixed(6)}, ${agent.lng.toFixed(6)}`} />
              <InfoRow label="Segment" value={`${agent.segmentIndex + 1} / ${ROUTE_WAYPOINTS.length - 1}`} />
              <InfoRow label="From" value={currentWaypoint?.streets ?? ''} />
              <InfoRow label="To" value={nextWaypoint?.streets ?? 'End'} />
              <InfoRow label="Progress" value={`${Math.round(agent.segmentProgress * 100)}%`} />
            </div>
          </PanelCard>
        </div>
      </div>
    </div>
  )
}
