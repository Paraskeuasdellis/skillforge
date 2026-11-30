/** The order of screens in a workout, kept apart from the UI so it can be tested. */
import type { PlanItem } from './coach'
import type { Draft, EntryLog, SetLog } from './state'

export const emptyEntry = (p: PlanItem): EntryLog => ({ slot: p.slot.key, ex: p.ex, sets: [], pain: 0 })
export const entryOf = (d: Draft, p: PlanItem): EntryLog => d.entries[p.slot.key] ?? emptyEntry(p)

export function newDraft(day: Draft['day'], date: string, week: number, program: Draft['program'] = 1): Draft {
  return { day, date, week, program, entries: {}, stage: 'warm', pos: 0, warm: 0 }
}

/** Open exercise number `pos`, or the summary after the last one. */
export function openExercise(d: Draft, pos: number, count: number): Draft {
  return pos >= count ? { ...d, stage: 'summary', pos: count, rest: undefined } : { ...d, stage: 'intro', pos, rest: undefined }
}

/** Continue an exercise where it stands: next set, or the questions if all sets are done. */
export function resumeExercise(d: Draft, p: PlanItem): Draft {
  return { ...d, stage: entryOf(d, p).sets.length < p.sets.length ? 'set' : 'feedback', rest: undefined }
}

export function logSet(d: Draft, p: PlanItem, value: number, now: number): Draft {
  const entry = entryOf(d, p)
  const next = p.sets[entry.sets.length]
  if (!next) return { ...d, stage: 'feedback' }
  const set: SetLog = next.side ? { value, side: next.side } : { value }
  const entries = { ...d.entries, [p.slot.key]: { ...entry, sets: [...entry.sets, set] } }
  if (entry.sets.length + 1 >= p.sets.length) return { ...d, entries, stage: 'feedback', rest: undefined }
  return { ...d, entries, stage: 'rest', rest: { until: now + p.slot.rest * 1000, length: p.slot.rest } }
}

export function undoSet(d: Draft, p: PlanItem): Draft {
  const entry = entryOf(d, p)
  return { ...d, entries: { ...d.entries, [p.slot.key]: { ...entry, sets: entry.sets.slice(0, -1) } }, stage: 'set', rest: undefined }
}
