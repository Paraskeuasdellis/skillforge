import { useEffect, useRef, useState } from 'react'
import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import { TRACKS, WARMUP } from '../data/program'
import { LOADABLE, advise, buildPlan, history, phaseOf, stepIndex, targetRir, type PlanItem } from '../logic/coach'
import { entryOf, logSet, openExercise, resumeExercise, undoSet } from '../logic/flow'
import type { Draft, EntryLog } from '../logic/state'
import { useStore } from '../ui/store'
import { beep, unlockAudio, useElapsed, useWakeLock } from '../ui/timer'
import { Player } from '../ui/Video'
import { ExerciseDetails } from '../ui/ExerciseSheet'
import { List, More, doseText } from '../ui/parts'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const sideName = (s?: 'L' | 'R') => (s === 'L' ? 'Αριστερή πλευρά' : s === 'R' ? 'Δεξιά πλευρά' : '')
const PREP = 5
type SetDraft = (fn: (d: Draft) => Draft) => void

export function Workout({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore()
  const draft = state.draft
  useWakeLock()
  const plan = draft ? buildPlan(state, draft.day, draft.week, draft.program ?? 1, draft.entries) : []
  // Every new screen starts at the top.
  useEffect(() => { scrollTo(0, 0) }, [draft?.stage, draft?.pos, draft?.warm])
  if (!draft) return null
  const setDraft: SetDraft = (fn) => update((s) => (s.draft ? { ...s, draft: fn(s.draft) } : s))
  const item = plan[Math.min(draft.pos, plan.length - 1)]
  const progress = draft.stage === 'warm' ? 0 : draft.stage === 'summary' ? plan.length + 1 : draft.pos + 1
  const where = draft.stage === 'warm' ? 'Ζέσταμα' : draft.stage === 'summary' ? 'Τέλος' : `Άσκηση ${draft.pos + 1} από ${plan.length}`

  return (
    <main className="flow">
      <header className="wk-head">
        <button className="btn quiet small" onClick={onExit}>Παύση</button>
        <span>{where}</span>
        <button className="btn quiet small" disabled={draft.stage === 'summary'} onClick={() => setDraft((d) => openExercise(d, plan.length, plan.length))}>Τέλος</button>
        <progress max={plan.length + 1} value={progress} aria-label={where} />
      </header>
      {draft.stage === 'warm' && <Warm draft={draft} setDraft={setDraft} count={plan.length} />}
      {draft.stage === 'intro' && <Intro key={item.slot.key} item={item} draft={draft} setDraft={setDraft} count={plan.length} />}
      {draft.stage === 'set' && <DoSet key={item.slot.key + '-' + entryOf(draft, item).sets.length} item={item} draft={draft} setDraft={setDraft} count={plan.length} />}
      {draft.stage === 'rest' && <Rest item={item} draft={draft} setDraft={setDraft} />}
      {draft.stage === 'feedback' && <Feedback key={item.slot.key} item={item} draft={draft} setDraft={setDraft} count={plan.length} />}
      {draft.stage === 'summary' && <Summary plan={plan} draft={draft} setDraft={setDraft} onExit={onExit} />}
    </main>
  )
}

function Warm({ draft, setDraft, count }: { draft: Draft; setDraft: SetDraft; count: number }) {
  const i = Math.min(draft.warm, WARMUP.length - 1)
  const step = WARMUP[i]
  const next = () => setDraft((d) => (i + 1 < WARMUP.length ? { ...d, warm: i + 1 } : openExercise(d, 0, count)))
  return (
    <>
      <p className="count">Ζέσταμα {i + 1} από {WARMUP.length}</p>
      <h1>{step.title}</h1>
      <p className="amount">{step.amount}</p>
      <p className="lead">{step.how}</p>
      {step.video && <Player key={step.video} id={step.video} title={step.title} />}
      <div className="actions">
        <button className="btn main" onClick={next}>{i + 1 < WARMUP.length ? 'Έγινε, επόμενο' : 'Έγινε, πάμε στις ασκήσεις'}</button>
        <div className="pair">
          {i > 0 && <button className="btn quiet" onClick={() => setDraft((d) => ({ ...d, warm: i - 1 }))}>Πίσω</button>}
          <button className="btn quiet" onClick={() => setDraft((d) => openExercise(d, 0, count))}>Έχω ήδη ζεσταθεί</button>
        </div>
      </div>
    </>
  )
}

interface StepProps { item: PlanItem; draft: Draft; setDraft: SetDraft; count: number }

function Intro({ item, draft, setDraft, count }: StepProps) {
  const { state } = useStore()
  const { slot, ex, sets } = item
  const info = EX[ex]
  const advice = advise(state.sessions, slot, ex, phaseOf(draft.week).kind)
  const done = entryOf(draft, item).sets.length
  return (
    <>
      <h1>{info.name}</h1>
      {'track' in slot.ref && <p className="count">{TRACKS[slot.ref.track].title}: {slot.ref.light ? 'ελαφριά μέρα, πιο εύκολο σκαλί' : `σκαλί ${stepIndex(slot.ref.track, ex) + 1} από ${TRACKS[slot.ref.track].steps.length}`}</p>}
      <p className="lead">{PLAIN[ex].what}</p>
      <div className="dose">
        <b>{doseText(slot, ex, sets.length)}</b>
        <span>Διάλειμμα {mmss(slot.rest)} ανάμεσα στα σετ.</span>
        {slot.note && <span>{slot.note}</span>}
      </div>
      <p className={'note ' + advice.kind}>{advice.text}</p>
      <ExerciseDetails id={ex} />
      <div className="actions stick">
        <button className="btn main" onClick={() => { unlockAudio(); setDraft((d) => resumeExercise(d, item)) }}>{done ? 'Συνέχισε τα σετ' : 'Είμαι έτοιμος'}</button>
        <div className="pair">
          {draft.pos > 0 && <button className="btn quiet" onClick={() => setDraft((d) => openExercise(d, d.pos - 1, count))}>Προηγούμενη</button>}
          <button className="btn quiet" onClick={() => setDraft((d) => openExercise(d, d.pos + 1, count))}>Παράλειψη άσκησης</button>
        </div>
      </div>
    </>
  )
}

/** Added weight for this exercise today. Starts from what you used last time. */
function WeightField({ item, draft, setDraft }: Omit<StepProps, 'count'>) {
  const { state } = useStore()
  const entry = entryOf(draft, item)
  const last = history(state.sessions, item.slot.key, item.ex)[0]?.entry.kg
  const [text, setText] = useState(String(entry.kg ?? last ?? ''))
  const save = (kg: number | undefined) => setDraft((d) => ({ ...d, entries: { ...d.entries, [item.slot.key]: { ...entryOf(d, item), kg } } }))
  // Keep last time's weight on the record even if you do not touch the field.
  useEffect(() => { if (entry.kg === undefined && !entry.sets.length && last) save(last) }, [])
  return (
    <label className="field">Επιπλέον κιλά (κενό αν δεν έχεις βάλει)
      <input inputMode="decimal" value={text} onChange={(e) => {
        const next = e.target.value.replace(',', '.').replace(/[^\d.]/g, '')
        setText(next)
        save(Number(next) > 0 ? Number(next) : undefined)
      }} />
    </label>
  )
}

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(Math.max(0, value - 1))} aria-label="Μία λιγότερη">−</button>
      <div aria-live="polite"><strong>{value}</strong><span>{label}</span></div>
      <button onClick={() => onChange(value + 1)} aria-label="Μία περισσότερη">+</button>
    </div>
  )
}

function HoldTimer({ min, max, sound, onDone }: { min: number; max: number; sound: boolean; onDone: (sec: number) => void }) {
  const [from, setFrom] = useState<number | null>(null)
  const [stopped, setStopped] = useState<number | null>(null)
  const elapsed = useElapsed(from)
  const t = elapsed - PREP
  const last = useRef(-99)
  useEffect(() => {
    if (from === null || !sound || last.current === t) return
    last.current = t
    if (t < 0 && t >= -3) beep(600, 100)
    if (t === 0) beep(1000, 300)
    if (t === min) beep(880, 150)
    if (t === max) beep(1320, 500)
  }, [t, from, sound, min, max])

  if (stopped !== null) {
    return (
      <>
        <p className="ask">Σωστά τα δευτερόλεπτα;</p>
        <Stepper value={stopped} onChange={setStopped} label="δευτερόλεπτα" />
        <p className="muted center">Αν πάτησες «Στοπ» αργά, αφαίρεσε όσα δεν κρατούσες.</p>
        <div className="actions">
          <button className="btn main" disabled={!stopped} onClick={() => onDone(stopped)}>Αποθήκευση σετ</button>
          <button className="btn quiet" onClick={() => setStopped(null)}>Ξανά με χρονόμετρο</button>
        </div>
      </>
    )
  }
  if (from === null) {
    return (
      <>
        <p className="big-target">{min}–{max}<span>δευτερόλεπτα</span></p>
        <p className="muted center">Πατάς το κουμπί και έχεις {PREP} δευτερόλεπτα να πάρεις θέση. Σταμάτα όταν αρχίζει να χαλάει η θέση.</p>
        <div className="actions">
          <button className="btn main" onClick={() => { unlockAudio(); last.current = -99; setFrom(Date.now()) }}>Ξεκίνα το χρονόμετρο</button>
          <button className="btn quiet" onClick={() => setStopped(min)}>Μέτρησα μόνος μου</button>
        </div>
      </>
    )
  }
  return (
    <>
      <p className={'big-target' + (t >= min ? ' hit' : '')}>{t < 0 ? -t : t}<span>{t < 0 ? 'πάρε θέση' : t >= max ? 'έφτασες το πάνω όριο' : t >= min ? 'πέρασες τον ελάχιστο στόχο' : 'κράτα'}</span></p>
      <div className="actions">
        <button className="btn main stop" onClick={() => { setFrom(null); if (t > 0) setStopped(t) }}>{t < 0 ? 'Ακύρωση' : 'Στοπ'}</button>
      </div>
    </>
  )
}

function DoSet({ item, draft, setDraft }: StepProps) {
  const { state, openEx } = useStore()
  const { slot, ex, sets } = item
  const info = EX[ex]
  const kind = phaseOf(draft.week).kind
  const entry = entryOf(draft, item)
  const done = entry.sets.length
  const next = sets[done]
  const advice = advise(state.sessions, slot, ex, kind)
  const reserve = targetRir(slot, kind)
  // Start from what you just did on the same side, otherwise from the suggested target.
  const previous = [...entry.sets].reverse().find((s) => s.side === next?.side)
  const [reps, setReps] = useState(previous?.value ?? advice.target)
  const totalSets = info.perSide ? sets.length / 2 : sets.length
  if (!next) return <div className="actions"><button className="btn main" onClick={() => setDraft((d) => ({ ...d, stage: 'feedback' }))}>Συνέχεια</button></div>
  const log = (v: number) => { unlockAudio(); setDraft((d) => logSet(d, item, v, Date.now())) }
  return (
    <>
      <p className="count">Σετ {next.n} από {totalSets}</p>
      <h1>{info.name}</h1>
      {next.side && <p className="side">{sideName(next.side)}</p>}
      <button className="btn quiet wide" onClick={() => openEx(ex)}>Δες ξανά πώς γίνεται</button>
      {LOADABLE.has(ex) && <WeightField item={item} draft={draft} setDraft={setDraft} />}
      {info.metric === 'hold' ? (
        <HoldTimer min={slot.min} max={slot.max} sound={state.sound} onDone={log} />
      ) : (
        <>
          <div className="dose">
            <b>Στόχος: {advice.target} επαναλήψεις</b>
            {reserve !== undefined && <span>Σταμάτα νωρίτερα, αν νιώθεις ότι θα έβγαζες μόνο {reserve} ακόμα με σωστή τεχνική.</span>}
          </div>
          <p className="ask">Κάνε το σετ και γράψε πόσες έκανες</p>
          <Stepper value={reps} onChange={setReps} label="έκανα" />
          <div className="actions"><button className="btn main" onClick={() => log(reps)}>Τέλος σετ</button></div>
        </>
      )}
      <div className="pair">
        {done > 0 && <button className="btn quiet" onClick={() => setDraft((d) => undoSet(d, item))}>Σβήσε το προηγούμενο σετ</button>}
        <button className="btn quiet" onClick={() => setDraft((d) => ({ ...d, stage: 'feedback' }))}>Σταματάω αυτή την άσκηση</button>
      </div>
    </>
  )
}

function Rest({ item, draft, setDraft }: Omit<StepProps, 'count'>) {
  const { state } = useStore()
  const rest = draft.rest ?? { until: 0, length: item.slot.rest }
  const [from] = useState(() => Date.now())
  useElapsed(from) // re-renders while resting; the time left comes from the saved end time
  const left = Math.max(0, Math.ceil((rest.until - Date.now()) / 1000))
  const announced = useRef(left === 0)
  useEffect(() => { if (left === 0 && !announced.current) { announced.current = true; if (state.sound) beep(1000, 500) } }, [left, state.sound])
  const entry = entryOf(draft, item)
  const next = item.sets[entry.sets.length]
  return (
    <>
      <p className="count">Γράφτηκε: {entry.sets.at(-1)?.value} {EX[item.ex].metric === 'hold' ? 'δευτερόλεπτα' : 'επαναλήψεις'}</p>
      <h1>{left ? 'Ξεκουράσου' : 'Έτοιμος για το επόμενο'}</h1>
      <p className={'big-target' + (left ? '' : ' hit')} role="timer">{mmss(left)}<span>{left ? 'διάλειμμα' : 'το διάλειμμα τελείωσε'}</span></p>
      {next && <p className="lead center">Μετά: {EX[item.ex].name}, σετ {next.n}{next.side ? `, ${sideName(next.side).toLowerCase()}` : ''}.</p>}
      <div className="actions">
        <button className="btn main" onClick={() => { unlockAudio(); setDraft((d) => ({ ...d, stage: 'set', rest: undefined })) }}>{left ? 'Είμαι έτοιμος νωρίτερα' : 'Πάμε'}</button>
        <div className="pair">
          <button className="btn quiet" onClick={() => { announced.current = false; setDraft((d) => ({ ...d, rest: { length: rest.length, until: Math.max(Date.now(), rest.until) + 30_000 } })) }}>+30 δευτερόλεπτα</button>
          <button className="btn quiet" onClick={() => setDraft((d) => undoSet(d, item))}>Λάθος αριθμός</button>
        </div>
      </div>
    </>
  )
}

const RESERVE = [[0, 'Καμία'], [1, '1'], [2, '2'], [3, '3 ή παραπάνω']] as const
const PAIN = [[0, 'Όχι', 'Ή μόνο κούραση και κάψιμο στον μυ'], [2, 'Λίγη ενόχληση', 'Έως 3 στα 10'], [5, 'Ναι, πόνεσε', '4 στα 10 ή παραπάνω'], [8, 'Έντονος ή οξύς πόνος', 'Ή πρήξιμο, μούδιασμα, «κρακ» με πόνο']] as const

function Feedback({ item, draft, setDraft, count }: StepProps) {
  const entry = entryOf(draft, item)
  const needsReserve = item.slot.rir !== undefined && entry.sets.length > 0
  const [pain, setPain] = useState<number | null>(entry.pain || null)
  const patch = (change: Partial<EntryLog>) => setDraft((d) => ({ ...d, entries: { ...d.entries, [item.slot.key]: { ...entryOf(d, item), ...change } } }))
  const ready = pain !== null && (!needsReserve || entry.rir !== undefined)
  return (
    <>
      <p className="count">{EX[item.ex].name}</p>
      <h1>Πώς πήγε;</h1>
      <p className="muted">{entry.sets.length ? `Τα σετ σου: ${entry.sets.map((s) => s.value).join(', ')}` : 'Δεν έγραψες κανένα σετ.'}</p>
      {needsReserve && (
        <fieldset><legend>Στο τελευταίο σετ, πόσες ακόμα θα έβγαζες σωστά;</legend>
          <div className="choices four">{RESERVE.map(([v, n]) => <button key={v} className={entry.rir === v ? 'choice on' : 'choice'} aria-pressed={entry.rir === v} onClick={() => patch({ rir: v })}>{n}</button>)}</div>
        </fieldset>
      )}
      <fieldset><legend>Πόνεσε κάποια άρθρωση ή τένοντας;</legend>
        <div className="choices">{PAIN.map(([v, n, hint]) => <button key={v} className={pain === v ? 'choice on' : 'choice'} aria-pressed={pain === v} onClick={() => { setPain(v); patch({ pain: v }) }}>{n}<small>{hint}</small></button>)}</div>
      </fieldset>
      {pain === 5 && <p className="note warn">Μην τη δυσκολέψεις. Την επόμενη φορά κάνε την ευκολότερη ή άφησέ την. Αν επιμένει, δες γιατρό ή φυσικοθεραπευτή.</p>}
      {pain === 8 && <p className="note warn">Σταμάτα την προπόνηση και πήγαινε σε γιατρό ή φυσικοθεραπευτή.</p>}
      <More title="Θέλω να γράψω σημείωση">
        <input placeholder="Π.χ. χρώμα λάστιχου, πώς ένιωσα" value={entry.note ?? ''} onChange={(e) => patch({ note: e.target.value })} />
      </More>
      <div className="actions">
        <button className="btn main" disabled={!ready} onClick={() => setDraft((d) => openExercise(d, d.pos + 1, count))}>{draft.pos + 1 < count ? 'Επόμενη άσκηση' : 'Δες τη σύνοψη'}</button>
        {!ready && <p className="muted center">Απάντησε για να συνεχίσεις.</p>}
        {entry.sets.length < item.sets.length && <button className="btn quiet" onClick={() => setDraft((d) => resumeExercise(d, item))}>Πίσω στα σετ</button>}
        {pain === 8 && <button className="btn quiet" onClick={() => setDraft((d) => openExercise(d, count, count))}>Τέλος προπόνησης</button>}
      </div>
    </>
  )
}

function Summary({ plan, draft, setDraft, onExit }: { plan: PlanItem[]; draft: Draft; setDraft: SetDraft; onExit: () => void }) {
  const { update } = useStore()
  const entries = plan.map((p) => entryOf(draft, p)).filter((e) => e.sets.length || e.pain > 0)
  const total = entries.reduce((n, e) => n + e.sets.length, 0)
  return (
    <>
      <h1>{total ? 'Τελείωσες' : 'Δεν έγραψες ακόμα σετ'}</h1>
      <p className="lead">{total ? `${total} σετ σε ${entries.filter((e) => e.sets.length).length} ασκήσεις. Αποθήκευσε για να θυμάται η εφαρμογή τι έκανες.` : 'Πάτα μια άσκηση για να την κάνεις.'}</p>
      <List items={['Λίγο ήρεμο περπάτημα.', 'Φάε κάτι με πρωτεΐνη μέσα στην ημέρα και κοιμήσου καλά. Η δύναμη χτίζεται στην ξεκούραση.']} />
      <ol className="plan">
        {plan.map((p, i) => { const e = entryOf(draft, p); return (
          <li key={p.slot.key}><button onClick={() => setDraft((d) => openExercise(d, i, plan.length))}>
            <b>{EX[p.ex].name}</b>
            <em>{e.sets.length ? e.sets.map((x) => x.value).join(', ') : 'δεν έγινε'}</em>
          </button></li>) })}
      </ol>
      <div className="actions">
        <button className="btn main" disabled={!total} onClick={() => {
          update((s) => ({ ...s, draft: null, sessions: [...s.sessions, { id: String(Date.now()), date: draft.date, day: draft.day, week: draft.week, program: draft.program ?? 1, entries }] }))
          onExit()
        }}>Αποθήκευση προπόνησης</button>
        <button className="btn quiet" onClick={() => { if (confirm('Να σβηστεί αυτή η προπόνηση χωρίς αποθήκευση;')) { update((s) => ({ ...s, draft: null })); onExit() } }}>Σβήσιμο χωρίς αποθήκευση</button>
      </div>
    </>
  )
}
