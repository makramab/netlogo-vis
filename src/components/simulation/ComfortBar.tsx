import type { ComfortDataPoint, MetricConfig } from '#/types/simulation'
import { buildBlobPath } from '#/lib/svg-utils'
import { useBarMetrics } from '#/hooks/simulation/useBarMetrics'
import { BarShell } from '#/components/simulation/BarShell'
import { BAR_HEIGHT, MAX_VALUE } from '#/components/simulation/ComfortTimeline'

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
  const { progressX, hoverX } = useBarMetrics({ data, currentTick, hoverTick, barWidth })

  const values = data.map(d => ({ tick: d.tick, value: d[metric.key] as number }))
  const blobPath = buildBlobPath(values, barWidth, BAR_HEIGHT, MAX_VALUE)

  const currentPoint = data.find(d => d.tick === currentTick)
  const currentVal = currentPoint ? (currentPoint[metric.key] as number) : 0
  const halfHeight = BAR_HEIGHT / 2 - 1
  const progressR = Math.max(2, (currentVal / MAX_VALUE) * halfHeight)

  return (
    <BarShell
      icon={metric.icon}
      label={metric.label}
      barWidth={barWidth}
      barHeight={BAR_HEIGHT}
      hoverX={hoverX}
    >
      <path
        d={blobPath}
        fill={metric.color}
        fillOpacity={metric.fillOpacity}
        stroke={metric.color}
        strokeWidth={1.5}
        strokeOpacity={0.6}
      />
      <circle
        cx={progressX}
        cy={BAR_HEIGHT / 2}
        r={progressR}
        fill={metric.color}
        stroke="var(--background)"
        strokeWidth={1.5}
      />
    </BarShell>
  )
}
