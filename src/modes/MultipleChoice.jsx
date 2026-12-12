import { useState } from 'react'
import Screen from '../components/Screen'
import SessionHeader from '../components/SessionHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import RatingBar from '../components/RatingBar'
import FeedbackBanner from '../components/FeedbackBanner'
import Confetti from '../components/Confetti'
import checkIcon from '../assets/icons/check-circle.svg'
import xIcon from '../assets/icons/x-circle-option.svg'

/*
  Multiple choice (Figma "Question 1/2", "Frame 2 - incorrect", "Frame 2 - incorrect - 1", "Question 2 - correct")
  1. answering — pick 1 of 4 (dark-green outline), then "continue". Continue with nothing picked → error.
  2. correct   — "Correct!" banner + confetti → "How was the question?" + easy | good | hard.
  3. wrong     — "Incorrect" banner, ✕ on the pick → continue
  4. retry     — "Good attempt, let's try again later." + the right answer → continue (card comes back later)
  onResult({ done, rating?, firstTry?, wrong?, skipped? }) — rated "hard" also comes back later.
*/
const NO_ANSWER_ERROR = 'Select an answer to continue.'

export default function MultipleChoice({ card, session, onResult, isReturning = false }) {
  const [picked, setPicked] = useState(null)
  const [phase, setPhase] = useState('answering') // 'answering' | 'correct' | 'wrong' | 'retry'
  const [error, setError] = useState('')

  const answered = phase !== 'answering'
  const isCorrect = picked === card.answer

  function pick(option) {
    setPicked(option)
    setError('')
  }

  function confirm() {
    if (!picked) {
      setError(NO_ANSWER_ERROR)
      return
    }
    setPhase(isCorrect ? 'correct' : 'wrong')
  }

  const askRating = phase === 'correct'

  const footer =
    phase === 'answering' ? (
      <div className="flex flex-col gap-3">
        <p id="mcq-error" role="alert" className="type-explanation text-center text-error empty:hidden">
          {error}
        </p>
        <div className="flex gap-6">
          <Button variant="outline" className="flex-1" onClick={() => onResult({ skipped: true, done: false })}>
            skip
          </Button>
          <Button className="flex-1" onClick={confirm} aria-describedby={error ? 'mcq-error' : undefined}>
            continue
          </Button>
        </div>
      </div>
    ) : phase === 'wrong' ? (
      <Button className="w-full" autoFocus onClick={() => setPhase('retry')}>
        continue
      </Button>
    ) : phase === 'retry' ? (
      <Button className="w-full" autoFocus onClick={() => onResult({ wrong: true, done: false })}>
        continue
      </Button>
    ) : askRating ? (
      <RatingBar onResult={(rating) => onResult({ rating, firstTry: !isReturning, done: rating !== 'hard' })} />
    ) : null

  return (
    <Screen header={<SessionHeader session={session} />} footer={footer}>
      {phase === 'correct' && <Confetti />}

      {phase === 'correct' && (
        <FeedbackBanner tone="correct" title="Correct!">{card.explanation}</FeedbackBanner>
      )}
      {phase === 'wrong' && (
        <FeedbackBanner tone="incorrect" title="Incorrect">{card.wrongExplanation ?? card.explanation}</FeedbackBanner>
      )}
      {phase === 'retry' && <FeedbackBanner tone="neutral">Good attempt, let&apos;s try again later.</FeedbackBanner>}

      <Card as="section" aria-label={session.deckTitle} className="animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
        <h2 id={`q-${card.id}`} className="type-question text-text">{card.question}</h2>

        {card.image && (
          <div
            className={`w-full overflow-hidden rounded-button transition-[height] duration-(--duration-base) ease-(--ease-out-soft) ${
              answered ? 'h-25' : 'h-47.5'
            }`}
          >
            <img
              src={`${import.meta.env.BASE_URL}${card.image}`}
              alt={card.imageAlt ?? ''}
              onError={(e) => (e.currentTarget.parentElement.hidden = true)}
              className={`size-full object-cover ${card.imageFocus === 'top' ? 'object-top' : 'object-center'}`}
            />
          </div>
        )}

        {phase === 'retry' ? (
          <div className="flex flex-col gap-4 rounded-button bg-bg-faded px-6 py-4 animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
            <p className="flex items-center gap-2.5 type-button text-primary">
              <img src={checkIcon} alt="" width="24" height="24" />
              {card.answer}
              <span className="sr-only">is the correct answer</span>
            </p>
            <p className="type-explanation text-text-muted">{card.explanation}</p>
          </div>
        ) : (
          <fieldset className="flex flex-col gap-4" aria-describedby={error ? 'mcq-error' : undefined}>
            <legend className="sr-only">{card.question}</legend>
            {card.options.map((option) => (
              <Option
                key={option}
                name={card.id}
                label={option}
                checked={picked === option}
                onPick={() => pick(option)}
                state={optionState(option, { phase, picked, answer: card.answer })}
                showError={!!error}
              />
            ))}
          </fieldset>
        )}
      </Card>

    </Screen>
  )
}

/* How an option looks after the answer is checked. */
function optionState(option, { phase, picked, answer }) {
  if (phase === 'answering') return 'idle'
  if (option === picked) return option === answer ? 'correct' : 'wrong'
  return phase === 'wrong' ? 'muted' : 'locked'
}

/* One answer: a real radio button styled as Figma "button options". */
function Option({ name, label, checked, onPick, state, showError }) {
  const styles = {
    idle: checked
      ? 'border-2 border-primary bg-option'
      : `border-2 ${showError ? 'border-error' : 'border-transparent'} bg-option hover:border-option-border cursor-pointer`,
    correct: 'border-2 border-transparent bg-bg-faded text-primary',
    wrong: 'border-2 border-transparent bg-error-faded text-text',
    muted: 'border border-option-border bg-option-disabled text-text-muted',
    locked: 'border-2 border-transparent bg-option text-text',
  }
  const disabled = state !== 'idle'
  return (
    <label
      className={
        'flex min-h-12 w-full items-center gap-2.5 rounded-button px-6 py-2.5 type-button text-text ' +
        'transition-colors duration-(--duration-base) ease-(--ease-out-soft) ' +
        'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-primary ' +
        styles[state]
      }
    >
      <input
        type="radio"
        name={name}
        value={label}
        checked={checked}
        disabled={disabled}
        onChange={onPick}
        className="sr-only"
      />
      {state === 'correct' && <img src={checkIcon} alt="" width="24" height="24" />}
      {state === 'wrong' && <img src={xIcon} alt="" width="24" height="24" />}
      {label}
      {state === 'correct' && <span className="sr-only">, your answer, correct</span>}
      {state === 'wrong' && <span className="sr-only">, your answer, incorrect</span>}
    </label>
  )
}
