import type { ComfortDataPoint } from '#/types/simulation'
import { buildBlobPath } from '#/lib/svg-utils'
import { type MetricConfig, BAR_HEIGHT, MAX_VALUE } from '#/components/simulation/ComfortTimeline'

interface ComfortBarProps {
  data: ComfortDataPoint[]
  metric: MetricConfig
  currentTick: number
  hoverTick: number | null
  barWidth: number
}

export function ComfortBar({
  data,
  metric,
  currentTick,
  hoverTick,
  barWidth,
}: ComfortBarProps) {
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0
  const values = data.map(d => ({ tick: d.tick, value: d[metric.key] as number }))
  const blobPath = buildBlobPath(values, barWidth, BAR_HEIGHT, MAX_VALUE)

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
      <span className="text-xs w-[60px] sm:w-[70px] shrink-0 flex items-center gap-1.5 text-muted-foreground">
        <metric.icon size={14} className="shrink-0" />
        <span className="font-medium">{metric.label}</span>
      </span>
      <svg
        width="100%"
        height={BAR_HEIGHT}
        viewBox={`-8 0 ${barWidth + 16} ${BAR_HEIGHT}`}
        preserveAspectRatio="none"
        className="flex-1"
        data-comfort-bar
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={-8}
          y={BAR_HEIGHT / 2 - 0.5}
          width={barWidth + 16}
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
