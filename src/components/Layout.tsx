import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'

const link = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
    isActive
      ? 'bg-signal/12 text-signal ring-1 ring-signal/30'
      : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
  }`

export default function Layout() {
  const { session, signOut } = useAuth()
  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-[#141414] p-4 md:flex">
        <div className="mb-8 flex items-center gap-3 px-2 pt-3">
          <span className="relative grid size-10 place-items-center rounded-xl bg-signal/15 text-signal ring-1 ring-signal/30">
            <span className="live-blink absolute right-1 top-1 size-1.5 rounded-full bg-signal" />
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" opacity=".65" /><circle cx="12" cy="12" r="10.5" opacity=".35" />
            </svg>
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none tracking-wide text-ink">CROWD OPS</p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.18em] text-ink-soft">LIVE MONITORING</p>
          </div>
        </div>

        <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.16em] text-ink-soft/70">CONSOLE</p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/" end className={link}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
            Overview
          </NavLink>
          <NavLink to="/entries" className={link}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" /></svg>
            Crowd Entries
          </NavLink>
        </nav>

        <div className="mt-auto rounded-xl border border-line bg-surface/60 p-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-signal/15 font-display text-sm font-bold text-signal">
              {(session?.name ?? 'U').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{session?.name ?? 'Signed in'}</p>
              <p className="text-[11px] text-ink-soft">Operator</p>
            </div>
          </div>
          <button onClick={signOut} className="mt-3 w-full rounded-lg border border-line px-3 py-1.5 text-xs font-semibold tracking-wide text-ink-soft transition-colors hover:border-signal/40 hover:text-signal">
            SIGN OUT
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-line bg-[#141414]/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-signal live-blink" />
            <span className="font-display text-lg font-bold tracking-wide text-ink">CROWD OPS</span>
          </div>
          <div className="flex items-center gap-3 text-sm font-medium text-ink-soft">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-signal' : '')}>Overview</NavLink>
            <NavLink to="/entries" className={({ isActive }) => (isActive ? 'text-signal' : '')}>Entries</NavLink>
            <button onClick={signOut} className="text-ink-soft">Exit</button>
          </div>
        </header>
        <main className="mx-auto max-w-[1480px] p-4 md:p-7"><Outlet /></main>
      </div>
    </div>
  )
}

