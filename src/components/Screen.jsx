/*
  Screen — page layout shared by every screen.
  Mobile-first: full width up to a phone-sized column, centered on desktop.
  `footer` is pinned to the bottom (thumb zone) — bottom-weighted CTAs.
*/
export default function Screen({ header, children, footer }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-bg px-6 pt-[max(1.5rem,env(safe-area-inset-top))]">
      {header}
      <main className="flex flex-1 flex-col gap-6 pt-6">{children}</main>
      {footer && (
        <footer className="sticky bottom-0 bg-bg pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {footer}
        </footer>
      )}
    </div>
  )
}
