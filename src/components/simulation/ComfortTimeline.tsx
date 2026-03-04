import { Volume2, Sun, Wind, Users, CarFront, Route, Building2, TrafficCone, Fence, Waypoints } from 'lucide-react'
import type { ComfortDataPoint } from '#/types/simulation'
import { useComfortTimeline } from '#/hooks/simulation/useComfortTimeline'
import { PanelCard } from '#/components/simulation/PanelCard'
import { ComfortBar } from '#/components/simulation/ComfortBar'
import { BooleanBar } from '#/components/simulation/BooleanBar'

export interface MetricConfig {
  key: keyof Omit<ComfortDataPoint, 'tick'>
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
  fillOpacity: number
}

export const METRICS: MetricConfig[] = [
  { key: 'noise', label: 'Noise', icon: Volume2, color: '#8b5cf6', fillOpacity: 0.25 },
  { key: 'sun', label: 'Sun', icon: Sun, color: '#f59e0b', fillOpacity: 0.25 },
  { key: 'air', label: 'Air', icon: Wind, color: '#38bdf8', fillOpacity: 0.25 },
  { key: 'crowd', label: 'Crowd', icon: Users, color: '#fb7185', fillOpacity: 0.25 },
]

export const BAR_HEIGHT = 28
export const BOOL_BAR_HEIGHT = 14
export const MAX_VALUE = 5

export type BooleanKey = 'highTraffic' | 'bigRoad' | 'highBuildingShadow' | 'hasTrafficLight' | 'median' | 'complexCrossing'

export interface BooleanMetricConfig {
  key: BooleanKey
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
}

export const BOOLEAN_METRICS: BooleanMetricConfig[] = [
  { key: 'highTraffic', label: 'Traffic', icon: CarFront, color: '#f97316' },
  { key: 'bigRoad', label: 'Big Road', icon: Route, color: '#a78bfa' },
  { key: 'highBuildingShadow', label: 'Bld. Shdw', icon: Building2, color: '#6b7280' },
  { key: 'hasTrafficLight', label: 'Trf. Light', icon: TrafficCone, color: '#22c55e' },
  { key: 'median', label: 'Median', icon: Fence, color: '#facc15' },
  { key: 'complexCrossing', label: 'Complex', icon: Waypoints, color: '#ec4899' },
]

const VALUE_LABELS = ['None', 'Very Low', 'Low', 'Moderate', 'High', 'Very High']

function getValueLabel(value: number): string {
  return VALUE_LABELS[Math.round(Math.max(0, Math.min(value, 5)))] ?? 'Unknown'
}

interface ComfortTimelineProps {
  data: ComfortDataPoint[]
  currentTick: number
  onSeek: (tick: number) => void
}

export function ComfortTimeline({ data, currentTick, onSeek }: ComfortTimelineProps) {
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0
  const {
    containerRef,
    barWidth,
    hoverTick,
    tooltipPos,
    handleMouseMove,
    handleMouseLeave,
    handleClick,
  } = useComfortTimeline({ maxTick, onSeek })

  const hoverData = hoverTick !== null && hoverTick >= 0 && hoverTick < data.length
    ? data[hoverTick]!
    : null

  return (
    <PanelCard title="Comfort Along Route">
      <div
        ref={containerRef}
        className="flex flex-col gap-1.5 cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {METRICS.map(metric => (
          <ComfortBar
            key={metric.key}
            data={data}
            metric={metric}
            currentTick={currentTick}
            hoverTick={hoverTick}
            barWidth={barWidth}
          />
        ))}

        <div className="border-t border-border my-1 pt-1 flex flex-col gap-0.5">
          {BOOLEAN_METRICS.map(metric => (
            <BooleanBar
              key={metric.key}
              data={data}
              metric={metric}
              currentTick={currentTick}
              hoverTick={hoverTick}
              barWidth={barWidth}
            />
          ))}
        </div>
      </div>

      {/* Tooltip rendered via fixed positioning to avoid clipping */}
      {hoverData && tooltipPos && (
        <div
          className="pointer-events-none fixed z-50 rounded-lg border bg-card px-3 py-2 text-xs shadow-md"
          style={{
            left: tooltipPos.clientX,
            top: tooltipPos.clientY - 12,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="font-semibold text-card-foreground mb-1">
            Tick {hoverData.tick}
          </div>
          <div className="flex flex-col gap-0.5">
            {METRICS.map(m => {
              const val = hoverData[m.key] as number
              return (
                <div key={m.key} className="flex items-center gap-1.5">
                  <m.icon size={12} className="shrink-0" style={{ color: m.color }} />
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="ml-auto font-medium text-card-foreground pl-3">
                    {val} — {getValueLabel(val)}
                  </span>
                </div>
              )
            })}
          </div>
          {BOOLEAN_METRICS.some(m => hoverData[m.key]) && (
            <div className="border-t border-border mt-1 pt-1 flex flex-col gap-0.5">
              {BOOLEAN_METRICS.filter(m => hoverData[m.key]).map(m => (
                <div key={m.key} className="flex items-center gap-1.5">
                  <m.icon size={12} className="shrink-0" style={{ color: m.color }} />
                  <span className="text-muted-foreground">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </PanelCard>
  )
}
