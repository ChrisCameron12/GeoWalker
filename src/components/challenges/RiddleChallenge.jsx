import { useState } from 'react'
import { audio } from '../../game/audio.js'

function normalize(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\bthe\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Text-based riddle. The answer is found by observing the 360° surroundings.
export default function RiddleChallenge({ challenge, onSolved }) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const accepted = challenge.accept.map(normalize)

  function submit(e) {
    e.preventDefault()
    if (accepted.includes(normalize(value))) {
      audio.sfx('correct')
      onSolved()
    } else {
      audio.sfx('wrong')
      setWrong(true)
    }
  }

  return (
    <form className="challenge riddle" onSubmit={submit}>
      <p className="challenge-intro">{challenge.intro}</p>
      <blockquote className="riddle-text">“{challenge.riddle}”</blockquote>
      <input
        className="riddle-input"
        type="text"
        value={value}
        autoFocus
        placeholder="Type your answer…"
        onChange={(e) => {
          setValue(e.target.value)
          setWrong(false)
        }}
      />
      {wrong && (
        <p className="challenge-feedback challenge-feedback--bad">
          That isn’t it. Look around the panorama again.
        </p>
      )}
      {showHint && <p className="riddle-hint">Hint: {challenge.hint}</p>}
      <div className="challenge-actions">
        <button type="submit" className="btn-primary" disabled={!value.trim()}>
          Answer
        </button>
        {!showHint && (
          <button type="button" className="btn-secondary" onClick={() => setShowHint(true)}>
            Need a hint?
          </button>
        )}
      </div>
    </form>
  )
}
