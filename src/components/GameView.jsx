import { useCallback, useEffect, useState } from 'react'
import { useGame } from '../game/gameState.jsx'
import { USE_REAL_STREETVIEW } from '../config.js'
import { audio } from '../game/audio.js'
import {
  projectHeadingToX,
  bearingFromMapPos,
  bearingFromLatLng,
} from '../game/geo.js'
import PanoramaViewer from './PanoramaViewer.jsx'
import HotspotOverlay from './HotspotOverlay.jsx'
import NavArrows from './NavArrows.jsx'
import CompassHUD from './CompassHUD.jsx'
import InventoryHUD from './InventoryHUD.jsx'
import DestinationsHUD from './DestinationsHUD.jsx'
import MiniMap from './MiniMap.jsx'
import Toast from './Toast.jsx'
import ChallengeModal from './ChallengeModal.jsx'
import CompassFX from './CompassFX.jsx'
import AudioToggle from './AudioToggle.jsx'

const AUDIO_THEME = {
  'giza-great-pyramid': 'giza',
  'rome-colosseum': 'rome',
  'angkor-wat': 'angkor',
}

export default function GameView() {
  const { state, dispatch } = useGame()
  const { level, currentNode, currentLatLng, heading, solvedHotspots, fragments, toast, fx } =
    state
  const [fov, setFov] = useState(90)

  const node = level.nodes[currentNode]
  const exit = level.nodes[level.exitNode]
  const real = USE_REAL_STREETVIEW

  const onView = useCallback(
    ({ heading: h, fov: f }) => {
      dispatch({ type: 'SET_HEADING', heading: h })
      if (typeof f === 'number') setFov(f)
    },
    [dispatch],
  )

  const onPosition = useCallback(
    (latLng) => dispatch({ type: 'SET_LATLNG', latLng }),
    [dispatch],
  )

  // Start this world's ambient music when the level mounts/changes.
  useEffect(() => {
    audio.playMusic(AUDIO_THEME[level.id] || 'menu')
  }, [level.id])

  const travelTo = useCallback(
    (id) => {
      audio.sfx('travel')
      dispatch({ type: 'TRAVEL_TO', node: id })
    },
    [dispatch],
  )

  const openChallenge = useCallback(
    (id) => {
      audio.sfx('open')
      dispatch({ type: 'OPEN_CHALLENGE', hotspotId: id })
    },
    [dispatch],
  )

  const tryExit = useCallback(() => {
    const ok = fragments.length >= level.fragmentsRequired
    audio.sfx(ok ? 'win' : 'seal')
    dispatch({ type: 'TRY_EXIT' })
  }, [dispatch, fragments.length, level.fragmentsRequired])

  const backToMenu = useCallback(() => {
    if (window.confirm('Return to the main menu? Progress in this expedition will be lost.')) {
      audio.sfx('click')
      dispatch({ type: 'TO_MENU' })
    }
  }, [dispatch])

  // Hotspots for the location you've travelled to (reliable in both modes —
  // proximity is unreliable in live mode because Street View snaps to the
  // nearest imaged point, which can be far from the authored coordinate).
  const nodeHotspots = level.hotspots.filter((h) => h.node === currentNode)

  // Compass bearing toward the exit (great-circle in real mode, map-grid in sim).
  const bearingToExit = real
    ? bearingFromLatLng(currentLatLng, exit.streetView)
    : bearingFromMapPos(node.mapPos, exit.mapPos)

  // Are we at the exit? Tied to the location you've travelled to.
  const atExit = currentNode === level.exitNode

  // Navigation arrows lead to every other location (full connectivity).
  const navTargets = level.nodeOrder.filter((id) => id !== currentNode)

  // In sim mode the sealed door sits at heading 0; the player must face it.
  const doorProjection = atExit && !real ? projectHeadingToX(0, heading, fov) : null
  const hasAllFragments = fragments.length >= level.fragmentsRequired

  return (
    <div className="game">
      <PanoramaViewer node={node} heading={heading} onView={onView} onPosition={onPosition}>
        <NavArrows
          level={level}
          currentNode={currentNode}
          currentLatLng={currentLatLng}
          targets={navTargets}
          real={real}
          heading={heading}
          fov={fov}
          onMove={travelTo}
        />
        <HotspotOverlay
          hotspots={nodeHotspots}
          heading={heading}
          fov={fov}
          solved={solvedHotspots}
          onOpen={openChallenge}
        />
        {/* Simulated mode: door is part of the scene and must be faced. */}
        {atExit && !real && doorProjection.visible && (
          <button
            className="exit-prompt"
            style={{ left: `${doorProjection.xPercent}%` }}
            onClick={tryExit}
          >
            {hasAllFragments ? '🔓 Break the seal & enter' : '🔒 The chamber is sealed'}
          </button>
        )}
        {/* Real mode: free roaming, so show a centred prompt when in range. */}
        {atExit && real && (
          <button className="exit-prompt exit-prompt--centered" onClick={tryExit}>
            {hasAllFragments
              ? '🔓 Break the seal & enter the chamber'
              : '🔒 The chamber is sealed'}
          </button>
        )}
      </PanoramaViewer>

      {/* HUD layer */}
      <div className="hud">
        <div className="hud-topbar">
          <div className="hud-place">
            <span className="hud-world">{level.world}</span>
            <span className="hud-node">
              {atExit && real ? exit.label : node.label}
            </span>
          </div>
          <CompassHUD
            bearingToExit={bearingToExit}
            heading={heading}
            fragments={fragments}
            required={level.fragmentsRequired}
          />
        </div>

        <div className="hud-controls">
          <button className="hud-btn" onClick={backToMenu} title="Return to main menu">
            ☰ Menu
          </button>
          <AudioToggle className="hud-btn" />
        </div>

        <div className="hud-mode-badge">
          {real ? '🛰 Live Street View' : '🗺 Simulated Mode'}
        </div>

        <div className="hud-hint">
          {real
            ? 'Drag to look · click labelled arrows or the road to move · 🔍 icons to investigate'
            : 'Drag to look around · click arrows to walk · click glowing icons to investigate'}
        </div>

        <DestinationsHUD
          level={level}
          currentNode={currentNode}
          solvedHotspots={solvedHotspots}
          onTravel={travelTo}
        />

        <InventoryHUD fragments={fragments} />

        <MiniMap
          level={level}
          currentNode={currentNode}
          currentLatLng={currentLatLng}
          real={real}
          heading={heading}
          solvedHotspots={solvedHotspots}
          onTravel={travelTo}
        />
      </div>

      <Toast toast={toast} onDismiss={() => dispatch({ type: 'CLEAR_TOAST' })} />
      <ChallengeModal />
      <CompassFX
        fx={fx}
        bearingToExit={bearingToExit}
        heading={heading}
        onDone={() => dispatch({ type: 'CLEAR_FX' })}
      />
    </div>
  )
}
