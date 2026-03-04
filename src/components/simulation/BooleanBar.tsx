import type { ComfortDataPoint, BooleanMetricConfig } from '#/types/simulation'
import { useBarMetrics } from '#/hooks/simulation/useBarMetrics'
import { BarShell } from '#/components/simulation/BarShell'
import { BOOL_BAR_HEIGHT } from '#/components/simulation/ComfortTimeline'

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
  const { maxTick, progressX, hoverX } = useBarMetrics({ data, currentTick, hoverTick, barWidth })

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

  return (
    <BarShell
      icon={metric.icon}
      iconSize={12}
      label={metric.label}
      barWidth={barWidth}
      barHeight={BOOL_BAR_HEIGHT}
      hoverX={hoverX}
    >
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
      <line
        x1={progressX}
        y1={1}
        x2={progressX}
        y2={BOOL_BAR_HEIGHT - 1}
        stroke="var(--foreground)"
        strokeWidth={1.5}
        strokeOpacity={0.6}
      />
    </BarShell>
  )
}
