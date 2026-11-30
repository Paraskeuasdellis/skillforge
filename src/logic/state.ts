import { TRACKS, TRACK_IDS, type DayKey, type StageId, type TrackId } from '../data/program'

export interface SetLog { value: number; side?: 'L' | 'R' }
export interface EntryLog { slot: string; ex: string; sets: SetLog[]; rir?: number; pain: number; note?: string; kg?: number }
/** `program` is the training stage (1–3). Sessions saved before version 3 do not have it and count as stage 1. `id` is the save time in milliseconds. */
export interface Session { id: string; date: string; day: DayKey; week: number; program?: StageId; entries: EntryLog[] }
export interface TestResult { date: string; pullups: number; dips: number; pushups: number; pike: number; sidePlank: number; hollow: number }
export type Stage = 'warm' | 'intro' | 'set' | 'rest' | 'feedback' | 'summary'
/** A workout in progress. `pos` is the exercise index and `warm` the warm-up step. Saved after every tap. */
export interface Draft { day: DayKey; date: string; week: number; program?: StageId; entries: Record<string, EntryLog>; stage: Stage; pos: number; warm: number; rest?: { until: number; length: number } }

export interface AppState {
  version: 1
  startDate: string
  /** The training stage you are in. */
  program: StageId
  /** Your current step in every ladder, stored as the exercise id so new steps can be added later. */
  levels: Record<TrackId, string>
  /** When you moved to that step. Only workouts saved after it can prove you are ready for the next one. */
  since: Partial<Record<TrackId, string>>
  /** Suggestions answered with "not yet": the id of the workout that triggered them. */
  snoozed: Partial<Record<TrackId, string>>
  weakSide: 'L' | 'R'
  sessions: Session[]
  tests: TestResult[]
  videoOverrides: Record<string, string>
  draft: Draft | null
  sound: boolean
  onboarded: boolean
}

export function isoDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const startLevels = () => Object.fromEntries(TRACK_IDS.map((t) => [t, TRACKS[t].start])) as Record<TrackId, string>

export function initialState(today = isoDate()): AppState {
  return { version: 1, startDate: today, program: 1, levels: startLevels(), since: {}, snoozed: {}, weakSide: 'L', sessions: [], tests: [], videoOverrides: {}, draft: null, sound: true, onboarded: false }
}

/** Your starting numbers. They were measured fatigued, inside one session, so the app asks for a fresh test. */
export const BASELINE = { pullups: '3×6', dips: '3×8', pike: '3×5', australian: '3×8', pushups: '3×6 κουρασμένος, περίπου 20 ξεκούραστος' }

/** Versions 1 and 2 saved a position number in the two skill ladders. */
const V2_FLAG = ['flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6', 'flag7']
const V2_PLANCHE = ['planche_lean', 'support', 'tuck_planche', 'adv_tuck', 'rto_support', 'straddle_planche', 'full_planche', 'maltese_lean', 'band_maltese', 'maltese']

export function parseBackup(text: string): AppState {
  const data = JSON.parse(text)
  const ok = data && data.version === 1 && Array.isArray(data.sessions) && Array.isArray(data.tests) && typeof data.startDate === 'string'
  if (!ok) throw new Error('Το αρχείο δεν είναι αντίγραφο ασφαλείας αυτής της εφαρμογής.')
  const { flagStep, plancheStep, ...rest } = data
  const next: AppState = { ...initialState(), ...rest }
  const saved: Partial<Record<TrackId, string>> = data.levels ?? { flag: V2_FLAG[flagStep ?? 0], planche: V2_PLANCHE[plancheStep ?? 0] }
  next.levels = startLevels()
  for (const t of TRACK_IDS) if (TRACKS[t].steps.some((x) => x.ex === saved[t])) next.levels[t] = saved[t]!
  // A half-finished workout saved by version 1 has a different shape and cannot be resumed.
  if (next.draft && !next.draft.stage) next.draft = null
  return next
}

const KEY = 'skillforge-v1'
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return parseBackup(raw)
  } catch { /* unreadable storage: keep a copy before starting clean */
    try { localStorage.setItem(KEY + '-corrupt', localStorage.getItem(KEY) ?? '') } catch { /* ignore */ }
  }
  return initialState()
}
export function saveState(s: AppState): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true } catch { return false }
}
