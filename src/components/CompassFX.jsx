import { useEffect } from 'react'
import CompassRose from './CompassRose.jsx'
import { audio } from '../game/audio.js'

// Full-screen celebratory overlay shown when a fragment is acquired. On the
// final fragment it escalates into the "compass restored" flourish.
export default function CompassFX({ fx, bearingToExit, heading, onDone }) {
  const isComplete = fx?.kind === 'complete'
  const duration = isComplete ? 3400 : 2000

  useEffect(() => {
    if (!fx) return
    audio.sfx(isComplete ? 'complete' : 'fragment')
    const t = setTimeout(onDone, duration)
    return () => clearTimeout(t)
  }, [fx, duration, onDone, isComplete])

  if (!fx) return null

  return (
    <div className={`compass-fx ${isComplete ? 'compass-fx--complete' : ''}`}>
      <div className={`compass-fx-card ${isComplete ? 'fx-card--complete' : 'fx-card--fragment'}`}>
        {isComplete && <div className="fx-rays" />}
        <div className="fx-rose">
          <CompassRose
            size={isComplete ? 240 : 190}
            total={fx.total}
            lit={fx.collected}
            animateIndex={fx.collected - 1}
            needleRotation={isComplete ? bearingToExit - heading : null}
            complete={isComplete}
          />
        </div>
        <div className="fx-text">
          {isComplete ? (
            <>
              <div className="fx-title fx-title--big">Compass Restored</div>
              <div className="fx-sub">The needle locks onto the hidden chamber.</div>
            </>
          ) : (
            <>
              <div className="fx-title">Compass Fragment Recovered</div>
              <div className="fx-sub">
                {fx.fragmentName} · {fx.collected} of {fx.total}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
