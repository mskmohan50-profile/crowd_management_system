export const fmtNum = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n))
export const fmtTime = (t: number | null) => (t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-')
export const fmtDateTime = (t: number | null) =>
  t ? new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'
export function fmtDwell(min: number | null): string {
  if (min === null || !Number.isFinite(min)) return '-'
  const m = Math.round(min)
  if (m < 60) return `${m}m`
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
}
export const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
export const toInputDate = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function delta(now: number, before: number): number | null {
  if (!before) return null
  return ((now - before) / before) * 100
}
export function ago(t: number): string {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000))
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return fmtTime(t)
}
