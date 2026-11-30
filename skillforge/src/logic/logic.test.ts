import { describe, expect, it } from 'vitest'
import { DAYS, FLAG_LADDER, PLANCHE_LADDER, WARMUP } from '../data/program'
import { EX, EXERCISES } from '../data/exercises'
import { advise, buildPlan, flagGate, nextDay, phaseOf, plannedSets, resolveSlot, stepPassed, weekOf } from './coach'
import { initialState, parseBackup, type Session } from './state'
import { toCsv, toTsv, youtubeId } from './export'

const session = (id: string, date: string, ex: string, slot: string, values: number[], extra: object = {}): Session =>
  ({ id, date, day: 'A', week: 3, entries: [{ slot, ex, sets: values.map((value) => ({ value })), rir: 2, pain: 0, ...extra }] })
const pull = DAYS.A.slots[1]

describe('data integrity', () => {
  it('every referenced exercise exists, for every ladder position', () => {
    for (let f = 0; f < FLAG_LADDER.length; f++) for (let p = 0; p < PLANCHE_LADDER.length; p++)
      for (const d of Object.values(DAYS)) for (const s of d.slots) expect(EX[resolveSlot(s, f, p)]).toBeDefined()
  })
  it('ids are unique, videos look valid, ladders use hold exercises', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
    for (const e of EXERCISES) for (const v of e.videos) expect(v.id).toMatch(/^[\w-]{11}$/)
    for (const w of WARMUP) if (w.video) expect(w.video).toMatch(/^[\w-]{11}$/)
    for (const s of [...FLAG_LADDER, ...PLANCHE_LADDER]) expect(EX[s.ex].metric).toBe('hold')
  })
  it('every exercise has at least one video', () => { for (const e of EXERCISES) expect(e.videos.length, e.id).toBeGreaterThan(0) })
})
describe('cycle', () => {
  it('counts weeks and wraps after 13', () => {
    expect(weekOf('2026-12-01', '2026-12-01')).toEqual({ week: 1, cycle: 1 })
    expect(weekOf('2026-12-01', '2026-12-08').week).toBe(2)
    expect(weekOf('2026-12-01', '2027-03-02')).toEqual({ week: 1, cycle: 2 })
    expect(weekOf('2026-12-01', '2026-11-01').week).toBe(1)
  })
  it('adjusts volume per phase', () => {
    expect(plannedSets(pull, phaseOf(1).kind)).toBe(3)
    expect(plannedSets(pull, phaseOf(4).kind)).toBe(4)
    expect(plannedSets(pull, phaseOf(7).kind)).toBe(2)
    expect(phaseOf(13).kind).toBe('test')
  })
})
describe('coach', () => {
  it('starts at the bottom of the range', () => expect(advise([], pull, 'pullup', 'build')).toMatchObject({ kind: 'start', target: 4 }))
  it('adds one rep to the weakest set', () => expect(advise([session('1', '2026-12-01', 'pullup', 'A2', [5, 5, 4, 4])], pull, 'pullup', 'build')).toMatchObject({ kind: 'add', target: 5 }))
  it('makes it harder only after a full session at the top with enough reserve', () => {
    expect(advise([session('1', '2026-12-01', 'pullup', 'A2', [6, 6, 6, 6])], pull, 'pullup', 'build').kind).toBe('harder')
    expect(advise([session('1', '2026-12-01', 'pullup', 'A2', [6, 6, 6])], pull, 'pullup', 'build').kind).toBe('hold')
    expect(advise([session('1', '2026-12-01', 'pullup', 'A2', [6, 6, 6, 6], { rir: 0 })], pull, 'pullup', 'build').kind).toBe('hold')
  })
  it('pain beats progression', () => expect(advise([session('1', '2026-12-01', 'pullup', 'A2', [6, 6, 6, 6], { pain: 5 })], pull, 'pullup', 'build').kind).toBe('pain'))
  it('suggests an easier variation after two misses', () => {
    const h = [session('1', '2026-12-01', 'pullup', 'A2', [3, 3]), session('2', '2026-12-08', 'pullup', 'A2', [3, 2])]
    expect(advise(h, pull, 'pullup', 'build').kind).toBe('easier')
  })
  it('passes a per-side step only when both sides pass without pain', () => {
    const mk = (right: number, pain = 0): Session => ({ id: 'x', date: '2026-12-01', day: 'A', week: 3, entries: [{ slot: 'A1', ex: 'flag1', pain,
      sets: [15, 15, 15].map((value) => ({ value, side: 'L' as const })).concat([15, 15, right].map((value) => ({ value, side: 'R' as const })) as never) }] })
    expect(stepPassed([mk(15)], FLAG_LADDER[0])).toBe(true)
    expect(stepPassed([mk(12)], FLAG_LADDER[0])).toBe(false)
    expect(stepPassed([mk(15, 4)], FLAG_LADDER[0])).toBe(false)
  })
  it('rotates A to D and back', () => {
    expect(nextDay([])).toBe('A')
    expect(nextDay([{ ...session('1', '2026-12-01', 'pullup', 'A2', [4]), day: 'D' }])).toBe('A')
  })
  it('plans the weak side first', () => {
    const plan = buildPlan({ ...initialState('2026-12-01'), weakSide: 'R' }, 'A', 3)
    expect(plan[0].sets.slice(0, 2).map((s) => s.side)).toEqual(['R', 'L'])
    expect(plan[0].sets).toHaveLength(10)
  })
})
describe('flag gate', () => {
  it('uses the latest measured value of each field', () => {
    const t = (date: string, pullups: number, dips: number) => ({ date, pullups, dips, pushups: 0, pike: 0, sidePlank: 0, hollow: 0 })
    const gate = flagGate({ ...initialState('2026-12-01'), tests: [t('2026-12-01', 11, 0), t('2026-12-02', 0, 12)] })
    expect(gate.map((g) => g.have)).toEqual([11, 12, undefined])
    expect(gate.map((g) => g.ok)).toEqual([true, false, false])
  })
})
describe('backup and export', () => {
  it('round-trips a backup and rejects other files', () => {
    const s = initialState('2026-12-01')
    expect(parseBackup(JSON.stringify(s))).toEqual(s)
    expect(() => parseBackup('{"a":1}')).toThrow()
  })
  it('keeps columns aligned and neutralises spreadsheet formulas', () => {
    const data = [session('1', '2026-12-01', 'pullup', 'A2', [5, 5], { note: '=SUM(A1)\tx' })]
    const lines = toTsv(data).split('\n').map((l) => l.split('\t'))
    expect(lines[0]).toHaveLength(lines[1].length)
    expect(lines[1].at(-1)).toBe("'=SUM(A1) x")
    expect(toCsv(data).startsWith('﻿')).toBe(true)
  })
  it('reads the common YouTube link shapes', () => {
    for (const u of ['https://www.youtube.com/watch?v=Jjr2oEfHG7c', 'https://youtu.be/Jjr2oEfHG7c?t=3', 'https://youtube.com/shorts/Jjr2oEfHG7c', 'https://m.youtube.com/watch?pp=1&v=Jjr2oEfHG7c']) expect(youtubeId(u)).toBe('Jjr2oEfHG7c')
    expect(youtubeId('https://example.com')).toBeNull()
  })
})
