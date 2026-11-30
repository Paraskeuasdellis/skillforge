import { useEffect, useMemo, useRef, useState } from 'react'
import { EX } from '../data/exercises'
import { DAYS, WARMUP } from '../data/program'
import { advise, buildPlan, phaseOf, targetRir, type PlanItem } from '../logic/coach'
import type { Draft, EntryLog } from '../logic/state'
import { useStore } from '../ui/store'
import { beep, unlockAudio, useElapsed, useWakeLock } from '../ui/timer'
import { Player } from '../ui/Video'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const sideName = (s?: 'L' | 'R') => (s ? (s === 'L' ? 'Αριστερό χέρι/πλευρά' : 'Δεξί χέρι/πλευρά') : '')
const PREP = 5

function Stepper({ value, onChange, label, step = 1 }: { value: number; onChange: (n: number) => void; label: string; step?: number }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(Math.max(0, value - step))} aria-label="Λιγότερο">−</button>
      <div><strong>{value}</strong><span>{label}</span></div>
      <button onClick={() => onChange(value + step)} aria-label="Περισσότερο">+</button>
    </div>
  )
}

function HoldTimer({ min, max, sound, onDone }: { min: number; max: number; sound: boolean; onDone: (sec: number) => void }) {
  const [from, setFrom] = useState<number | null>(null)
  const el = useElapsed(from)
  const t = el - PREP
  const last = useRef(-99)
  useEffect(() => {
    if (from === null || !sound || last.current === t) return
    last.current = t
    if (t < 0 && t >= -3) beep(600, 100)
    if (t === 0) beep(1000, 300)
    if (t === min) beep(880, 150)
    if (t === max) beep(1320, 500)
  }, [t, from, sound, min, max])
  if (from === null) return <button className="btn big" onClick={() => { unlockAudio(); last.current = -99; setFrom(Date.now()) }}>Ξεκίνα ({PREP} δλ. προετοιμασία)</button>
  return (
    <>
      <div className={'clock' + (t >= min ? ' hit' : '')} aria-live="off">{t < 0 ? -t : t}</div>
      <p className="muted center">{t < 0 ? 'Πάρε θέση' : `Εύρος ${min}–${max} δλ. Σταμάτα πριν χαλάσει η θέση.`}</p>
      <button className="btn big" onClick={() => { setFrom(null); if (t > 0) onDone(t) }}>{t < 0 ? 'Ακύρωση' : 'Τέλος σετ'}</button>
    </>
  )
}

export function Workout({ onExit }: { onExit: () => void }) {
  const { state, update, openEx } = useStore()
  const draft = state.draft!
  useWakeLock()
  const phase = phaseOf(draft.week)
  const plan = useMemo(() => buildPlan(state, draft.day, draft.week), [state.flagStep, state.plancheStep, state.weakSide, draft.day, draft.week])
  const [restFrom, setRestFrom] = useState<{ at: number; len: number } | null>(null)
  const rested = useElapsed(restFrom?.at ?? null)
  const left = restFrom ? restFrom.len - rested : 0
  useEffect(() => { if (restFrom && left <= 0) { if (state.sound) beep(1000, 400); setRestFrom(null) } }, [left, restFrom, state.sound])

  const setDraft = (fn: (d: Draft) => Draft) => update((s) => (s.draft ? { ...s, draft: fn(s.draft) } : s))
  const entryOf = (p: PlanItem): EntryLog => draft.entries[p.slot.key] ?? { slot: p.slot.key, ex: p.ex, sets: [], pain: 0 }
  const patch = (p: PlanItem, change: (e: EntryLog) => EntryLog) => setDraft((d) => ({ ...d, entries: { ...d.entries, [p.slot.key]: change(d.entries[p.slot.key] ?? { slot: p.slot.key, ex: p.ex, sets: [], pain: 0 }) } }))

  // pos 0 is the warm-up, 1..n are exercises, n+1 is the summary.
  const pos = Math.min(draft.pos, plan.length + 1)
  const go = (n: number) => { setRestFrom(null); setDraft((d) => ({ ...d, pos: n })); scrollTo(0, 0) }
  const logged = Object.values(draft.entries).reduce((n, e) => n + e.sets.length, 0)

  const finish = () => {
    const entries = Object.values(draft.entries).filter((e) => e.sets.length || e.pain > 0)
    if (!entries.length) return
    update((s) => ({ ...s, draft: null, sessions: [...s.sessions, { id: String(Date.now()), date: draft.date, day: draft.day, week: draft.week, entries }] }))
    onExit()
  }

  const header = (
    <header className="wk-head">
      <button className="btn ghost" onClick={onExit}>Παύση</button>
      <span>{DAYS[draft.day].title} · εβδ. {draft.week}</span>
      <progress max={plan.length + 1} value={pos} />
    </header>
  )

  if (pos === 0) {
    return (
      <main>{header}
        <h1>Ζέσταμα</h1><p className="muted">10–12 λεπτά. Τσέκαρε ό,τι κάνεις.</p>
        {WARMUP.map((w, i) => (
          <div key={w.text} className="card">
            <label className="check"><input type="checkbox" checked={!!draft.warm[i]} onChange={(e) => setDraft((d) => { const warm = [...d.warm]; warm[i] = e.target.checked; return { ...d, warm } })} /><span>{w.text}</span></label>
            {w.video && <details><summary>Βίντεο</summary><Player id={w.video} title={w.text} /></details>}
          </div>
        ))}
        <button className="btn big" onClick={() => go(1)}>Πάμε στις ασκήσεις</button>
      </main>
    )
  }

  if (pos > plan.length) {
    return (
      <main>{header}
        <h1>Σύνοψη</h1>
        {plan.map((p, i) => { const e = entryOf(p); return (
          <button key={p.slot.key} className="card line" onClick={() => go(i + 1)}>
            <b>{EX[p.ex].name}</b><span>{e.sets.length ? e.sets.map((x) => x.value).join(' · ') : 'χωρίς καταγραφή'}{e.pain ? ` · πόνος ${e.pain}` : ''}</span>
          </button>) })}
        <button className="btn big" disabled={!logged} onClick={finish}>Αποθήκευση προπόνησης</button>
        <button className="btn ghost" onClick={() => { if (confirm('Να διαγραφεί αυτή η μισοτελειωμένη προπόνηση;')) { update((s) => ({ ...s, draft: null })); onExit() } }}>Απόρριψη</button>
      </main>
    )
  }

  const item = plan[pos - 1]
  return (
    <main>{header}
      <ExerciseStep key={item.slot.key + item.ex} item={item} entry={entryOf(item)} kind={phase.kind} patch={(f) => patch(item, f)}
        startRest={() => { unlockAudio(); setRestFrom({ at: Date.now(), len: item.slot.rest }) }} openEx={openEx} />
      <div className="row between">
        <button className="btn ghost" onClick={() => go(pos - 1)}>Πίσω</button>
        <button className="btn" onClick={() => go(pos + 1)}>{pos === plan.length ? 'Σύνοψη' : 'Επόμενη άσκηση'}</button>
      </div>
      {restFrom && left > 0 && (
        <div className="rest" role="timer">
          <span>Διάλειμμα <strong>{mmss(left)}</strong></span>
          <button onClick={() => setRestFrom({ ...restFrom, len: restFrom.len + 30 })}>+30″</button>
          <button onClick={() => setRestFrom(null)}>Παράλειψη</button>
        </div>
      )}
    </main>
  )
}

function ExerciseStep({ item, entry, kind, patch, startRest, openEx }: {
  item: PlanItem; entry: EntryLog; kind: ReturnType<typeof phaseOf>['kind']
  patch: (f: (e: EntryLog) => EntryLog) => void; startRest: () => void; openEx: (id: string) => void
}) {
  const { state } = useStore()
  const { slot, ex, sets } = item
  const info = EX[ex]
  const advice = advise(state.sessions, slot, ex, kind)
  const rir = targetRir(slot, kind)
  const done = entry.sets.length
  const next = sets[done]
  const [reps, setReps] = useState(advice.target)
  const [manual, setManual] = useState(advice.target)
  const unit = info.metric === 'hold' ? 'δλ.' : 'επαν.'
  const log = (value: number) => { patch((e) => ({ ...e, sets: [...e.sets, { value, side: next?.side }] })); if (done + 1 < sets.length) startRest() }
  const sidesCount = info.perSide ? 2 : 1
  return (
    <>
      <h1>{info.name}</h1>
      <p className="target">{sets.length / sidesCount} × {slot.min === slot.max ? slot.min : `${slot.min}–${slot.max}`} {unit}{info.perSide ? ' ανά πλευρά' : ''}{rir !== undefined ? ` · RIR ${rir}` : ''}</p>
      {slot.note && <p className="muted">{slot.note}</p>}
      <button className="btn ghost" onClick={() => openEx(ex)}>Πώς γίνεται: βίντεο και οδηγίες</button>
      <p className={'coach ' + advice.kind}>{advice.text}</p>
      <ol className="sets">
        {sets.map((s, i) => (
          <li key={i} className={i < done ? 'done' : i === done ? 'now' : ''}>
            <span>Σετ {s.n}{s.side ? ` ${s.side === 'L' ? 'Α' : 'Δ'}` : ''}</span><b>{entry.sets[i]?.value ?? '–'}</b>
          </li>
        ))}
      </ol>
      {next ? (
        <section className="card focus">
          <h2>Σετ {next.n} {next.side && <small>· {sideName(next.side)}</small>}</h2>
          {info.metric === 'hold' ? (
            <>
              <HoldTimer min={slot.min} max={slot.max} sound={state.sound} onDone={log} />
              <details><summary>Γράψε δευτερόλεπτα με το χέρι</summary>
                <Stepper value={manual} onChange={setManual} label="δλ." />
                <button className="btn" disabled={!manual} onClick={() => log(manual)}>Καταγραφή</button>
              </details>
            </>
          ) : (
            <>
              <Stepper value={reps} onChange={setReps} label="επαναλήψεις" />
              <button className="btn big" onClick={() => log(reps)}>Έκανα το σετ</button>
            </>
          )}
        </section>
      ) : <p className="coach harder">Όλα τα σετ καταγράφηκαν.</p>}
      {done > 0 && <button className="btn ghost" onClick={() => patch((e) => ({ ...e, sets: e.sets.slice(0, -1) }))}>Αναίρεση τελευταίου σετ</button>}
      <section className="card">
        {slot.rir !== undefined && <>
          <p><b>RIR (επαναλήψεις στο ρεζερβουάρ):</b> πόσες ακόμα έβγαζες στο τελευταίο σετ;</p>
          <div className="chips">{[0, 1, 2, 3, 4].map((n) => <button key={n} className={entry.rir === n ? 'chip on' : 'chip'} onClick={() => patch((e) => ({ ...e, rir: n }))}>{n === 4 ? '4+' : n}</button>)}</div>
        </>}
        <label className="slider">Πόνος σε άρθρωση ή τένοντα: <b>{entry.pain}/10</b>
          <input type="range" min={0} max={10} value={entry.pain} onChange={(e) => patch((en) => ({ ...en, pain: Number(e.target.value) }))} />
        </label>
        {entry.pain >= 4 && <p className="warn">Σταμάτα αυτή την άσκηση ή κάν’ την ευκολότερη. Με οξύ πόνο, πρήξιμο, μούδιασμα ή «κρακ» με πόνο, σταμάτα και πήγαινε σε γιατρό ή φυσικοθεραπευτή.</p>}
        <input placeholder="Σημείωση (λάστιχο, βάρος, αίσθηση)" value={entry.note ?? ''} onChange={(e) => patch((en) => ({ ...en, note: e.target.value }))} />
      </section>
    </>
  )
}
