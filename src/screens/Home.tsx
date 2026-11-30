import { useState } from 'react'
import { EX } from '../data/exercises'
import { DAY_ORDER, STAGES, type DayKey, type StageId } from '../data/program'
import { stageChecks } from '../logic/ladder'
import { Suggestions } from '../ui/Suggestions'
import { CYCLE, briefing, buildPlan, estimateMinutes, nextDay, phaseOf, weekOf } from '../logic/coach'
import { newDraft } from '../logic/flow'
import { isoDate } from '../logic/state'
import { unlockAudio } from '../ui/timer'
import { useStore } from '../ui/store'
import { doseText, nickOf } from '../ui/parts'

export function Home({ startWorkout, openGuide, openSettings, openStages }: { startWorkout: () => void; openGuide: () => void; openSettings: () => void; openStages: () => void }) {
  const { state, update, openEx } = useStore()
  const today = isoDate()
  const { week } = weekOf(state.startDate, today)
  const phase = phaseOf(week)
  const suggested = nextDay(state.sessions)
  const [picked, setPicked] = useState<DayKey | null>(null)
  const draft = state.draft
  const key = draft?.day ?? picked ?? suggested
  const program = draft ? draft.program ?? 1 : state.program
  const days = STAGES[program].days
  const day = days[key]
  const plan = buildPlan(state, key, draft?.week ?? week, program, draft?.entries)
  const nextStage = state.program < 3 ? ((state.program + 1) as StageId & (2 | 3)) : null
  const stageReady = !draft && nextStage !== null && stageChecks(state, nextStage).every((c) => c.ok)
  const notes = briefing(state, today)

  return (
    <main>
      <div className="top">
        <h1>Σήμερα</h1>
        <button className="btn quiet small" onClick={openSettings}>Ρυθμίσεις</button>
      </div>
      <p className="week"><b>Εβδομάδα {week} από {CYCLE}. {phase.label}.</b> {phase.advice}</p>
      <p className="muted">Στάδιο {state.program} από 3: {STAGES[state.program].title}. <button className="link" onClick={openStages}>Δες τον δρόμο μπροστά</button></p>
      {notes.map((n) => <p key={n} className="note">{n}</p>)}
      <Suggestions />
      {stageReady && <button className="banner" onClick={openStages}><b>Καλύπτεις τα κριτήρια για το στάδιο {nextStage}</b><span>Δες τι αλλάζει και αποφάσισε αν θα περάσεις.</span></button>}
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
          {DAY_ORDER.map((k) => <button key={k} className={k === key ? 'choice on' : 'choice'} aria-pressed={k === key} onClick={() => setPicked(k)}>{days[k].title}<small>{days[k].weekday}{k === suggested ? ', η επόμενη στη σειρά' : ''}</small></button>)}
        </div></details>
      )}
      <p className="muted">Τα σκαλιά σου στα skills: <button className="link" onClick={() => openEx(state.levels.flag)}>{EX[state.levels.flag].name}</button> και <button className="link" onClick={() => openEx(state.levels.planche)}>{EX[state.levels.planche].name}</button>.</p>

      <div className="dock">
        <button className="btn main" onClick={() => {
          unlockAudio()
          if (!draft) update((s) => ({ ...s, draft: newDraft(key, today, week, s.program) }))
          startWorkout()
        }}>{draft ? 'Συνέχισε την προπόνηση' : 'Ξεκίνα την προπόνηση'}</button>
      </div>
    </main>
  )
}
