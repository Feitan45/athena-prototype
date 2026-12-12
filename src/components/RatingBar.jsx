import Button from './Button'

/*
  RatingBar — "How was the question?" + easy | good | hard, shared by every mode.
  Lives in the bottom bar (outside the card) so the question always sits right above the buttons.
  Buttons are faded by default and dark green while pressed.
*/
const PROMPT = 'How was the question?'

export default function RatingBar({ onResult }) {
  return (
    <div className="flex flex-col gap-3">
      <p
        id="rating-prompt"
        className="type-caption text-center text-text-muted animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]"
      >
        {PROMPT}
      </p>
      <div className="flex gap-4" role="group" aria-labelledby="rating-prompt">
        <Button variant="faded" className="flex-1" autoFocus onClick={() => onResult('easy')}>easy</Button>
        <Button variant="faded" className="flex-1" onClick={() => onResult('good')}>good</Button>
        <Button variant="faded" className="flex-1" onClick={() => onResult('hard')}>hard</Button>
      </div>
    </div>
  )
}
