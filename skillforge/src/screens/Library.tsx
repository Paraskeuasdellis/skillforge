import { useState } from 'react'
import { EXERCISES } from '../data/exercises'
import type { Category } from '../data/types'
import { useStore } from '../ui/store'

const NAMES: Record<Category | 'all', string> = { all: 'Όλες', pull: 'Έλξη', push: 'Ώθηση', core: 'Κορμός', legs: 'Πόδια', flag: 'Flag', planche: 'Planche και Maltese', warmup: 'Ζέσταμα' }
const strip = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function Library() {
  const { openEx } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const list = EXERCISES.filter((e) => (cat === 'all' || e.category === cat) && strip(e.name).includes(strip(q)))
  return (
    <main>
      <h1>Ασκήσεις</h1>
      <input type="search" placeholder="Αναζήτηση" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">{(['all', 'pull', 'push', 'core', 'legs', 'flag', 'planche'] as const).map((c) => <button key={c} className={c === cat ? 'chip on' : 'chip'} onClick={() => setCat(c)}>{NAMES[c]}</button>)}</div>
      {list.map((e) => (
        <button key={e.id} className="card line" onClick={() => openEx(e.id)}><b>{e.name}</b><span>{e.videos.length ? `${e.videos.length} βίντεο` : 'αναζήτηση βίντεο'} · {e.equipment}</span></button>
      ))}
      {!list.length && <p className="muted">Δεν βρέθηκε άσκηση.</p>}
    </main>
  )
}
