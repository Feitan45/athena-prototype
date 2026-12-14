import { useState } from 'react'
import data from './data/decks.json'
import DeckScreen from './screens/DeckScreen'
import Summary from './screens/Summary'
import Reveal from './modes/Reveal'
import Typing from './modes/Typing'
import MultipleChoice from './modes/MultipleChoice'
import Drawing from './modes/Drawing'

/*
  App — deck → session → summary.

  A session is a queue of cards from every mode the person ticked, shuffled together.
  - The card on screen is queue[0].
  - A card that's "done" leaves the queue (and "questions left" goes down).
  - Anything else (wrong, rated hard, skipped, "reveal" used in Type) goes to the back and comes again.
  - The session ends when the queue is empty, or when the person presses back (summary so far).

  Fill-in ("cloze") cards play in Reveal or Type. Switching on one card keeps that mode for the
  next fill-in cards; every new session starts in Reveal.
  To add a mode: build it in /src/modes, add it to MODES in DeckScreen, and route its card type below.
*/
const CLOZE_COMPONENTS = { reveal: Reveal, type: Typing }
const START_CLOZE_MODE = 'reveal'

// Which card type each deck-screen mode plays.
const MODE_CARD_TYPES = { mcq: 'mcq', cloze: 'cloze', drawing: 'drawing' }

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function App() {
  const decks = data?.decks ?? []
  const [screen, setScreen] = useState('decks') // 'decks' | 'session' | 'summary'
  const [session, setSession] = useState(null)

  const deck = decks.find((d) => d.id === session?.deckId)

  function startSession(deckId, modes) {
    const chosen = decks.find((d) => d.id === deckId)
    const types = modes.map((m) => MODE_CARD_TYPES[m])
    const cards = chosen.cards.filter((c) => types.includes(c.type ?? 'cloze'))
    setSession({
      deckId,
      modes,
      queue: shuffle(cards.map((c) => c.id)),
      total: cards.length,
      results: [], // { cardId, rating?, skipped?, done }
      step: 0, // goes up on every answer, so a returning card starts fresh
      clozeMode: START_CLOZE_MODE,
      switchedAt: null,
    })
    setScreen('session')
  }

  function recordResult(result) {
    const [current, ...rest] = session.queue
    const queue = result.done ? rest : [...rest, current]
    setSession({
      ...session,
      queue,
      results: [...session.results, { cardId: current, ...result }],
      step: session.step + 1,
    })
    if (queue.length === 0) setScreen('summary')
  }

  function changeClozeMode(mode) {
    setSession({ ...session, clozeMode: mode, switchedAt: session.step })
  }

  // Back mid-session: show what's been answered so far (or just leave if nothing yet).
  function leaveSession() {
    if (session.results.length === 0) exit()
    else setScreen('summary')
  }

  function exit() {
    setSession(null)
    setScreen('decks')
  }

  if (screen === 'session' && deck) {
    const card = deck.cards.find((c) => c.id === session.queue[0])
    const remaining = session.queue.length
    const sessionInfo = {
      deckTitle: deck.title,
      position: session.total - remaining + 1,
      total: session.total,
      remaining,
      onBack: leaveSession,
    }
    const key = `${card.id}-${session.step}-${session.clozeMode}`

    // MCQ and Drawing grade the answer, so they need to know if this is a second try.
    const AnsweredMode = { mcq: MultipleChoice, drawing: Drawing }[card.type]
    if (AnsweredMode) {
      const isReturning = session.results.some((r) => r.cardId === card.id)
      return <AnsweredMode key={key} card={card} session={sessionInfo} onResult={recordResult} isReturning={isReturning} />
    }
    const Mode = CLOZE_COMPONENTS[session.clozeMode]
    return (
      <Mode
        key={key}
        card={card}
        session={sessionInfo}
        onResult={recordResult}
        onModeChange={changeClozeMode}
        startActive={session.switchedAt === session.step}
      />
    )
  }

  if (screen === 'summary' && deck) {
    return (
      <Summary
        deckTitle={deck.title}
        results={session.results}
        total={session.total}
        remaining={session.queue.length}
        onRestart={() => startSession(deck.id, session.modes)}
        onExit={exit}
      />
    )
  }

  return <DeckScreen decks={decks} onStart={startSession} />
}
