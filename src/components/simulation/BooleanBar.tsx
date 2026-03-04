import type { ComfortDataPoint } from '#/types/simulation'
import { type BooleanMetricConfig, BOOL_BAR_HEIGHT } from '#/components/simulation/ComfortTimeline'

interface BooleanBarProps {
  data: ComfortDataPoint[]
  metric: BooleanMetricConfig
  currentTick: number
  hoverTick: number | null
  barWidth: number
}

export function BooleanBar({
  data,
  metric,
  currentTick,
  hoverTick,
  barWidth,
}: BooleanBarProps) {
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0

  const segments: { x1: number; x2: number }[] = []
  let segStart: number | null = null
  for (let i = 0; i < data.length; i++) {
    const val = data[i]![metric.key]
    const x = maxTick > 0 ? (data[i]!.tick / maxTick) * barWidth : 0
    if (val && segStart === null) {
      segStart = x
    } else if (!val && segStart !== null) {
      segments.push({ x1: segStart, x2: x })
      segStart = null
    }
  }
  if (segStart !== null) {
    segments.push({ x1: segStart, x2: barWidth })
  }

  const progressX = maxTick > 0 ? (currentTick / maxTick) * barWidth : 0
  const hoverX = hoverTick !== null && maxTick > 0
    ? (hoverTick / maxTick) * barWidth
    : null

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-[60px] sm:w-[70px] shrink-0 flex items-center gap-1.5 text-muted-foreground">
        <metric.icon size={12} className="shrink-0" />
        <span className="font-medium truncate">{metric.label}</span>
      </span>
      <svg
        width="100%"
        height={BOOL_BAR_HEIGHT}
        viewBox={`-8 0 ${barWidth + 16} ${BOOL_BAR_HEIGHT}`}
        preserveAspectRatio="none"
        className="flex-1"
        data-comfort-bar
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={-8}
          y={BOOL_BAR_HEIGHT / 2 - 0.5}
          width={barWidth + 16}
          height={1}
          fill="var(--border)"
        />
        {segments.map((seg, i) => (
          <rect
            key={i}
            x={seg.x1}
            y={1}
            width={seg.x2 - seg.x1}
            height={BOOL_BAR_HEIGHT - 2}
            rx={2}
            fill={metric.color}
            fillOpacity={0.35}
            stroke={metric.color}
            strokeWidth={1}
            strokeOpacity={0.5}
          />
        ))}
        {hoverX !== null && (
          <line
            x1={hoverX}
            y1={0}
            x2={hoverX}
            y2={BOOL_BAR_HEIGHT}
            stroke="var(--muted-foreground)"
            strokeWidth={1}
            strokeOpacity={0.5}
            strokeDasharray="2 2"
          />
        )}
        <line
          x1={progressX}
          y1={1}
          x2={progressX}
          y2={BOOL_BAR_HEIGHT - 1}
          stroke="var(--foreground)"
          strokeWidth={1.5}
          strokeOpacity={0.6}
        />
      </svg>
    </div>
  )
}
