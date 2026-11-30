import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { moveTo, snooze, suggestions, type Suggestion } from '../logic/ladder'
import { useStore } from './store'

/** "You are ready for the next step" cards. You decide; nothing changes without a tap. */
export function Suggestions() {
  const { state, update, openEx } = useStore()
  const list = state.draft ? [] : suggestions(state)
  const accept = (s: Suggestion) => update((st) => (s.to ? moveTo(st, s.track, s.to, Date.now()) : snooze(st, s)))
  return (
    <>
      {list.map((s) => (
        <section key={s.track + s.kind} className={'suggest ' + s.kind}>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          {s.to && <p className="muted">{PLAIN[s.to].what} <button className="link" onClick={() => openEx(s.to!)}>Δες την «{EX[s.to].name}»</button></p>}
          {s.kind === 'load'
            ? <button className="btn" onClick={() => accept(s)}>Εντάξει</button>
            : <div className="pair">
                <button className="btn" onClick={() => accept(s)}>{s.kind === 'up' ? 'Ανεβαίνω σκαλί' : 'Γυρνάω ένα σκαλί'}</button>
                <button className="btn quiet" onClick={() => update((st) => snooze(st, s))}>{s.kind === 'up' ? 'Όχι ακόμα' : 'Μένω εδώ'}</button>
              </div>}
        </section>
      ))}
    </>
  )
}
