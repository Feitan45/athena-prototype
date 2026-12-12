/*
  ClozeText — renders a card's sentence (text, bold words, blanks).
  Each mode decides how a blank looks via renderBlank(segment, segmentIndex, blankNumber).
*/
export default function ClozeText({ segments, renderBlank }) {
  let blankNumber = 0
  return (
    <p className="type-reveal text-text">
      {segments.map((seg, i) => {
        if (seg.bold) return <strong key={i} className="font-bold">{seg.bold}</strong>
        if (seg.blank) return <span key={i}>{renderBlank(seg, i, blankNumber++)}</span>
        return <span key={i}>{seg.text}</span>
      })}
    </p>
  )
}

/* The look of an answered blank (Reveal: revealed, Type: correct). */
export function AnswerPill({ children, focus = false }) {
  return (
    <span
      tabIndex={-1}
      ref={(el) => focus && el?.focus({ preventScroll: true })}
      className="mx-0.5 inline-block rounded-blank border border-primary bg-bg-faded px-3 leading-[1.5] font-medium text-primary whitespace-nowrap outline-none animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]"
    >
      {children}
    </span>
  )
}
