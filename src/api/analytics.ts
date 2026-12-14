import { get, post, USE_MOCK } from './http'
import { mock } from './mock'
import { pick, scalar, toMillis, toMinutes, toNumber, unwrapList } from './normalize'
import type { Demographics, EntriesPage, EntryRow, Range, Session, SeriesPoint } from './types'

let cachedSiteId: string | undefined

async function ensureSiteId(session: Session): Promise<string | undefined> {
  if (session.siteId) { cachedSiteId = session.siteId; return session.siteId }
  if (cachedSiteId) { session.siteId = cachedSiteId; return cachedSiteId }
  const env = ((import.meta.env.VITE_SITE_ID as string | undefined) || '').trim()
  if (env) { cachedSiteId = env; session.siteId = env; return env }
  try {
    const res = await get<any>('/api/sites')
    const list = Array.isArray(res) ? res : unwrapList(res, ['data', 'sites', 'items', 'results'])
    const id = Array.isArray(list) && list[0] ? pick<string>(list[0], ['siteId', 'id', '_id']) : undefined
    if (id) {
      cachedSiteId = id
      session.siteId = id
      try { localStorage.setItem('cms.session', JSON.stringify(session)) } catch {}
    }
    return id
  } catch {
    return undefined
  }
}

// Request body is built in one place. Align field names with Swagger if they differ.
const body = (siteId: string | undefined, r: Range, extra: object = {}) => ({
  ...(siteId ? { siteId } : {}),
  fromUtc: r.from,
  toUtc: r.to,
  ...extra,
})

export async function login(email: string, password: string): Promise<Session> {
  if (USE_MOCK) return mock.login()
  const res = await post<any>('/api/auth/login', { email, password }, { auth: false })
  const token = pick<string>(res, ['token', 'accessToken', 'access_token', 'jwt']) ?? pick<string>(res?.data, ['token', 'accessToken', 'access_token', 'jwt'])
  if (!token) throw new Error('Sign-in succeeded but no token was returned.')
  const src = res?.data ?? res
  let siteId =
    pick<string>(src, ['siteId', 'site_id']) ??
    pick<string>(src?.user, ['siteId', 'site_id']) ??
    (Array.isArray(src?.sites) ? pick<string>(src.sites[0], ['id', 'siteId']) : undefined) ??
    (((import.meta.env.VITE_SITE_ID as string | undefined) || '').trim() || undefined)

  if (!siteId) {
    try {
      const sitesRes = await fetch(`${(import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? 'https://hiring-dev.internal.kloudspot.com'}/api/sites`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      })
      const sitesJson = await sitesRes.json().catch(() => null)
      const list = Array.isArray(sitesJson) ? sitesJson : unwrapList(sitesJson, ['data', 'sites', 'items', 'results'])
      siteId = Array.isArray(list) && list[0] ? pick<string>(list[0], ['siteId', 'id', '_id']) : undefined
    } catch { /* will retry lazily */ }
  }
  if (siteId) cachedSiteId = siteId
  return { token, siteId, name: pick<string>(src?.user, ['name', 'email']) ?? pick<string>(src, ['name']) ?? email }
}

export async function getOccupancy(s: Session, r: Range, signal?: AbortSignal): Promise<SeriesPoint[]> {
  if (USE_MOCK) return mock.occupancy(r)
  const res = await post('/api/analytics/occupancy', body(await ensureSiteId(s), r), { signal })
  return unwrapList(res)
    .map((p) => ({
      t: toMillis(pick(p, ['time', 'timestamp', 'ts', 'bucket', 'date', 'localTime'])) ?? 0,
      value: toNumber(pick(p, ['count', 'occupancy', 'avg', 'value', 'total', 'avgOccupancy'])),
    }))
    .filter((p) => p.t > 0)
    .sort((a, b) => a.t - b.t)
}

export async function getDemographics(s: Session, r: Range, signal?: AbortSignal): Promise<Demographics> {
  if (USE_MOCK) return mock.demographics(r)
  const res = await post('/api/analytics/demographics', body(await ensureSiteId(s), r), { signal })
  const series = unwrapList(res).map((p) => {
    const g = pick(p, ['demographics', 'gender', 'counts']) ?? p
    return {
      t: toMillis(pick(p, ['time', 'timestamp', 'ts', 'bucket', 'date', 'localTime'])) ?? 0,
      male: toNumber(pick(g, ['male', 'males', 'm'])),
      female: toNumber(pick(g, ['female', 'females', 'f'])),
    }
  }).filter((p) => p.t > 0).sort((a, b) => a.t - b.t)

  // Totals: prefer explicit totals from the API, otherwise sum the series.
  const totals = pick(res, ['totals', 'total', 'summary', 'pie'])
  const male = totals ? toNumber(pick(totals, ['male', 'males'])) : series.reduce((a, p) => a + p.male, 0)
  const female = totals ? toNumber(pick(totals, ['female', 'females'])) : series.reduce((a, p) => a + p.female, 0)
  return { series, male: male || series.reduce((a, p) => a + p.male, 0), female: female || series.reduce((a, p) => a + p.female, 0) }
}

export async function getFootfall(s: Session, r: Range, signal?: AbortSignal): Promise<number> {
  if (USE_MOCK) return mock.footfall(r)
  const res = await post('/api/analytics/footfall', body(await ensureSiteId(s), r), { signal })
  return scalar(res, ['footfall', 'count', 'total', 'value', 'todayFootfall']).value
}

/** Average dwell time in minutes. */
export async function getDwell(s: Session, r: Range, signal?: AbortSignal): Promise<number> {
  if (USE_MOCK) return mock.dwell(r)
  const res = await post('/api/analytics/dwell', body(await ensureSiteId(s), r), { signal })
  const { value, key } = scalar(res, ['avgDwellMinutes', 'averageDwellMinutes', 'avgDwell', 'averageDwell', 'dwell', 'avgDwellTime', 'value'])
  return toMinutes(value, key) ?? 0
}

export async function getEntries(s: Session, r: Range, page: number, pageSize: number, signal?: AbortSignal): Promise<EntriesPage> {
  if (USE_MOCK) return mock.entries(r, page, pageSize)
  const res = await post('/api/analytics/entry-exit', body(await ensureSiteId(s), r, { pageNumber: page, page, pageSize, limit: pageSize }), { signal })
  const list = unwrapList(res)
  const rows: EntryRow[] = list.map((p, i) => {
    const dwellKey = ['dwellMinutes', 'dwellMins', 'dwellSeconds', 'dwellMs', 'dwellTime', 'dwell'].find((k) => pick(p, [k]) !== undefined) ?? ''
    const entry = toMillis(pick(p, ['entryTime', 'entry', 'entryUtc', 'inTime', 'entryTimestamp', 'entryLocal']))
    const exit = toMillis(pick(p, ['exitTime', 'exit', 'exitUtc', 'outTime', 'exitTimestamp', 'exitLocal']))
    let dwellMin = dwellKey ? toMinutes(pick(p, [dwellKey]), dwellKey) : null
    if (dwellMin === null && entry && exit) dwellMin = (exit - entry) / 60000
    return {
      id: String(pick(p, ['id', '_id', 'visitId', 'personId']) ?? `${page}-${i}`),
      name: String(pick(p, ['name', 'visitorName', 'personName', 'visitor']) ?? 'Unknown visitor'),
      gender: String(pick(p, ['gender', 'sex']) ?? '-'),
      entry, exit, dwellMin,
    }
  })
  const total = toNumber(pick(res, ['total', 'totalCount', 'totalRecords', 'count', 'totalItems'])) ||
    toNumber(pick(pick(res, ['pagination', 'meta', 'page']), ['total', 'totalCount', 'totalRecords']))
  return { rows, total: total || rows.length, page, pageSize }
}


