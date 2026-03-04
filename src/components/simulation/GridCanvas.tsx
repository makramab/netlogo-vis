import { useEffect, type RefObject } from 'react'
import type { Patch } from '#/lib/simulation/types'
import { GRID_HEIGHT, GRID_WIDTH, MIN_X, MIN_Y } from '#/lib/simulation/types'
import { getColorForPatch } from '#/lib/simulation/grid'

interface GridCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>
  grid: Patch[][]
  isDark: boolean
  cellSize: number
  zoom: number
  offset: { x: number; y: number }
  visitedPatches?: Set<string>
  resizeKey?: number
  onWheel: (e: React.WheelEvent) => void
  onMouseDown: (e: React.MouseEvent) => void
  onMouseMove: (e: React.MouseEvent) => void
  onMouseUp: () => void
}

export function GridCanvas({
  canvasRef,
  grid,
  isDark,
  cellSize,
  zoom,
  offset,
  visitedPatches,
  resizeKey,
  onWheel,
  onMouseDown,
  onMouseMove,
  onMouseUp,
}: GridCanvasProps) {
  // Draw grid whenever dependencies change
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)

    const effectiveSize = cellSize * zoom

    for (let col = 0; col < GRID_WIDTH; col++) {
      for (let row = 0; row < GRID_HEIGHT; row++) {
        const patch = grid[col]![row]!
        const sx = col * effectiveSize + offset.x
        const screenY = (GRID_HEIGHT - 1 - row) * effectiveSize + offset.y

        const visited = patch.isPath && visitedPatches
          ? visitedPatches.has(`${col + MIN_X},${row + MIN_Y}`)
          : false
        ctx.fillStyle = getColorForPatch(patch, isDark, visited)
        ctx.fillRect(sx, screenY, effectiveSize + 0.5, effectiveSize + 0.5)
      }
    }
  }, [canvasRef, grid, isDark, cellSize, zoom, offset, visitedPatches, resizeKey])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ pointerEvents: 'auto' }}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    />
  )
}
