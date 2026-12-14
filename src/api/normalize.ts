// Defensive readers: the Swagger contract is the source of truth, so every field
// name guess lives here. If a field name differs, change it in ONE place.
type Obj = Record<string, any>

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

export function pick<T = any>(o: unknown, keys: string[]): T | undefined {
  if (!isObj(o)) return undefined
  for (const k of keys) {
    if (o[k] !== undefined && o[k] !== null) return o[k] as T
  }
  const lower = Object.fromEntries(Object.keys(o).map((k) => [k.toLowerCase(), k]))
  for (const k of keys) {
    const real = lower[k.toLowerCase()]
    if (real && o[real] !== undefined && o[real] !== null) return o[real] as T
  }
  return undefined
}

export function unwrapList(res: unknown, keys = ['data', 'records', 'items', 'entries', 'rows', 'results', 'buckets', 'series']): any[] {
  if (Array.isArray(res)) return res
  const hit = pick(res, keys)
  if (Array.isArray(hit)) return hit
  if (isObj(hit)) return unwrapList(hit, keys)
  return []
}

export function toNumber(v: unknown): number {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number)
  return Number.isFinite(n) ? n : 0
}

/** Accepts epoch seconds, epoch ms or ISO strings. */
export function toMillis(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number' || /^\d+(\.\d+)?$/.test(String(v))) {
    const n = Number(v)
    if (n <= 0) return null
    return n < 1e11 ? n * 1000 : n
  }
  const d = Date.parse(String(v))
  return Number.isNaN(d) ? null : d
}

/** Reads a dwell value and returns minutes. Unit is inferred from key name / magnitude. */
export function toMinutes(value: unknown, key = ''): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = toNumber(value)
  const k = key.toLowerCase()
  if (k.includes('ms') || k.includes('milli')) return n / 60000
  if (k.includes('sec')) return n / 60
  if (k.includes('min')) return n
  return n > 100000 ? n / 60000 : n // large raw numbers are almost certainly ms
}

export function scalar(res: unknown, keys: string[]): { value: number; key: string } {
  if (typeof res === 'number' || typeof res === 'string') return { value: toNumber(res), key: '' }
  if (isObj(res)) {
    for (const k of keys) {
      const v = pick(res, [k])
      if (v !== undefined && typeof v !== 'object') return { value: toNumber(v), key: k }
    }
    const inner = pick(res, ['data', 'result'])
    if (inner !== undefined) return scalar(inner, keys)
  }
  return { value: 0, key: '' }
}
