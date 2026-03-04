import { useCallback } from 'react'
import type { Agent, Patch } from '#/lib/simulation/types'
import { MIN_X, MAX_Y } from '#/lib/simulation/types'
import { getStressColor } from '#/lib/simulation/types'
import { getPatch } from '#/lib/simulation/grid'

interface AgentOverlayProps {
  agent: Agent
  grid: Patch[][]
  cellSize: number
  zoom: number
  offset: { x: number; y: number }
  screenToNetlogo: (sx: number, sy: number) => { x: number; y: number }
  onPatchHover: (patch: Patch | null) => void
  onPatchClick: (patch: Patch | null) => void
}

export function AgentOverlay({
  agent,
  grid,
  cellSize,
  zoom,
  offset,
  screenToNetlogo,
  onPatchHover,
  onPatchClick,
}: AgentOverlayProps) {
  const effectiveSize = cellSize * zoom

  // Agent position in screen coordinates
  const agentSx = (agent.x - MIN_X) * effectiveSize + offset.x + effectiveSize / 2
  const agentSy = (MAX_Y - agent.y) * effectiveSize + offset.y + effectiveSize / 2
  const agentRadius = effectiveSize * 0.6

  const patchFromEvent = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const { x: nx, y: ny } = screenToNetlogo(e.clientX - rect.left, e.clientY - rect.top)
      return getPatch(grid, nx, ny) ?? null
    },
    [grid, screenToNetlogo],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => onPatchHover(patchFromEvent(e)),
    [patchFromEvent, onPatchHover],
  )

  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => onPatchClick(patchFromEvent(e)),
    [patchFromEvent, onPatchClick],
  )

  const handleMouseLeave = useCallback(() => {
    onPatchHover(null)
  }, [onPatchHover])

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: 'auto' }}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onMouseLeave={handleMouseLeave}
    >
      {/* Agent marker */}
      <circle
        cx={agentSx}
        cy={agentSy}
        r={agentRadius}
        fill={getStressColor(agent.stressLevel)}
        stroke="white"
        strokeWidth={2}
        style={{ pointerEvents: 'none' }}
      />
      {/* Direction indicator */}
      <circle
        cx={agentSx}
        cy={agentSy}
        r={agentRadius * 0.3}
        fill="white"
        opacity={0.8}
        style={{ pointerEvents: 'none' }}
      />
    </svg>
  )
}
