// Affine transformation: NetLogo grid → real-world coordinates.
// Derived from least-squares fit of the 4 WSP park corners:
//   Sim park zone (x: -17…-6, y: -9…-4) → OSM boundary of Washington Square Park.
//   Fit error: 0.3m at the 4th (verification) corner.
//
// Note: cells are NOT square — ~13m in x-direction, ~58m in y-direction.
// This matches the real WSP proportions (144m wide × 291m tall) mapped to 11×5 cells.

// Forward transform: lng = A11*x + A12*y + B1,  lat = A21*x + A22*y + B2
const A11 = 0.0000843636
const A12 = -0.0005827200
const A21 = 0.0000988455
const A22 = 0.0002853600
const B1 = -74.0004094982
const B2 = 40.7338813627

// Inverse transform (precomputed from 2x2 matrix inverse of A)
// det(A) = A11*A22 - A12*A21
const DET = A11 * A22 - A12 * A21
const INV_A11 = A22 / DET
const INV_A12 = -A12 / DET
const INV_A21 = -A21 / DET
const INV_A22 = A11 / DET

// Camera bearing: angle of the x-axis in real-world coordinates
// x-axis direction = (A11, A21) in (lng, lat) → bearing from north
const BEARING_DEG = -Math.atan2(A11, A21) * (180 / Math.PI)

// WSP center for initial camera position
const WSP_LNG = -73.9973
const WSP_LAT = 40.7308

/** Convert NetLogo grid coordinates to [lng, lat]. */
export function netlogoToLngLat(x: number, y: number): [number, number] {
  return [
    A11 * x + A12 * y + B1,
    A21 * x + A22 * y + B2,
  ]
}

/** Convert [lng, lat] to NetLogo grid coordinates. */
export function lngLatToNetlogo(lng: number, lat: number): { x: number; y: number } {
  const dlng = lng - B1
  const dlat = lat - B2
  return {
    x: Math.round(INV_A11 * dlng + INV_A12 * dlat),
    y: Math.round(INV_A21 * dlng + INV_A22 * dlat),
  }
}

/** Get the 4 corner coordinates of a cell as [lng, lat][] for PolygonLayer. */
export function cellPolygon(x: number, y: number): [number, number][] {
  const offsets: [number, number][] = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
    [-0.5, -0.5],
  ]
  return offsets.map(([ox, oy]) => netlogoToLngLat(x + ox, y + oy))
}

/** Initial Deck.gl view state centered on WSP. */
export function initialViewState() {
  return {
    longitude: WSP_LNG,
    latitude: WSP_LAT,
    zoom: 15.2,
    pitch: 45,
    bearing: BEARING_DEG,
    minZoom: 13,
    maxZoom: 19,
  }
}
