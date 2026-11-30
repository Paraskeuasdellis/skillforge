/** When to move up or down a ladder, and when you are ready for the next training stage. Nothing moves by itself. */
import { GATES, SLOTS, TRACKS, TRACK_IDS, type StageId, type TrackId } from '../data/program'
import { EX } from '../data/exercises'
import { currentStep, resolveSlot, stepIndex, stepPassed } from './coach'
import type { AppState, EntryLog, Session, TestResult } from './state'

export interface Suggestion { track: TrackId; kind: 'up' | 'down' | 'load'; to?: string; evidence: string; title: string; text: string }

/** Workouts after you arrived at the current step in which you trained it, newest first. Light slots do not count. */
function evidence(state: AppState, track: TrackId): { session: Session; entries: EntryLog[] }[] {
  const ex = state.levels[track]
  const since = Number(state.since[track] ?? 0)
  return state.sessions
    .filter((s) => Number(s.id) > since)
    .sort((a, b) => Number(b.id) - Number(a.id))
    .map((session) => ({ session, entries: session.entries.filter((e) => {
      const ref = SLOTS[e.slot]?.ref
      // Only the ladder's own slots count, not fixed or light ones.
      const own = ref && ('supportHold' in ref || ('track' in ref && ref.track === track && !ref.light))
      return e.ex === ex && !!own && (e.sets.length > 0 || e.pain >= 4)
    }) }))
    .filter((x) => x.entries.length)
}

function rangeOf(state: AppState, slotKey: string) {
  return resolveSlot(SLOTS[slotKey], state.levels)
}

/** Did this entry complete every set at the top of the range, with some strength left and without pain? */
function topped(state: AppState, e: EntryLog): boolean {
  const slot = SLOTS[e.slot]
  const { max } = rangeOf(state, e.slot)
  const sides = EX[e.ex].perSide ? 2 : 1
  return e.sets.length >= slot.sets * sides && e.sets.every((x) => x.value >= max) && (slot.rir === undefined || (e.rir ?? 0) >= slot.rir) && e.pain <= 3
}

export function suggestionFor(state: AppState, track: TrackId): Suggestion | null {
  const { steps, kind } = TRACKS[track]
  const at = stepIndex(track, state.levels[track])
  const step = steps[at]
  const hist = evidence(state, track)
  const last = hist[0]
  if (!last || state.snoozed[track] === last.session.id) return null
  const name = EX[step.ex].name
  const base = { track, evidence: last.session.id }

  const hurt = last.entries.some((e) => e.pain >= 4)
  const missed = (x: (typeof hist)[number]) => x.entries.some((e) => e.sets.length > 0 && Math.min(...e.sets.map((v) => v.value)) < rangeOf(state, e.slot).min)
  // Light weeks have fewer, easier sets, so they never count as a miss.
  const hard = hist.filter((x) => x.session.week !== 7 && x.session.week !== 13)
  if (hurt || (hard.length > 1 && hard[0] === last && missed(hard[0]) && missed(hard[1]))) {
    if (!at) return null
    return { ...base, kind: 'down', to: steps[at - 1].ex, title: `Ένα σκαλί πίσω: ${EX[steps[at - 1].ex].name}`,
      text: hurt ? `Στο «${name}» ένιωσες πόνο. Γύρνα στο προηγούμενο σκαλί. Αν ο πόνος μένει, σταμάτα την άσκηση και δες γιατρό ή φυσικοθεραπευτή.` : `Δύο φορές στη σειρά δεν έφτασες το κάτω όριο στο «${name}». Χτίσε πρώτα λίγη ακόμα δύναμη.` }
  }

  const next = steps[at + 1]
  const up = (text: string): Suggestion | null => next ? { ...base, kind: 'up', to: next.ex, title: `Νέο σκαλί: ${EX[next.ex].name}`, text } : null

  if (kind === 'skill') {
    const proof = hist.find((x) => stepPassed([x.session], step))
    return proof && !hurt ? up(`Πέτυχες τον στόχο στο «${name}»: ${step.passSets} σετ των ${step.passSec} δευτερολέπτων.`) : null
  }
  const done = last.entries.find((e) => topped(state, e))
  if (!done) return null
  if (step.loadable) {
    if (next && step.promoteAtKg !== undefined && (done.kg ?? 0) >= step.promoteAtKg) return up(`Έφτασες το πάνω όριο στο «${name}» με ${done.kg} κιλά.`)
    return { ...base, kind: 'load', title: `Πρόσθεσε κιλά: ${name}`, text: `Όλα τα σετ έφτασαν το πάνω όριο${done.kg ? ` με ${done.kg} κιλά` : ''}. Την επόμενη φορά βάλε 1 με 2,5 κιλά παραπάνω.` }
  }
  return up(`Όλα τα σετ στο «${name}» έφτασαν το πάνω όριο, με δύναμη να περισσεύει και χωρίς πόνο.`)
}

export const suggestions = (state: AppState): Suggestion[] =>
  TRACK_IDS.map((t) => suggestionFor(state, t)).filter((x): x is Suggestion => x !== null)

export function moveTo(state: AppState, track: TrackId, ex: string, now: number): AppState {
  const snoozed = { ...state.snoozed }
  delete snoozed[track]
  return { ...state, levels: { ...state.levels, [track]: ex }, since: { ...state.since, [track]: String(now) }, snoozed }
}

export const snooze = (state: AppState, s: Suggestion): AppState => ({ ...state, snoozed: { ...state.snoozed, [s.track]: s.evidence } })

/** Latest measured value of a test field (0 means "not measured that day"). */
export function latestTest(tests: TestResult[], key: keyof Omit<TestResult, 'date'>): number | undefined {
  return [...tests].sort((a, b) => b.date.localeCompare(a.date)).find((t) => t[key] > 0)?.[key]
}

export interface Check { label: string; ok: boolean; status: string }

export function stageChecks(state: AppState, target: 2 | 3): Check[] {
  const gate = GATES[target]
  const done = state.sessions.filter((s) => (s.program ?? 1) >= target - 1).length
  return [
    { label: `${gate.sessions} προπονήσεις στο στάδιο ${target - 1}`, ok: done >= gate.sessions, status: `έχεις ${done}` },
    ...gate.tests.map((t) => {
      const have = latestTest(state.tests, t.key)
      return { label: `${t.label}: ${t.need}`, ok: (have ?? 0) >= t.need, status: have === undefined ? 'δεν το έχεις μετρήσει' : `είσαι στο ${have}` }
    }),
    ...gate.skills.map((g) => ({
      label: `${TRACKS[g.track].title}: να έχεις φτάσει στο «${EX[g.ex].name}»`,
      ok: stepIndex(g.track, state.levels[g.track]) >= stepIndex(g.track, g.ex),
      status: `είσαι στο «${EX[currentStep(state, g.track).ex].name}»`,
    })),
  ]
}

/** Starting a stage also starts a new cycle, so the first two weeks have one set less. */
export function changeStage(state: AppState, program: StageId, today: string): AppState {
  return { ...state, program, startDate: today }
}
