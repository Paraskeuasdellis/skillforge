import { EX } from '../data/exercises'
import type { Session } from './state'

/** One row per exercise per session. Tab-separated pastes straight into Excel columns. */
export function toRows(sessions: Session[]): string[][] {
  const maxSets = Math.max(5, ...sessions.flatMap((s) => s.entries.map((e) => e.sets.length)))
  const head = ['Ημερομηνία', 'Προπόνηση', 'Εβδομάδα', 'Στάδιο', 'Άσκηση', 'Κιλά', ...Array.from({ length: maxSets }, (_, i) => `Σετ ${i + 1}`), 'RIR', 'Πόνος', 'Σημειώσεις']
  const rows = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).flatMap((s) => s.entries.filter((e) => e.sets.length).map((e) => [
    s.date, s.day, String(s.week), String(s.program ?? 1), EX[e.ex]?.name ?? e.ex, e.kg ? String(e.kg) : '',
    ...Array.from({ length: maxSets }, (_, i) => { const x = e.sets[i]; return x ? `${x.value}${x.side ? (x.side === 'L' ? ' Α' : ' Δ') : ''}` : '' }),
    e.rir === undefined ? '' : String(e.rir), String(e.pain), e.note ?? '',
  ]))
  return [head, ...rows]
}

const safe = (c: string) => (/^[=+\-@]/.test(c) ? `'${c}` : c)
export const toTsv = (sessions: Session[]) => toRows(sessions).map((r) => r.map((c) => safe(c.replace(/[\t\r\n]+/g, ' '))).join('\t')).join('\n')
export const toCsv = (sessions: Session[]) => '﻿' + toRows(sessions).map((r) => r.map((c) => `"${safe(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')

export function youtubeId(input: string): string | null {
  const m = input.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})(?![\w-])/) ?? input.trim().match(/^([\w-]{11})$/)
  return m ? m[1] : null
}
