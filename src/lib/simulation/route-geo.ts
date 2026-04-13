/** Real-world route waypoints derived from OpenStreetMap intersection coordinates.
 *
 * Route: W 3rd & WSV → Great Jones & Lafayette → Lafayette & Astor →
 *        Astor & 4th Ave → E 8th & Greene → Greene & W 4th →
 *        Wash Sq S & LaGuardia (enter park) → inner south → SE →
 *        inner east → Wash Sq N & E (exit park) → University & Wash Mews →
 *        Wash Mews & 5th Ave → 5th Ave & W 9th → W 9th & 6th Ave →
 *        6th Ave & W 4th → W 4th & LaGuardia (end).
 *
 * See route-waypoints.md for the editable reference table.
 */

export interface RouteWaypoint {
  label: string
  streets: string
  lat: number
  lng: number
  patchX: number
  patchY: number
}

export const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  { label: '1. Start', streets: 'W 3rd St & Washington Square Vlg', lat: 40.7289, lng: -73.9971, patchX: -5, patchY: -18 },
  { label: '2. Turn left', streets: 'Great Jones St & Lafayette St', lat: 40.7272894, lng: -73.9936231, patchX: 23, patchY: -18 },
  { label: '3. Turn right', streets: 'Lafayette St & Astor Pl', lat: 40.7298564, lng: -73.9913946, patchX: 23, patchY: 11 },
  { label: '4. Turn left', streets: 'Astor Pl & 4th Ave', lat: 40.729675, lng: -73.990883, patchX: 28, patchY: 11 },
  { label: '5. Turn left', streets: 'Astor Pl & 4th Ave (upper)', lat: 40.729954, lng: -73.990797, patchX: 28, patchY: 19 },
  { label: '6. Turn left', streets: 'E 8th St & Greene St', lat: 40.7312848, lng: -73.9940524, patchX: 1, patchY: 19 },
  { label: '7. Turn right', streets: 'Greene St & W 4th St', lat: 40.7291865, lng: -73.9958200, patchX: 1, patchY: -13 },
  { label: '8. Turn right', streets: 'Washington Sq S & LaGuardia Pl', lat: 40.7299438, lng: -73.9973576, patchX: -9, patchY: -13 },
  { label: '9. Inside park', streets: 'WSP south inner path', lat: 40.730074, lng: -73.997275, patchX: -9, patchY: -9 },
  { label: '10. Inside park', streets: 'WSP SE junction', lat: 40.729957, lng: -73.996713, patchX: -9, patchY: -5 },
  { label: '11. Inside park', streets: 'WSP east inner path (lower)', lat: 40.730238, lng: -73.996260, patchX: -8, patchY: -4 },
  { label: '12. Inside park', streets: 'WSP east inner path (upper)', lat: 40.730586, lng: -73.996095, patchX: -5, patchY: -4 },
  { label: '13. Exit park', streets: 'Washington Sq N & Washington Sq E', lat: 40.7307210, lng: -73.9955665, patchX: -2, patchY: -4 },
  { label: '14. Turn left', streets: 'University Pl & Washington Mews', lat: 40.7312141, lng: -73.9951339, patchX: -2, patchY: 8 },
  { label: '15. Turn right', streets: 'Washington Mews & 5th Ave', lat: 40.7318643, lng: -73.9966562, patchX: -11, patchY: 8 },
  { label: '16. Turn left', streets: '5th Ave & W 9th St', lat: 40.7328696, lng: -73.9959296, patchX: -11, patchY: 24 },
  { label: '17. Turn left', streets: 'W 9th St & 6th Ave', lat: 40.7341463, lng: -73.9991816, patchX: -22, patchY: 24 },
  { label: '18. Turn left', streets: '6th Ave & W 4th St', lat: 40.7317060, lng: -74.0009540, patchX: -22, patchY: -10 },
  { label: '19. End', streets: 'W 4th St & LaGuardia Pl', lat: 40.7300, lng: -73.9974, patchX: -11, patchY: -10 },
]

/** Route as a single polyline [[lng, lat], ...] for Deck.gl PathLayer. */
export const ROUTE_PATH: [number, number][] = ROUTE_WAYPOINTS.map(wp => [wp.lng, wp.lat])
