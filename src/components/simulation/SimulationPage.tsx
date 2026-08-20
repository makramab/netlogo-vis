import { useRouteSimulation } from '#/hooks/simulation/useRouteSimulation'
import { usePlayback } from '#/hooks/simulation/usePlayback'
import { useIsDark } from '#/hooks/simulation/useTheme'
import { DeckGrid } from '#/components/simulation/DeckGrid'
import { PlaybackControls } from '#/components/simulation/PlaybackControls'
import { StressChart } from '#/components/simulation/StressChart'
import { ComfortTimeline } from '#/components/simulation/ComfortTimeline'
import { PanelCard, InfoRow } from '#/components/simulation/PanelCard'
import { Card } from '#/components/ui/card'
import { ROUTE_WAYPOINTS } from '#/lib/simulation/route-geo'
import { getStressLabel } from '#/lib/simulation/types'
import { CALIBRATED_PARAMS } from '#/lib/simulation/calibrated-params'

function currentFatigue(ticksWalked: number, cumulativeStress: number): number {
  if (ticksWalked <= 20) return 0
  return Math.max(0, Math.min(CALIBRATED_PARAMS.fatigueCap, cumulativeStress / (ticksWalked * 10)))
}

export function SimulationPage() {
  const { tick, maxTick, agent, abmAgent, stressHistory, stressSegments, comfortHistory, goToTick, stepForward, reset } = useRouteSimulation()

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
              stressSegments={stressSegments}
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

          <ComfortTimeline
            data={comfortHistory}
            currentTick={tick}
            onSeek={goToTick}
          />
        </div>

        {/* Right: Agent info + Charts */}
        <div className="flex flex-col gap-3 md:gap-4">
          <PanelCard title="Agent">
            <div className="grid grid-cols-1 gap-y-1">
              <InfoRow label="Position" value={`(${abmAgent.x}, ${abmAgent.y})`} />
              <InfoRow label="Phase" value={String(abmAgent.phase)} />
              <InfoRow label="Stress" value={`${getStressLabel(abmAgent.stress)} (${abmAgent.stress.toFixed(2)})`} />
              <InfoRow label="Fatigue" value={currentFatigue(abmAgent.ticksWalked, abmAgent.cumulativeStress).toFixed(3)} />
              <InfoRow label="Segment" value={`${agent.segmentIndex + 1} / ${ROUTE_WAYPOINTS.length - 1}`} />
              <InfoRow label="From" value={currentWaypoint?.streets ?? ''} />
              <InfoRow label="To" value={nextWaypoint?.streets ?? 'End'} />
            </div>
          </PanelCard>

          <StressChart
            data={stressHistory}
            currentTick={tick}
            onSeek={goToTick}
          />
        </div>
      </div>
    </div>
  )
}
