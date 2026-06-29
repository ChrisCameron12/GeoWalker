import { useGame } from '../game/gameState.jsx'
import QuizChallenge from './challenges/QuizChallenge.jsx'
import RiddleChallenge from './challenges/RiddleChallenge.jsx'
import DragDropChallenge from './challenges/DragDropChallenge.jsx'

const RENDERERS = {
  quiz: QuizChallenge,
  riddle: RiddleChallenge,
  dragdrop: DragDropChallenge,
}

// Centered dialog that hosts whichever mini-game a hotspot triggers.
export default function ChallengeModal() {
  const { state, dispatch } = useGame()
  const { activeChallenge, level } = state
  if (!activeChallenge) return null

  const hotspot = level.hotspots.find((h) => h.id === activeChallenge)
  if (!hotspot) return null

  const Renderer = RENDERERS[hotspot.challenge.type]

  function close() {
    dispatch({ type: 'CLOSE_CHALLENGE' })
  }

  function solved() {
    dispatch({ type: 'SOLVE_HOTSPOT', hotspot })
  }

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" onClick={close} aria-label="Close">
          ✕
        </button>
        <h2 className="modal-title">{hotspot.title}</h2>
        {Renderer ? (
          <Renderer challenge={hotspot.challenge} onSolved={solved} />
        ) : (
          <p>Unknown challenge type.</p>
        )}
      </div>
    </div>
  )
}
