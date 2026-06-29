import { useEffect, useRef } from 'react'
import { normalizeDeg, projectHeadingToX } from '../game/geo.js'
import Monument from './Monuments.jsx'

const FOV = 90 // horizontal field of view of the simulated camera, in degrees

const SKIES = {
  dusk: {
    gradient: 'linear-gradient(180deg, #1c2a4a 0%, #6b4a6b 45%, #d98c4a 78%, #f0c27b 100%)',
    monumentFill: '#7a5a30',
    farFill: '#5e4628',
  },
  night: {
    gradient: 'linear-gradient(180deg, #05060f 0%, #131a36 55%, #2a2a4a 100%)',
    monumentFill: '#2c2840',
    farFill: '#22203a',
  },
  day: {
    gradient: 'linear-gradient(180deg, #6fb6e8 0%, #bfe0f5 70%, #e9d8a8 100%)',
    monumentFill: '#b9893f',
    farFill: '#a07b3d',
  },
  jungle: {
    // Humid, hazy rainforest light.
    gradient: 'linear-gradient(180deg, #6f9c86 0%, #9bbb91 45%, #c8d8aa 80%, #e6ecc8 100%)',
    monumentFill: '#6b7155',
    farFill: '#869177',
  },
}

const TERRAINS = {
  desert: 'linear-gradient(180deg, #c79a5b 0%, #9c7136 100%)',
  sand: 'linear-gradient(180deg, #cda567 0%, #a07a3e 100%)',
  stone: 'linear-gradient(180deg, #5a534a 0%, #2e2a25 100%)',
  jungle: 'linear-gradient(180deg, #4a6b38 0%, #20331a 100%)',
}

// A simulated 360° panorama. Reports view heading changes via onHeadingChange.
// Renders monuments by projecting their world heading onto the screen, the same
// way the hotspot/nav overlays do — so everything lines up exactly.
export default function FallbackPanorama({ node, heading, onView, children }) {
  const ref = useRef(null)
  const drag = useRef({ active: false, startX: 0, startHeading: 0 })

  const sky = SKIES[node.scene.sky] || SKIES.dusk
  const terrain = TERRAINS[node.scene.terrain] || TERRAINS.desert
  const isNight = node.scene.sky === 'night'

  useEffect(() => {
    const onUp = () => (drag.current.active = false)
    window.addEventListener('pointerup', onUp)
    return () => window.removeEventListener('pointerup', onUp)
  }, [])

  function onPointerDown(e) {
    // Don't hijack clicks on overlay buttons (hotspots, nav arrows, exit prompt)
    // — let them receive their click instead of starting a look-drag.
    if (e.target.closest('button')) return
    drag.current = { active: true, startX: e.clientX, startHeading: heading }
    if (ref.current?.setPointerCapture) {
      try {
        ref.current.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }
  }

  function onPointerMove(e) {
    if (!drag.current.active) return
    const width = ref.current?.clientWidth || window.innerWidth
    const dx = e.clientX - drag.current.startX
    // Dragging across the full width sweeps one field of view.
    const deltaDeg = -(dx / width) * FOV
    onView({ heading: normalizeDeg(drag.current.startHeading + deltaDeg), fov: FOV })
  }

  return (
    <div
      ref={ref}
      className="pano-fallback"
      style={{ background: sky.gradient, cursor: 'grab', touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
    >
      {/* Celestial body — drifts with heading for depth */}
      <CelestialBody heading={heading} isNight={isNight} />

      {/* Distant haze band on the horizon */}
      <div className="pano-horizon-haze" />

      {/* Monuments projected by heading */}
      {node.scene.monuments.map((m, i) => {
        const { xPercent, visible } = projectHeadingToX(m.heading, heading, FOV)
        if (!visible) return null
        const size = 220 * (m.scale || 1)
        const baseOffset = (m.distance || 1) * 4 // farther things sit slightly higher
        return (
          <div
            key={i}
            className="pano-monument"
            style={{
              left: `${xPercent}%`,
              width: size,
              height: size,
              bottom: `calc(28% + ${baseOffset}%)`,
              transform: 'translate(-50%, 0)',
              opacity: m.distance > 1 ? 0.85 : 1,
            }}
          >
            <Monument
              type={m.type}
              fill={m.distance > 1 ? sky.farFill : sky.monumentFill}
            />
          </div>
        )
      })}

      {/* Ground plane */}
      <div className="pano-ground" style={{ background: terrain }}>
        {isNight && <div className="pano-ground-fog" />}
      </div>

      {/* Overlays (hotspots, nav arrows, etc.) rendered on top */}
      {children}
    </div>
  )
}

function CelestialBody({ heading, isNight }) {
  // Place the sun/moon at world heading 280 (north-west) for the dusk scenes.
  const { xPercent, visible } = projectHeadingToX(280, heading, FOV)
  if (!visible) return null
  return (
    <div
      className={isNight ? 'pano-moon' : 'pano-sun'}
      style={{ left: `${xPercent}%`, top: '24%', transform: 'translate(-50%,-50%)' }}
    />
  )
}
