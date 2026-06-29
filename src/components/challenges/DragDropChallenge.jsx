import { useRef, useState } from 'react'
import { audio } from '../../game/audio.js'

function shuffledNotSolved(pieces) {
  const arr = [...pieces]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  const solved = arr.every((p, i) => p.order === i)
  if (solved && arr.length > 1) {
    ;[arr[0], arr[1]] = [arr[1], arr[0]]
  }
  return arr
}

// Drag-and-drop artifact restoration: reorder the pieces into their correct
// sequence. Native HTML5 drag plus up/down buttons for reliability.
export default function DragDropChallenge({ challenge, onSolved }) {
  const [items, setItems] = useState(() => shuffledNotSolved(challenge.pieces))
  const [status, setStatus] = useState(null) // null | 'wrong' | 'correct'
  const dragIndex = useRef(null)

  function move(from, to) {
    if (to < 0 || to >= items.length) return
    setItems((prev) => {
      const next = [...prev]
      const [it] = next.splice(from, 1)
      next.splice(to, 0, it)
      return next
    })
    setStatus(null)
  }

  function check() {
    const ok = items.every((p, i) => p.order === i)
    if (ok) {
      audio.sfx('correct')
      setStatus('correct')
      setTimeout(onSolved, 650)
    } else {
      audio.sfx('wrong')
      setStatus('wrong')
    }
  }

  return (
    <div className="challenge dragdrop">
      <p className="challenge-intro">{challenge.intro}</p>
      <ul className="dd-list">
        {items.map((p, i) => (
          <li
            key={p.id}
            className="dd-item"
            draggable
            onDragStart={() => (dragIndex.current = i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              if (dragIndex.current != null && dragIndex.current !== i) {
                move(dragIndex.current, i)
              }
              dragIndex.current = null
            }}
          >
            <span className="dd-grip" aria-hidden>
              ⠿
            </span>
            <span className="dd-band">{i + 1}</span>
            <span className="dd-label">{p.label}</span>
            <span className="dd-buttons">
              <button onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up">
                ▲
              </button>
              <button
                onClick={() => move(i, i + 1)}
                disabled={i === items.length - 1}
                aria-label="Move down"
              >
                ▼
              </button>
            </span>
          </li>
        ))}
      </ul>

      {status === 'wrong' && (
        <p className="challenge-feedback challenge-feedback--bad">
          The rite reads out of order. Rearrange the bands and try again.
        </p>
      )}
      {status === 'correct' && (
        <p className="challenge-feedback challenge-feedback--good">
          Restored — the pieces fit perfectly!
        </p>
      )}

      <div className="challenge-actions">
        <button className="btn-primary" onClick={check} disabled={status === 'correct'}>
          Restore the artifact
        </button>
      </div>
    </div>
  )
}
