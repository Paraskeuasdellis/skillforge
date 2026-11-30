import { useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { TOPICS } from '../data/guide'
import type { Category } from '../data/types'
import { useStore } from '../ui/store'
import { List } from '../ui/parts'

const GROUPS: [Category, string][] = [['pull', 'Τράβηγμα'], ['push', 'Σπρώξιμο'], ['core', 'Κοιλιά και κορμός'], ['legs', 'Πόδια'], ['flag', 'Σκαλιά για human flag'], ['planche', 'Σκαλιά για planche και maltese']]
const bare = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** `topic` is a guide id, 'exercises' for the library, or null for the menu. */
export function Learn({ topic, setTopic }: { topic: string | null; setTopic: (t: string | null) => void }) {
  const { openEx } = useStore()
  const [q, setQ] = useState('')
  const open = (t: string | null) => { setTopic(t); scrollTo(0, 0) }

  if (topic === 'exercises') {
    const match = EXERCISES.filter((e) => bare(`${e.name} ${PLAIN[e.id].nick}`).includes(bare(q)))
    return (
      <main>
        <button className="btn quiet small" onClick={() => open(null)}>Πίσω</button>
        <h1>Όλες οι ασκήσεις</h1>
        <input placeholder="Αναζήτηση" aria-label="Αναζήτηση άσκησης" value={q} onChange={(e) => setQ(e.target.value)} />
        {GROUPS.map(([c, title]) => {
          const list = match.filter((e) => e.category === c)
          return list.length ? (
            <section key={c}><h2>{title}</h2>
              <ul className="plan plain">{list.map((e) => <li key={e.id}><button onClick={() => openEx(e.id)}><b>{e.name}</b><span>{PLAIN[e.id].nick}</span></button></li>)}</ul>
            </section>) : null
        })}
        {!match.length && <p className="muted">Δεν βρέθηκε άσκηση. Δοκίμασε άλλη λέξη.</p>}
      </main>
    )
  }

  const current = TOPICS.find((t) => t.id === topic)
  if (current) {
    const next = TOPICS[TOPICS.indexOf(current) + 1]
    return (
      <main className="reading">
        <button className="btn quiet small" onClick={() => open(null)}>Όλα τα θέματα</button>
        <h1>{current.title}</h1>
        {current.blocks.map((b, i) => (
          <section key={i}>
            {b.h && <h2>{b.h}</h2>}
            {b.list && <List items={b.list} />}
            {b.steps && <List items={b.steps} ordered />}
            {b.p?.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
        {next && <button className="banner" onClick={() => open(next.id)}><b>Επόμενο: {next.title}</b><span>{next.summary}</span></button>}
      </main>
    )
  }

  return (
    <main>
      <h1>Μάθε</h1>
      <p className="lead">Διάβασέ τα με τη σειρά, λίγο λίγο. Δεν χρειάζεται όλα σήμερα.</p>
      <ul className="topics">
        {TOPICS.map((t) => <li key={t.id}><button onClick={() => open(t.id)}><b>{t.title}</b><span>{t.summary}</span></button></li>)}
        <li><button onClick={() => open('exercises')}><b>Όλες οι ασκήσεις</b><span>{EXERCISES.length} ασκήσεις με βίντεο και οδηγίες.</span></button></li>
      </ul>
    </main>
  )
}
