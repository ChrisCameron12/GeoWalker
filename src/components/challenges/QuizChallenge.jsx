import { useState } from 'react'
import { audio } from '../../game/audio.js'

// Multiple-choice quiz. The player must answer every question correctly to
// solve the hotspot; wrong answers can be retried.
export default function QuizChallenge({ challenge, onSolved }) {
  const { questions } = challenge
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [feedback, setFeedback] = useState(null) // 'correct' | 'wrong'

  const q = questions[index]
  const isLast = index === questions.length - 1

  function submit() {
    if (picked == null) return
    if (picked === q.answer) {
      audio.sfx('correct')
      setFeedback('correct')
    } else {
      audio.sfx('wrong')
      setFeedback('wrong')
    }
  }

  function next() {
    if (isLast) {
      onSolved()
      return
    }
    setIndex((i) => i + 1)
    setPicked(null)
    setFeedback(null)
  }

  return (
    <div className="challenge quiz">
      <p className="challenge-intro">{challenge.intro}</p>
      <div className="quiz-progress">
        Question {index + 1} of {questions.length}
      </div>
      <h3 className="quiz-question">{q.q}</h3>
      <div className="quiz-options">
        {q.options.map((opt, i) => {
          const state =
            feedback && i === q.answer
              ? 'correct'
              : feedback === 'wrong' && i === picked
                ? 'wrong'
                : picked === i
                  ? 'picked'
                  : ''
          return (
            <button
              key={i}
              className={`quiz-option quiz-option--${state}`}
              onClick={() => !feedback && setPicked(i)}
              disabled={!!feedback && feedback === 'correct'}
            >
              {opt}
            </button>
          )
        })}
      </div>

      {feedback === 'wrong' && (
        <p className="challenge-feedback challenge-feedback--bad">
          Not quite. Consider the monument before you and try again.
        </p>
      )}
      {feedback === 'correct' && (
        <p className="challenge-feedback challenge-feedback--good">Correct!</p>
      )}

      <div className="challenge-actions">
        {feedback === 'correct' ? (
          <button className="btn-primary" onClick={next}>
            {isLast ? 'Claim Fragment' : 'Next question'}
          </button>
        ) : feedback === 'wrong' ? (
          <button className="btn-secondary" onClick={() => setFeedback(null)}>
            Try again
          </button>
        ) : (
          <button className="btn-primary" onClick={submit} disabled={picked == null}>
            Submit
          </button>
        )}
      </div>
    </div>
  )
}
