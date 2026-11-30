import { useState } from 'react'
import { EX } from '../data/exercises'
import { DAYS, DAY_ORDER, FLAG_LADDER, PLANCHE_LADDER, type DayKey } from '../data/program'
import { CYCLE, briefing, buildPlan, estimateMinutes, nextDay, phaseOf, weekOf } from '../logic/coach'
import { newDraft } from '../logic/flow'
import { isoDate } from '../logic/state'
import { unlockAudio } from '../ui/timer'
import { useStore } from '../ui/store'
import { doseText, nickOf } from '../ui/parts'

export function Home({ startWorkout, openGuide, openSettings }: { startWorkout: () => void; openGuide: () => void; openSettings: () => void }) {
  const { state, update, openEx } = useStore()
  const today = isoDate()
  const { week } = weekOf(state.startDate, today)
  const phase = phaseOf(week)
  const suggested = nextDay(state.sessions)
  const [picked, setPicked] = useState<DayKey | null>(null)
  const draft = state.draft
  const key = draft?.day ?? picked ?? suggested
  const day = DAYS[key]
  const plan = buildPlan(state, key, draft?.week ?? week)
  const notes = briefing(state, today)

  return (
    <main>
      <div className="top">
        <h1>Σήμερα</h1>
        <button className="btn quiet small" onClick={openSettings}>Ρυθμίσεις</button>
      </div>
      <p className="week"><b>Εβδομάδα {week} από {CYCLE}. {phase.label}.</b> {phase.advice}</p>
      {notes.map((n) => <p key={n} className="note">{n}</p>)}
      {!state.sessions.length && !draft && (
        <button className="banner" onClick={openGuide}><b>Πρώτη φορά; Διάβασε από πού ξεκινάς</b><span>Λίγα λεπτά διάβασμα για να καταλάβεις τι κάνεις και γιατί.</span></button>
      )}

      <section className="today">
        <h2 className="day-title">{day.title}</h2>
        <p>{day.why}</p>
        <p className="muted">Περίπου {estimateMinutes(plan)} λεπτά. Χρειάζεσαι: {day.needs}.</p>
        <ol className="plan">
          {plan.map((p) => (
            <li key={p.slot.key}>
              <button onClick={() => openEx(p.ex)}>
                <b>{EX[p.ex].name}</b>
                <span>{nickOf(p.ex)}</span>
                <em>{doseText(p.slot, p.ex, p.sets.length)}</em>
              </button>
            </li>
          ))}
        </ol>
        <p className="muted">Πάτα μια άσκηση για να τη δεις πριν ξεκινήσεις.</p>
      </section>

      {!draft && (
        <details className="more"><summary>Θέλω άλλη προπόνηση</summary><div className="choices">
          {DAY_ORDER.map((k) => <button key={k} className={k === key ? 'choice on' : 'choice'} aria-pressed={k === key} onClick={() => setPicked(k)}>{DAYS[k].title}<small>{DAYS[k].weekday}{k === suggested ? ', η επόμενη στη σειρά' : ''}</small></button>)}
        </div></details>
      )}
      <p className="muted">Τα σκαλιά σου τώρα: <button className="link" onClick={() => openEx(FLAG_LADDER[state.flagStep].ex)}>{EX[FLAG_LADDER[state.flagStep].ex].name}</button> και <button className="link" onClick={() => openEx(PLANCHE_LADDER[state.plancheStep].ex)}>{EX[PLANCHE_LADDER[state.plancheStep].ex].name}</button>.</p>

      <div className="dock">
        <button className="btn main" onClick={() => {
          unlockAudio()
          if (!draft) update((s) => ({ ...s, draft: newDraft(key, today, week) }))
          startWorkout()
        }}>{draft ? 'Συνέχισε την προπόνηση' : 'Ξεκίνα την προπόνηση'}</button>
      </div>
    </main>
  )
}
