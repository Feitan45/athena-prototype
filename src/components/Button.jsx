/*
  Button — one component for every tappable bar in the app.
  variant:
    primary  → dark green, white text (e.g. "reveal", "start")
    outline  → white with gray border (e.g. "skip")
    faded    → faded green with dark border (e.g. "easy" / "good")
  States: default, pressed (:active), disabled, loading (spinner), selected (completed).
*/
const base =
  'relative inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-button px-4 py-2.5 ' +
  'type-confirm select-none transition-[background-color,color,transform,box-shadow] ' +
  'duration-(--duration-base) ease-(--ease-out-soft) active:scale-[0.98] ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100'

const variants = {
  primary: 'bg-primary text-text-on-primary active:bg-primary-pressed',
  outline: 'bg-bg text-text-muted border border-text-muted active:bg-bg-faded',
  faded: 'bg-bg-faded text-text border border-text-muted active:bg-primary active:text-text-on-primary',
}

const selectedStyle = 'bg-primary text-text-on-primary border-primary'

export default function Button({
  variant = 'primary',
  loading = false,
  selected = false,
  className = '',
  children,
  disabled,
  ...props
}) {
  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${selected ? selectedStyle : ''} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-pressed={selected || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-5 rounded-full border-2 border-current border-t-transparent animate-[spin_700ms_linear_infinite]"
        />
      )}
      <span className={loading ? 'opacity-80' : ''}>{children}</span>
    </button>
  )
}
