import { useCallback, useEffect, useState } from 'react'
import { getEntries } from '../api/analytics'
import type { EntriesPage } from '../api/types'
import { ErrorNote, Skeleton } from '../components/ui'
import { useAuth } from '../lib/auth'
import { fmtDateTime, fmtDwell, startOfDay, toInputDate } from '../lib/format'

const PAGE_SIZE = 10

export default function Entries() {
  const { session } = useAuth()
  const [day, setDay] = useState(toInputDate(Date.now()))
  const [page, setPage] = useState(1)
  const [res, setRes] = useState<EntriesPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!session) return
    setLoading(true)
    const [y, m, d] = day.split('-').map(Number)
    const from = startOfDay(new Date(y, m - 1, d))
    const to = Math.min(from + 86_400_000 - 1, Date.now())
    try {
      setRes(await getEntries(session, { from, to: Math.max(to, from + 1) }, page, PAGE_SIZE, signal))
      setError('')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message)
    } finally { setLoading(false) }
  }, [session, day, page])

  useEffect(() => {
    const ac = new AbortController()
    load(ac.signal)
    return () => ac.abort()
  }, [load])

  const pages = res ? Math.max(1, Math.ceil(res.total / PAGE_SIZE)) : 1
  const from = res && res.total ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = res ? Math.min(page * PAGE_SIZE, res.total) : 0

  // Compact page list: 1 ... n-1 n n+1 ... last
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.2em] text-signal">MOVEMENT RECORDS</p>
          <h1 className="font-display text-4xl font-bold tracking-wide text-ink">Crowd Entries</h1>
          <p className="mt-1 text-sm text-ink-soft">Live record of visitor entries, exits, and dwell time.</p>
        </div>
        <label className="text-sm font-medium text-ink-soft">
          <span className="mr-2 text-[11px] font-semibold tracking-[0.14em]">DATE</span>
          <input type="date" value={day} max={toInputDate(Date.now())} onChange={(e) => { if (e.target.value) { setDay(e.target.value); setPage(1) } }}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-ink outline-none transition-colors focus:border-signal focus:ring-1 focus:ring-signal/30 [color-scheme:dark]" />
        </label>
      </div>

      {error && <ErrorNote message={error} onRetry={() => load()} />}

      <div className="panel-glow overflow-x-auto rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <span className="size-2 rounded-full bg-signal live-blink" />
            <span className="font-medium text-ink">Entry log</span>
            {res?.total ? <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-ink-soft">{res.total} records</span> : null}
          </div>
          <span className="font-mono text-[11px] text-ink-soft/70">{day}</span>
        </div>
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-line bg-[#161616] text-ink-soft">
            <tr>{['Visitor', 'Gender', 'Entry Time', 'Exit Time', 'Dwell Time'].map((h) => <th key={h} className="px-5 py-3 text-[11px] font-semibold tracking-[0.12em] uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {loading && !res && Array.from({ length: 6 }).map((_, i) => (
              <tr key={i}><td colSpan={5} className="px-5 py-3.5"><Skeleton className="h-5" /></td></tr>
            ))}
            {res?.rows.map((r) => (
              <tr key={r.id} className={`transition-colors hover:bg-surface-2/50 ${loading ? 'opacity-50' : ''}`}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-signal/10 font-display text-xs font-bold text-signal">
                      {r.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                    <span className="font-medium text-ink">{r.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{r.gender}</td>
                <td className="px-5 py-3.5 font-mono text-[13px] text-ink-soft tabular-nums">{fmtDateTime(r.entry)}</td>
                <td className="px-5 py-3.5 tabular-nums">
                  {r.exit
                    ? <span className="font-mono text-[13px] text-ink-soft">{fmtDateTime(r.exit)}</span>
                    : <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-0.5 text-[11px] font-semibold text-signal"><span className="size-1.5 rounded-full bg-signal live-blink" />INSIDE</span>}
                </td>
                <td className="px-5 py-3.5 font-mono text-[13px] text-ink tabular-nums">{fmtDwell(r.dwellMin)}</td>
              </tr>
            ))}
            {res && !res.rows.length && (
              <tr><td colSpan={5} className="px-5 py-16 text-center">
                <p className="font-display text-lg text-ink">No entries recorded</p>
                <p className="mt-1 text-sm text-ink-soft">No movement was logged for this date. Pick another day.</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-ink-soft">{res?.total ? <><span className="font-medium text-ink">{from}-{to}</span> of {res.total} records</> : <span>&nbsp;</span>}</p>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1 || loading} className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink-soft transition-colors hover:border-signal/40 hover:text-ink disabled:opacity-40">Prev</button>
          {nums.map((n, i) => (
            <span key={n} className="flex items-center gap-1.5">
              {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-ink-soft">...</span>}
              <button onClick={() => setPage(n)} aria-current={n === page ? 'page' : undefined}
                className={`min-w-9 rounded-lg px-2.5 py-1.5 font-medium transition-colors ${n === page ? 'bg-signal text-[#102a1c]' : 'border border-line bg-surface text-ink-soft hover:border-signal/40 hover:text-ink'}`}>{n}</button>
            </span>
          ))}
          <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages || loading} className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink-soft transition-colors hover:border-signal/40 hover:text-ink disabled:opacity-40">Next</button>
        </div>
      </nav>
    </div>
  )
}

