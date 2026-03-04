import { useCallback, useRef } from 'react'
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
  icon: string
  color: string
  fillOpacity: number
}

const METRICS: MetricConfig[] = [
  { key: 'noise', label: 'Noise', icon: '\u{1F50A}', color: '#8b5cf6', fillOpacity: 0.25 },
  { key: 'sun', label: 'Sun', icon: '\u2600\uFE0F', color: '#f59e0b', fillOpacity: 0.25 },
  { key: 'air', label: 'Air', icon: '\u{1F4A8}', color: '#38bdf8', fillOpacity: 0.25 },
  { key: 'crowd', label: 'Crowd', icon: '\u{1F465}', color: '#fb7185', fillOpacity: 0.25 },
]

const BAR_HEIGHT = 28
const LABEL_WIDTH = 70
const PADDING_RIGHT = 8
const MAX_VALUE = 5

/**
 * Convert Catmull-Rom spline points to SVG cubic bezier path.
 * Tension 0 = Catmull-Rom, produces smooth organic curves through all points.
 */
function catmullRomToBezierPath(
  points: { x: number; y: number }[],
  closed = false,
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

  if (closed) d += 'Z'
  return d
}

/**
 * Build a symmetric blob path: top curve mirrored as bottom curve, closed.
 * The blob's vertical extent at each point = value / MAX_VALUE * halfHeight.
 */
function buildBlobPath(
  data: ComfortDataPoint[],
  metricKey: keyof Omit<ComfortDataPoint, 'tick'>,
  width: number,
  height: number,
): string {
  if (data.length === 0) return ''

  const midY = height / 2
  const halfHeight = height / 2 - 1 // 1px padding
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

  // Build top curve forward, bottom curve backward
  const topPath = catmullRomToBezierPath(topPoints)
  const revBottom = [...bottomPoints].reverse()
  const bottomPath = catmullRomToBezierPath(revBottom)

  // Connect: top curve → line to last bottom → bottom curve → close
  return `${topPath}L${revBottom[0]!.x},${revBottom[0]!.y}${bottomPath.slice(bottomPath.indexOf('C'))}Z`
}

function ComfortBar({
  data,
  metric,
  currentTick,
  barWidth,
  onSeek,
}: {
  data: ComfortDataPoint[]
  metric: MetricConfig
  currentTick: number
  barWidth: number
  onSeek: (tick: number) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0

  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = svgRef.current
      if (!svg || maxTick === 0) return
      const rect = svg.getBoundingClientRect()
      const x = e.clientX - rect.left
      const tick = Math.round((x / rect.width) * maxTick)
      onSeek(Math.max(0, Math.min(tick, maxTick)))
    },
    [maxTick, onSeek],
  )

  const blobPath = buildBlobPath(data, metric.key, barWidth, BAR_HEIGHT)

  // Progress indicator position
  const progressX = maxTick > 0 ? (currentTick / maxTick) * barWidth : 0
  const currentPoint = data.find(d => d.tick === currentTick)
  const currentVal = currentPoint ? (currentPoint[metric.key] as number) : 0
  const halfHeight = BAR_HEIGHT / 2 - 1
  const progressR = Math.max(2, (currentVal / MAX_VALUE) * halfHeight)

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-[70px] shrink-0 flex items-center gap-1 text-muted-foreground">
        <span>{metric.icon}</span>
        <span className="font-medium">{metric.label}</span>
      </span>
      <svg
        ref={svgRef}
        width="100%"
        height={BAR_HEIGHT}
        viewBox={`0 0 ${barWidth} ${BAR_HEIGHT}`}
        preserveAspectRatio="none"
        className="cursor-pointer flex-1"
        onClick={handleClick}
        role="img"
        aria-label={`${metric.label} comfort timeline`}
      >
        {/* Background track */}
        <rect
          x={0}
          y={BAR_HEIGHT / 2 - 0.5}
          width={barWidth}
          height={1}
          fill="var(--border)"
        />
        {/* Blob fill */}
        <path
          d={blobPath}
          fill={metric.color}
          fillOpacity={metric.fillOpacity}
          stroke={metric.color}
          strokeWidth={1.5}
          strokeOpacity={0.6}
        />
        {/* Progress circle */}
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
  // Use a reasonable default width for the SVG viewBox coordinate space.
  // The SVG scales to fill available width via width="100%" + preserveAspectRatio="none".
  const barWidth = 600

  return (
    <PanelCard title="Comfort Along Route">
      <div className="flex flex-col gap-1.5">
        {METRICS.map(metric => (
          <ComfortBar
            key={metric.key}
            data={data}
            metric={metric}
            currentTick={currentTick}
            barWidth={barWidth}
            onSeek={onSeek}
          />
        ))}
      </div>
    </PanelCard>
  )
}
