import { useState } from 'react'
import { EX } from '../data/exercises'
import { DAYS, DAY_ORDER, FLAG_LADDER, PLANCHE_LADDER, type DayKey } from '../data/program'
import { briefing, buildPlan, nextDay, phaseOf, weekOf } from '../logic/coach'
import { isoDate } from '../logic/state'
import { useStore } from '../ui/store'
import { unlockAudio } from '../ui/timer'

export function Home({ startWorkout }: { startWorkout: () => void }) {
  const { state, update, openEx } = useStore()
  const today = isoDate()
  const { week, cycle } = weekOf(state.startDate, today)
  const phase = phaseOf(week)
  const suggested = nextDay(state.sessions)
  const [day, setDay] = useState<DayKey>(suggested)
  const plan = buildPlan(state, day, week)
  return (
    <main>
      <p className="eyebrow">Κύκλος {cycle} · Εβδομάδα {week} από 13 · {phase.label}</p>
      <h1>Προπόνηση {day}</h1>
      <p className="lead">{DAYS[day].title}</p>
      <div className="weeks" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <i key={i} className={i + 1 < week ? 'past' : i + 1 === week ? 'now' : i === 6 || i === 12 ? 'dl' : ''} />)}</div>
      <p className="muted">{phase.advice}</p>
      <div className="chips">{DAY_ORDER.map((d) => <button key={d} className={d === day ? 'chip on' : 'chip'} onClick={() => setDay(d)}>{d}{d === suggested ? ' · επόμενη' : ''}</button>)}</div>
      {state.draft
        ? <button className="btn big" onClick={() => { unlockAudio(); startWorkout() }}>Συνέχισε την προπόνηση {state.draft.day}</button>
        : <button className="btn big" onClick={() => { unlockAudio(); update((s) => ({ ...s, draft: { day, date: today, week, entries: {}, pos: 0, warm: [] } })); startWorkout() }}>Ξεκίνα προπόνηση</button>}
      {briefing(state, today).map((m) => <p key={m} className="coach">{m}</p>)}
      <h2>Τι περιλαμβάνει</h2>
      {plan.map((p) => (
        <button key={p.slot.key} className="card line" onClick={() => openEx(p.ex)}>
          <b>{EX[p.ex].name}</b><span>{p.sets.length / (EX[p.ex].perSide ? 2 : 1)} × {p.slot.min === p.slot.max ? p.slot.min : `${p.slot.min}–${p.slot.max}`}{EX[p.ex].metric === 'hold' ? ' δλ.' : ''}{EX[p.ex].perSide ? ' ανά πλευρά' : ''}</span>
        </button>
      ))}
      <h2>Οι στόχοι σου</h2>
      <div className="goals">
        <div className="card"><span className="muted">Flag, βήμα {state.flagStep + 1}/{FLAG_LADDER.length}</span><progress max={FLAG_LADDER.length} value={state.flagStep + 1} /></div>
        <div className="card"><span className="muted">Maltese, βήμα {state.plancheStep + 1}/{PLANCHE_LADDER.length}</span><progress max={PLANCHE_LADDER.length} value={state.plancheStep + 1} /></div>
      </div>
    </main>
  )
}
