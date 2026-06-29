// Top-down schematic map of the level's locations. Click a location to travel.
//
// Layout coordinate space differs by mode so the player marker tracks movement:
//  - Live Street View: real geography (lat/lng → local metres), and the player
//    marker follows `currentLatLng`, so it moves as you walk with the arrows.
//  - Simulated mode: the hand-authored `mapPos` schematic; movement is
//    location-to-location, so the marker sits on the current location.
const clamp = (v) => Math.max(6, Math.min(94, v))

export default function MiniMap({
  level,
  currentNode,
  currentLatLng,
  heading,
  real,
  solvedHotspots,
  onTravel,
}) {
  const ids = level.nodeOrder
  const nodes = ids.map((id) => ({ id, ...level.nodes[id] }))

  // Raw coordinates (north = +y, east = +x) for nodes and the player.
  let rawFor
  let playerRaw
  if (real) {
    const lat0 = nodes[0].streetView.lat
    const k = Math.cos((lat0 * Math.PI) / 180)
    const toM = (ll) => ({
      x: (ll.lng - nodes[0].streetView.lng) * k * 111320,
      y: (ll.lat - nodes[0].streetView.lat) * 110540,
    })
    rawFor = (n) => toM(n.streetView)
    playerRaw = toM(currentLatLng)
  } else {
    rawFor = (n) => n.mapPos
    playerRaw = level.nodes[currentNode].mapPos
  }

  const idToRaw = {}
  nodes.forEach((n) => (idToRaw[n.id] = rawFor(n)))
  const nodeRaw = nodes.map((n) => idToRaw[n.id])

  // Projection fitted to the node bounding box (stable frame).
  const xs = nodeRaw.map((p) => p.x)
  const ys = nodeRaw.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const m = 18
  const span = Math.max(maxX - minX || 1, maxY - minY || 1)
  const scale = (100 - 2 * m) / span
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2
  const toScreen = (p) => ({ x: 50 + (p.x - midX) * scale, y: 50 - (p.y - midY) * scale })

  // Links between locations.
  const seen = new Set()
  const edges = []
  nodes.forEach((n) =>
    (n.links || []).forEach((t) => {
      const key = [n.id, t].sort().join('|')
      if (seen.has(key) || !idToRaw[t]) return
      seen.add(key)
      const a = toScreen(idToRaw[n.id])
      const b = toScreen(idToRaw[t])
      edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })
    }),
  )

  const player = toScreen(playerRaw)
  player.x = clamp(player.x)
  player.y = clamp(player.y)

  // Nearest location (for the caption) — meaningful as you roam in live mode.
  let nearest = currentNode
  let best = Infinity
  nodes.forEach((n) => {
    const d = Math.hypot(idToRaw[n.id].x - playerRaw.x, idToRaw[n.id].y - playerRaw.y)
    if (d < best) {
      best = d
      nearest = n.id
    }
  })

  return (
    <div className="minimap">
      <svg viewBox="0 0 100 100">
        <text x="50" y="9" className="mm-north">
          N
        </text>
        {edges.map((e, i) => (
          <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className="mm-edge" />
        ))}

        {nodes.map((n) => {
          const s = toScreen(idToRaw[n.id])
          const isExit = n.id === level.exitNode
          const hs = level.hotspots.filter((h) => h.node === n.id)
          const solved = hs.length > 0 && hs.every((h) => solvedHotspots.includes(h.id))
          const cls = isExit
            ? 'mm-node mm-node--exit'
            : hs.length > 0
              ? solved
                ? 'mm-node mm-node--done'
                : 'mm-node mm-node--todo'
              : 'mm-node'
          return (
            <g
              key={n.id}
              className="mm-hit"
              onClick={() => n.id !== currentNode && onTravel(n.id)}
              style={{ cursor: n.id === currentNode ? 'default' : 'pointer' }}
            >
              <title>{n.label}</title>
              <circle cx={s.x} cy={s.y} r="3.4" className={cls} />
              {isExit && (
                <text x={s.x} y={s.y + 2.5} className="mm-exit-mark">
                  ★
                </text>
              )}
            </g>
          )
        })}

        {/* player marker — follows live position, with a facing cone */}
        <g className="mm-player" transform={`translate(${player.x} ${player.y})`}>
          <circle r="3.5" className="mm-pulse" />
          <g transform={`rotate(${heading})`}>
            <path className="mm-cone" d="M 0 0 L -8 -19 L 8 -19 Z" />
          </g>
          <circle r="4.3" className="mm-player-dot" />
        </g>
      </svg>
      <div className="mm-label">{level.nodes[nearest].label}</div>
    </div>
  )
}
