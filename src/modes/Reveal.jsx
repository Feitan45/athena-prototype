import { useEffect, useRef, useState } from 'react'
import SessionHeader from '../components/SessionHeader'
import ModeSwitcher from '../components/ModeSwitcher'
import Card from '../components/Card'
import CardImage from '../components/CardImage'
import Button from '../components/Button'
import Screen from '../components/Screen'
import ClozeText, { AnswerPill } from '../components/ClozeText'
import RatingBar from '../components/RatingBar'

/*
  Reveal mode (Figma "Question 7 - 1…4")
  1. idle      — blanks hidden, footer "skip question"
  2. revealing — Reveal pill active, "Tap a blank to reveal", striped blanks, footer skip | reveal
  3. done      — every blank shown, footer "How was the question?" + easy | good | hard
  onResult({ rating, done }) — easy/good = done; hard or skip = comes back later.
  onModeChange('type') switches this card to Type mode.
  startActive: true when the person just tapped the Reveal pill (skip the idle state).
*/
export default function Reveal({ card, session, onResult, onModeChange, startActive = false }) {
  const [isRevealing, setIsRevealing] = useState(startActive)
  const [revealed, setRevealed] = useState(() => new Set())
  const [lastTapped, setLastTapped] = useState(null)
  const bodyRef = useRef(null)

  const blankCount = card.segments.filter((s) => s.blank).length
  const allRevealed = revealed.size === blankCount

  // Move keyboard / screen-reader focus to the new card.
  useEffect(() => {
    bodyRef.current?.focus({ preventScroll: true })
  }, [card.id])

  function revealBlank(i) {
    setIsRevealing(true)
    setLastTapped(i)
    setRevealed((prev) => new Set(prev).add(i))
  }

  function revealAll() {
    setIsRevealing(true)
    setRevealed(new Set(card.segments.map((s, i) => (s.blank ? i : null)).filter((i) => i !== null)))
  }

  function changeMode(mode) {
    if (mode === 'reveal') setIsRevealing(true)
    else onModeChange(mode)
  }

  const footer = allRevealed ? (
    <RatingBar onResult={(rating) => onResult({ rating, done: rating !== 'hard' })} />
  ) : isRevealing ? (
    <div className="flex gap-6">
      <Button variant="outline" className="flex-1" onClick={() => onResult({ skipped: true, done: false })}>skip</Button>
      <Button variant="primary" className="flex-1" onClick={revealAll}>reveal</Button>
    </div>
  ) : (
    <Button variant="primary" className="w-full" onClick={() => onResult({ skipped: true, done: false })}>skip question</Button>
  )

  return (
    <Screen
      header={<SessionHeader session={session} />}
      footer={footer}
    >
      <ModeSwitcher active={isRevealing ? 'reveal' : null} onChange={changeMode} />

      <div className="flex flex-1 flex-col gap-2">
        <p
          className={`type-caption text-center text-text-muted transition-opacity duration-(--duration-base) ${
            isRevealing && !allRevealed ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={!isRevealing || allRevealed}
        >
          Tap a blank to reveal
        </p>

        <Card
          as="section"
          ref={bodyRef}
          tabIndex={-1}
          aria-label={session.deckTitle}
          className="flex-1 animate-[fade-in_var(--duration-base)_var(--ease-out-soft)] outline-none"
        >
          <CardImage src={card.image} alt={card.imageAlt} />

          <ClozeText
            segments={card.segments}
            renderBlank={(seg, i) =>
              revealed.has(i) ? (
                <AnswerPill focus={lastTapped === i && !allRevealed}>{seg.blank}</AnswerPill>
              ) : (
                <HiddenBlank answer={seg.blank} striped={isRevealing} onReveal={() => revealBlank(i)} />
              )
            }
          />

        </Card>
      </div>

      <p className="sr-only" aria-live="polite">
        {allRevealed ? 'All answers revealed. Rate the question: easy, good, or hard.' : ''}
      </p>
    </Screen>
  )
}

/* A hidden blank. Its width follows the hidden answer's length. */
function HiddenBlank({ answer, striped, onReveal }) {
  const stripes = {
    backgroundImage:
      'repeating-linear-gradient(135deg, var(--color-blank-stripe) 0 10px, var(--color-bg-faded) 10px 20px)',
  }
  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label="Hidden answer, tap to reveal"
      style={striped ? stripes : undefined}
      className="mx-0.5 inline-block min-w-16 cursor-pointer rounded-blank border border-dashed border-primary bg-bg-faded px-3 align-baseline leading-[1.5] whitespace-nowrap transition-transform duration-(--duration-base) ease-(--ease-out-soft) hover:scale-[1.03] active:scale-95"
    >
      <span className="invisible">{answer}</span>
    </button>
  )
}
