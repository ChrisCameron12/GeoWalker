import { useEffect, useRef, useState } from 'react'
import { loadGoogleMaps } from '../game/mapsLoader.js'
import { normalizeDeg } from '../game/geo.js'

// Approximate horizontal field of view (degrees) for a Street View zoom level.
function fovForZoom(zoom) {
  const z = typeof zoom === 'number' ? zoom : 1
  return Math.max(20, Math.min(120, 180 / Math.pow(2, z)))
}

// Real Google Street View panorama. Free movement is enabled (Google's native
// walking arrows), and the player can fast-travel between locations via the
// Destinations menu, which changes the `node` prop and snaps us there.
export default function StreetViewPanorama({ node, heading, onView, onPosition, children }) {
  const containerRef = useRef(null)
  const panoRef = useRef(null)
  const serviceRef = useRef(null)
  const googleRef = useRef(null)
  const [error, setError] = useState(null)
  const [ready, setReady] = useState(false)

  // Snap to the nearest real panorama for a coordinate (Street View coverage is
  // sparse, so requested coords rarely sit exactly on an imaged point).
  function goToNearest(target, initialHeading) {
    const service = serviceRef.current
    const pano = panoRef.current
    if (!service || !pano) return
    service.getPanorama({ location: target, radius: 1000 }, (data, status) => {
      if (status === 'OK' && data?.location?.pano) {
        setError(null)
        pano.setPano(data.location.pano)
        if (typeof initialHeading === 'number') {
          pano.setPov({ heading: initialHeading, pitch: 0 })
        }
      } else {
        setError(
          'No Street View imagery was found near this location. Switch to Simulated Mode by setting VITE_FORCE_SIMULATED=true in .env.local.',
        )
      }
    })
  }

  // Initialise the panorama once.
  useEffect(() => {
    let cancelled = false
    loadGoogleMaps()
      .then((google) => {
        if (cancelled || !containerRef.current) return
        googleRef.current = google
        serviceRef.current = new google.maps.StreetViewService()

        const pano = new google.maps.StreetViewPanorama(containerRef.current, {
          pov: { heading, pitch: 0 },
          zoom: 1,
          visible: true,
          // Free movement: Google's own navigation arrows + click-to-go.
          linksControl: true,
          clickToGo: true,
          panControl: false, // hide Google's compass/pan widget — we have our own
          zoomControl: true,
          addressControl: false,
          fullscreenControl: false,
          motionTracking: false,
          motionTrackingControl: false,
          showRoadLabels: false,
          enableCloseButton: false,
        })

        pano.addListener('pov_changed', () => {
          const pov = pano.getPov()
          onView({ heading: normalizeDeg(pov.heading), fov: fovForZoom(pano.getZoom()) })
        })

        pano.addListener('position_changed', () => {
          const p = pano.getPosition()
          if (p && onPosition) onPosition({ lat: p.lat(), lng: p.lng() })
        })

        panoRef.current = pano
        setReady(true)
        goToNearest(node.streetView, heading)
      })
      .catch((e) => !cancelled && setError(e.message))

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fast-travel: when the game changes location, snap to the nearest panorama.
  useEffect(() => {
    if (panoRef.current && node.streetView) {
      goToNearest(node.streetView)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node])

  return (
    <div className="pano-real">
      <div ref={containerRef} className="pano-real-canvas" />
      {!ready && !error && <div className="pano-loading">Loading Street View…</div>}
      {error && <div className="pano-error">{error}</div>}
      {children}
    </div>
  )
}
