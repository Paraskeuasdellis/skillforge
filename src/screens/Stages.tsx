import { useState } from 'react'
import { EX } from '../data/exercises'
import { DAY_ORDER, STAGES, STAGE_IDS, type StageId } from '../data/program'
import { buildPlan } from '../logic/coach'
import { changeStage, stageChecks } from '../logic/ladder'
import { isoDate } from '../logic/state'
import { useStore } from '../ui/store'
import { More, doseText } from '../ui/parts'

/** The road ahead: what each training stage contains and what you need before entering it. */
export function Stages() {
  const { state, update, openEx } = useStore()
  const [shown, setShown] = useState<StageId>(state.program)
  const stage = STAGES[shown]
  const checks = shown > 1 ? stageChecks(state, shown as 2 | 3) : []
  const ready = checks.every((c) => c.ok)
  const go = (byHand: boolean) => {
    if (state.draft) return alert('Έχεις μια προπόνηση στη μέση. Τελείωσέ την ή σβήσ’ την πρώτα.')
    const warn = byHand && shown > state.program ? 'Δεν έχεις καλύψει όλα τα κριτήρια. Με το χέρι αναλαμβάνεις να κρίνεις εσύ αν είσαι έτοιμος. ' : ''
    if (confirm(`${warn}Να περάσεις στο στάδιο ${shown}; Ξεκινά νέος κύκλος: τις 2 πρώτες εβδομάδες θα έχεις ένα σετ λιγότερο.`)) update((s) => changeStage(s, shown, isoDate()))
  }
  return (
    <>
      <p>Τα σκαλιά αλλάζουν την κάθε άσκηση. Τα στάδια αλλάζουν ολόκληρο το πρόγραμμα της εβδομάδας.</p>
      <div className="seg three">{STAGE_IDS.map((i) => <button key={i} className={shown === i ? 'on' : ''} aria-pressed={shown === i} onClick={() => setShown(i)}>Στάδιο {i}</button>)}</div>
      <section className={shown === state.program ? 'here' : 'card'}>
        <p>{shown === state.program ? 'Εδώ είσαι τώρα' : shown < state.program ? 'Προηγούμενο στάδιο' : 'Μελλοντικό στάδιο'}</p>
        <h2>{stage.title}</h2>
        <p>{stage.goal}</p>
        <ul className="bullets">{stage.changes.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="muted">Εξοπλισμός: {stage.gear}.</p>
      </section>
      {shown > state.program && (
        <section>
          <h2>Τι χρειάζεται για να μπεις</h2>
          <p className="muted">Δικοί μου πρακτικοί οδηγοί, όχι επιστημονικά όρια. Τα νούμερα τα παίρνει από τα τεστ σου.</p>
          <ul className="gate">{checks.map((c) => <li key={c.label} className={c.ok ? 'ok' : ''}><b>{c.label}</b><span>{c.ok ? 'το έχεις' : c.status}</span></li>)}</ul>
          {ready && <button className="btn main" onClick={() => go(false)}>Πέρνα στο στάδιο {shown}</button>}
        </section>
      )}
      <h2>Οι 4 προπονήσεις</h2>
      <p className="muted">Με τα σκαλιά που έχεις σήμερα, σε κανονική εβδομάδα. Όσο ανεβαίνεις σκαλιά, αλλάζουν.</p>
      {DAY_ORDER.map((k) => (
        <details key={shown + k} className="more">
          <summary>{stage.days[k].title}</summary>
          <p>{stage.days[k].why}</p>
          <ol className="plan">{buildPlan(state, k, 3, shown).map((p) => <li key={p.slot.key}><button onClick={() => openEx(p.ex)}><b>{EX[p.ex].name}</b><em>{doseText(p.slot, p.ex, p.sets.length)}</em></button></li>)}</ol>
        </details>
      ))}
      {shown !== state.program && !(shown > state.program && ready) && (
        <More title="Θέλω να αλλάξω στάδιο με το χέρι">
          <p className="muted">Το να γυρίσεις σε προηγούμενο στάδιο είναι εντάξει, π.χ. μετά από μεγάλη διακοπή.</p>
          <button className="btn" onClick={() => go(true)}>Πέρνα στο στάδιο {shown}</button>
        </More>
      )}
    </>
  )
}
