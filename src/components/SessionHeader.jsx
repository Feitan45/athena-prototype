import Header from './Header'
import ProgressBar from './ProgressBar'

/*
  SessionHeader — the top of every card screen: nav bar + progress bar.
  `session` comes from App: { deckTitle, position, total, remaining, onBack }.
*/
export default function SessionHeader({ session }) {
  return (
    <div className="flex w-full flex-col gap-2.5">
      {/* No "Card x of y" — the progress bar's "x questions left" already says it. */}
      <Header title={session.deckTitle} onBack={session.onBack} />
      <ProgressBar remaining={session.remaining} total={session.total} />
    </div>
  )
}
