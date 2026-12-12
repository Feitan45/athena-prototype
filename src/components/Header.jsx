import arrowIcon from '../assets/icons/arrow-circle-left.svg'
import dotsIcon from '../assets/icons/dots-three-circle.svg'

/* Header — Figma "top bar nav": back arrow, title + subtitle, more (•••) button. */
export default function Header({ title, subtitle, onBack }) {
  return (
    <header className="flex w-full items-center justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to decks"
          className="grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-(--duration-base) active:scale-90"
        >
          <img src={arrowIcon} alt="" width="40" height="40" />
        </button>
      ) : (
        <span className="size-11 shrink-0" aria-hidden="true" />
      )}

      <div className="flex min-w-0 flex-1 flex-col items-center text-center">
        <h1 className="type-header text-text">{title}</h1>
        {subtitle && (
          <p className="type-meta text-text-muted" aria-live="polite">
            {subtitle}
          </p>
        )}
      </div>

      {/* Menu isn't built yet — shown for fidelity, announced as unavailable. */}
      <button
        type="button"
        aria-label="More options (coming soon)"
        aria-disabled="true"
        className="grid size-11 shrink-0 cursor-default place-items-center rounded-full"
      >
        <img src={dotsIcon} alt="" width="36" height="36" />
      </button>
    </header>
  )
}
