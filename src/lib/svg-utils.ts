/**
 * SVG path utilities for Catmull-Rom spline interpolation and blob shape generation.
 */

/**
 * Convert a series of points into a smooth Catmull-Rom cubic bezier SVG path string.
 */
export function catmullRomToBezierPath(
  points: { x: number; y: number }[],
): string {
  if (points.length < 2) return ''
  if (points.length === 2) {
    return `M${points[0]!.x},${points[0]!.y}L${points[1]!.x},${points[1]!.y}`
  }

  const tension = 0.5
  let d = `M${points[0]!.x},${points[0]!.y}`

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)]!
    const p1 = points[i]!
    const p2 = points[i + 1]!
    const p3 = points[Math.min(i + 2, points.length - 1)]!

    const cp1x = p1.x + (p2.x - p0.x) / 6 * tension * 3
    const cp1y = p1.y + (p2.y - p0.y) / 6 * tension * 3
    const cp2x = p2.x - (p3.x - p1.x) / 6 * tension * 3
    const cp2y = p2.y - (p3.y - p1.y) / 6 * tension * 3

    d += `C${cp1x},${cp1y},${cp2x},${cp2y},${p2.x},${p2.y}`
  }

  return d
}

/**
 * Build a mirrored blob SVG path for a comfort metric over time.
 * The blob expands vertically proportional to the metric value (0-maxValue scale).
 */
export function buildBlobPath(
  values: { tick: number; value: number }[],
  width: number,
  height: number,
  maxValue: number,
): string {
  if (values.length === 0) return ''

  const midY = height / 2
  const halfHeight = height / 2 - 1
  const maxTick = values[values.length - 1]!.tick

  const scaleX = (tick: number) =>
    maxTick > 0 ? (tick / maxTick) * width : 0

  const topPoints: { x: number; y: number }[] = []
  const bottomPoints: { x: number; y: number }[] = []

  for (const d of values) {
    const x = scaleX(d.tick)
    const h = (d.value / maxValue) * halfHeight
    topPoints.push({ x, y: midY - h })
    bottomPoints.push({ x, y: midY + h })
  }

  const topPath = catmullRomToBezierPath(topPoints)
  const revBottom = [...bottomPoints].reverse()
  const bottomPath = catmullRomToBezierPath(revBottom)

  return `${topPath}L${revBottom[0]!.x},${revBottom[0]!.y}${bottomPath.slice(bottomPath.indexOf('C'))}Z`
}
