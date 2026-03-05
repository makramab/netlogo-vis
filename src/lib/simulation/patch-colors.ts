import type { Patch, StressLevel } from '#/lib/simulation/types'

/** Get hex color for a patch based on theme and visited state. */
export function getPatchColorHex(patch: Patch, isDark: boolean, visited?: boolean): string {
  if (patch.isPath) {
    if (visited) return isDark ? '#2dd4bf' : '#14b8a6'
    return isDark ? '#e53935' : '#f44336'
  }
  switch (patch.landuse) {
    case 'roof': return isDark ? '#0a0a0a' : '#424242'
    case 'park':
    case 'park-2': return isDark ? '#2d6a30' : '#4caf50'
    case 'arterial road':
    case 'collector road':
    case 'collector road 2':
    case 'local road': return isDark ? '#525252' : '#b0b0b0'
    case 'mix use': return isDark ? '#9c4d7a' : '#e91e8c'
    case 'commercial': return isDark ? '#3a5f8a' : '#2196f3'
    default: return isDark ? '#171717' : '#f8f9fa'
  }
}

/** Check if a patch is a building (roof, mix use, or commercial). */
export function isBuilding(patch: Patch): boolean {
  return patch.landuse === 'roof' || patch.landuse === 'mix use' || patch.landuse === 'commercial'
}

/** Check if a patch is a road. */
export function isRoad(patch: Patch): boolean {
  return (
    patch.landuse === 'arterial road' ||
    patch.landuse === 'collector road' ||
    patch.landuse === 'collector road 2' ||
    patch.landuse === 'local road'
  )
}

/** Check if a patch is a park. */
export function isPark(patch: Patch): boolean {
  return patch.landuse === 'park' || patch.landuse === 'park-2'
}

/** Get building extrusion height in meters based on landuse. */
export function getBuildingExtrusion(patch: Patch): number {
  switch (patch.landuse) {
    case 'roof': return 45
    case 'commercial': return 30
    case 'mix use': return 30
    default: return 15
  }
}

/** Get stress level hex color for Deck.gl rendering. */
export function stressLevelToHex(stressLevel: StressLevel): string {
  switch (stressLevel) {
    case 'stress': return '#ef4444'
    case 'relief': return '#3b82f6'
    case 'baseline': return '#a3a3a3'
  }
}

/** Convert hex color string to Deck.gl RGBA array. */
export function hexToRgba(hex: string, alpha = 255): [number, number, number, number] {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return [r, g, b, alpha]
}
