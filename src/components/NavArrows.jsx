import {
  bearingFromMapPos,
  bearingFromLatLng,
  projectHeadingToX,
} from '../game/geo.js'

// In-view navigation arrows pointing toward each reachable location, projected
// onto the current view. In live Street View mode the bearing is geographic
// (and re-aims as you walk); in simulated mode it uses the scene's map grid.
export default function NavArrows({
  level,
  currentNode,
  currentLatLng,
  targets,
  real,
  heading,
  fov,
  onMove,
}) {
  const node = level.nodes[currentNode]
  return (
    <>
      {targets.map((targetId) => {
        const target = level.nodes[targetId]
        const bearing = real
          ? bearingFromLatLng(currentLatLng, target.streetView)
          : bearingFromMapPos(node.mapPos, target.mapPos)
        const { xPercent, visible } = projectHeadingToX(bearing, heading, fov)
        if (!visible) return null
        return (
          <button
            key={targetId}
            className="nav-arrow"
            style={{ left: `${xPercent}%` }}
            onClick={() => onMove(targetId)}
            title={`Travel to ${target.label}`}
          >
            <svg viewBox="0 0 60 60" width="54" height="54">
              <path
                d="M30 6 L52 40 L30 30 L8 40 Z"
                fill="rgba(255,240,210,0.9)"
                stroke="#3a2c14"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="nav-arrow-label">{target.label}</span>
          </button>
        )
      })}
    </>
  )
}
