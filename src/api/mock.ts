import type { AlertEvent, Demographics, EntriesPage, EntryRow, Range, SeriesPoint } from './types'

const HOUR = 3600_000
const wave = (t: number) => {
  const h = new Date(t).getHours() + new Date(t).getMinutes() / 60
  return Math.max(0, Math.exp(-((h - 13) ** 2) / 18) * 220 + Math.exp(-((h - 18.5) ** 2) / 6) * 140 + 12)
}
const rnd = (seed: number) => { const x = Math.sin(seed) * 10000; return x - Math.floor(x) }
const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 350)).then((x) => x)

export const mock = {
  login: () => wait({ token: 'mock-token', siteId: 'mock-site' }),
  occupancy: (r: Range) => {
    const out: SeriesPoint[] = []
    for (let t = r.from; t <= r.to; t += 15 * 60_000) out.push({ t, value: Math.round(wave(t) + rnd(t) * 12) })
    return wait(out)
  },
  demographics: (r: Range) => {
    const series = []
    let male = 0, female = 0
    for (let t = r.from; t <= r.to; t += 30 * 60_000) {
      const total = wave(t)
      const m = Math.round(total * (0.54 + rnd(t) * 0.06))
      const f = Math.round(total - m)
      series.push({ t, male: m, female: f })
      male += m; female += f
    }
    return wait<Demographics>({ series, male, female })
  },
  footfall: (r: Range) => wait(Math.round((r.to - r.from) / HOUR * 38 + (r.from % 97))),
  dwell: (r: Range) => wait(18 + (r.from % 7) * 1.3),
  entries: (r: Range, page: number, pageSize: number): Promise<EntriesPage> => {
    const names = ['Aarav Menon', 'Priya Nair', 'Karthik Raja', 'Divya Shankar', 'Imran Sheikh', 'Meera Iyer', 'Rohit Varma', 'Sneha Patel', 'Arjun Das', 'Lakshmi Rao']
    const total = 87
    const rows: EntryRow[] = []
    for (let i = (page - 1) * pageSize; i < Math.min(total, page * pageSize); i++) {
      const entry = r.to - (i + 1) * 9 * 60_000 - rnd(i) * 4 * 60_000
      const inside = i % 5 === 0
      const dwell = 6 + rnd(i + 3) * 70
      rows.push({
        id: `v-${i}`, name: `${names[i % names.length]}`, gender: i % 2 ? 'Female' : 'Male',
        entry, exit: inside ? null : entry + dwell * 60_000, dwellMin: inside ? null : dwell,
      })
    }
    return wait({ rows, total, page, pageSize })
  },
}

export function startMockSocket(onAlert: (a: AlertEvent) => void, onLive: (key: string, count: number) => void) {
  let count = Math.round(wave(Date.now()))
  const zones = ['Main entrance', 'Food court', 'Level 2 east', 'Parking link']
  const id = setInterval(() => {
    count = Math.max(0, count + Math.round((rnd(Date.now()) - 0.45) * 6))
    onLive('site', count)
    if (Math.random() > 0.5) {
      onAlert({
        id: crypto.randomUUID(), action: Math.random() > 0.5 ? 'entry' : 'exit',
        zone: zones[Math.floor(Math.random() * zones.length)], site: 'Mock Mall',
        severity: ['low', 'low', 'medium', 'high'][Math.floor(Math.random() * 4)], at: Date.now(),
      })
    }
  }, 2500)
  return () => clearInterval(id)
}
