import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { configureHttp } from '../api/http'
import type { Session } from '../api/types'

const KEY = 'cms.session'
interface AuthCtx { session: Session | null; signIn: (s: Session) => void; signOut: () => void }
const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx)
export const useAuth = () => useContext(Ctx)

function load(): Session | null {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(load)

  const signOut = useCallback(() => { localStorage.removeItem(KEY); setSession(null) }, [])
  const signIn = useCallback((s: Session) => { localStorage.setItem(KEY, JSON.stringify(s)); setSession(s) }, [])

  useEffect(() => { configureHttp(() => session?.token ?? null, signOut) }, [session, signOut])
  // Set synchronously for the very first render's requests too
  configureHttp(() => session?.token ?? null, signOut)

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
