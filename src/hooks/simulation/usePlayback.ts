import { useState, useCallback, useEffect, useRef } from 'react'

interface UsePlaybackProps {
  tick: number
  maxTick: number
  stepForward: () => void
}

export function usePlayback({ tick, maxTick, stepForward }: UsePlaybackProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(10) // ticks per second
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const togglePlay = useCallback(() => setIsPlaying(p => !p), [])
  const pause = useCallback(() => setIsPlaying(false), [])

  // Auto-pause at end
  useEffect(() => {
    if (tick >= maxTick) {
      setIsPlaying(false)
    }
  }, [tick, maxTick])

  // Interval-based playback
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        stepForward()
      }, 1000 / speed)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isPlaying, speed, stepForward])

  return {
    isPlaying,
    speed,
    setSpeed,
    togglePlay,
    pause,
  }
}
