import { useEffect } from 'react'
import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { List } from './parts'
import { ExerciseVideos } from './Video'

/** Everything about one exercise: used inside the workout and in the full-screen sheet. */
export function ExerciseDetails({ id }: { id: string }) {
  const ex = EX[id]
  const plain = PLAIN[id]
  return (
    <>
      <ExerciseVideos key={ex.id} ex={ex} />
      <h2>Τι είναι</h2><p>{plain.what}</p>
      <h2>Γιατί την κάνεις</h2><p>{plain.why}</p>
      {ex.safety && <p className="note warn">{ex.safety}</p>}
      <h2>Πώς στήνεσαι</h2><List items={ex.setup} />
      <h2>Πώς την κάνεις</h2><List items={ex.steps} ordered />
      <h2>Πού πρέπει να τη νιώθεις</h2><p>{plain.feel}</p>
      {ex.breathing && <><h2>Αναπνοή</h2><p>{ex.breathing}</p></>}
      <h2>Συχνά λάθη</h2><List items={ex.mistakes} />
      {ex.easier && <><h2>Αν σου είναι δύσκολη</h2><p>{ex.easier}</p></>}
      {ex.harder && <><h2>Αν σου είναι εύκολη</h2><p>{ex.harder}</p></>}
      <p className="muted">Χρειάζεσαι: {ex.equipment}. Δουλεύουν: {ex.muscles}.</p>
    </>
  )
}

export function ExerciseSheet({ id, onClose }: { id: string; onClose: () => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', f); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', f); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={EX[id].name}>
      <div className="sheet-in">
        <div className="sheet-bar"><button className="btn quiet" onClick={onClose}>Κλείσιμο</button></div>
        <h1>{EX[id].name}</h1>
        <p className="lead">{PLAIN[id].nick}</p>
        <ExerciseDetails id={id} />
      </div>
    </div>
  )
}
