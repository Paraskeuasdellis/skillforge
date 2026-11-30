import { describe, expect, it } from 'vitest'
import { PLAIN } from '../data/plain'
import { TOPICS } from '../data/guide'
import { entryOf, logSet, newDraft, openExercise, resumeExercise, undoSet } from './flow'
import { DAY_ORDER, FLAG_LADDER, GATES, PLANCHE_LADDER, SLOTS, STAGES, STAGE_IDS, TRACKS, TRACK_IDS, WARMUP, type StageId, type TrackId } from '../data/program'
import { changeStage, moveTo, snooze, stageChecks, suggestionFor, suggestions } from './ladder'
import { EX, EXERCISES } from '../data/exercises'
import { advise, buildPlan, nextDay, phaseOf, plannedSets, resolveSlot, stepPassed, weekOf } from './coach'
import { initialState, parseBackup, type AppState, type Session } from './state'
import { toCsv, toTsv, youtubeId } from './export'

const session = (id: string, date: string, ex: string, slot: string, values: number[], extra: object = {}): Session =>
  ({ id, date, day: 'A', week: 3, entries: [{ slot, ex, sets: values.map((value) => ({ value })), rir: 2, pain: 0, ...extra }] })
const pull = SLOTS.A2

describe('data integrity', () => {
  it('every referenced exercise exists, for every step of every ladder', () => {
    for (const t of TRACK_IDS) for (const step of TRACKS[t].steps) {
      expect(EX[step.ex], step.ex).toBeDefined()
      const levels = { ...initialState().levels, [t]: step.ex }
      for (const i of STAGE_IDS) for (const d of Object.values(STAGES[i].days)) for (const slot of d.slots) {
        const r = resolveSlot(slot, levels)
        expect(EX[r.ex], `${slot.key} ${r.ex}`).toBeDefined()
        expect(r.min).toBeLessThanOrEqual(r.max)
      }
    }
  })
  it('slot keys are unique across stages and no exercise repeats inside a day', () => {
    const keys = STAGE_IDS.flatMap((i) => Object.values(STAGES[i].days).flatMap((d) => d.slots.map((x) => x.key)))
    expect(new Set(keys).size).toBe(keys.length)
    // Walk the two skill ladders, which can change what the planche and support slots show.
    for (const f of FLAG_LADDER) for (const p of PLANCHE_LADDER) for (const i of STAGE_IDS) for (const d of Object.values(STAGES[i].days)) {
      const ids = d.slots.map((x) => resolveSlot(x, { ...initialState().levels, flag: f.ex, planche: p.ex }).ex)
      expect(new Set(ids).size, `${i}${d.key} ${ids}`).toBe(ids.length)
    }
  })
  it('steps never repeat inside a ladder', () => {
    for (const t of TRACK_IDS) expect(new Set(TRACKS[t].steps.map((x) => x.ex)).size).toBe(TRACKS[t].steps.length)
  })
  it('ids are unique, videos look valid, ladders use hold exercises', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
    for (const e of EXERCISES) for (const v of e.videos) expect(v.id).toMatch(/^[\w-]{11}$/)
    for (const w of WARMUP) if (w.video) expect(w.video).toMatch(/^[\w-]{11}$/)
    for (const s of [...FLAG_LADDER, ...PLANCHE_LADDER]) expect(EX[s.ex].metric).toBe('hold')
  })
  it('every skill step has at least one video', () => { for (const x of [...FLAG_LADDER, ...PLANCHE_LADDER]) expect(EX[x.ex].videos.length, x.ex).toBeGreaterThan(0) })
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
/** One finished workout: every set at the top of its range, with strength to spare and no pain. */
function train(state: AppState, dayIndex: number, id: number, week = 3, kg = 0): AppState {
  const day = DAY_ORDER[dayIndex % 4]
  const entries = buildPlan(state, day, week).map((p) => ({
    slot: p.slot.key, ex: p.ex, rir: 3, pain: 0, ...(TRACKS.dip.steps.concat(TRACKS.pull.steps, TRACKS.legs.steps, TRACKS.hinge.steps).some((s) => s.ex === p.ex && s.loadable) ? { kg } : {}),
    sets: p.sets.map((x) => ({ value: p.slot.max, ...(x.side ? { side: x.side } : {}) })),
  }))
  return { ...state, sessions: [...state.sessions, { id: String(id), date: '2026-12-01', day, week, program: state.program, entries }] }
}

describe('ladders over months of training', () => {
  it.each(STAGE_IDS)('in stage %i every ladder the stage trains can be climbed to its top, one step at a time', (program: StageId) => {
    let state: AppState = { ...initialState('2026-12-01'), program }
    const used = new Set<TrackId>(Object.values(STAGES[program].days).flatMap((d) => d.slots).flatMap((x) => 'track' in x.ref && !x.ref.light ? [x.ref.track] : 'supportHold' in x.ref ? ['planche' as const] : []))
    const visited = Object.fromEntries(TRACK_IDS.map((t) => [t, [state.levels[t]]]))
    for (let n = 1; n <= 200; n++) {
      state = train(state, n - 1, n * 10, 3, 25)
      for (const s of suggestions(state)) {
        expect(s.kind).not.toBe('down')
        if (!s.to) { state = snooze(state, s); continue }
        state = moveTo(state, s.track, s.to, n * 10)
        visited[s.track].push(s.to)
      }
    }
    for (const t of used) {
      const steps = TRACKS[t].steps.map((x) => x.ex)
      expect(state.levels[t], `${t} stuck at ${state.levels[t]}`).toBe(steps.at(-1))
      expect(visited[t]).toEqual(steps.slice(steps.indexOf(TRACKS[t].start)))
    }
  })
  it('one good workout moves one step, and the same workout cannot move you twice', () => {
    let state = train(initialState('2026-12-01'), 0, 10)
    const s = suggestionFor(state, 'flag')!
    expect(s).toMatchObject({ kind: 'up', to: 'flag1_one_leg' })
    state = moveTo(state, 'flag', s.to!, 20)
    expect(suggestionFor(state, 'flag')).toBeNull()
    expect(buildPlan(state, 'A', 3)[0].ex).toBe('flag1_one_leg')
    expect(buildPlan(state, 'C', 3)[0].ex).toBe('flag1')
  })
  it('"not yet" hides the suggestion until a newer workout proves it again', () => {
    let state = train(initialState('2026-12-01'), 0, 10)
    state = snooze(state, suggestionFor(state, 'flag')!)
    expect(suggestionFor(state, 'flag')).toBeNull()
    expect(suggestionFor(train(state, 0, 30), 'flag')?.kind).toBe('up')
  })
  it('light weeks and light days never move you up', () => {
    expect(suggestionFor(train(initialState('2026-12-01'), 0, 10, 7), 'pull')).toBeNull()
    expect(suggestionFor(train(initialState('2026-12-01'), 2, 10), 'flag')).toBeNull()
  })
  it('suggests more weight until the threshold, then the next step', () => {
    const at = moveTo(initialState('2026-12-01'), 'pull', 'weighted_pullup', 1)
    expect(suggestionFor(train(at, 0, 10, 3, 5), 'pull')).toMatchObject({ kind: 'load' })
    expect(suggestionFor(train(at, 0, 10, 3, 15), 'pull')).toMatchObject({ kind: 'up', to: 'archer_pullup' })
  })
  it('suggests going back after pain, and after two misses but not one', () => {
    const at = moveTo(initialState('2026-12-01'), 'flag', 'flag2', 1)
    const mk = (id: string, value: number, pain = 0): Session => ({ id, date: '2026-12-01', day: 'A', week: 3, program: 1, entries: [{ slot: 'A1', ex: 'flag2', pain, sets: [{ value, side: 'L' }, { value, side: 'R' }] }] })
    expect(suggestionFor({ ...at, sessions: [mk('10', 1)] }, 'flag')).toBeNull()
    expect(suggestionFor({ ...at, sessions: [mk('10', 1), mk('20', 1)] }, 'flag')).toMatchObject({ kind: 'down', to: 'flag1_light' })
    expect(suggestionFor({ ...at, sessions: [mk('10', 8, 5)] }, 'flag')).toMatchObject({ kind: 'down' })
  })
})
describe('training stages', () => {
  it('needs sessions, tests and skill steps before the next stage', () => {
    let state = initialState('2026-12-01')
    expect(stageChecks(state, 2).every((c) => !c.ok)).toBe(true)
    state = moveTo(moveTo(state, 'flag', 'flag1_one_leg', 1), 'planche', 'support', 1)
    state.tests = [{ date: '2026-12-01', pullups: 8, dips: 12, pushups: 20, pike: 0, sidePlank: 30, hollow: 30 }]
    state.sessions = Array.from({ length: GATES[2].sessions }, (_, i) => ({ id: String(i + 1), date: '2026-12-01', day: 'A' as const, week: 3, entries: [] }))
    expect(stageChecks(state, 2).every((c) => c.ok)).toBe(true)
    expect(stageChecks(state, 3).every((c) => !c.ok)).toBe(true)
  })
  it('a stage change starts a new cycle and keeps your steps', () => {
    const state = changeStage(moveTo(initialState('2026-01-01'), 'flag', 'flag3', 1), 2, '2026-12-01')
    expect(state).toMatchObject({ program: 2, startDate: '2026-12-01' })
    expect(buildPlan(state, 'A', 3)[0]).toMatchObject({ ex: 'flag3' })
  })
})
describe('upgrade from version 2', () => {
  it('turns the two position numbers into named steps and keeps the history', () => {
    const { program, levels, since, snoozed, ...v2 } = initialState('2026-12-01')
    const old = { ...v2, flagStep: 3, plancheStep: 2, sessions: [session('1', '2026-12-01', 'pullup', 'A2', [5])] }
    const next = parseBackup(JSON.stringify(old))
    expect(next.program).toBe(1)
    expect(next.levels).toMatchObject({ flag: 'flag4', planche: 'tuck_planche', pull: 'pullup' })
    expect(next.sessions).toHaveLength(1)
    expect(next).not.toHaveProperty('flagStep')
  })
  it('replaces an unknown saved step with the first one', () => {
    const s = initialState('2026-12-01')
    expect(parseBackup(JSON.stringify({ ...s, levels: { ...s.levels, pull: 'gone' } })).levels.pull).toBe('pullup')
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
describe('guided flow', () => {
  const plan = buildPlan(initialState('2026-12-01'), 'A', 3)
  const p = plan[1] // pull-ups, 4 sets
  const base = () => openExercise(newDraft('A', '2026-12-01', 3), 1, plan.length)
  it('goes intro, set, rest, and asks questions only after the last set', () => {
    let d = resumeExercise(base(), p)
    expect(d.stage).toBe('set')
    d = logSet(d, p, 5, 1000)
    expect(d.stage).toBe('rest')
    expect(d.rest).toEqual({ until: 1000 + p.slot.rest * 1000, length: p.slot.rest })
    for (let i = 1; i < p.sets.length; i++) d = logSet(d, p, 5, 2000)
    expect(d.stage).toBe('feedback')
    expect(entryOf(d, p).sets).toHaveLength(p.sets.length)
    expect(logSet(d, p, 9, 3000).entries.A2.sets).toHaveLength(p.sets.length)
  })
  it('keeps the side of each set and can undo', () => {
    const f = plan[0]
    const d = logSet(newDraft('A', '2026-12-01', 3), f, 10, 0)
    expect(entryOf(d, f).sets[0]).toEqual({ value: 10, side: 'L' })
    expect(entryOf(undoSet(d, f), f).sets).toHaveLength(0)
  })
  it('ends in the summary after the last exercise', () => expect(openExercise(base(), plan.length, plan.length).stage).toBe('summary'))
  it('drops a half-finished workout saved by version 1', () => {
    const old = { ...initialState('2026-12-01'), draft: { day: 'A', date: '2026-12-01', week: 1, entries: {}, pos: 2, warm: [] } }
    expect(parseBackup(JSON.stringify(old)).draft).toBeNull()
  })
})
describe('beginner content', () => {
  it('every exercise has a plain explanation', () => {
    expect(Object.keys(PLAIN).sort()).toEqual(EXERCISES.map((e) => e.id).sort())
    for (const v of Object.values(PLAIN)) for (const t of Object.values(v)) expect(t.length).toBeGreaterThan(5)
  })
  it('guide topics have unique ids and content', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length)
    expect(TOPICS[0].id).toBe('start')
    for (const t of TOPICS) expect(t.blocks.length).toBeGreaterThan(0)
  })
})
