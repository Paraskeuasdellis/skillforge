import { DAY_ORDER, STAGES, TRACKS, type DayKey, type Slot, type StageId, type Step, type TrackId } from '../data/program'
import { EX } from '../data/exercises'
import type { AppState, Draft, EntryLog, Session } from './state'

export const CYCLE = 13
export type PhaseKind = 'intro' | 'build' | 'deload' | 'test'
export interface Phase { kind: PhaseKind; label: string; advice: string }

/** Week within the current 13-week cycle (1..13), plus the cycle number. */
export function weekOf(startDate: string, date: string): { week: number; cycle: number } {
  const days = Math.floor((Date.parse(date) - Date.parse(startDate)) / 86_400_000)
  const total = Math.max(0, Math.floor(days / 7))
  return { week: (total % CYCLE) + 1, cycle: Math.floor(total / CYCLE) + 1 }
}

export function phaseOf(week: number): Phase {
  if (week <= 2) return { kind: 'intro', label: 'Εβδομάδα γνωριμίας', advice: 'Λιγότερα σετ και άνετα. Τώρα μαθαίνεις τις κινήσεις.' }
  if (week === 7) return { kind: 'deload', label: 'Ελαφριά εβδομάδα', advice: 'Περίπου τα μισά σετ, για να ξεκουραστεί το σώμα.' }
  if (week === 13) return { kind: 'test', label: 'Ελαφριά εβδομάδα και τεστ', advice: 'Ελαφριές προπονήσεις και μετά τεστ σε 2 ξεχωριστές μέρες.' }
  return { kind: 'build', label: 'Κανονική εβδομάδα', advice: 'Όλο το πρόγραμμα. Προσπάθησε για λίγο καλύτερα από την προηγούμενη φορά.' }
}

export function plannedSets(slot: Slot, kind: PhaseKind): number {
  if (kind === 'intro') return Math.max(1, slot.sets - 1)
  if (kind === 'deload' || kind === 'test') return Math.ceil(slot.sets / 2)
  return slot.sets
}

export function targetRir(slot: Slot, kind: PhaseKind): number | undefined {
  if (slot.rir === undefined) return undefined
  return kind === 'build' ? slot.rir : slot.rir + 1
}

export const stepIndex = (track: TrackId, ex: string) => Math.max(0, TRACKS[track].steps.findIndex((x) => x.ex === ex))
export const currentStep = (state: AppState, track: TrackId): Step => TRACKS[track].steps[stepIndex(track, state.levels[track])]

/** The exercise a slot shows today, and its rep or second range. */
export function resolveSlot(slot: Slot, levels: AppState['levels']): { ex: string; min: number; max: number } {
  const own = { min: slot.min, max: slot.max }
  if ('ex' in slot.ref) return { ex: slot.ref.ex, ...own }
  if ('supportHold' in slot.ref) {
    const ex = stepIndex('planche', levels.planche) >= stepIndex('planche', 'rto_support') ? 'rto_support' : 'support'
    return { ex, ...own }
  }
  const { track, light } = slot.ref
  let steps = TRACKS[track].steps
  let at = stepIndex(track, levels[track])
  if (track === 'planche') {
    // Support holds have their own slot, so these slots show the nearest real planche position.
    const upTo = steps.slice(0, at + 1).filter((x) => !x.support)
    steps = steps.filter((x) => !x.support)
    at = upTo.length - 1
  }
  const step = steps[light ? Math.max(0, at - 1) : at]
  return { ex: step.ex, min: step.min ?? slot.min, max: step.max ?? slot.max }
}

/** History of one slot + exercise, newest first. */
export function history(sessions: Session[], slot: string, ex: string): { session: Session; entry: EntryLog }[] {
  return [...sessions]
    .sort((a, b) => (a.date + a.id < b.date + b.id ? 1 : -1))
    .flatMap((session) => session.entries.filter((e) => e.slot === slot && e.ex === ex && e.sets.length).map((entry) => ({ session, entry })))
}

/** Exercises where you can write added weight. */
export const LOADABLE = new Set(['weighted_pullup', 'weighted_dips', 'bulgarian', 'sl_rdl', 'chinup', 'dips_pause', 'calf_raise'])

export type AdviceKind = 'start' | 'add' | 'harder' | 'easier' | 'hold' | 'pain' | 'deload'
export interface Advice { kind: AdviceKind; text: string; target: number }

const unitOf = (ex: string) => (EX[ex].metric === 'hold' ? 'δευτερόλεπτα' : 'επαναλήψεις')

export function advise(sessions: Session[], slot: Slot, ex: string, kind: PhaseKind): Advice {
  const hist = history(sessions, slot.key, ex)
  const last = hist[0]
  const u = unitOf(ex)
  if (!last) {
    // The same exercise may have been trained in another slot, for example before a stage change.
    const other = [...sessions].sort((a, b) => (a.date + a.id < b.date + b.id ? 1 : -1)).flatMap((s) => s.entries).find((e) => e.ex === ex && e.sets.length)
    if (other) return { kind: 'start', target: slot.min, text: `Νέα θέση στο πρόγραμμα. Την τελευταία φορά σε αυτή την άσκηση έκανες ${other.sets.map((x) => x.value).join(', ')}${other.kg ? ` με ${other.kg} κιλά` : ''}. Σήμερα ξεκίνα με στόχο ${slot.min} ${u}.` }
    return { kind: 'start', target: slot.min, text: `Πρώτη φορά: ξεκίνα με στόχο ${slot.min} ${u}. Μετράει να γίνονται σωστά.` }
  }
  const values = last.entry.sets.map((x) => x.value)
  const withKg = last.entry.kg ? ` με ${last.entry.kg} κιλά` : ''
  const worst = Math.min(...values)
  if (last.entry.pain >= 4) return { kind: 'pain', target: slot.min, text: 'Την τελευταία φορά σε πόνεσε. Μην τη δυσκολέψεις: κάνε την ευκολότερη εκδοχή ή άφησέ την. Αν ο πόνος επιμένει, δες γιατρό ή φυσικοθεραπευτή.' }
  if (kind === 'deload' || kind === 'test') return { kind: 'deload', target: slot.min, text: 'Ελαφριά εβδομάδα: άνετα σετ, χωρίς ρεκόρ.' }
  // Only a full-volume session can prove that you are ready to progress.
  const sides = EX[ex].perSide ? 2 : 1
  const full = last.entry.sets.length >= slot.sets * sides
  const rirOk = slot.rir === undefined || (last.entry.rir ?? 0) >= slot.rir
  if (full && worst >= slot.max && rirOk) {
    const inLadder = typeof slot.ref === 'object' && ('track' in slot.ref || 'supportHold' in slot.ref)
    const how = 'track' in slot.ref && slot.ref.light ? 'Αυτή είναι η ελαφριά μέρα: κράτα την ίδια άσκηση, με καθαρή τεχνική.'
      : LOADABLE.has(ex) ? `Πρόσθεσε 1 με 2,5 κιλά και ξεκίνα πάλι από ${slot.min}.`
      : inLadder ? 'Κοίτα την πρόταση για το επόμενο σκαλί στην αρχική σελίδα. Ως τότε κράτα καθαρή τεχνική.'
      : `${EX[ex].harder ? `Κάνε τη λίγο πιο δύσκολη: ${EX[ex].harder}` : 'Κάνε τη λίγο πιο δύσκολη, με πιο αργή κάθοδο ή παύση.'} Ξεκίνα πάλι από ${slot.min}.`
    return { kind: 'harder', target: 'track' in slot.ref && slot.ref.light ? slot.max : slot.min, text: `Μπράβο, όλα τα σετ έφτασαν τα ${slot.max} ${u}. ${how}` }
  }
  const prev = hist[1]
  if (worst < slot.min && prev && Math.min(...prev.entry.sets.map((x) => x.value)) < slot.min) {
    return { kind: 'easier', target: slot.min, text: `Δύο φορές δεν έφτασες τα ${slot.min} ${u}. Είναι εντάξει. Κάνε μια πιο εύκολη εκδοχή.${EX[ex].easier ? ` ${EX[ex].easier}` : ''}` }
  }
  if (worst >= slot.max) return { kind: 'hold', target: slot.max, text: `Μείνε στα ${slot.max} ${u}, ώσπου να βγαίνουν όλα τα σετ με λίγη δύναμη να περισσεύει.` }
  const target = Math.min(slot.max, Math.max(slot.min, worst + 1))
  return { kind: 'add', target, text: `Την τελευταία φορά έκανες ${values.join(', ')}${withKg}. Σήμερα στόχευσε ${target} ${u} σε κάθε σετ.` }
}

/** Has the current ladder step been passed in any single session without pain above 3? */
export function stepPassed(sessions: Session[], step: Step): boolean {
  const perSide = !!EX[step.ex].perSide
  const needSets = step.passSets ?? 3, needSec = step.passSec ?? 0
  return sessions.some((s) => {
    const entries = s.entries.filter((e) => e.ex === step.ex)
    if (entries.some((e) => e.pain > 3)) return false
    const sets = entries.flatMap((e) => e.sets).filter((x) => x.value >= needSec)
    if (!perSide) return sets.length >= needSets
    return (['L', 'R'] as const).every((side) => sets.filter((x) => x.side === side).length >= needSets)
  })
}

export function bestHold(sessions: Session[], ex: string): number {
  return Math.max(0, ...sessions.flatMap((s) => s.entries.filter((e) => e.ex === ex).flatMap((e) => e.sets.map((x) => x.value))))
}

/** Advisory gate before horizontal flag work (ladder index 3). */
export function flagGate(state: AppState) {
  const sorted = [...state.tests].sort((a, b) => b.date.localeCompare(a.date))
  // Latest measured value per field (0 means "not measured that day").
  const latest = (k: 'pullups' | 'dips' | 'sidePlank') => sorted.find((t) => t[k] > 0)?.[k]
  return [
    { label: '10 έλξεις', have: latest('pullups'), need: 10 },
    { label: '15 βυθίσεις', have: latest('dips'), need: 15 },
    { label: '45 δευτερόλεπτα πλάγια σανίδα', have: latest('sidePlank'), need: 45 },
  ].map((g) => ({ ...g, ok: (g.have ?? 0) >= g.need }))
}

export function nextDay(sessions: Session[]): DayKey {
  if (!sessions.length) return 'A'
  const last = [...sessions].sort((a, b) => (a.date + a.id < b.date + b.id ? 1 : -1))[0]
  return DAY_ORDER[(DAY_ORDER.indexOf(last.day) + 1) % DAY_ORDER.length]
}

export function daysSince(sessions: Session[], today: string): number | null {
  if (!sessions.length) return null
  const last = sessions.map((s) => s.date).sort().at(-1)!
  return Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000)
}

/** General messages for the home screen. */
export function briefing(state: AppState, today: string): string[] {
  const out: string[] = []
  const gap = daysSince(state.sessions, today)
  if (gap !== null && gap >= 14) out.push(`Πέρασαν ${gap} μέρες. Σήμερα κάνε ένα σετ λιγότερο και μην κυνηγήσεις τα παλιά νούμερα.`)
  else if (gap !== null && gap >= 5) out.push(`Πέρασαν ${gap} μέρες. Συνέχισε με την επόμενη προπόνηση στη σειρά, χωρίς να στριμώξεις δύο μαζί.`)
  if (gap === 0) out.push('Έκανες ήδη προπόνηση σήμερα. Καλύτερα να ξεκουραστείς.')
  const painful = [...state.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2).flatMap((s) => s.entries).filter((e) => e.pain >= 4)
  if (painful.length) out.push(`Πρόσφατα σε πόνεσε σε: ${[...new Set(painful.map((e) => EX[e.ex].name))].join(', ')}.`)
  return out
}

/** Flat list of every set to perform, used by the guided workout. */
export interface PlanItem { slot: Slot; ex: string; sets: { n: number; side?: 'L' | 'R' }[] }
export function buildPlan(state: AppState, day: DayKey, week: number, program: StageId = state.program, started: Draft['entries'] = {}): PlanItem[] {
  const { kind } = phaseOf(week)
  const sides: ('L' | 'R')[] = state.weakSide === 'L' ? ['L', 'R'] : ['R', 'L']
  return STAGES[program].days[day].slots.map((base) => {
    const found = resolveSlot(base, state.levels)
    // An exercise with logged sets stays as it was, even if your step changed in the meantime.
    const ex = started[base.key]?.ex ?? found.ex
    const slot = { ...base, min: found.min, max: found.max }
    const n = plannedSets(slot, kind)
    const sets = Array.from({ length: n }, (_, i) => i + 1).flatMap((k) => (EX[ex].perSide ? sides.map((side) => ({ n: k, side })) : [{ n: k }]))
    return { slot, ex, sets }
  })
}

/** Rough duration in minutes: warm-up, about 40 seconds of work per set, plus the planned rest. */
export function estimateMinutes(plan: PlanItem[]): number {
  const seconds = plan.reduce((n, p) => n + p.sets.length * 40 + Math.max(0, p.sets.length - 1) * p.slot.rest + 60, 0)
  return Math.round((12 + seconds / 60) / 5) * 5
}
