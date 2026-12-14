import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/analytics'
import { useAuth } from '../lib/auth'

const TEST_ACCOUNTS = [
  { email: 'test@test.com', password: '1234567890' },
  { email: 'dummy@example.com', password: '1234567890' },
]

export default function Login() {
  const { signIn } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) { setError('Enter your login ID and password.'); return }
    setBusy(true)
    try {
      signIn(await login(email.trim(), password))
      nav('/', { replace: true })
    } catch (err) {
      setError((err as Error).message || 'Sign-in failed. Check your details and try again.')
    } finally { setBusy(false) }
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[1.15fr_0.85fr]">
      <section className="relative hidden overflow-hidden border-r border-line bg-[#0f0f0f] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-40"
          style={{ backgroundImage: 'linear-gradient(rgba(94,230,160,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(94,230,160,.08) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute -right-24 top-1/2 size-[560px] -translate-y-1/2 text-signal">
          <svg aria-hidden viewBox="0 0 400 400" className="size-full">
            {[50, 90, 130, 170, 210].map((r, i) => (
              <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray={`${4 + i} ${10 + i * 2}`} opacity={0.9 - i * 0.15} />
            ))}
            <line x1="200" y1="0" x2="200" y2="400" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
            <line x1="0" y1="200" x2="400" y2="200" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
            <circle cx="200" cy="200" r="6" fill="currentColor" />
            <circle cx="200" cy="200" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
            <path d="M200 200 L200 30 A170 170 0 0 1 347 280 Z" fill="currentColor" opacity="0.07" />
          </svg>
        </div>

        <div className="relative flex items-center gap-3">
          <span className="relative grid size-11 place-items-center rounded-xl bg-signal/15 text-signal ring-1 ring-signal/30">
            <span className="live-blink absolute right-1.5 top-1.5 size-1.5 rounded-full bg-signal" />
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" opacity=".65" /><circle cx="12" cy="12" r="10.5" opacity=".35" />
            </svg>
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none tracking-wide">CROWD OPS</p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.22em] text-signal/80">REAL-TIME MONITORING</p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-signal">
            <span className="live-blink size-1.5 rounded-full bg-signal" />
            SYSTEM ONLINE
          </p>
          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-wide text-ink">
            LIVE CROWD
            <span className="block text-signal">INTELLIGENCE</span>
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-ink-soft">
            Monitor occupancy, footfall, and visitor movement in real time. One secure console for your entire venue.
          </p>
          <div className="mt-8 flex gap-8 border-t border-line/80 pt-5 text-sm">
            <div><p className="font-display text-2xl font-semibold text-signal">LIVE</p><p className="mt-1 text-ink-soft">Occupancy feed</p></div>
            <div><p className="font-display text-2xl font-semibold text-ink">24/7</p><p className="mt-1 text-ink-soft">Movement logs</p></div>
            <div><p className="font-display text-2xl font-semibold text-ink">SECURE</p><p className="mt-1 text-ink-soft">Tenant access</p></div>
          </div>
        </div>
      </section>

      <section className="grid place-items-center bg-base p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <span className="size-2 rounded-full bg-signal live-blink" />
            <span className="font-display text-lg font-bold tracking-wide text-ink">CROWD OPS</span>
          </div>

          <form onSubmit={submit} noValidate className="panel-glow rounded-2xl border border-line bg-surface p-8">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-signal">SECURE ACCESS</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-wide text-ink">Sign in</h2>
            <p className="mt-1 text-sm text-ink-soft">Use your tenant login to access the live console.</p>

            <div className="mt-4 rounded-lg border border-line bg-base/40 px-3 py-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft">STAGING TEST ACCOUNTS</p>
              <div className="mt-2 space-y-1.5">
                {TEST_ACCOUNTS.map((a) => (
                  <button
                    key={a.email}
                    type="button"
                    onClick={() => { setEmail(a.email); setPassword(a.password); setError('') }}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-surface-2"
                  >
                    <span className="font-mono text-[12px] text-ink">{a.email}</span>
                    <span className="font-mono text-[12px] text-ink-soft">{a.password}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-ink-soft/70">Click an account to autofill.</p>
            </div>

            <label className="mt-6 block text-sm font-medium text-ink" htmlFor="email">Email / Login ID</label>
            <input id="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-lg border border-line bg-base/60 px-3 py-2.5 text-ink placeholder:text-ink-soft/50 outline-none transition-colors focus:border-signal focus:ring-1 focus:ring-signal/30" />

            <label className="mt-4 block text-sm font-medium text-ink" htmlFor="password">Password</label>
            <div className="relative mt-1.5">
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-line bg-base/60 px-3 py-2.5 pr-16 text-ink placeholder:text-ink-soft/50 outline-none transition-colors focus:border-signal focus:ring-1 focus:ring-signal/30" />
              <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}
                className="absolute inset-y-0 right-2 my-auto h-8 rounded px-2 text-xs font-semibold tracking-wide text-signal hover:text-signal/80">
                {show ? 'HIDE' : 'SHOW'}
              </button>
            </div>

            {error && <p role="alert" className="mt-4 rounded-lg border border-alarm/30 bg-alarm/10 px-3 py-2.5 text-sm text-alarm">{error}</p>}

            <button disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-3 font-display text-base font-semibold tracking-wide text-[#102a1c] transition-all hover:brightness-110 disabled:opacity-60">
              <span className={`size-2 rounded-full ${busy ? 'bg-[#102a1c]/50 animate-pulse' : 'bg-[#102a1c]/70'}`} />
              {busy ? 'AUTHENTICATING...' : 'ENTER CONSOLE'}
            </button>

            <p className="mt-5 text-center text-xs text-ink-soft/70">Protected system. Authorized personnel only.</p>
          </form>
        </div>
      </section>
    </div>
  )
}

