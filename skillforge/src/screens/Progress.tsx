import { useState } from 'react'
import { EX } from '../data/exercises'
import { DAYS } from '../data/program'
import { BASELINE, isoDate, type TestResult } from '../logic/state'
import { useStore } from '../ui/store'

const FIELDS: [keyof Omit<TestResult, 'date'>, string][] = [['pullups', 'Μέγ. έλξεις'], ['dips', 'Μέγ. βυθίσεις'], ['pushups', 'Μέγ. κάμψεις'], ['pike', 'Μέγ. pike push-ups'], ['sidePlank', 'Πλάγια σανίδα (δλ., αδύναμη πλευρά)'], ['hollow', 'Hollow body (δλ.)']]

function Chart({ points }: { points: { date: string; v: number }[] }) {
  if (points.length < 2) return <p className="muted">{points.length ? `Μία μέτρηση: ${points[0].v} (${points[0].date}). Το γράφημα εμφανίζεται από τη δεύτερη.` : 'Δεν υπάρχουν δεδομένα ακόμα.'}</p>
  const W = 320, H = 130, max = Math.max(...points.map((p) => p.v)) || 1
  const x = (i: number) => 10 + (i * (W - 20)) / (points.length - 1)
  const y = (v: number) => H - 18 - (v / max) * (H - 36)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Από ${points[0].v} σε ${points.at(-1)!.v}`}>
      <line x1="10" x2={W - 10} y1={H - 18} y2={H - 18} className="axis" />
      <polyline points={points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} />
      {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.v)} r="3.5"><title>{p.date}: {p.v}</title></circle>)}
      {[0, points.length - 1].map((i) => <g key={i}><text x={x(i)} y={H - 4} textAnchor={i ? 'end' : 'start'}>{points[i].date.slice(5)}</text><text x={x(i)} y={y(points[i].v) - 8} textAnchor={i ? 'end' : 'start'}>{points[i].v}</text></g>)}
    </svg>
  )
}

export function Progress() {
  const { state, update } = useStore()
  const [form, setForm] = useState<Record<string, string>>({})
  const [metric, setMetric] = useState<keyof Omit<TestResult, 'date'>>('pullups')
  const ids = [...new Set(state.sessions.flatMap((s) => s.entries.filter((e) => e.sets.length).map((e) => e.ex)))]
  const [picked, setPicked] = useState('')
  const ex = ids.includes(picked) ? picked : ids[0]
  const sorted = [...state.sessions].sort((a, b) => a.date.localeCompare(b.date))
  const exPoints = ex ? sorted.flatMap((s) => { const v = s.entries.filter((e) => e.ex === ex).flatMap((e) => e.sets.map((x) => x.value)); return v.length ? [{ date: s.date, v: Math.max(...v) }] : [] }) : []
  const testPoints = [...state.tests].sort((a, b) => a.date.localeCompare(b.date)).filter((t) => t[metric] > 0).map((t) => ({ date: t.date, v: t[metric] }))
  return (
    <main>
      <h1>Πρόοδος</h1>
      <div className="goals"><div className="card stat"><b>{state.sessions.length}</b><span>προπονήσεις</span></div><div className="card stat"><b>{state.sessions.reduce((n, s) => n + s.entries.reduce((m, e) => m + e.sets.length, 0), 0)}</b><span>σετ συνολικά</span></div></div>
      <h2>Καλύτερο σετ ανά προπόνηση</h2>
      {ex && <select value={ex} onChange={(e) => setPicked(e.target.value)}>{ids.map((i) => <option key={i} value={i}>{EX[i].name}</option>)}</select>}
      <Chart points={exPoints} />
      <h2>Τεστ max</h2>
      <p className="muted">Αφετηρία (με κούραση): έλξεις {BASELINE.pullups}, βυθίσεις {BASELINE.dips}, pike {BASELINE.pike}, κάμψεις {BASELINE.pushups}.</p>
      <select value={metric} onChange={(e) => setMetric(e.target.value as typeof metric)}>{FIELDS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      <Chart points={testPoints} />
      <details className="card"><summary>Νέο τεστ</summary>
        <p className="muted">Ξεκούραστος και με ζέσταμα. Μέρα 1: έλξεις, pike, πλάγια σανίδα. Μέρα 2: βυθίσεις, κάμψεις, hollow. Άφησε κενό ό,τι δεν μέτρησες.</p>
        {FIELDS.map(([k, n]) => <label key={k} className="field">{n}<input inputMode="numeric" value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value.replace(/\D/g, '') })} /></label>)}
        <button className="btn" disabled={!Object.values(form).some(Boolean)} onClick={() => {
          update((s) => {
            const date = isoDate()
            // A second test day on the same date is merged; unmeasured fields stay 0 (not measured).
            const base: TestResult = { ...(s.tests.find((t) => t.date === date) ?? { date, pullups: 0, dips: 0, pushups: 0, pike: 0, sidePlank: 0, hollow: 0 }) }
            for (const [k] of FIELDS) if (form[k]) base[k] = Number(form[k])
            return { ...s, tests: [...s.tests.filter((t) => t.date !== date), base] }
          }); setForm({})
        }}>Αποθήκευση τεστ</button>
      </details>
      <h2>Ιστορικό</h2>
      {[...sorted].reverse().map((s) => (
        <details key={s.id} className="card"><summary>{s.date} · {s.day} · {DAYS[s.day].title}</summary>
          {s.entries.map((e) => <p key={e.slot}><b>{EX[e.ex].name}:</b> {e.sets.map((x) => `${x.value}${x.side ? (x.side === 'L' ? 'Α' : 'Δ') : ''}`).join(' · ') || '–'}{e.pain ? ` · πόνος ${e.pain}` : ''}{e.note ? ` · ${e.note}` : ''}</p>)}
          <button className="btn ghost" onClick={() => { if (confirm('Οριστική διαγραφή αυτής της προπόνησης;')) update((st) => ({ ...st, sessions: st.sessions.filter((x) => x.id !== s.id) })) }}>Διαγραφή</button>
        </details>
      ))}
      {!sorted.length && <p className="muted">Η πρώτη σου προπόνηση θα εμφανιστεί εδώ.</p>}
    </main>
  )
}
