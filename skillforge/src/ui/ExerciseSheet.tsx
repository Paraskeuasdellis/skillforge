import { useEffect } from 'react'
import { EX } from '../data/exercises'
import { ExerciseVideos } from './Video'

const List = ({ items, ordered }: { items: string[]; ordered?: boolean }) => {
  const Tag = ordered ? 'ol' : 'ul'
  return <Tag>{items.map((t) => <li key={t}>{t}</li>)}</Tag>
}

export function ExerciseSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const ex = EX[id]
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', f); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', f); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={ex.name}>
      <div className="sheet-in">
        <button className="btn ghost close" onClick={onClose}>Κλείσιμο</button>
        <h1>{ex.name}</h1>
        <p className="muted">{ex.equipment} · {ex.muscles}</p>
        <ExerciseVideos key={ex.id} ex={ex} />
        {ex.safety && <p className="warn">{ex.safety}</p>}
        <h2>Στήσιμο</h2><List items={ex.setup} />
        <h2>Εκτέλεση</h2><List items={ex.steps} ordered />
        {ex.breathing && <><h2>Αναπνοή</h2><p>{ex.breathing}</p></>}
        <h2>Συχνά λάθη</h2><List items={ex.mistakes} />
        {ex.easier && <><h2>Ευκολότερα</h2><p>{ex.easier}</p></>}
        {ex.harder && <><h2>Δυσκολότερα</h2><p>{ex.harder}</p></>}
      </div>
    </div>
  )
}
