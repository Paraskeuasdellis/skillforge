import { useState } from 'react'
import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { TRACKS, TRACK_IDS, type TrackId } from '../data/program'
import { bestHold, currentStep, stepIndex } from '../logic/coach'
import { latestTest, moveTo } from '../logic/ladder'
import type { AppState } from '../logic/state'
import { useStore } from '../ui/store'
import { More } from '../ui/parts'
import { Suggestions } from '../ui/Suggestions'

/** Practical strength guide before the horizontal flag. */
const FLAG_STRENGTH = [['pullups', '10 έλξεις', 10], ['dips', '15 βυθίσεις', 15], ['sidePlank', '45 δευτερόλεπτα πλάγια σανίδα', 45]] as const

function FlagStrength({ state }: { state: AppState }) {
  return (
    <section><h2>Δύναμη πριν από το οριζόντιο flag</h2>
      <p className="muted">Πρακτικός οδηγός, όχι αυστηρό όριο.</p>
      <ul className="gate">{FLAG_STRENGTH.map(([key, label, need]) => { const have = latestTest(state.tests, key); return <li key={key} className={(have ?? 0) >= need ? 'ok' : ''}><b>{label}</b><span>{have === undefined ? 'δεν το έχεις μετρήσει ακόμα' : have >= need ? `το έχεις (${have})` : `είσαι στο ${have}`}</span></li> })}</ul>
    </section>
  )
}

function Ladder({ id }: { id: TrackId }) {
  const { state, update, openEx } = useStore()
  const track = TRACKS[id]
  const at = stepIndex(id, state.levels[id])
  const step = currentStep(state, id)
  const best = bestHold(state.sessions, step.ex)
  const last = at === track.steps.length - 1
  const move = (ex: string) => {
    if (state.draft) return alert('Έχεις μια προπόνηση στη μέση. Τελείωσέ την ή σβήσ’ την πρώτα.')
    if (confirm(`Να γίνει το σκαλί σου το «${EX[ex].name}»;`)) update((s) => moveTo(s, id, ex, Date.now()))
  }
  return (
    <>
      <section className="here">
        <p>{track.title}: σκαλί {at + 1} από {track.steps.length}</p>
        <h2>{EX[step.ex].name}</h2>
        <p>{PLAIN[step.ex].what}</p>
        {track.kind === 'skill'
          ? <p><b>{last ? 'Ο στόχος:' : 'Για να πας στο επόμενο:'}</b> {step.passSets} σετ των {step.passSec} δευτερολέπτων{EX[step.ex].perSide ? ' σε κάθε πλευρά' : ''}{step.passNote ? `, ${step.passNote}` : ''}, σε μία προπόνηση και χωρίς πόνο πάνω από 3 στα 10.{best ? ` Το καλύτερό σου ως τώρα: ${best} δευτερόλεπτα.` : ''}</p>
          : <p><b>{last && !step.loadable ? 'Είσαι στο τελευταίο σκαλί αυτής της σκάλας.' : 'Για να πας παραπέρα:'}</b> {last && !step.loadable ? '' : step.loadable ? `όλα τα σετ στο πάνω όριο, και τότε προσθέτεις κιλά.${step.promoteAtKg && !last ? ` Το επόμενο σκαλί προτείνεται από τα ${step.promoteAtKg} κιλά.` : ''}` : 'όλα τα σετ στο πάνω όριο, με δύναμη να περισσεύει και χωρίς πόνο.'}</p>}
        <button className="btn" onClick={() => openEx(step.ex)}>Βίντεο και οδηγίες</button>
        <p className="muted">Όταν πετύχεις τον στόχο, θα εμφανιστεί πρόταση να ανέβεις σκαλί.</p>
      </section>
      {id === 'flag' && at < stepIndex('flag', 'flag4') && <FlagStrength state={state} />}
      <h2>Όλη η σκάλα</h2>
      <p className="muted">Από πάνω προς τα κάτω, από το εύκολο στο δύσκολο.</p>
      <ol className="ladder">
        {track.steps.map((st, i) => (
          <li key={st.ex} className={i < at ? 'past' : i === at ? 'now' : 'future'} aria-current={i === at ? 'step' : undefined}>
            {st.group && st.group !== track.steps[i - 1]?.group && <h3>{st.group}</h3>}
            <button onClick={() => openEx(st.ex)}><b>{EX[st.ex].name}</b><span>{PLAIN[st.ex].nick}{i === at ? '. Είσαι εδώ' : ''}</span></button>
          </li>
        ))}
      </ol>
      <More title="Θέλω να αλλάξω σκαλί με το χέρι">
        <p className="muted">Αν ξέρεις ότι είσαι σε άλλο σκαλί, αν δεν έχεις τον εξοπλισμό του τωρινού ή αν θες να γυρίσεις πίσω. Το να γυρίσεις πίσω είναι εντάξει.</p>
        <select aria-label="Το σκαλί μου" value={step.ex} onChange={(e) => move(e.target.value)}>{track.steps.map((st, i) => <option key={st.ex} value={st.ex}>{i + 1}. {EX[st.ex].name}</option>)}</select>
      </More>
    </>
  )
}

const TABS = [['flag', 'Flag'], ['planche', 'Maltese'], ['basics', 'Βασικές']] as const

export function Skills() {
  const { state } = useStore()
  const [tab, setTab] = useState<'flag' | 'planche' | 'basics'>('flag')
  const [basic, setBasic] = useState<TrackId>('pull')
  return (
    <>
      <Suggestions />
      <div className="seg three">{TABS.map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} aria-pressed={tab === k} onClick={() => setTab(k)}>{n}</button>)}</div>
      {tab === 'basics' ? (
        <>
          <p>Και οι βασικές ασκήσεις έχουν σκαλιά. Η εφαρμογή θυμάται σε ποιο είσαι στην καθεμία.</p>
          <select aria-label="Ποια σκάλα" value={basic} onChange={(e) => setBasic(e.target.value as TrackId)}>
            {TRACK_IDS.filter((t) => TRACKS[t].kind === 'basic').map((t) => <option key={t} value={t}>{TRACKS[t].title}: {EX[state.levels[t]].name}</option>)}
          </select>
          <Ladder key={basic} id={basic} />
        </>
      ) : <Ladder key={tab} id={tab} />}
    </>
  )
}
