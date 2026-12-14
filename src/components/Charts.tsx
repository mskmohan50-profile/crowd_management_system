import { Area, AreaChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DemoPoint, SeriesPoint } from '../api/types'
import { fmtNum, fmtTime } from '../lib/format'

const axis = { fontSize: 12, fill: '#9a9a9a' }
const tip = {
  borderRadius: 10,
  border: '1px solid #3a3a3a',
  backgroundColor: '#1a1a1a',
  color: '#f3f3f3',
  fontSize: 13,
  boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
}

export function OccupancyChart({ data }: { data: SeriesPoint[] }) {
  if (!data.length) return <Empty text="No occupancy readings for today yet." />
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ left: -12, right: 8, top: 10 }}>
        <defs>
          <linearGradient id="occ" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5ee6a0" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#5ee6a0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#2a2a2a" vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="t" tickFormatter={fmtTime} tick={axis} tickLine={false} axisLine={{ stroke: '#2f2f2f' }} minTickGap={40} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tip} cursor={{ stroke: '#5ee6a0', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.4 }} labelFormatter={(t) => fmtTime(Number(t))} formatter={(v) => [fmtNum(Number(v)), 'People inside']} />
        <Area type="monotone" dataKey="value" stroke="#5ee6a0" strokeWidth={2.5} fill="url(#occ)" activeDot={{ r: 4, fill: '#5ee6a0', stroke: '#111111', strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function DemographicsChart({ data }: { data: DemoPoint[] }) {
  if (!data.length) return <Empty text="No demographic data for today yet." />
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: -12, right: 8, top: 10 }}>
        <CartesianGrid stroke="#2a2a2a" vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="t" tickFormatter={fmtTime} tick={axis} tickLine={false} axisLine={{ stroke: '#2f2f2f' }} minTickGap={40} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tip} cursor={{ stroke: '#9a9a9a', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.3 }} labelFormatter={(t) => fmtTime(Number(t))} />
        <Line type="monotone" dataKey="male" name="Male" stroke="#5ee6a0" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#5ee6a0', stroke: '#111111', strokeWidth: 2 }} />
        <Line type="monotone" dataKey="female" name="Female" stroke="#dc3c4d" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#dc3c4d', stroke: '#111111', strokeWidth: 2 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function GenderDonut({ male, female }: { male: number; female: number }) {
  const total = male + female
  if (!total) return <Empty text="No split to show yet." />
  const data = [{ name: 'Male', value: male, c: '#5ee6a0' }, { name: 'Female', value: female, c: '#dc3c4d' }]
  return (
    <div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={190}>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={58} outerRadius={84} paddingAngle={3} stroke="#1a1a1a" strokeWidth={3}>
              {data.map((d) => <Cell key={d.name} fill={d.c} />)}
            </Pie>
            <Tooltip contentStyle={tip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><p className="font-display text-3xl font-bold text-ink">{fmtNum(total)}</p><p className="text-[11px] tracking-wide text-ink-soft uppercase">Total</p></div>
        </div>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-ink-soft"><span className="size-2.5 rounded-full" style={{ background: d.c, boxShadow: `0 0 0 3px ${d.c}22` }} />{d.name}</span>
            <span className="font-display text-base font-semibold text-ink">{total ? Math.round((d.value / total) * 100) : 0}% <span className="ml-1 text-xs font-normal text-ink-soft">({fmtNum(d.value)})</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="grid h-40 place-items-center rounded-lg border border-dashed border-line bg-base/30 text-sm text-ink-soft">{text}</div>
}
