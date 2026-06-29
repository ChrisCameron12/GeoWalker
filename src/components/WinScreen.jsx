import { useGame } from '../game/gameState.jsx'

export default function WinScreen() {
  const { state, dispatch } = useGame()
  const { level, fragments } = state
  const { codex } = level

  return (
    <div className="screen win-screen">
      <div className="win-card">
        <div className="win-badge">✦ Chamber Unsealed ✦</div>
        <h1>{level.title} — Complete</h1>

        <div className="codex">
          <h2>{codex.title}</h2>
          <p>{codex.body}</p>
          <ul className="codex-facts">
            {codex.facts.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="win-fragments">
          Fragments recovered:{' '}
          {fragments.map((f) => (
            <span key={f.id} className="win-frag">
              {f.name}
            </span>
          ))}
        </div>

        <div className="win-actions">
          <button className="btn-primary btn-big" onClick={() => dispatch({ type: 'RESTART' })}>
            Replay this expedition
          </button>
          <button className="btn-secondary btn-big" onClick={() => dispatch({ type: 'TO_MENU' })}>
            Choose another world
          </button>
        </div>
      </div>
    </div>
  )
}
