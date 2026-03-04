import { useCallback, useRef, useState } from 'react'
import { Volume2, Sun, Wind, Users } from 'lucide-react'
import type { ComfortDataPoint } from '#/hooks/simulation/useSimulation'
import { PanelCard } from '#/components/simulation/PanelCard'

interface ComfortTimelineProps {
  data: ComfortDataPoint[]
  currentTick: number
  onSeek: (tick: number) => void
}

interface MetricConfig {
  key: keyof Omit<ComfortDataPoint, 'tick'>
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
  fillOpacity: number
}

const METRICS: MetricConfig[] = [
  { key: 'noise', label: 'Noise', icon: Volume2, color: '#8b5cf6', fillOpacity: 0.25 },
  { key: 'sun', label: 'Sun', icon: Sun, color: '#f59e0b', fillOpacity: 0.25 },
  { key: 'air', label: 'Air', icon: Wind, color: '#38bdf8', fillOpacity: 0.25 },
  { key: 'crowd', label: 'Crowd', icon: Users, color: '#fb7185', fillOpacity: 0.25 },
]

const BAR_HEIGHT = 28
const MAX_VALUE = 5

const VALUE_LABELS = ['None', 'Very Low', 'Low', 'Moderate', 'High', 'Very High']

function getValueLabel(value: number): string {
  return VALUE_LABELS[Math.round(Math.max(0, Math.min(value, 5)))] ?? 'Unknown'
}

function catmullRomToBezierPath(
  points: { x: number; y: number }[],
): string {
  if (points.length < 2) return ''
  if (points.length === 2) {
    return `M${points[0]!.x},${points[0]!.y}L${points[1]!.x},${points[1]!.y}`
  }

  const tension = 0.5
  let d = `M${points[0]!.x},${points[0]!.y}`

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)]!
    const p1 = points[i]!
    const p2 = points[i + 1]!
    const p3 = points[Math.min(i + 2, points.length - 1)]!

    const cp1x = p1.x + (p2.x - p0.x) / 6 * tension * 3
    const cp1y = p1.y + (p2.y - p0.y) / 6 * tension * 3
    const cp2x = p2.x - (p3.x - p1.x) / 6 * tension * 3
    const cp2y = p2.y - (p3.y - p1.y) / 6 * tension * 3

    d += `C${cp1x},${cp1y},${cp2x},${cp2y},${p2.x},${p2.y}`
  }

  return d
}

function buildBlobPath(
  data: ComfortDataPoint[],
  metricKey: keyof Omit<ComfortDataPoint, 'tick'>,
  width: number,
  height: number,
): string {
  if (data.length === 0) return ''

  const midY = height / 2
  const halfHeight = height / 2 - 1
  const maxTick = data[data.length - 1]!.tick

  const scaleX = (tick: number) =>
    maxTick > 0 ? (tick / maxTick) * width : 0

  const topPoints: { x: number; y: number }[] = []
  const bottomPoints: { x: number; y: number }[] = []

  for (const d of data) {
    const x = scaleX(d.tick)
    const val = d[metricKey] as number
    const h = (val / MAX_VALUE) * halfHeight
    topPoints.push({ x, y: midY - h })
    bottomPoints.push({ x, y: midY + h })
  }

  const topPath = catmullRomToBezierPath(topPoints)
  const revBottom = [...bottomPoints].reverse()
  const bottomPath = catmullRomToBezierPath(revBottom)

  return `${topPath}L${revBottom[0]!.x},${revBottom[0]!.y}${bottomPath.slice(bottomPath.indexOf('C'))}Z`
}

function ComfortBar({
  data,
  metric,
  currentTick,
  hoverTick,
  barWidth,
}: {
  data: ComfortDataPoint[]
  metric: MetricConfig
  currentTick: number
  hoverTick: number | null
  barWidth: number
}) {
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0
  const blobPath = buildBlobPath(data, metric.key, barWidth, BAR_HEIGHT)

  const progressX = maxTick > 0 ? (currentTick / maxTick) * barWidth : 0
  const currentPoint = data.find(d => d.tick === currentTick)
  const currentVal = currentPoint ? (currentPoint[metric.key] as number) : 0
  const halfHeight = BAR_HEIGHT / 2 - 1
  const progressR = Math.max(2, (currentVal / MAX_VALUE) * halfHeight)

  const hoverX = hoverTick !== null && maxTick > 0
    ? (hoverTick / maxTick) * barWidth
    : null

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-[70px] shrink-0 flex items-center gap-1.5 text-muted-foreground">
        <metric.icon size={14} className="shrink-0" />
        <span className="font-medium">{metric.label}</span>
      </span>
      <svg
        width="100%"
        height={BAR_HEIGHT}
        viewBox={`0 0 ${barWidth} ${BAR_HEIGHT}`}
        preserveAspectRatio="none"
        className="flex-1"
        data-comfort-bar
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={0}
          y={BAR_HEIGHT / 2 - 0.5}
          width={barWidth}
          height={1}
          fill="var(--border)"
        />
        <path
          d={blobPath}
          fill={metric.color}
          fillOpacity={metric.fillOpacity}
          stroke={metric.color}
          strokeWidth={1.5}
          strokeOpacity={0.6}
        />
        {/* Hover crosshair on this bar */}
        {hoverX !== null && (
          <line
            x1={hoverX}
            y1={0}
            x2={hoverX}
            y2={BAR_HEIGHT}
            stroke="var(--muted-foreground)"
            strokeWidth={1}
            strokeOpacity={0.5}
            strokeDasharray="2 2"
          />
        )}
        <circle
          cx={progressX}
          cy={BAR_HEIGHT / 2}
          r={progressR}
          fill={metric.color}
          stroke="var(--background)"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  )
}

export function ComfortTimeline({ data, currentTick, onSeek }: ComfortTimelineProps) {
  const barWidth = 600
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverTick, setHoverTick] = useState<number | null>(null)
  const [tooltipPos, setTooltipPos] = useState<{ clientX: number; clientY: number } | null>(null)

  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0

  const tickFromMouseEvent = useCallback(
    (e: React.MouseEvent) => {
      const container = containerRef.current
      if (!container || maxTick === 0) return null

      const firstSvg = container.querySelector('svg[data-comfort-bar]')
      if (!firstSvg) return null

      const rect = firstSvg.getBoundingClientRect()
      const x = e.clientX - rect.left
      const ratio = x / rect.width
      if (ratio < 0 || ratio > 1) return null
      return Math.round(ratio * maxTick)
    },
    [maxTick],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const tick = tickFromMouseEvent(e)
      if (tick === null) {
        setHoverTick(null)
        setTooltipPos(null)
        return
      }
      setHoverTick(Math.max(0, Math.min(tick, maxTick)))
      setTooltipPos({ clientX: e.clientX, clientY: e.clientY })
    },
    [tickFromMouseEvent, maxTick],
  )

  const handleMouseLeave = useCallback(() => {
    setHoverTick(null)
    setTooltipPos(null)
  }, [])

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const tick = tickFromMouseEvent(e)
      if (tick !== null) {
        onSeek(Math.max(0, Math.min(tick, maxTick)))
      }
    },
    [tickFromMouseEvent, maxTick, onSeek],
  )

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
        </div>
      )}
    </PanelCard>
  )
}
