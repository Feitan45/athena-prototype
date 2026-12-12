import { useState } from 'react'
import Screen from '../components/Screen'
import Header from '../components/Header'
import Card from '../components/Card'
import Button from '../components/Button'
import plusIcon from '../assets/icons/plus-circle.svg'
import downloadIcon from '../assets/icons/download-simple.svg'

/*
  DeckScreen (Figma "DECK" frames)
  1. Pick a deck: plain white → tap to select (faded green fill, dark-green outline), tap again to deselect.
  2. Once a deck is selected, "Select modes" appears: tick one or more study modes.
  3. "start" — if no deck or no mode is picked, an error appears above the button and the
     section that needs attention gets a red outline.
  Redesigned for accessibility: whole rows are tappable (44px+), real checkboxes, darker description text.
*/
const ERRORS = {
  deck: 'You must select a study deck to start.',
  modes: 'Select at least one study mode to start.',
}

// Add new modes here. `cardType` must match the cards' "type" in decks.json.
const MODES = [
  { id: 'mcq', cardType: 'mcq', label: 'Simple Flashcards (MCQ)', description: 'Pick the right answer from 4 choices.' },
  { id: 'cloze', cardType: 'cloze', label: 'Reveal / Type', description: 'Fill in the blanks by revealing or typing.' },
  { id: 'drawing', cardType: 'drawing', label: 'Drawing', description: 'Sketch the answer, then check it.', comingSoon: true },
]
const DEFAULT_MODES = MODES.filter((m) => !m.comingSoon).map((m) => m.id)

export default function DeckScreen({ decks, onStart }) {
  const [selectedId, setSelectedId] = useState(null)
  const [modes, setModes] = useState(DEFAULT_MODES)
  const [error, setError] = useState(null) // 'deck' | 'modes' | null
  const [starting, setStarting] = useState(false)

  const selected = decks.find((d) => d.id === selectedId)

  function toggleDeck(id) {
    setSelectedId((current) => (current === id ? null : id))
    setError(null)
  }

  function toggleMode(id) {
    setModes((current) => (current.includes(id) ? current.filter((m) => m !== id) : [...current, id]))
    setError(null)
  }

  function start() {
    if (!selected) return setError('deck')
    // Only modes that are built and have cards in this deck can start a session.
    const playable = modes.filter((id) => {
      const mode = MODES.find((m) => m.id === id)
      return !mode.comingSoon && selected.cards.some((c) => (c.type ?? 'cloze') === mode.cardType)
    })
    if (playable.length === 0) return setError('modes')
    setStarting(true)
    // Brief loading state so the tap feels acknowledged.
    setTimeout(() => onStart(selected.id, playable), 250)
  }

  return (
    <Screen
      header={<Header title="Athena" subtitle="Flashcards" />}
      footer={
        <div className="flex flex-col gap-3">
          {/* Always rendered so screen readers announce the message when it appears. */}
          <p id="start-error" role="alert" className="type-explanation text-center text-error empty:hidden">
            {error ? ERRORS[error] : ''}
          </p>
          <Button
            className="w-full"
            loading={starting}
            onClick={start}
            aria-describedby={error ? 'start-error' : undefined}
          >
            start
          </Button>
        </div>
      }
    >
      <section aria-labelledby="decks-heading" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <h2 id="decks-heading" className="type-caption text-text-muted">
            Your decks
          </h2>
          <div className="flex gap-2">
            <ComingSoonIcon icon={plusIcon} label="Create a deck" />
            <ComingSoonIcon icon={downloadIcon} label="Import a deck" />
          </div>
        </div>

        {decks.length === 0 ? (
          <Card>
            <p className="type-explanation text-text-muted">No decks yet.</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-4">
            {decks.map((deck) => {
              const isSelected = deck.id === selectedId
              const isEmpty = deck.cards.length === 0
              return (
                <li key={deck.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isEmpty}
                    onClick={() => toggleDeck(deck.id)}
                    className={
                      'flex w-full flex-col gap-1 rounded-card border-2 p-6 text-left ' +
                      'transition-colors duration-(--duration-base) ease-(--ease-out-soft) active:scale-[0.99] ' +
                      'disabled:cursor-not-allowed disabled:opacity-50 ' +
                      (isSelected
                        ? 'border-primary bg-bg-faded'
                        : error === 'deck'
                          ? 'border-error bg-bg'
                          : 'border-border bg-bg')
                    }
                  >
                    <span className="type-header text-text">{deck.title}</span>
                    <span className="type-label font-medium text-text-muted">
                      {isEmpty ? 'No cards yet' : `${deck.cards.length} cards`}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {selected && (
        <fieldset
          aria-describedby={error === 'modes' ? 'start-error' : undefined}
          className={
            'flex flex-col gap-1 rounded-card border-2 p-4 transition-colors duration-(--duration-base) ' +
            'animate-[fade-in_var(--duration-base)_var(--ease-out-soft)] ' +
            (error === 'modes' ? 'border-error' : 'border-transparent')
          }
        >
          <legend className="float-left mb-2 w-full px-2 type-header text-text">Select modes</legend>
          {MODES.map((mode) => {
            const count = selected.cards.filter((c) => (c.type ?? 'cloze') === mode.cardType).length
            const unavailable = mode.comingSoon || count === 0
            return (
              <ModeOption
                key={mode.id}
                mode={mode}
                checked={modes.includes(mode.id) && !unavailable}
                disabled={unavailable}
                note={mode.comingSoon ? 'Coming soon' : count === 0 ? 'No cards for this mode yet' : `${count} ${count === 1 ? 'card' : 'cards'}`}
                onToggle={() => toggleMode(mode.id)}
              />
            )
          })}
        </fieldset>
      )}
    </Screen>
  )
}

/* One study mode: the whole row is the tap target for its checkbox. */
function ModeOption({ mode, checked, disabled, note, onToggle }) {
  const id = `mode-${mode.id}`
  return (
    <label
      htmlFor={id}
      className={
        'flex min-h-11 items-start gap-3 rounded-button px-2 py-2.5 ' +
        'transition-colors duration-(--duration-base) ' +
        'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-primary ' +
        (disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-bg-faded')
      }
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        aria-describedby={`${id}-desc`}
        className="mt-0.5 size-6 shrink-0 cursor-[inherit] accent-primary focus-visible:outline-none"
      />
      <span className="flex flex-1 flex-col">
        <span className="flex items-baseline justify-between gap-2">
          <span className="type-pill text-text">{mode.label}</span>
          <span className="shrink-0 type-label font-medium text-text-muted">{note}</span>
        </span>
        <span id={`${id}-desc`} className="type-caption text-text-muted">
          {mode.description}
          <span className="sr-only"> ({note})</span>
        </span>
      </span>
    </label>
  )
}

/* Icon buttons from the design whose features aren't built yet. */
function ComingSoonIcon({ icon, label }) {
  return (
    <button
      type="button"
      aria-label={`${label} (coming soon)`}
      aria-disabled="true"
      title={`${label} — coming soon`}
      className="grid size-11 cursor-not-allowed place-items-center rounded-full"
    >
      <img src={icon} alt="" width="36" height="36" />
    </button>
  )
}
