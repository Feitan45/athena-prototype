import { useEffect, useState } from 'react'
import Screen from '../components/Screen'
import SessionHeader from '../components/SessionHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import RatingBar from '../components/RatingBar'
import FeedbackBanner from '../components/FeedbackBanner'
import Confetti from '../components/Confetti'
import DrawingCanvas from '../components/DrawingCanvas'
import AnswerOverlay from '../components/AnswerOverlay'
import { gradeDrawing } from '../utils/gradeDrawing'
import undoIcon from '../assets/icons/undo.svg'
import redoIcon from '../assets/icons/redo.svg'
import eraserIcon from '../assets/icons/eraser.svg'
import pencilIcon from '../assets/icons/pencil.svg'

/*
  Drawing mode (Figma "drawing -1")
  1. drawing — sketch on the picture. Tools: undo · redo (left), eraser · pencil (right).
               Footer: skip | submit. Submit with nothing drawn → error.
  2. correct — "Correct!" + confetti + the model answer on top → easy | good | hard.
  3. wrong   — "Incorrect" + the model answer on top → continue (card comes back later).
               "I was actually right" moves to step 2, in case the check misread a messy drawing.
  onResult({ done, rating?, firstTry?, overridden?, wrong?, skipped? }) — same shape as MCQ.
*/
const EMPTY_ERROR = 'Draw your answer to submit.'

export default function Drawing({ card, session, onResult, isReturning = false }) {
  const { drawing } = card
  const [history, setHistory] = useState({ steps: [[]], at: 0 }) // undo/redo: every version of the drawing
  const [tool, setTool] = useState('pen') // 'pen' | 'eraser'
  const [phase, setPhase] = useState('drawing') // 'drawing' | 'correct' | 'wrong'
  const [overridden, setOverridden] = useState(false)
  const [error, setError] = useState('')

  const strokes = history.steps[history.at]
  const canUndo = history.at > 0
  const canRedo = history.at < history.steps.length - 1
  const answered = phase !== 'drawing'

  function commit(next) {
    setHistory(({ steps, at }) => ({ steps: [...steps.slice(0, at + 1), next], at: at + 1 }))
    setError('')
  }
  const undo = () => canUndo && setHistory((h) => ({ ...h, at: h.at - 1 }))
  const redo = () => canRedo && setHistory((h) => ({ ...h, at: h.at + 1 }))

  // Keyboard: ⌘/Ctrl+Z undo, ⇧⌘/Ctrl+Shift+Z (or Ctrl+Y) redo.
  useEffect(() => {
    if (answered) return
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const key = e.key.toLowerCase()
      if (key === 'z' && !e.shiftKey) undo()
      else if ((key === 'z' && e.shiftKey) || key === 'y') redo()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function submit() {
    if (strokes.length === 0) return setError(EMPTY_ERROR)
    setPhase(gradeDrawing(strokes, drawing).correct ? 'correct' : 'wrong')
  }

  function overrule() {
    setOverridden(true)
    setPhase('correct')
  }

  const footer =
    phase === 'drawing' ? (
      <div className="flex flex-col gap-3">
        <p id="draw-error" role="alert" className="type-explanation text-center text-error empty:hidden">
          {error}
        </p>
        <div className="flex gap-6">
          <Button variant="outline" className="flex-1" onClick={() => onResult({ skipped: true, done: false })}>
            skip
          </Button>
          <Button className="flex-1" onClick={submit} aria-describedby={error ? 'draw-error' : undefined}>
            submit
          </Button>
        </div>
      </div>
    ) : phase === 'wrong' ? (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={overrule}
          className="mx-auto min-h-11 rounded-button px-3 type-pill text-primary underline underline-offset-4 active:opacity-70"
        >
          I was actually right
        </button>
        <Button className="w-full" autoFocus onClick={() => onResult({ wrong: true, done: false })}>
          continue
        </Button>
      </div>
    ) : (
      <RatingBar
        onResult={(rating) =>
          onResult({ rating, firstTry: !isReturning && !overridden, overridden, done: rating !== 'hard' })
        }
      />
    )

  const [w, h] = drawing.imageSize

  return (
    <Screen header={<SessionHeader session={session} />} footer={footer}>
      {phase === 'correct' && !overridden && <Confetti />}

      {phase === 'correct' && (
        <FeedbackBanner tone="correct" title={overridden ? 'Marked correct' : 'Correct!'}>
          {card.explanation}
        </FeedbackBanner>
      )}
      {phase === 'wrong' && (
        <FeedbackBanner tone="incorrect" title="Incorrect">
          Compare with the answer drawn on the picture. {card.explanation}
        </FeedbackBanner>
      )}

      <Card as="section" aria-label={session.deckTitle} className="animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
        <h2 id={`q-${card.id}`} className="type-question text-text">{card.prompt}</h2>

        <div className="relative w-full select-none" style={{ aspectRatio: `${w} / ${h}` }}>
          <img
            src={`${import.meta.env.BASE_URL}${card.image}`}
            alt={card.imageAlt ?? ''}
            draggable={false}
            className="size-full object-contain"
          />
          <DrawingCanvas
            strokes={strokes}
            onChange={commit}
            tool={tool}
            imageSize={drawing.imageSize}
            disabled={answered}
            faded={answered}
            label={answered ? 'Your drawing' : `Drawing area. ${card.prompt}`}
          />
          {answered && <AnswerOverlay answer={drawing.answer} imageSize={drawing.imageSize} />}
        </div>
      </Card>

      {!answered && (
        <div className="flex items-center justify-between" role="toolbar" aria-label="Drawing tools">
          <div className="flex gap-2">
            <ToolButton icon={undoIcon} label="Undo" onClick={undo} disabled={!canUndo} />
            <ToolButton icon={redoIcon} label="Redo" onClick={redo} disabled={!canRedo} />
          </div>
          <div className="flex gap-2">
            <ToolButton icon={eraserIcon} label="Eraser" pressed={tool === 'eraser'} onClick={() => setTool('eraser')} />
            <ToolButton icon={pencilIcon} label="Pencil" pressed={tool === 'pen'} onClick={() => setTool('pen')} />
          </div>
        </div>
      )}
    </Screen>
  )
}

/* 44px icon button. `pressed` = the tool in use (faded-green background). */
function ToolButton({ icon, label, pressed, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={
        'grid size-12 place-items-center rounded-button transition-[background-color,transform,opacity] ' +
        'duration-(--duration-base) ease-(--ease-out-soft) active:scale-90 disabled:opacity-30 disabled:active:scale-100 ' +
        (pressed ? 'bg-bg-faded' : 'hover:bg-bg-faded/50')
      }
    >
      <img src={icon} alt="" width="32" height="32" />
    </button>
  )
}
