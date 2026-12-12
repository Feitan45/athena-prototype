/* ProgressBar — Figma "progress bar": "N questions left." above a rounded track. */
export default function ProgressBar({ remaining, total }) {
  const done = total - remaining
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <div className="flex w-full flex-col items-end gap-1">
      <p className="type-label text-text-muted" aria-live="polite">
        {remaining} {remaining === 1 ? 'question' : 'questions'} left.
      </p>
      <div
        role="progressbar"
        aria-label="Session progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} of ${total} done`}
        className="h-2.5 w-full overflow-hidden rounded-button bg-track"
      >
        <div
          className="h-full rounded-button bg-linear-to-r from-progress-start to-primary transition-[width] duration-(--duration-base) ease-(--ease-out-soft)"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
