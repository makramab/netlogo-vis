import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
} from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Slider } from '#/components/ui/slider'
import { Card } from '#/components/ui/card'

interface PlaybackControlsProps {
  tick: number
  maxTick: number
  isPlaying: boolean
  speed: number
  onTogglePlay: () => void
  onStepForward: () => void
  onStepBackward: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
  onScrub: (tick: number) => void
}

export function PlaybackControls({
  tick,
  maxTick,
  isPlaying,
  speed,
  onTogglePlay,
  onStepForward,
  onStepBackward,
  onReset,
  onSpeedChange,
  onScrub,
}: PlaybackControlsProps) {
  return (
    <Card className="p-3 md:p-4 gap-3">
      {/* Scrub bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono min-w-[2.5rem] sm:min-w-[3rem] text-right text-muted-foreground">
          {tick}
        </span>
        <Slider
          min={0}
          max={maxTick}
          value={[tick]}
          onValueChange={([v]) => onScrub(v)}
          className="flex-1"
        />
        <span className="text-xs font-mono min-w-[2.5rem] sm:min-w-[3rem] text-muted-foreground">
          {maxTick}
        </span>
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="icon" onClick={onReset} aria-label="Reset">
            <RotateCcw size={16} />
          </Button>
          <Button variant="secondary" size="icon" onClick={onStepBackward} aria-label="Step backward">
            <SkipBack size={16} />
          </Button>
          <Button variant="default" size="icon" onClick={onTogglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </Button>
          <Button variant="secondary" size="icon" onClick={onStepForward} aria-label="Step forward">
            <SkipForward size={16} />
          </Button>
        </div>

        {/* Speed slider */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">
            Speed
          </label>
          <Slider
            min={1}
            max={30}
            value={[speed]}
            onValueChange={([v]) => onSpeedChange(v)}
            className="w-16 sm:w-20 md:w-28"
          />
          <span className="text-xs font-mono min-w-[2.5rem] text-muted-foreground">
            {speed}/s
          </span>
        </div>
      </div>
    </Card>
  )
}
