import type { DayKey } from '../data/program'

export interface SetLog { value: number; side?: 'L' | 'R' }
export interface EntryLog { slot: string; ex: string; sets: SetLog[]; rir?: number; pain: number; note?: string }
export interface Session { id: string; date: string; day: DayKey; week: number; entries: EntryLog[] }
export interface TestResult { date: string; pullups: number; dips: number; pushups: number; pike: number; sidePlank: number; hollow: number }
export type Stage = 'warm' | 'intro' | 'set' | 'rest' | 'feedback' | 'summary'
/** A workout in progress. `pos` is the exercise index and `warm` the warm-up step. Saved after every tap. */
export interface Draft { day: DayKey; date: string; week: number; entries: Record<string, EntryLog>; stage: Stage; pos: number; warm: number; rest?: { until: number; length: number } }

export interface AppState {
  version: 1
  startDate: string
  flagStep: number
  plancheStep: number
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

export function initialState(today = isoDate()): AppState {
  return { version: 1, startDate: today, flagStep: 0, plancheStep: 0, weakSide: 'L', sessions: [], tests: [], videoOverrides: {}, draft: null, sound: true, onboarded: false }
}

/** Your starting numbers. They were measured fatigued, inside one session, so the app asks for a fresh test. */
export const BASELINE = { pullups: '3×6', dips: '3×8', pike: '3×5', australian: '3×8', pushups: '3×6 κουρασμένος, περίπου 20 ξεκούραστος' }

export function parseBackup(text: string): AppState {
  const data = JSON.parse(text)
  const ok = data && data.version === 1 && Array.isArray(data.sessions) && Array.isArray(data.tests) && typeof data.startDate === 'string'
  if (!ok) throw new Error('Το αρχείο δεν είναι αντίγραφο ασφαλείας αυτής της εφαρμογής.')
  const next: AppState = { ...initialState(), ...data }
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
