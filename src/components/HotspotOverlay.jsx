import { projectHeadingToX } from '../game/geo.js'

function HotspotIcon({ kind }) {
  if (kind === 'tablet') {
    return (
      <svg viewBox="0 0 48 48" width="100%" height="100%">
        <rect x="12" y="6" width="24" height="36" rx="3" fill="#1c140a" stroke="#ffce6b" strokeWidth="2" />
        <line x1="17" y1="14" x2="31" y2="14" stroke="#ffce6b" strokeWidth="2" />
        <line x1="17" y1="21" x2="31" y2="21" stroke="#ffce6b" strokeWidth="2" />
        <line x1="17" y1="28" x2="27" y2="28" stroke="#ffce6b" strokeWidth="2" />
      </svg>
    )
  }
  // magnifying glass
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%">
      <circle cx="20" cy="20" r="12" fill="rgba(255,206,107,0.15)" stroke="#ffce6b" strokeWidth="3" />
      <line x1="29" y1="29" x2="40" y2="40" stroke="#ffce6b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

// Renders the interactive hotspots for the current node, projected onto the
// view by heading. Solved hotspots show a subdued checkmark.
export default function HotspotOverlay({ hotspots, heading, fov, solved, onOpen }) {
  return (
    <>
      {hotspots.map((h) => {
        const { xPercent, visible } = projectHeadingToX(h.heading, heading, fov)
        if (!visible) return null
        const isSolved = solved.includes(h.id)
        // pitch shifts the icon vertically a little
        const top = 46 - (h.pitch || 0) * 1.5
        return (
          <button
            key={h.id}
            className={`hotspot ${isSolved ? 'hotspot--solved' : ''}`}
            style={{ left: `${xPercent}%`, top: `${top}%` }}
            onClick={() => !isSolved && onOpen(h.id)}
            disabled={isSolved}
            title={h.title}
            aria-label={h.title}
          >
            <span className="hotspot-pulse" />
            <span className="hotspot-icon">
              {isSolved ? (
                <svg viewBox="0 0 48 48" width="100%" height="100%">
                  <circle cx="24" cy="24" r="18" fill="rgba(120,200,120,0.2)" stroke="#8fd28f" strokeWidth="3" />
                  <path d="M15 25 l6 6 l12 -14" fill="none" stroke="#8fd28f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <HotspotIcon kind={h.icon} />
              )}
            </span>
            {!isSolved && <span className="hotspot-label">{h.title}</span>}
          </button>
        )
      })}
    </>
  )
}
