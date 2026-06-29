import { useState } from 'react'

// Fast-travel menu. Every location is reachable from any point in the level.
// Solved-hotspot locations are marked so the player can track progress.
export default function DestinationsHUD({ level, currentNode, solvedHotspots, onTravel }) {
  const [open, setOpen] = useState(false)
  const order = level.nodeOrder || Object.keys(level.nodes)

  return (
    <div className={`destinations ${open ? 'destinations--open' : ''}`}>
      <button className="destinations-toggle" onClick={() => setOpen((o) => !o)}>
        <span className="destinations-icon">🗺</span>
        <span>Travel</span>
      </button>
      {open && (
        <div className="destinations-panel">
          <h3>Locations</h3>
          <ul>
            {order.map((id) => {
              const n = level.nodes[id]
              const here = id === currentNode
              const hsHere = level.hotspots.filter((h) => h.node === id)
              const allSolved =
                hsHere.length > 0 && hsHere.every((h) => solvedHotspots.includes(h.id))
              return (
                <li key={id}>
                  <button
                    className={`destination ${here ? 'destination--here' : ''}`}
                    onClick={() => {
                      onTravel(id)
                      setOpen(false)
                    }}
                    disabled={here}
                  >
                    <span className="destination-label">{n.label}</span>
                    <span className="destination-tags">
                      {n.isExit && <span className="tag tag-exit">Exit</span>}
                      {hsHere.length > 0 && (
                        <span className={`tag ${allSolved ? 'tag-done' : 'tag-todo'}`}>
                          {allSolved ? '✓ solved' : '🔍 puzzle'}
                        </span>
                      )}
                      {here && <span className="tag tag-here">You are here</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
