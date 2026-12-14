export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? 'https://hiring-dev.internal.kloudspot.com'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let tokenGetter: () => string | null = () => null
let onUnauthorized: () => void = () => {}
export function configureHttp(get: () => string | null, unauthorized: () => void) {
  tokenGetter = get
  onUnauthorized = unauthorized
}

async function request<T = unknown>(path: string, init: RequestInit & { auth?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...(init.headers as Record<string, string> | undefined) }
  const token = tokenGetter()
  if (init.auth !== false && token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers, signal: init.signal })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0)
  }

  if (res.status === 401 && init.auth !== false) {
    onUnauthorized()
    throw new ApiError('Your session has expired. Sign in again.', 401)
  }
  const text = await res.text()
  let json: unknown = null
  try { json = text ? JSON.parse(text) : null } catch { /* non-JSON body */ }
  if (!res.ok) {
    const msg = (json && typeof json === 'object' && ((json as any).message || (json as any).error)) || `Request failed (${res.status})`
    throw new ApiError(String(msg), res.status)
  }
  return json as T
}

export async function get<T = unknown>(path: string, opts: { auth?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  return request<T>(path, { method: 'GET', auth: opts.auth, signal: opts.signal })
}

export async function post<T = unknown>(path: string, body: unknown, opts: { auth?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    auth: opts.auth,
    signal: opts.signal,
  })
}
