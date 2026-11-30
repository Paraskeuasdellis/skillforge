import { useState } from 'react'
import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { FLAG_LADDER, PLANCHE_LADDER, type LadderStep } from '../data/program'
import { bestHold, flagGate, stepPassed } from '../logic/coach'
import { useStore } from '../ui/store'
import { More } from '../ui/parts'

export function Skills() {
  const { state, update, openEx } = useStore()
  const [tab, setTab] = useState<'flag' | 'planche'>('flag')
  const ladder: LadderStep[] = tab === 'flag' ? FLAG_LADDER : PLANCHE_LADDER
  const at = tab === 'flag' ? state.flagStep : state.plancheStep
  const move = (i: number) => {
    if (state.draft) return alert('Έχεις μια προπόνηση στη μέση. Τελείωσέ την ή σβήσ’ την πρώτα.')
    if (confirm(`Να γίνει το σκαλί σου το «${EX[ladder[i].ex].name}»;`)) update((s) => (tab === 'flag' ? { ...s, flagStep: i } : { ...s, plancheStep: i }))
  }
  const current = ladder[at]
  const passed = stepPassed(state.sessions, current)
  const best = bestHold(state.sessions, current.ex)
  return (
    <>
      <div className="seg">
        <button className={tab === 'flag' ? 'on' : ''} aria-pressed={tab === 'flag'} onClick={() => setTab('flag')}>Human flag</button>
        <button className={tab === 'planche' ? 'on' : ''} aria-pressed={tab === 'planche'} onClick={() => setTab('planche')}>Maltese</button>
      </div>
      <section className="here">
        <p>Είσαι στο σκαλί {at + 1} από {ladder.length}</p>
        <h2>{EX[current.ex].name}</h2>
        <p>{PLAIN[current.ex].what}</p>
        <p><b>Για να πας στο επόμενο:</b> {current.passText}, σε μία προπόνηση και χωρίς πόνο πάνω από 3 στα 10.{best ? ` Το καλύτερό σου ως τώρα: ${best} δευτερόλεπτα.` : ''}</p>
        <button className="btn" onClick={() => openEx(current.ex)}>Βίντεο και οδηγίες</button>
        {at < ladder.length - 1 && (passed
          ? <button className="btn main" onClick={() => move(at + 1)}>Πέτυχες τον στόχο. Ανέβα σκαλί</button>
          : <p className="muted">Το κουμπί για το επόμενο σκαλί εμφανίζεται μόλις γράψεις σε προπόνηση τα νούμερα του στόχου.</p>)}
      </section>
      {tab === 'flag' && at < 3 && (
        <section><h2>Δύναμη πριν από το σκαλί 4</h2>
          <p className="muted">Πρακτικός οδηγός, όχι αυστηρό όριο.</p>
          <ul className="gate">{flagGate(state).map((g) => <li key={g.label} className={g.ok ? 'ok' : ''}><b>{g.label}</b><span>{g.have === undefined ? 'δεν το έχεις μετρήσει ακόμα' : g.ok ? `το έχεις (${g.have})` : `είσαι στο ${g.have}`}</span></li>)}</ul>
        </section>
      )}
      <h2>Όλη η σκάλα</h2>
      <p className="muted">Από πάνω προς τα κάτω, από το εύκολο στο δύσκολο.</p>
      <ol className={'ladder ' + tab}>
        {ladder.map((st, i) => (
          <li key={st.ex} className={i < at ? 'past' : i === at ? 'now' : 'future'} aria-current={i === at ? 'step' : undefined}>
            {st.stage && st.stage !== ladder[i - 1]?.stage && <h3>{st.stage}</h3>}
            <button onClick={() => openEx(st.ex)}><b>{EX[st.ex].name}</b><span>{PLAIN[st.ex].nick}{i === at ? '. Είσαι εδώ' : ''}</span></button>
          </li>
        ))}
      </ol>
      <More title="Θέλω να αλλάξω σκαλί με το χέρι">
        <p className="muted">Μόνο αν ξέρεις ότι είσαι σε άλλο σκαλί, ή αν χρειάζεται να γυρίσεις πίσω. Το να γυρίσεις πίσω είναι εντάξει.</p>
        <select aria-label="Το σκαλί μου" value={at} onChange={(e) => move(Number(e.target.value))}>{ladder.map((st, i) => <option key={st.ex} value={i}>{i + 1}. {EX[st.ex].name}</option>)}</select>
      </More>
    </>
  )
}
