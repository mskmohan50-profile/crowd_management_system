import { io, type Socket } from 'socket.io-client'
import { API_BASE, USE_MOCK } from './http'
import { startMockSocket } from './mock'
import { pick, toMillis, toNumber } from './normalize'
import type { AlertEvent, Session } from './types'

const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL as string | undefined) || API_BASE

interface Handlers {
  onAlert: (a: AlertEvent) => void
  onLive: (key: string, count: number) => void
  onStatus: (connected: boolean) => void
}

/** Connects to the Socket.IO server. Returns a cleanup function. */
export function connectSocket(session: Session, h: Handlers): () => void {
  if (USE_MOCK) {
    h.onStatus(true)
    const stop = startMockSocket(h.onAlert, h.onLive)
    return () => { stop(); h.onStatus(false) }
  }

  const socket: Socket = io(SOCKET_URL, {
    transports: ['websocket'],
    auth: { token: session.token },
    query: { token: session.token },
    reconnectionDelayMax: 10_000,
  })

  socket.on('connect', () => h.onStatus(true))
  socket.on('disconnect', () => h.onStatus(false))
  socket.on('connect_error', () => h.onStatus(false))

  socket.on('alert', (p: unknown) => {
    h.onAlert({
      id: String(pick(p, ['id', '_id']) ?? crypto.randomUUID()),
      action: String(pick(p, ['action', 'type', 'event']) ?? 'entry').toLowerCase(),
      zone: String(pick(p, ['zone', 'zoneName', 'zoneId']) ?? 'Unknown zone'),
      site: String(pick(p, ['site', 'siteName', 'siteId']) ?? ''),
      severity: String(pick(p, ['severity', 'level', 'priority']) ?? 'low').toLowerCase(),
      at: toMillis(pick(p, ['time', 'timestamp', 'ts', 'createdAt'])) ?? Date.now(),
    })
  })

  socket.on('live_occupancy', (p: unknown) => {
    const key = String(pick(p, ['floor', 'floorId', 'zone', 'zoneId']) ?? 'site')
    h.onLive(key, toNumber(pick(p, ['count', 'occupancy', 'value', 'total', 'liveOccupancy'])))
  })

  return () => { socket.removeAllListeners(); socket.disconnect() }
}
