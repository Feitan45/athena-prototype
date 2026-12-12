import { useMemo } from 'react'

/*
  Confetti — a short burst of green confetti (no library).
  Decorative only: hidden from screen readers, can't be clicked,
  and skipped entirely when the person has "reduce motion" turned on.
*/
const COLORS = ['--color-confetti-1', '--color-confetti-2', '--color-confetti-3', '--color-confetti-4']
const PIECES = 70

export default function Confetti() {
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const pieces = useMemo(
    () =>
      Array.from({ length: PIECES }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 250,
        duration: 1400 + Math.random() * 900,
        drift: (Math.random() - 0.5) * 120,
        spin: (Math.random() - 0.5) * 900,
        width: 6 + Math.random() * 6,
        height: 10 + Math.random() * 8,
        round: i % 3 === 0,
        color: COLORS[i % COLORS.length],
      })),
    [],
  )

  if (reduceMotion) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute -top-5 block opacity-0"
          style={{
            left: `${p.left}%`,
            width: p.width,
            height: p.round ? p.width : p.height,
            borderRadius: p.round ? '9999px' : '2px',
            background: `var(${p.color})`,
            boxShadow: p.color === '--color-confetti-4' ? 'inset 0 0 0 1px var(--color-confetti-2)' : undefined,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
            animation: `confetti-fall ${p.duration}ms cubic-bezier(0.25, 0.6, 0.4, 1) ${p.delay}ms forwards`,
          }}
        />
      ))}
    </div>
  )
}
