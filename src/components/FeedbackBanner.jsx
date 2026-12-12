import checkIcon from '../assets/icons/check-circle.svg'
import xIcon from '../assets/icons/x-circle-banner.svg'

/*
  FeedbackBanner — Figma "answer button" banners above the card.
  tone: 'correct' (faded green) | 'incorrect' (faded red) | 'neutral' (gray, "Good attempt…").
*/
const tones = {
  correct: { box: 'bg-bg-faded', title: 'text-primary', icon: checkIcon },
  incorrect: { box: 'bg-error-faded', title: 'text-error', icon: xIcon },
  neutral: { box: 'border-2 border-option-border bg-bg', title: '', icon: null },
}

export default function FeedbackBanner({ tone, title, children }) {
  const t = tones[tone]
  return (
    <div
      role="status"
      className={`flex w-full flex-col gap-2 rounded-button px-6 py-4 animate-[fade-in_var(--duration-base)_var(--ease-out-soft)] ${t.box}`}
    >
      {title && (
        <p className={`flex items-center gap-2 type-feedback ${t.title}`}>
          {t.icon && <img src={t.icon} alt="" width="32" height="32" />}
          {title}
        </p>
      )}
      {children && (
        <p className={`type-explanation text-text-muted ${tone === 'neutral' ? 'text-center' : ''}`}>{children}</p>
      )}
    </div>
  )
}
