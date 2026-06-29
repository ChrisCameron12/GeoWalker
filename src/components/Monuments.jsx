// Stylised SVG silhouettes for the simulated panorama. Each is anchored to the
// bottom of a 200x200 viewBox so it "stands" on the horizon line.

function Pyramid({ fill }) {
  return (
    <>
      <polygon points="100,20 195,185 5,185" fill={fill} />
      <polygon points="100,20 100,185 5,185" fill="#000" opacity="0.18" />
      <polygon points="100,20 110,40 100,40" fill="#fff" opacity="0.06" />
    </>
  )
}

export function GreatPyramid({ fill = '#b9893f' }) {
  return <Pyramid fill={fill} />
}

export function PyramidFar({ fill = '#8a6a39' }) {
  return <Pyramid fill={fill} />
}

export function Sphinx({ fill = '#c39a55' }) {
  // Side profile, facing right. A deliberately flat face hints at the missing nose.
  return (
    <g fill={fill}>
      {/* reclining body */}
      <path d="M10,185 L10,150 Q40,140 70,142 L150,150 Q175,152 190,170 L190,185 Z" />
      {/* front paws */}
      <rect x="150" y="165" width="42" height="20" rx="3" />
      {/* chest / head base */}
      <path d="M150,150 L150,95 Q150,80 168,80 L184,80 Q192,82 192,100 L192,160 Z" />
      {/* headdress (nemes) */}
      <path d="M148,98 Q150,72 172,72 L190,72 Q196,86 192,104 L168,100 Z" fill={fill} />
      <rect x="150" y="96" width="44" height="8" fill="#000" opacity="0.18" />
      {/* face block — flat front, no nose */}
      <rect x="178" y="92" width="16" height="34" rx="2" fill={fill} />
      <rect x="184" y="100" width="6" height="3" fill="#000" opacity="0.35" />
      <rect x="184" y="112" width="7" height="2" fill="#000" opacity="0.3" />
    </g>
  )
}

export function Wall({ fill = '#7c6038' }) {
  return (
    <g fill={fill}>
      <rect x="0" y="120" width="200" height="65" />
      {[...Array(5)].map((_, i) => (
        <rect key={i} x={i * 40 + 2} y="122" width="36" height="28" fill="#000" opacity="0.12" />
      ))}
      {[...Array(4)].map((_, i) => (
        <rect key={'b' + i} x={i * 40 + 22} y="152" width="36" height="28" fill="#000" opacity="0.08" />
      ))}
    </g>
  )
}

export function Columns({ fill = '#9a7c4a' }) {
  const xs = [20, 70, 120, 168]
  const heights = [120, 70, 110, 55]
  return (
    <g fill={fill}>
      <rect x="0" y="178" width="200" height="10" />
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x} y={185 - heights[i]} width="26" height={heights[i]} rx="2" />
          <rect x={x - 3} y={185 - heights[i]} width="32" height="8" />
          <rect x={x + 4} y={185 - heights[i] + 4} width="4" height={heights[i] - 8} fill="#000" opacity="0.15" />
        </g>
      ))}
    </g>
  )
}

export function Doorway({ fill = '#6b5430' }) {
  // A great pylon gateway with a glowing sealed door.
  return (
    <g>
      <polygon points="30,185 45,40 90,40 95,185" fill={fill} />
      <polygon points="170,185 155,40 110,40 105,185" fill={fill} />
      <rect x="45" y="35" width="110" height="14" fill={fill} />
      <rect x="80" y="95" width="40" height="90" fill="#1a1206" />
      <rect x="80" y="95" width="40" height="90" fill="url(#doorGlow)" opacity="0.5" />
      <defs>
        <linearGradient id="doorGlow" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffce6b" />
          <stop offset="1" stopColor="#ffce6b" stopOpacity="0" />
        </linearGradient>
      </defs>
    </g>
  )
}

export function Colosseum({ fill = '#c9a86a' }) {
  const tier1 = [20, 50, 80, 110, 140]
  const tier2 = [30, 60, 90, 120]
  return (
    <g fill={fill}>
      {/* main amphitheatre mass */}
      <path d="M10,185 L14,112 Q60,94 110,96 Q166,98 180,132 L184,185 Z" />
      {/* taller intact wall on the left, ruined toward the right */}
      <path d="M14,112 Q40,88 80,90 L76,70 Q44,72 18,92 Z" />
      {/* lower tier arches */}
      {tier1.map((x, i) => (
        <rect key={i} x={x} y="150" width="16" height="32" rx="7" fill="#000" opacity="0.3" />
      ))}
      {/* upper tier arches */}
      {tier2.map((x, i) => (
        <rect key={'u' + i} x={x} y="118" width="14" height="26" rx="7" fill="#000" opacity="0.22" />
      ))}
    </g>
  )
}

export function Arch({ fill = '#bfa05f' }) {
  // A triumphal arch with three openings (à la the Arch of Constantine).
  return (
    <g fill={fill}>
      <rect x="30" y="72" width="140" height="113" />
      <rect x="24" y="56" width="152" height="18" />
      {/* central arch */}
      <path d="M86,185 L86,122 Q100,104 114,122 L114,185 Z" fill="#000" opacity="0.5" />
      {/* side arches */}
      <path d="M44,185 L44,142 Q54,130 64,142 L64,185 Z" fill="#000" opacity="0.42" />
      <path d="M136,185 L136,142 Q146,130 156,142 L156,185 Z" fill="#000" opacity="0.42" />
      {/* attic detail */}
      <rect x="70" y="76" width="6" height="44" fill="#000" opacity="0.15" />
      <rect x="124" y="76" width="6" height="44" fill="#000" opacity="0.15" />
    </g>
  )
}

export function TempleFront({ fill = '#cdb277' }) {
  const cols = [38, 66, 94, 122, 150]
  return (
    <g fill={fill}>
      {/* pediment */}
      <polygon points="28,82 100,42 172,82" />
      <rect x="28" y="82" width="144" height="14" />
      {/* columns */}
      {cols.map((x, i) => (
        <g key={i}>
          <rect x={x} y="96" width="13" height="86" />
          <rect x={x + 4} y="100" width="3" height="78" fill="#000" opacity="0.15" />
        </g>
      ))}
      <rect x="22" y="180" width="156" height="6" />
    </g>
  )
}

// A tapering Khmer "lotus-bud" tower (prasat) as a polygon point string.
function towerPoints(cx, base, h, w) {
  const half = w / 2
  return [
    [cx - half, base],
    [cx - half * 0.78, base - h * 0.45],
    [cx - half * 0.46, base - h * 0.72],
    [cx - half * 0.2, base - h * 0.9],
    [cx, base - h],
    [cx + half * 0.2, base - h * 0.9],
    [cx + half * 0.46, base - h * 0.72],
    [cx + half * 0.78, base - h * 0.45],
    [cx + half, base],
  ]
    .map((p) => p.join(','))
    .join(' ')
}

export function AngkorWat({ fill = '#6b7155' }) {
  const base = 150
  const towers = [
    { x: 34, h: 52, w: 26 },
    { x: 66, h: 80, w: 32 },
    { x: 100, h: 116, w: 40 },
    { x: 134, h: 80, w: 32 },
    { x: 166, h: 52, w: 26 },
  ]
  return (
    <g fill={fill}>
      <rect x="14" y={base - 6} width="172" height="8" />
      <rect x="20" y={base} width="160" height="35" />
      {towers.map((t, i) => (
        <polygon key={i} points={towerPoints(t.x, base, t.h, t.w)} />
      ))}
      {/* gallery entrance */}
      <rect x="92" y={base + 8} width="16" height="27" rx="6" fill="#000" opacity="0.32" />
    </g>
  )
}

export function AngkorTower({ fill = '#6b7155' }) {
  return (
    <g fill={fill}>
      <rect x="44" y="170" width="112" height="15" />
      <polygon points={towerPoints(100, 172, 150, 78)} />
      {/* tier lines */}
      {[40, 78, 112].map((y, i) => (
        <rect key={i} x="66" y={y} width="68" height="3" fill="#000" opacity="0.12" />
      ))}
    </g>
  )
}

export function Banyan({ fill = '#6b7155' }) {
  // A strangler-fig "tree temple" — ruined wall gripped by spreading roots.
  return (
    <g>
      {/* ruined wall */}
      <g fill={fill}>
        <rect x="38" y="118" width="124" height="67" />
        <rect x="44" y="138" width="30" height="47" fill="#000" opacity="0.28" />
        <rect x="126" y="138" width="30" height="47" fill="#000" opacity="0.28" />
      </g>
      {/* trunk + draping roots, lighter mossed wood */}
      <g fill="#7d7a52">
        <path d="M90,118 Q84,76 100,50 Q116,76 110,118 Z" />
        <path d="M93,118 Q86,150 80,185 L90,185 Q96,150 100,118 Z" />
        <path d="M109,118 Q117,150 124,185 L114,185 Q108,150 104,118 Z" />
        <path d="M70,118 Q60,150 56,185 L64,185 Q72,150 78,124 Z" opacity="0.85" />
      </g>
      {/* canopy */}
      <g fill="#2f5a2f">
        <ellipse cx="100" cy="46" rx="64" ry="34" />
        <ellipse cx="58" cy="58" rx="34" ry="24" />
        <ellipse cx="146" cy="58" rx="34" ry="24" />
        <ellipse cx="100" cy="30" rx="40" ry="22" fill="#37683a" />
      </g>
    </g>
  )
}

export function Foliage() {
  // Dense jungle undergrowth used to frame the scene (always green).
  return (
    <g>
      <ellipse cx="44" cy="158" rx="62" ry="46" fill="#244a24" />
      <ellipse cx="120" cy="162" rx="74" ry="52" fill="#2f5a2f" />
      <ellipse cx="176" cy="158" rx="52" ry="44" fill="#244a24" />
      <ellipse cx="86" cy="146" rx="46" ry="38" fill="#37683a" />
      <path d="M60,160 q-30,-62 -8,-98" stroke="#2f5a2f" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M150,160 q30,-58 10,-96" stroke="#2f5a2f" strokeWidth="7" fill="none" strokeLinecap="round" />
    </g>
  )
}

export function Palm({ fill }) {
  return (
    <g>
      <path d="M95,185 L100,66 L105,185 Z" fill="#5a4a2e" />
      <g stroke="#2f6b3a" strokeWidth="8" fill="none" strokeLinecap="round">
        <path d="M100,68 q-42,-6 -66,20" />
        <path d="M100,68 q42,-6 66,20" />
        <path d="M100,68 q-32,-30 -46,-58" />
        <path d="M100,68 q32,-30 46,-58" />
        <path d="M100,68 q-9,-36 2,-60" />
      </g>
    </g>
  )
}

const REGISTRY = {
  greatPyramid: GreatPyramid,
  pyramidFar: PyramidFar,
  sphinx: Sphinx,
  wall: Wall,
  columns: Columns,
  doorway: Doorway,
  colosseum: Colosseum,
  arch: Arch,
  templeFront: TempleFront,
  angkorWat: AngkorWat,
  angkorTower: AngkorTower,
  banyan: Banyan,
  foliage: Foliage,
  palm: Palm,
}

export default function Monument({ type, fill }) {
  const Cmp = REGISTRY[type] || GreatPyramid
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" width="100%" height="100%">
      <Cmp fill={fill} />
    </svg>
  )
}
