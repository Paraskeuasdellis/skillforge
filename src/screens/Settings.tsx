import { useState } from 'react'
import { toCsv, toTsv } from '../logic/export'
import { initialState, isoDate, parseBackup } from '../logic/state'
import { useStore } from '../ui/store'

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Settings({ onBack }: { onBack: () => void }) {
  const { state, update } = useStore()
  const [msg, setMsg] = useState('')
  return (
    <main>
      <button className="btn quiet small" onClick={onBack}>Πίσω</button>
      <h1>Ρυθμίσεις</h1>
      <label className="field">Έναρξη προγράμματος (εβδομάδα 1)<input type="date" value={state.startDate} onChange={(e) => e.target.value && update((s) => ({ ...s, startDate: e.target.value }))} /></label>
      <label className="field">Αδύναμη πλευρά (ξεκινάει πρώτη)<select value={state.weakSide} onChange={(e) => update((s) => ({ ...s, weakSide: e.target.value as 'L' | 'R' }))}><option value="L">Αριστερή</option><option value="R">Δεξιά</option></select></label>
      <label className="check"><input type="checkbox" checked={state.sound} onChange={(e) => update((s) => ({ ...s, sound: e.target.checked }))} /><span>Ήχοι στα χρονόμετρα (σε iPhone με αθόρυβη λειτουργία ίσως δεν ακούγονται)</span></label>
      <h2>Αντιγραφή στο Excel</h2>
      <button className="btn" onClick={() => navigator.clipboard.writeText(toTsv(state.sessions)).then(() => setMsg('Αντιγράφηκε. Κάνε επικόλληση στο Excel.'), () => setMsg('Η αντιγραφή απέτυχε. Κατέβασε το CSV.'))}>Αντιγραφή σε στήλες</button>
      <button className="btn quiet" onClick={() => download(`skillforge-${isoDate()}.csv`, toCsv(state.sessions), 'text/csv;charset=utf-8')}>Λήψη CSV</button>
      <h2>Αντίγραφο ασφαλείας</h2>
      <p className="muted">Τα δεδομένα μένουν μόνο σε αυτή τη συσκευή. Αν σβήσεις τα δεδομένα του browser, χάνονται. Κράτα αντίγραφο κάθε λίγες εβδομάδες.</p>
      <button className="btn" onClick={() => download(`skillforge-backup-${isoDate()}.json`, JSON.stringify(state, null, 2), 'application/json')}>Λήψη αντιγράφου</button>
      <label className="btn quiet file">Επαναφορά από αρχείο<input type="file" accept="application/json,.json" onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = ''
        if (!file) return
        try { const next = parseBackup(await file.text()); if (confirm('Θα αντικατασταθούν όλα τα τωρινά δεδομένα. Συνέχεια;')) { update(() => ({ ...next, onboarded: true })); setMsg('Έγινε επαναφορά.') } }
        catch { setMsg('Το αρχείο δεν είναι έγκυρο αντίγραφο ασφαλείας.') }
      }} /></label>
      <button className="btn quiet danger" onClick={() => { if (confirm('Οριστική διαγραφή ΟΛΩΝ των δεδομένων. Δεν αναιρείται.')) update(() => ({ ...initialState(), onboarded: true })) }}>Διαγραφή όλων</button>
      {msg && <p className="note" role="status">{msg}</p>}
    </main>
  )
}
