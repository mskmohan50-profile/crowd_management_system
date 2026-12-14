import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getDemographics, getDwell, getFootfall, getOccupancy } from '../api/analytics'
import { connectSocket } from '../api/socket'
import type { AlertEvent, Demographics, SeriesPoint } from '../api/types'
import AlertsFeed from '../components/AlertsFeed'
import { DemographicsChart, GenderDonut, OccupancyChart } from '../components/Charts'
import { Delta, ErrorNote, Panel, Skeleton } from '../components/ui'
import { useAuth } from '../lib/auth'
import { fmtDwell, fmtNum, fmtTime, startOfDay } from '../lib/format'

const DAY = 86_400_000

interface Data {
  occupancy: SeriesPoint[]
  demo: Demographics
  footfall: number
  footfallY: number
  dwell: number
  dwellY: number
}

export default function Overview() {
  const { session } = useAuth()
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  const [live, setLive] = useState<Record<string, { count: number; at: number }>>({})
  const [alerts, setAlerts] = useState<AlertEvent[]>([])
  const [connected, setConnected] = useState(false)
  const abort = useRef<AbortController>()

  const load = useCallback(async () => {
    if (!session) return
    abort.current?.abort()
    const ac = (abort.current = new AbortController())
    const now = Date.now()
    const today = { from: startOfDay(), to: now }
    // Same elapsed window yesterday so "vs yesterday" compares like with like
    const yday = { from: today.from - DAY, to: now - DAY }
    try {
      const [occupancy, demo, footfall, footfallY, dwell, dwellY] = await Promise.all([
        getOccupancy(session, today, ac.signal),
        getDemographics(session, today, ac.signal),
        getFootfall(session, today, ac.signal),
        getFootfall(session, yday, ac.signal),
        getDwell(session, today, ac.signal),
        getDwell(session, yday, ac.signal),
      ])
      setData({ occupancy, demo, footfall, footfallY, dwell, dwellY })
      setError('')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message)
    }
  }, [session])

  // Initial load + gentle refresh; live numbers come from the socket in between
  useEffect(() => {
    load()
    const id = setInterval(load, 60_000)
    return () => { clearInterval(id); abort.current?.abort() }
  }, [load])

  useEffect(() => {
    if (!session) return
    return connectSocket(session, {
      onStatus: setConnected,
      onLive: (key, count) => setLive((m) => ({ ...m, [key]: { count, at: Date.now() } })),
      onAlert: (a) => setAlerts((list) => [a, ...list].slice(0, 30)),
    })
  }, [session])

  // Site-wide event wins; otherwise sum the floors/zones that have reported
  const liveCount = useMemo(() => {
    const keys = Object.keys(live)
    if (!keys.length) return null
    if (live.site) return live.site
    return { count: keys.reduce((a, k) => a + live[k].count, 0), at: Math.max(...keys.map((k) => live[k].at)) }
  }, [live])

  const lastPoint = data?.occupancy[data.occupancy.length - 1]
  const occupancyNow = liveCount?.count ?? lastPoint?.value ?? null
  const peak = data?.occupancy.reduce((m, p) => (p.value > m.value ? p : m), { t: 0, value: 0 })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.2em] text-signal">REAL-TIME VIEW</p>
          <h1 className="font-display text-4xl font-bold tracking-wide text-ink">Overview</h1>
          <p className="mt-1 text-sm text-ink-soft">{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft">
            <span className={`size-2 rounded-full ${connected ? 'bg-signal live-blink' : 'bg-amber'}`} />
            {connected ? 'Live feed active' : 'Reconnecting feed...'}
          </div>
          <div className="hidden rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft sm:block">
            Auto-refresh 60s
          </div>
        </div>
      </div>

      {error && <ErrorNote message={error} onRetry={load} />}

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-xl border border-signal/20 bg-[#161616] p-6 lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-signal/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-0 opacity-20">
            <svg viewBox="0 0 200 200" className="size-44 text-signal" fill="none" stroke="currentColor">
              {[30, 55, 80, 105].map((r) => <circle key={r} cx="140" cy="140" r={r} strokeWidth="1" />)}
            </svg>
          </div>
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-signal">
              <span className="relative inline-flex size-2.5">
                <span className={`pulse absolute inset-0 ${connected ? '' : 'hidden'}`} />
                <span className="relative size-2.5 rounded-full bg-current" />
              </span>
              LIVE OCCUPANCY
            </div>
            <span className="rounded-md border border-signal/25 bg-signal/10 px-2 py-0.5 font-mono text-[11px] text-signal">REAL-TIME</span>
          </div>

          {occupancyNow === null ? <Skeleton className="mt-5 h-20 w-44 !bg-surface-2" /> : (
            <div className="mt-4 flex items-end gap-3">
              <p className="font-display text-8xl font-bold leading-none tracking-tight text-ink tabular-nums">{fmtNum(occupancyNow)}</p>
              <p className="mb-2 text-sm font-medium text-signal">people</p>
            </div>
          )}
          <p className="mt-3 text-sm text-ink-soft">Currently inside the venue</p>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-ink-soft">PEAK TODAY</p>
              <p className="mt-1 font-display text-xl font-semibold text-ink">{peak && peak.t ? `${fmtNum(peak.value)}` : '-'}</p>
              <p className="text-xs text-ink-soft">{peak && peak.t ? `at ${fmtTime(peak.t)}` : 'No peak yet'}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-ink-soft">LAST UPDATE</p>
              <p className="mt-1 font-display text-xl font-semibold text-ink">{liveCount ? fmtTime(liveCount.at) : lastPoint ? fmtTime(lastPoint.t) : '-'}</p>
              <p className="text-xs text-ink-soft">{liveCount ? 'From live sensor' : lastPoint ? 'From analytics' : 'Waiting for data'}</p>
            </div>
          </div>
        </section>

        <Panel title="Today's Footfall" className="lg:col-span-3">
          {!data ? <Skeleton className="h-20" /> : (
            <>
              <p className="font-display text-5xl font-bold tracking-tight text-ink tabular-nums">{fmtNum(data.footfall)}</p>
              <p className="mb-4 mt-1 text-sm text-ink-soft">Visitors since midnight</p>
              <Delta now={data.footfall} before={data.footfallY} />
            </>
          )}
        </Panel>

        <Panel title="Avg. Dwell Time" className="lg:col-span-4">
          {!data ? <Skeleton className="h-20" /> : (
            <>
              <p className="font-display text-5xl font-bold tracking-tight text-ink tabular-nums">{fmtDwell(data.dwell)}</p>
              <p className="mb-4 mt-1 text-sm text-ink-soft">Average time spent inside</p>
              <Delta now={data.dwell} before={data.dwellY} />
            </>
          )}
        </Panel>

        <Panel title="Occupancy Trend" className="lg:col-span-8" aside={<span className="text-xs text-ink-soft">Today</span>}>
          {data ? <OccupancyChart data={data.occupancy} /> : <Skeleton className="h-[280px]" />}
        </Panel>
        <Panel title="Live Movement Feed" className="lg:col-span-4" aside={<span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${connected ? 'bg-signal/10 text-signal' : 'bg-amber/10 text-amber'}`}><span className={`size-1.5 rounded-full ${connected ? 'bg-signal live-blink' : 'bg-amber'}`} />{connected ? 'LIVE' : 'OFFLINE'}</span>}>
          <AlertsFeed alerts={alerts} connected={connected} />
        </Panel>

        <Panel title="Demographics Timeline" className="lg:col-span-8"
          aside={<span className="flex gap-4 text-xs text-ink-soft"><span className="flex items-center gap-1.5"><i className="inline-block size-2 rounded-full bg-male" />Male</span><span className="flex items-center gap-1.5"><i className="inline-block size-2 rounded-full bg-female" />Female</span></span>}>
          {data ? <DemographicsChart data={data.demo.series} /> : <Skeleton className="h-[260px]" />}
        </Panel>
        <Panel title="Visitor Split" className="lg:col-span-4">
          {data ? <GenderDonut male={data.demo.male} female={data.demo.female} /> : <Skeleton className="h-[260px]" />}
        </Panel>
      </div>
    </div>
  )
}

