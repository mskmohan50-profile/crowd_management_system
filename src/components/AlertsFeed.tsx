import { useEffect, useState } from 'react'
import type { AlertEvent } from '../api/types'
import { ago } from '../lib/format'

const sev: Record<string, string> = { high: 'bg-alarm', medium: 'bg-amber', low: 'bg-signal' }
const sevText: Record<string, string> = { high: 'text-alarm', medium: 'text-amber', low: 'text-signal' }

export default function AlertsFeed({ alerts, connected }: { alerts: AlertEvent[]; connected: boolean }) {
  const [, tick] = useState(0)
  useEffect(() => { const i = setInterval(() => tick((n) => n + 1), 15_000); return () => clearInterval(i) }, [])

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span className={`size-2 rounded-full ${connected ? 'bg-signal live-blink' : 'bg-amber'}`} />
          {connected ? 'Listening for movement' : 'Reconnecting to live feed...'}
        </p>
        <span className="font-mono text-[10px] tracking-wide text-ink-soft/60">{alerts.length} EVENTS</span>
      </div>
      {alerts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-base/40 py-10 text-center">
          <p className="font-display text-base font-semibold text-ink-soft">Awaiting movement</p>
          <p className="mt-1 text-xs text-ink-soft/70">New entries and exits will appear here in real time.</p>
        </div>
      ) : (
        <ul className="max-h-[300px] divide-y divide-line/70 overflow-y-auto pr-1" aria-live="polite">
          {alerts.map((a) => (
            <li key={a.id} className="flex items-start gap-3 py-2.5">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${sev[a.severity] ?? 'bg-signal'}`} title={`${a.severity} severity`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  <span className={a.action === 'exit' ? 'text-amber' : 'text-signal'}>{a.action === 'exit' ? 'EXIT' : 'ENTRY'}</span>
                  <span className="text-ink-soft"> · </span>
                  {a.zone}
                </p>
                <p className="truncate text-xs text-ink-soft">{[a.site, a.severity].filter(Boolean).join(' · ')}</p>
              </div>
              <span className={`shrink-0 font-mono text-[11px] ${sevText[a.severity] ?? 'text-ink-soft'}`}>{ago(a.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
