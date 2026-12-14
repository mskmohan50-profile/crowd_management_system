export interface Session { token: string; siteId?: string; name?: string }
export interface Range { from: number; to: number }
export interface SeriesPoint { t: number; value: number }
export interface DemoPoint { t: number; male: number; female: number }
export interface Demographics { series: DemoPoint[]; male: number; female: number }
export interface EntryRow {
  id: string
  name: string
  gender: string
  entry: number | null
  exit: number | null
  dwellMin: number | null
}
export interface EntriesPage { rows: EntryRow[]; total: number; page: number; pageSize: number }
export interface AlertEvent {
  id: string
  action: string
  zone: string
  site: string
  severity: string
  at: number
}
export interface LiveOccupancy { key: string; count: number; at: number }
