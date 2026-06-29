import { USE_REAL_STREETVIEW } from '../config.js'
import FallbackPanorama from './FallbackPanorama.jsx'
import StreetViewPanorama from './StreetViewPanorama.jsx'

// Chooses the real Google Street View renderer when an API key is configured,
// otherwise the hand-built simulated panorama. Both expose the same interface:
//   props: { node, heading, onView({heading, fov}), children }
export default function PanoramaViewer(props) {
  const Viewer = USE_REAL_STREETVIEW ? StreetViewPanorama : FallbackPanorama
  return <Viewer {...props} />
}
