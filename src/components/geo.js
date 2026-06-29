// Angle / bearing helpers shared by the panorama viewer, hotspot overlay and
// compass. Headings are compass degrees: 0 = North, 90 = East, 180 = South.

export function normalizeDeg(deg) {
  let d = deg % 360
  if (d < 0) d += 360
  return d
}

// Smallest signed difference a - b in range (-180, 180].
export function angleDelta(a, b) {
  let d = normalizeDeg(a) - normalizeDeg(b)
  if (d > 180) d -= 360
  if (d < -180) d += 360
  return d
}

// Compass bearing from map point A to B, where y increases NORTH, x increases
// EAST. Returns degrees in [0, 360).
export function bearingFromMapPos(a, b) {
  const dx = b.x - a.x // east component
  const dy = b.y - a.y // north component
  const deg = (Math.atan2(dx, dy) * 180) / Math.PI
  return normalizeDeg(deg)
}

export function distanceMapPos(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

// Compass bearing between two lat/lng points (great-circle initial bearing).
export function bearingFromLatLng(a, b) {
  const toRad = (d) => (d * Math.PI) / 180
  const φ1 = toRad(a.lat)
  const φ2 = toRad(b.lat)
  const Δλ = toRad(b.lng - a.lng)
  const y = Math.sin(Δλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  return normalizeDeg((Math.atan2(y, x) * 180) / Math.PI)
}

// Projects a world heading onto the horizontal axis of a viewport that is
// currently looking at `viewHeading` with a horizontal field of view `fov`.
// Returns the x position as a percentage (0–100) and whether it falls within
// view (with a small margin so things ease in/out at the edges).
export function projectHeadingToX(targetHeading, viewHeading, fov) {
  const delta = angleDelta(targetHeading, viewHeading)
  const xPercent = 50 + (delta / fov) * 100
  const visible = Math.abs(delta) <= fov / 2 + 8
  return { xPercent, visible, delta }
}

// Rough metric distance between two lat/lng points (haversine).
export function distanceLatLng(a, b) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dφ = toRad(b.lat - a.lat)
  const dλ = toRad(b.lng - a.lng)
  const φ1 = toRad(a.lat)
  const φ2 = toRad(b.lat)
  const h =
    Math.sin(dφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
