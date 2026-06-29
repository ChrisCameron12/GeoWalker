import { useState } from 'react'
import { audio } from '../game/audio.js'

// Mute/unmute toggle. Preference is persisted in localStorage by the engine.
export default function AudioToggle({ className = '' }) {
  const [muted, setMuted] = useState(audio.isMuted())
  return (
    <button
      className={`audio-toggle ${className}`}
      onClick={() => {
        const m = audio.toggleMuted()
        setMuted(m)
        if (!m) audio.sfx('click')
      }}
      title={muted ? 'Unmute audio' : 'Mute audio'}
      aria-label={muted ? 'Unmute audio' : 'Mute audio'}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  )
}
