import Screen from '../components/Screen'
import Header from '../components/Header'
import Card from '../components/Card'
import Button from '../components/Button'
import ProgressBar from '../components/ProgressBar'

/*
  Summary — shown when every card is done, or when the person presses back mid-session.
  results: [{ cardId, rating?, skipped?, done }] — one entry per answer (a card can appear more than once).
*/
const ROWS = [
  { key: 'firstTry', label: 'Correct first try', match: (r) => r.firstTry, onlyIfAny: true },
  { key: 'easy', label: 'Easy', match: (r) => r.rating === 'easy' },
  { key: 'good', label: 'Good', match: (r) => r.rating === 'good' },
  { key: 'hard', label: 'Hard', match: (r) => r.rating === 'hard' },
  { key: 'skipped', label: 'Skipped', match: (r) => r.skipped },
]

export default function Summary({ deckTitle, results, total, remaining, onRestart, onExit }) {
  const completed = total - remaining
  const finished = remaining === 0
  const counts = Object.fromEntries(ROWS.map((row) => [row.key, results.filter(row.match).length]))
  const retries = results.filter((r) => !r.done).length

  return (
    <Screen
      header={
        <Header
          title={deckTitle}
          subtitle={finished ? 'Session complete' : 'Session paused'}
          onBack={onExit}
        />
      }
      footer={
        <div className="flex flex-col gap-3">
          <Button variant="outline" className="w-full" onClick={onExit}>
            back to decks
          </Button>
          <Button className="w-full" autoFocus onClick={onRestart}>
            study again
          </Button>
        </div>
      }
    >
      <Card className="animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]">
        <h2 className="type-question text-text">
          {finished
            ? `You finished all ${total} ${total === 1 ? 'card' : 'cards'}!`
            : `You completed ${completed} of ${total} cards.`}
        </h2>
        <ProgressBar remaining={remaining} total={total} />

        <dl className="flex flex-col gap-2">
          {ROWS.filter((row) => !row.onlyIfAny || counts[row.key] > 0).map((row) => (
            <div key={row.key} className="flex items-center justify-between rounded-button bg-bg-faded px-4 py-3">
              <dt className="type-button text-text">{row.label}</dt>
              <dd className="type-explanation text-primary">{counts[row.key]}</dd>
            </div>
          ))}
        </dl>

        {retries > 0 && (
          <p className="type-caption text-text-muted">
            {retries} {retries === 1 ? 'card' : 'cards'} came back for another try.
          </p>
        )}
      </Card>
    </Screen>
  )
}
