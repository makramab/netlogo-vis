import { useState, useCallback, useRef, useEffect } from 'react'
import { GRID_HEIGHT, GRID_WIDTH, MIN_X, MAX_Y } from '#/lib/simulation/types'

export function useGridRenderer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [cellSize, setCellSize] = useState(10)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [resizeKey, setResizeKey] = useState(0)
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0, startOffX: 0, startOffY: 0 })

  // Coordinate transforms: NetLogo (center origin, y-up) → Screen (top-left, y-down)
  const screenToNetlogo = useCallback(
    (sx: number, sy: number) => ({
      x: Math.floor((sx - offset.x) / (cellSize * zoom) + MIN_X),
      y: MAX_Y - Math.floor((sy - offset.y) / (cellSize * zoom)),
    }),
    [cellSize, zoom, offset],
  )

  // Resize observer to auto-fit grid to container
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const observer = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      canvas.width = width * window.devicePixelRatio
      canvas.height = height * window.devicePixelRatio

      const cs = Math.min(width / GRID_WIDTH, height / GRID_HEIGHT)
      setCellSize(cs)
      setResizeKey(k => k + 1)
    })

    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  // Wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setZoom(z => Math.max(0.5, Math.min(5, z * delta)))
  }, [])

  // Drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startOffX: offset.x,
      startOffY: offset.y,
    }
  }, [offset])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragRef.current.isDragging) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    setOffset({ x: dragRef.current.startOffX + dx, y: dragRef.current.startOffY + dy })
  }, [])

  const handleMouseUp = useCallback(() => {
    dragRef.current.isDragging = false
  }, [])

  return {
    canvasRef,
    cellSize,
    zoom,
    offset,
    resizeKey,
    screenToNetlogo,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  }
}
