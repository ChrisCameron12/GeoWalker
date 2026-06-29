import { useEffect } from 'react'
import { useGame } from '../game/gameState.jsx'
import { USE_REAL_STREETVIEW } from '../config.js'
import { LEVELS } from '../data/levels.js'
import { audio } from '../game/audio.js'
import AudioToggle from './AudioToggle.jsx'

export default function StartScreen() {
  const { state, dispatch } = useGame()
  const { level } = state

  // Gentle menu ambience (starts once the player makes their first gesture).
  useEffect(() => {
    audio.playMusic('menu')
  }, [])

  return (
    <div className="screen start-screen">
      <AudioToggle className="start-audio" />
      <div className="start-card">
        <div className="brand">
          <span className="brand-mark">◎</span>
          <h1>GeoWalker</h1>
          <p className="brand-tag">A Digital Archaeologist’s Adventure</p>
        </div>

        <div className="level-picker">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              className={`level-card ${l.id === level.id ? 'level-card--active' : ''}`}
              onClick={() => {
                audio.sfx('click')
                dispatch({ type: 'SELECT_LEVEL', level: l })
              }}
            >
              <span className="level-card-world">{l.world}</span>
              <span className="level-card-title">{l.title}</span>
            </button>
          ))}
        </div>

        <div className="start-level">
          <span className="start-world">{level.world}</span>
          <h2>{level.title}</h2>
          <p className="start-blurb">{level.blurb}</p>
        </div>

        <ul className="start-objectives">
          <li>🧭 Explore the panorama — drag to look, click arrows to travel.</li>
          <li>🔍 Investigate glowing hotspots to solve quizzes, riddles &amp; puzzles.</li>
          <li>
            🗝 Collect {level.fragmentsRequired} Compass Fragments to unlock the sealed exit.
          </li>
        </ul>

        <button
          className="btn-primary btn-big"
          onClick={() => {
            audio.unlock()
            audio.sfx('open')
            dispatch({ type: 'START' })
          }}
        >
          Begin the Expedition
        </button>

        <p className="start-mode">
          {USE_REAL_STREETVIEW
            ? '🛰 Live Google Street View is enabled.'
            : '🗺 Running in Simulated Mode. Add a Google Maps API key in src/config.js (or .env.local) for live Street View.'}
        </p>
      </div>
    </div>
  )
}
