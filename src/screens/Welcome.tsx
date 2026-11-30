import { useState } from 'react'
import { isoDate } from '../logic/state'
import { useStore } from '../ui/store'
import { List } from '../ui/parts'

export function Welcome() {
  const { state, update } = useStore()
  const [page, setPage] = useState(0)
  const pages = [
    <>
      <h1>Ο δρόμος σου προς τα skills</h1>
      <p className="lead">Στόχοι σου: human flag και maltese. Δεν χρειάζεται να ξέρεις πολλά για να ξεκινήσεις.</p>
      <p>Κάθε μέρα προπόνησης η εφαρμογή σού δείχνει ένα πράγμα τη φορά: ποια άσκηση, πώς γίνεται, πόσες φορές και πότε ξεκουράζεσαι. Εσύ γράφεις τι έκανες.</p>
    </>,
    <>
      <h1>Πώς κατακτιέται ένα skill</h1>
      <p className="lead">Σαν σκάλα, ένα σκαλί τη φορά.</p>
      <List ordered items={['Χτίζεις βασική δύναμη: έλξεις, βυθίσεις, κάμψεις, κοιλιά.', 'Συνηθίζεις σιγά αγκώνες, ώμους και καρπούς.', 'Κρατάς μια εύκολη θέση του skill. Όταν βγει καθαρά, πας στην επόμενη.']} />
      <p>Θα πάρει μήνες, και για το maltese χρόνια, χωρίς εγγύηση. Τις πρώτες εβδομάδες πας άνετα.</p>
    </>,
    <>
      <h1>Ένας κανόνας ασφαλείας</h1>
      <p className="lead">Το κάψιμο στον μυ είναι συνηθισμένο. Ο πόνος σε άρθρωση θέλει προσοχή.</p>
      <p>Αν πονάει αγκώνας, ώμος ή καρπός, κάνεις την ευκολότερη εκδοχή ή σταματάς. Με οξύ πόνο, πρήξιμο, μούδιασμα ή «κρακ» με πόνο, σταματάς και πας σε γιατρό ή φυσικοθεραπευτή.</p>
    </>,
    <>
      <h1>Μία ερώτηση πριν ξεκινήσεις</h1>
      <p className="lead">Ποια πλευρά σου είναι πιο αδύναμη;</p>
      <p>Στις ασκήσεις που γίνονται μία πλευρά τη φορά, ξεκινάς από αυτήν. Αν δεν ξέρεις, άφησε την αριστερή αν είσαι δεξιόχειρας. Αλλάζει όποτε θες από τις Ρυθμίσεις.</p>
      <div className="choices two">
        {(['L', 'R'] as const).map((s) => <button key={s} className={state.weakSide === s ? 'choice on' : 'choice'} aria-pressed={state.weakSide === s} onClick={() => update((st) => ({ ...st, weakSide: s }))}>{s === 'L' ? 'Αριστερή' : 'Δεξιά'}</button>)}
      </div>
    </>,
  ]
  const last = page === pages.length - 1
  return (
    <main className="flow">
      <p className="count">{page + 1} από {pages.length}</p>
      {pages[page]}
      <div className="actions">
        <button className="btn main" onClick={() => {
          scrollTo(0, 0)
          if (!last) return setPage(page + 1)
          // Week 1 starts the day you finish the introduction, unless you have already trained.
          update((s) => ({ ...s, onboarded: true, startDate: s.sessions.length ? s.startDate : isoDate() }))
        }}>{last ? 'Πάμε' : 'Συνέχεια'}</button>
        {page > 0 && <button className="btn quiet" onClick={() => setPage(page - 1)}>Πίσω</button>}
      </div>
    </main>
  )
}
