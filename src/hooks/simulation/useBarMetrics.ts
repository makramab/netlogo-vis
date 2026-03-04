import type { ComfortDataPoint } from '#/types/simulation'

interface UseBarMetricsOptions {
  data: ComfortDataPoint[]
  currentTick: number
  hoverTick: number | null
  barWidth: number
}

export function useBarMetrics({ data, currentTick, hoverTick, barWidth }: UseBarMetricsOptions) {
  const maxTick = data.length > 0 ? data[data.length - 1]!.tick : 0
  const progressX = maxTick > 0 ? (currentTick / maxTick) * barWidth : 0
  const hoverX = hoverTick !== null && maxTick > 0
    ? (hoverTick / maxTick) * barWidth
    : null

  return { maxTick, progressX, hoverX }
}
