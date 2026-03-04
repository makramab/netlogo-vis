import { useCallback, useEffect, useRef, useState } from 'react'

interface UseComfortTimelineOptions {
  maxTick: number
  onSeek: (tick: number) => void
}

export function useComfortTimeline({ maxTick, onSeek }: UseComfortTimelineOptions) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverTick, setHoverTick] = useState<number | null>(null)
  const [tooltipPos, setTooltipPos] = useState<{ clientX: number; clientY: number } | null>(null)
  const [barWidth, setBarWidth] = useState(300)

  // Measure container width dynamically
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const measure = () => {
      const firstSvg = container.querySelector('svg[data-comfort-bar]')
      if (firstSvg) {
        setBarWidth(firstSvg.getBoundingClientRect().width)
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const tickFromMouseEvent = useCallback(
    (e: React.MouseEvent) => {
      const container = containerRef.current
      if (!container || maxTick === 0) return null

      const firstSvg = container.querySelector('svg[data-comfort-bar]')
      if (!firstSvg) return null

      const rect = firstSvg.getBoundingClientRect()
      // Account for viewBox padding (8px virtual inset on each side)
      const insetFraction = 8 / (barWidth + 16)
      const rawRatio = (e.clientX - rect.left) / rect.width
      const ratio = (rawRatio - insetFraction) / (1 - 2 * insetFraction)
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

  return {
    containerRef,
    barWidth,
    hoverTick,
    tooltipPos,
    handleMouseMove,
    handleMouseLeave,
    handleClick,
  }
}
