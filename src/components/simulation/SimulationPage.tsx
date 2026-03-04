import { useState } from 'react'
import type { Patch } from '#/lib/simulation/types'
import { getStressColor } from '#/lib/simulation/types'
import { useSimulation } from '#/hooks/simulation/useSimulation'
import { usePlayback } from '#/hooks/simulation/usePlayback'
import { useIsDark } from '#/hooks/simulation/useTheme'
import { useGridRenderer } from '#/hooks/simulation/useGridRenderer'
import { GridCanvas } from '#/components/simulation/GridCanvas'
import { AgentOverlay } from '#/components/simulation/AgentOverlay'
import { PlaybackControls } from '#/components/simulation/PlaybackControls'
import { StressChart } from '#/components/simulation/StressChart'
import { ComfortTimeline } from '#/components/simulation/ComfortTimeline'
import { PatchInspector } from '#/components/simulation/PatchInspector'
import { PanelCard, InfoRow } from '#/components/simulation/PanelCard'
import { Card } from '#/components/ui/card'

export function SimulationPage() {
  const {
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
  } = useSimulation()

  const { isPlaying, speed, setSpeed, togglePlay } = usePlayback({
    tick,
    maxTick,
    stepForward,
  })

  const isDark = useIsDark()

  const {
    canvasRef,
    cellSize,
    zoom,
    offset,
    resizeKey,
    screenToNetlogo,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  } = useGridRenderer()

  const [hoveredPatch, setHoveredPatch] = useState<Patch | null>(null)
  const [selectedPatch, setSelectedPatch] = useState<Patch | null>(null)

  const displayPatch = selectedPatch ?? hoveredPatch

  return (
    <div className="min-h-screen p-2 md:p-4 lg:p-6 bg-background">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-3 md:mb-4 pl-10 lg:pl-0">
        <h1 className="text-lg md:text-xl font-bold">
          Manhattan Stress ABM
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2 py-1 rounded bg-secondary text-muted-foreground">
            Tick {tick} / {maxTick}
          </span>
          <span
            className="text-xs font-semibold px-2 py-1 rounded"
            style={{
              color: getStressColor(agent.stressLevel),
              backgroundColor: `color-mix(in oklch, ${getStressColor(agent.stressLevel)} 15%, transparent)`,
            }}
          >
            {agent.stressLevel}
          </span>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-3 md:gap-4">
        {/* Left: Grid + Controls */}
        <div className="flex flex-col gap-3 md:gap-4">
          {/* Grid container */}
          <Card
            className="relative p-0 gap-0 overflow-hidden"
            style={{ aspectRatio: '61 / 51', maxHeight: '70vh' }}
          >
            <GridCanvas
              canvasRef={canvasRef}
              grid={grid}
              isDark={isDark}
              cellSize={cellSize}
              zoom={zoom}
              offset={offset}
              visitedPatches={visitedPatches}
              resizeKey={resizeKey}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
            />
            <AgentOverlay
              agent={agent}
              grid={grid}
              cellSize={cellSize}
              zoom={zoom}
              offset={offset}
              screenToNetlogo={screenToNetlogo}
              onPatchHover={setHoveredPatch}
              onPatchClick={setSelectedPatch}
            />
          </Card>

          <PlaybackControls
            tick={tick}
            maxTick={maxTick}
            isPlaying={isPlaying}
            speed={speed}
            onTogglePlay={togglePlay}
            onStepForward={stepForward}
            onStepBackward={stepBackward}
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

        {/* Right: Chart + Inspector */}
        <div className="flex flex-col gap-3 md:gap-4">
          <StressChart
            data={stressHistory}
            currentTick={tick}
            onSeek={goToTick}
          />

          {/* Agent info card */}
          <PanelCard title="Agent">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
              <InfoRow label="Position" value={`(${agent.x}, ${agent.y})`} />
              <InfoRow label="Phase" value={String(agent.phase)} />
              <InfoRow label="Stress" value={`${agent.stressLevel} (${agent.stress})`} />
              <InfoRow label="Timer" value={String(agent.stressTimer)} />
            </div>
          </PanelCard>

          <PatchInspector patch={displayPatch} />
        </div>
      </div>
    </div>
  )
}
