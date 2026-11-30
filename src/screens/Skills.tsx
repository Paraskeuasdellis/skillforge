import { useState } from 'react'
import { EX } from '../data/exercises'
import { FLAG_LADDER, PLANCHE_LADDER, type LadderStep } from '../data/program'
import { bestHold, flagGate, stepPassed } from '../logic/coach'
import { useStore } from '../ui/store'

export function Skills() {
  const { state, update, openEx } = useStore()
  const [tab, setTab] = useState<'flag' | 'planche'>('flag')
  const ladder: LadderStep[] = tab === 'flag' ? FLAG_LADDER : PLANCHE_LADDER
  const at = tab === 'flag' ? state.flagStep : state.plancheStep
  const setStep = (i: number) => update((s) => (tab === 'flag' ? { ...s, flagStep: i } : { ...s, plancheStep: i }))
  const move = (i: number) => {
    if (state.draft) return alert('Τελείωσε ή απόρριψε πρώτα την ανοιχτή προπόνηση.')
    if (confirm(`Να γίνει τωρινό βήμα το «${EX[ladder[i].ex].name}»;`)) setStep(i)
  }
  return (
    <main>
      <h1>Skills</h1>
      <div className="chips"><button className={tab === 'flag' ? 'chip on' : 'chip'} onClick={() => setTab('flag')}>Human flag</button><button className={tab === 'planche' ? 'chip on' : 'chip'} onClick={() => setTab('planche')}>Maltese</button></div>
      <p className="muted">{tab === 'flag'
        ? 'Εκτίμηση κατά προσέγγιση: 6–18 μήνες συνεπούς προπόνησης, με μεγάλες διαφορές από άτομο σε άτομο.'
        : 'Θέλει χρόνια και δεν είναι εγγυημένο. Περνάει πρώτα από την planche. Το στάδιο Maltese αξίζει να γίνει με έμπειρο προπονητή.'}</p>
      {tab === 'flag' && (
        <div className="card"><b>Πριν το βήμα 4 (οδηγός, όχι αυστηρό όριο)</b>
          {flagGate(state).map((g) => <p key={g.label} className={g.ok ? 'good' : 'muted'}>{g.ok ? '✓' : '○'} {g.label} {g.have === undefined ? '(κάνε τεστ)' : `(τελευταίο τεστ: ${g.have})`}</p>)}
        </div>
      )}
      <ol className="ladder">
        {ladder.map((st, i) => {
          const passed = stepPassed(state.sessions, st)
          const best = bestHold(state.sessions, st.ex)
          return (
            <li key={st.ex} className={i < at ? 'past' : i === at ? 'now' : 'future'}>
              {st.stage && st.stage !== ladder[i - 1]?.stage && <h2>{st.stage}</h2>}
              <div className="card">
                <b>{i + 1}. {EX[st.ex].name}</b>
                <p className="muted">Κριτήριο: {st.passText}{best ? ` · καλύτερο: ${best} δλ.` : ''}</p>
                <div className="row">
                  <button className="btn ghost" onClick={() => openEx(st.ex)}>Βίντεο και οδηγίες</button>
                  {i !== at && <button className="btn ghost" onClick={() => move(i)}>Θέσε ως τωρινό</button>}
                  {i === at && i < ladder.length - 1 && <button className={passed ? 'btn' : 'btn ghost'} disabled={!passed} onClick={() => move(i + 1)}>{passed ? 'Πέρνα στο επόμενο' : 'Δεν πέρασες ακόμα'}</button>}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
