import type { ReactNode } from 'react'
import { delta } from '../lib/format'

export function Panel({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel-glow rounded-xl border border-line bg-surface p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-4 w-1 rounded-full bg-signal/70" />
          <h2 className="font-display text-lg font-semibold tracking-wide text-ink">{title}</h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function Delta({ now, before, label = 'vs yesterday' }: { now: number | null; before: number | null; label?: string }) {
  if (now === null || before === null) return <p className="text-sm text-ink-soft">No comparison yet</p>
  const d = delta(now, before)
  if (d === null) return <p className="text-sm text-ink-soft">No data for yesterday</p>
  const up = d >= 0
  return (
    <p className="flex items-center gap-2 text-sm text-ink-soft">
      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${up ? 'border-signal/30 bg-signal/10 text-signal' : 'border-amber/30 bg-amber/10 text-amber'}`}>
        <svg viewBox="0 0 12 12" className={`size-3 ${up ? '' : 'rotate-180'}`} fill="currentColor"><path d="M6 2l4.5 7h-9z" /></svg>
        {Math.abs(d).toFixed(0)}%
      </span>
      {label}
    </p>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface-2 ${className}`} />
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-alarm/30 bg-alarm/10 px-4 py-3 text-sm text-alarm">
      <span>{message}</span>
      {onRetry && <button onClick={onRetry} className="font-semibold underline underline-offset-2">Retry</button>}
    </div>
  )
}
