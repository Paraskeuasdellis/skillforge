import { useEffect, useState } from 'react'
import type { Exercise } from '../data/types'
import { youtubeId } from '../logic/export'
import { useStore } from './store'

function useOnline() {
  const [on, set] = useState(navigator.onLine)
  useEffect(() => {
    const f = () => set(navigator.onLine)
    addEventListener('online', f); addEventListener('offline', f)
    return () => { removeEventListener('online', f); removeEventListener('offline', f) }
  }, [])
  return on
}

/** Loads the YouTube player only after a tap, so pages stay fast and nothing is fetched needlessly. */
export function Player({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false)
  const [noThumb, setNoThumb] = useState(false)
  const online = useOnline()
  if (!online) return <div className="video offline">Το βίντεο χρειάζεται σύνδεση. Οι γραπτές οδηγίες δουλεύουν offline.</div>
  return (
    <figure>
      <div className="video">
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`} title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button className="poster" onClick={() => setPlay(true)} aria-label={`Αναπαραγωγή: ${title}`}>
            {!noThumb && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setNoThumb(true)} />}
            <span className="play" aria-hidden="true">▶</span>
          </button>
        )}
      </div>
      <figcaption>{title}. <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Άνοιγμα στο YouTube</a></figcaption>
    </figure>
  )
}

export function ExerciseVideos({ ex }: { ex: Exercise }) {
  const { state, update } = useStore()
  const [pick, setPick] = useState(0)
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const own = state.videoOverrides[ex.id]
  const list = own ? [{ id: own, title: 'Το δικό σου βίντεο' }, ...ex.videos] : ex.videos
  const current = list[Math.min(pick, list.length - 1)]
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.query)}`
  return (
    <section>
      {current ? <Player key={current.id} id={current.id} title={current.title} /> : <p className="muted">Δεν έχω διαλέξει ακόμα βίντεο γι’ αυτή την άσκηση. Βρες ένα από την αναζήτηση και βάλε τον σύνδεσμο πιο κάτω.</p>}
      {list.length > 1 && <div className="chips">{list.map((v, i) => <button key={v.id} className={i === pick ? 'chip on' : 'chip'} onClick={() => setPick(i)}>Βίντεο {i + 1}</button>)}</div>}
      <details className="more">
        <summary>Δεν σε βοηθά το βίντεο;</summary>
        <a className="btn quiet" href={search} target="_blank" rel="noreferrer">Αναζήτηση άλλου στο YouTube</a>
        <p className="muted">Αν βρεις καλύτερο, βάλε εδώ τον σύνδεσμο και θα εμφανίζεται πρώτο.</p>
        <div className="row">
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Σύνδεσμος YouTube" inputMode="url" />
          <button className="btn" onClick={() => {
            const id = youtubeId(link)
            if (!id) return setError('Δεν αναγνωρίζω τον σύνδεσμο.')
            update((s) => ({ ...s, videoOverrides: { ...s.videoOverrides, [ex.id]: id } })); setLink(''); setError(''); setPick(0)
          }}>Αποθήκευση</button>
        </div>
        {error && <p className="bad">{error}</p>}
        {own && <button className="btn quiet" onClick={() => update((s) => { const o = { ...s.videoOverrides }; delete o[ex.id]; return { ...s, videoOverrides: o } })}>Αφαίρεση του δικού μου</button>}
      </details>
    </section>
  )
}
