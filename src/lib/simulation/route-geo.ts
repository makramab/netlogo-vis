/** Real-world route waypoints derived from OpenStreetMap intersection coordinates.
 *
 * Route: W 3rd & LaGuardia → W 3rd & Mercer → Mercer & E 8th →
 *        E 8th & University → University south past Waverly →
 *        Washington Sq East → Washington Sq South.
 */

export interface RouteWaypoint {
  label: string
  streets: string
  lat: number
  lng: number
}

export const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  { label: '1. Start', streets: 'West 3rd St & LaGuardia Pl', lat: 40.7293265, lng: -73.9978721 },
  { label: '2. Turn left', streets: 'West 3rd St & Mercer St', lat: 40.7282036, lng: -73.9955850 },
  { label: '3. Turn left', streets: 'Mercer St & East 8th St', lat: 40.7309483, lng: -73.9932574 },
  { label: '4. Turn left', streets: 'East 8th St & University Pl', lat: 40.7316016, lng: -73.9948040 },
  { label: '5. Pass Waverly', streets: 'University Pl & Waverly Pl', lat: 40.7307210, lng: -73.9955665 },
  { label: '6. End', streets: 'Washington Sq East & Washington Sq South', lat: 40.7295644, lng: -73.9965723 },
]

/** Route as a single polyline [[lng, lat], ...] for Deck.gl PathLayer. */
export const ROUTE_PATH: [number, number][] = ROUTE_WAYPOINTS.map(wp => [wp.lng, wp.lat])
