import tapeIcon from '../assets/icons/tape.svg'
import keyboardIcon from '../assets/icons/keyboard.svg'

/*
  ModeSwitcher — Figma "reveal" pill group.
  Add new modes to MODES; set available: true once the mode is built.
*/
export const MODES = [
  { id: 'reveal', label: 'Reveal', icon: tapeIcon, iconSize: [32, 28], available: true },
  { id: 'type', label: 'Type', icon: keyboardIcon, iconSize: [36, 27], available: true },
]

export default function ModeSwitcher({ active, onChange }) {
  return (
    <div role="group" aria-label="Study mode" className="flex w-full gap-6">
      {MODES.map((mode) => {
        const isActive = active === mode.id
        return (
          <button
            key={mode.id}
            type="button"
            aria-pressed={isActive}
            aria-disabled={!mode.available || undefined}
            title={mode.available ? undefined : `${mode.label} mode is coming soon`}
            onClick={() => mode.available && onChange?.(mode.id)}
            className={
              'flex min-h-11 flex-1 items-center justify-center gap-2.5 rounded-pill border px-6 py-2 type-pill ' +
              'transition-colors duration-(--duration-base) ease-(--ease-out-soft) ' +
              (isActive
                ? 'border-bg-faded bg-bg-faded text-text'
                : 'border-border bg-bg text-primary ' + (mode.available ? 'active:bg-bg-faded' : 'cursor-not-allowed'))
            }
          >
            <img src={mode.icon} alt="" width={mode.iconSize[0]} height={mode.iconSize[1]} />
            {mode.label}
          </button>
        )
      })}
    </div>
  )
}
