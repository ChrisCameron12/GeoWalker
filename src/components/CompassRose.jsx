// A segmented compass that is "assembled" from fragments. Used at small size in
// the HUD (with a live needle) and at large size in the celebratory FX overlay.
//
// Props:
//   size           pixel size
//   total          number of fragments the ring is divided into
//   lit            how many segments are filled (collected)
//   animateIndex   index of a segment to play the "snap-in" animation (or -1)
//   needleRotation degrees to rotate the needle (null hides it)
//   complete       true to play the finished-compass flourish
//   lost           true to spin the needle aimlessly (fog-of-war)

const C = 50 // centre
const R = 40 // ring radius
const GAP = 12 // degrees of gap between segments

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180 // 0° = top
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const s = polar(cx, cy, r, endDeg)
  const e = polar(cx, cy, r, startDeg)
  const large = endDeg - startDeg <= 180 ? 0 : 1
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`
}

export default function CompassRose({
  size = 64,
  total = 3,
  lit = 0,
  animateIndex = -1,
  needleRotation = null,
  complete = false,
  lost = false,
}) {
  const seg = 360 / total
  const segments = Array.from({ length: total }, (_, i) => {
    const start = i * seg + GAP / 2
    const end = (i + 1) * seg - GAP / 2
    return { i, d: arcPath(C, C, R, start, end), isLit: i < lit }
  })

  return (
    <svg
      className={`rose ${complete ? 'rose--complete' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
    >
      <defs>
        <radialGradient id="roseFace" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#28333d" />
          <stop offset="100%" stopColor="#0c141b" />
        </radialGradient>
        <linearGradient id="roseLit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe7a8" />
          <stop offset="100%" stopColor="#c79a3a" />
        </linearGradient>
      </defs>

      {/* face */}
      <circle cx={C} cy={C} r={R - 4} fill="url(#roseFace)" stroke="#1a242c" strokeWidth="1" />

      {/* fragment segments */}
      {segments.map((s) => (
        <path
          key={s.i}
          d={s.d}
          className={`rose-seg ${s.isLit ? 'rose-seg--lit' : 'rose-seg--empty'} ${
            s.i === animateIndex ? 'rose-seg--pop' : ''
          }`}
          stroke={s.isLit ? 'url(#roseLit)' : 'rgba(199,154,58,0.25)'}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={s.isLit ? 'none' : '2 5'}
        />
      ))}

      {/* cardinal marks */}
      {['N', 'E', 'S', 'W'].map((c, i) => {
        const p = polar(C, C, R - 13, i * 90)
        return (
          <text
            key={c}
            x={p.x}
            y={p.y + 3}
            textAnchor="middle"
            className={`rose-cardinal ${c === 'N' ? 'rose-cardinal--n' : ''}`}
          >
            {c}
          </text>
        )
      })}

      {/* needle */}
      {needleRotation != null && (
        <g
          className={`rose-needle ${lost ? 'rose-needle--lost' : ''}`}
          style={{ transform: `rotate(${needleRotation}deg)`, transformOrigin: '50px 50px' }}
        >
          <polygon points="50,18 45,50 55,50" fill="#d24a2f" />
          <polygon points="50,82 45,50 55,50" fill="#e9e2cf" />
        </g>
      )}
      <circle cx={C} cy={C} r="4" fill="#ffce6b" stroke="#7a5a12" strokeWidth="1" />
    </svg>
  )
}
