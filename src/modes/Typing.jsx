import { useEffect, useRef, useState } from 'react'
import SessionHeader from '../components/SessionHeader'
import ModeSwitcher from '../components/ModeSwitcher'
import Card from '../components/Card'
import CardImage from '../components/CardImage'
import Button from '../components/Button'
import Screen from '../components/Screen'
import RatingBar from '../components/RatingBar'
import ClozeText, { AnswerPill } from '../components/ClozeText'
import { checkAnswer } from '../utils/answers'

/*
  Type mode (Figma "Question 7 - 5, 9, 10, 11")
  - Type into each blank, then press Enter to check every blank.
  - "reveal" shows the answer for the blank the person is on, then moves to the next blank.
  - Correct, "close enough" (one small typo) and revealed blanks lock in green.
  - Wrong blanks shake and turn red, keep their text, and can be fixed and re-checked.
  - Enter in an empty blank → "Type an answer, or tap reveal." above the buttons + red outline on that blank.
    Other empty blanks stay faded green.
  - When every blank is right: "All correct words revealed", then easy | good | hard.
  onResult({ rating, done }) — done only if every blank was typed right (no "reveal") and not rated hard.
  Skip → comes back later. onModeChange('reveal').
*/
const LOCKED = ['correct', 'close', 'revealed']
const EMPTY_ERROR = 'Type an answer, or tap reveal.'

export default function Typing({ card, session, onResult, onModeChange }) {
  const blankIndexes = card.segments.map((s, i) => (s.blank ? i : null)).filter((i) => i !== null)

  const [values, setValues] = useState({}) // segment index -> typed text
  const [status, setStatus] = useState({}) // segment index -> 'correct' | 'close' | 'revealed' | 'wrong'
  const [current, setCurrent] = useState(blankIndexes[0]) // the blank the person is on
  const [emptyError, setEmptyError] = useState(null) // blank that got Enter with nothing typed
  const [shaking, setShaking] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const inputs = useRef({})
  const shakeTimer = useRef(null)
  useEffect(() => () => clearTimeout(shakeTimer.current), [])

  const isDone = blankIndexes.every((i) => LOCKED.includes(status[i]))
  const closeOnes = blankIndexes.filter((i) => status[i] === 'close')
  const usedReveal = blankIndexes.some((i) => status[i] === 'revealed')

  // Put the cursor in the first blank when the card opens.
  useEffect(() => {
    inputs.current[blankIndexes[0]]?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id])

  function type(i, text) {
    setValues((v) => ({ ...v, [i]: text }))
    // Editing a red blank clears its error.
    if (status[i] === 'wrong') setStatus((s) => ({ ...s, [i]: undefined }))
    if (emptyError === i) setEmptyError(null)
  }

  // Restart the shake each time (even if one is still running).
  function shake() {
    clearTimeout(shakeTimer.current)
    setShaking(false)
    requestAnimationFrame(() => {
      setShaking(true)
      shakeTimer.current = setTimeout(() => setShaking(false), 400)
    })
  }

  // Enter pressed in blank `from`.
  function check(from) {
    if (from !== undefined && !(values[from] ?? '').trim()) {
      setEmptyError(from)
      setAnnouncement(EMPTY_ERROR)
      shake()
      return
    }
    setEmptyError(null)
    const next = { ...status }
    for (const i of blankIndexes) {
      if (LOCKED.includes(next[i])) continue // already locked
      const typed = values[i] ?? ''
      // Empty blanks aren't errors — they stay faded green until the person types in them.
      next[i] = typed.trim() ? checkAnswer(typed, card.segments[i].blank) : undefined
    }
    setStatus(next)

    const wrong = blankIndexes.filter((i) => next[i] === 'wrong')
    const empty = blankIndexes.filter((i) => next[i] === undefined)
    const right = blankIndexes.length - wrong.length - empty.length

    if (wrong.length === 0 && empty.length === 0) {
      setAnnouncement('All correct. Rate the question: easy, good, or hard.')
      return
    }

    if (wrong.length > 0) {
      setAnnouncement(`${right} of ${blankIndexes.length} correct. Fix the blank marked in red.`)
      shake() // only blanks marked 'wrong' (typed in) shake
      inputs.current[wrong[0]]?.focus()
    } else {
      setAnnouncement(`${right} of ${blankIndexes.length} correct. Fill in the next blank.`)
      inputs.current[empty[0]]?.focus()
    }
  }

  // Show the answer for the blank the person is on, then move to the next open blank.
  function reveal() {
    const open = blankIndexes.filter((i) => !LOCKED.includes(status[i]))
    const target = open.includes(current) ? current : open[0]
    if (target === undefined) return
    setEmptyError(null)
    const next = { ...status, [target]: 'revealed' }
    setStatus(next)
    setAnnouncement(`Revealed: ${card.segments[target].blank}.`)
    const after = blankIndexes.find((i) => i > target && !LOCKED.includes(next[i])) ??
      blankIndexes.find((i) => !LOCKED.includes(next[i]))
    if (after !== undefined) {
      setCurrent(after)
      setTimeout(() => inputs.current[after]?.focus(), 0)
    }
  }

  const footer = isDone ? (
    <RatingBar onResult={(rating) => onResult({ rating, done: !usedReveal && rating !== 'hard' })} />
  ) : (
    <div className="flex flex-col gap-3">
      {/* Always rendered so screen readers announce the message when it appears. */}
      <p id="type-error" role="alert" className="type-explanation text-center text-error empty:hidden">
        {emptyError !== null ? EMPTY_ERROR : ''}
      </p>
      <div className="flex gap-6">
      <Button variant="outline" className="flex-1" onClick={() => onResult({ skipped: true, done: false })}>skip</Button>
      {/* onMouseDown keeps the cursor (and the phone keyboard) in the current blank. */}
      <Button variant="primary" className="flex-1" onMouseDown={(e) => e.preventDefault()} onClick={reveal}>
        reveal
      </Button>
      </div>
    </div>
  )

  return (
    <Screen
      header={<SessionHeader session={session} />}
      footer={footer}
    >
      <ModeSwitcher active="type" onChange={(mode) => mode !== 'type' && onModeChange(mode)} />

      <div className="flex flex-1 flex-col gap-2">
        <p className={`type-caption text-center text-text-muted ${isDone ? 'invisible' : ''}`} aria-hidden={isDone}>
          Type into the blank, then press Enter.
        </p>

        <Card
          as="section"
          aria-label={session.deckTitle}
          className="flex-1 animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]"
        >
          <CardImage src={card.image} alt={card.imageAlt} />

          <ClozeText
            segments={card.segments}
            renderBlank={(seg, i, n) =>
              LOCKED.includes(status[i]) ? (
                <AnswerPill>{seg.blank}</AnswerPill>
              ) : (
                <BlankInput
                  ref={(el) => (inputs.current[i] = el)}
                  answer={seg.blank}
                  value={values[i] ?? ''}
                  wrong={status[i] === 'wrong' || emptyError === i}
                  shaking={shaking && (status[i] === 'wrong' || emptyError === i)}
                  describedBy={emptyError === i ? 'type-error' : undefined}
                  label={`Blank ${n + 1} of ${blankIndexes.length}`}
                  onChange={(text) => type(i, text)}
                  onFocus={() => setCurrent(i)}
                  onEnter={() => check(i)}
                />
              )
            }
          />

          {closeOnes.length > 0 && (
            <div className="mt-auto flex flex-col gap-1 animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
              {closeOnes.map((i) => (
                <p key={i} className="type-explanation text-primary">
                  Close enough! The spelling is <em>{card.segments[i].blank}</em>.
                </p>
              ))}
            </div>
          )}
        </Card>

        {isDone && (
          <p className="pt-2 type-caption text-center text-text-muted animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
            All correct words revealed
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">{announcement}</p>
    </Screen>
  )
}

/* A blank you can type into. Width follows the answer's length, like the Figma pill. */
function BlankInput({ ref, answer, value, wrong, shaking, label, describedBy, onChange, onFocus, onEnter }) {
  const filled = value.length > 0
  // Wrong: red text + red outline (focus ring red too, so the blank never looks green).
  const look = wrong
    ? 'border-error bg-bg text-error focus-visible:outline-error'
    : filled
      ? 'border-primary bg-bg text-primary'
      : 'border-transparent bg-bg-faded text-primary focus:border-primary focus:bg-bg'

  return (
    <input
      ref={ref}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          onEnter()
        }
      }}
      aria-label={label}
      aria-invalid={wrong || undefined}
      aria-describedby={describedBy}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="done"
      style={{ width: `calc(${Math.max(answer.length, 4)}ch + 2rem)` }}
      className={
        'mx-0.5 inline-block max-w-full rounded-blank border px-3 align-baseline type-reveal leading-[1.5] ' +
        'transition-colors duration-(--duration-base) ease-(--ease-out-soft) ' +
        'focus-visible:outline-2 focus-visible:outline-offset-0 ' +
        look +
        (shaking ? ' animate-[shake_400ms_var(--ease-out-soft)]' : '')
      }
    />
  )
}
