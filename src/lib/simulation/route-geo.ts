/** Real-world route waypoints, approximated for manhattan_stress_abm_v2.nlogo's
 * own patch grid (phases from its `move-main` procedure).
 *
 * This is a deliberate approximation, not a precise re-geocoding: v2.nlogo's
 * grid is a simplified/proportional abstraction meant for easy parameter
 * exploration, not a survey-accurate map. Turn points that correspond to the
 * same real intersection as the site's original route reuse those verified
 * lat/lng values; the few turn points introduced by v2's finer phase
 * breakdown (not present in the original waypoint list) are approximated
 * from nearby known intersections.
 *
 * Route: W 3rd St (Wash Sq Vlg) → Lafayette St → Astor Pl → 4th Ave →
 *        E 8th St → Greene St → W 4th St → [V1/V2 are separate recorded
 *        walks] → Washington Sq S (enter park) → inside park → Washington
 *        Sq N/E → University Pl & Wash Mews → 5th Ave → W 9th St → 6th Ave →
 *        W 4th St → back to Washington Sq S (end).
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
  { label: '1. Start', streets: 'W 3rd St & Washington Square Vlg', lat: 40.7289, lng: -73.9971, patchX: 1, patchY: 0 },
  { label: '2. Turn left', streets: 'W 3rd St & Lafayette St', lat: 40.7272894, lng: -73.9936231, patchX: 17, patchY: 0 },
  { label: '3. Turn right', streets: 'Lafayette St & Astor Pl', lat: 40.7298564, lng: -73.9913946, patchX: 17, patchY: 16 },
  { label: '4. Turn left', streets: 'Astor Pl & 4th Ave', lat: 40.729675, lng: -73.990883, patchX: 21, patchY: 16 },
  { label: '5. Turn left', streets: 'Astor Pl & 4th Ave (upper)', lat: 40.729954, lng: -73.990797, patchX: 21, patchY: 18 },
  { label: '6. Turn left', streets: 'E 8th St & Greene St', lat: 40.7312848, lng: -73.9940524, patchX: 5, patchY: 18 },
  { label: '7. Turn right', streets: 'Greene St & W 4th St', lat: 40.7291865, lng: -73.9958200, patchX: 5, patchY: 5 },
  { label: '8. V1 end', streets: 'W 4th St (near Greene)', lat: 40.7291, lng: -73.9963, patchX: 1, patchY: 5 },
  { label: '9. V2 start', streets: 'Washington Sq S & LaGuardia Pl', lat: 40.7299438, lng: -73.9973576, patchX: -3, patchY: 7 },
  { label: '10. Inside park', streets: 'WSP north path', lat: 40.7306, lng: -73.9973, patchX: -3, patchY: 12 },
  { label: '11. Turn right', streets: 'Washington Sq N & Washington Sq E', lat: 40.7307210, lng: -73.9955665, patchX: -1, patchY: 12 },
  { label: '12. Turn left', streets: 'University Pl & Washington Mews', lat: 40.7312141, lng: -73.9951339, patchX: -1, patchY: 15 },
  { label: '13. Turn right', streets: 'Washington Mews & 5th Ave', lat: 40.7318643, lng: -73.9966562, patchX: -7, patchY: 15 },
  { label: '14. Turn left', streets: '5th Ave & W 9th St', lat: 40.7328696, lng: -73.9959296, patchX: -7, patchY: 23 },
  { label: '15. Turn left', streets: 'W 9th St & 6th Ave', lat: 40.7341463, lng: -73.9991816, patchX: -22, patchY: 23 },
  { label: '16. Turn left', streets: '6th Ave & W 4th St', lat: 40.7317060, lng: -74.0009540, patchX: -22, patchY: 7 },
  { label: '17. End', streets: 'Washington Sq S & LaGuardia Pl', lat: 40.7299438, lng: -73.9973576, patchX: -3, patchY: 7 },
]

/** Route as a single polyline [[lng, lat], ...] for Deck.gl PathLayer. */
export const ROUTE_PATH: [number, number][] = ROUTE_WAYPOINTS.map(wp => [wp.lng, wp.lat])
