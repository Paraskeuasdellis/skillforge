export type DayKey = 'A' | 'B' | 'C' | 'D'
/** A slot is either a fixed exercise or a place filled by your current step in a skill ladder. */
export type SlotRef = { ex: string } | { skill: 'flag' | 'flagLight' | 'planche' | 'support' }

export interface Slot {
  key: string
  ref: SlotRef
  sets: number
  min: number
  max: number
  rir?: number
  rest: number
  note?: string
}

export interface Day { key: DayKey; title: string; weekday: string; slots: Slot[] }

const s = (key: string, ref: SlotRef | string, sets: number, min: number, max: number, rest: number, rir?: number, note?: string): Slot =>
  ({ key, ref: typeof ref === 'string' ? { ex: ref } : ref, sets, min, max, rest, rir, note })

export const DAYS: Record<DayKey, Day> = {
  A: { key: 'A', title: 'Flag και δύναμη έλξης', weekday: 'Δευτέρα', slots: [
    s('A1', { skill: 'flag' }, 5, 5, 15, 150, undefined, 'Ξεκίνα από την αδύναμη πλευρά'),
    s('A2', 'pullup', 4, 4, 6, 150, 2),
    s('A3', 'negative_pullup', 2, 3, 3, 120, 2, '5 δευτερόλεπτα κάθοδος'),
    s('A4', 'australian', 3, 8, 12, 90, 2),
    s('A5', 'side_plank', 3, 20, 45, 60),
    s('A6', 'knee_raise', 3, 8, 12, 75, 2),
  ] },
  B: { key: 'B', title: 'Planche και δύναμη ώθησης', weekday: 'Τρίτη', slots: [
    s('B1', 'planche_lean', 4, 10, 20, 120),
    s('B2', 'frog', 4, 10, 20, 90),
    s('B3', 'dips', 4, 6, 10, 150, 2),
    s('B4', 'pike', 4, 5, 8, 120, 2),
    s('B5', 'pushup', 3, 8, 15, 90, 2),
    s('B6', 'hollow', 3, 20, 40, 60),
  ] },
  C: { key: 'C', title: 'Flag, όγκος έλξης, πόδια', weekday: 'Πέμπτη', slots: [
    s('C1', { skill: 'flagLight' }, 4, 5, 15, 120, undefined, 'Πιο ελαφριά από τη Δευτέρα'),
    s('C2', 'chinup', 4, 4, 8, 150, 2),
    s('C3', 'australian_pause', 3, 6, 10, 90, 2),
    s('C4', 'arch', 3, 20, 30, 60),
    s('C5', 'bulgarian', 3, 8, 12, 75, 2),
    s('C6', 'sl_rdl', 3, 10, 10, 75, 2),
  ] },
  D: { key: 'D', title: 'Ίσια χέρια, κάμψεις, πόδια', weekday: 'Παρασκευή', slots: [
    s('D1', { skill: 'planche' }, 5, 8, 15, 150, undefined, 'Αν είναι planche lean, βάλε λίγο μικρότερη κλίση από της Τρίτης'),
    s('D2', { skill: 'support' }, 4, 10, 30, 120),
    s('D3', 'pppu', 4, 4, 8, 150, 2),
    s('D4', 'dips_pause', 3, 4, 8, 120, 2),
    s('D5', 'pushup', 3, 10, 15, 90, 2, 'Αν είναι προτεραιότητα, κάν’ τες μετά την planche'),
    s('D6', 'jump_squat', 3, 8, 8, 75, 2),
    s('D7', 'calf_raise', 3, 15, 15, 60, 2),
  ] },
}
export const DAY_ORDER: DayKey[] = ['A', 'B', 'C', 'D']

export const WARMUP: { text: string; video?: string }[] = [
  { text: 'Σχοινάκι, γρήγορο περπάτημα ή jumping jacks: 3 λεπτά' },
  { text: 'Καρποί στο πάτωμα (κύκλοι, μπρος-πίσω, παλάμες και ανάποδα): 2 λεπτά', video: 'Hs33MXHcHnw' },
  { text: 'Περάσματα ώμων με λάστιχο: 2×10' },
  { text: 'Εξωτερική στροφή ώμου με λάστιχο: 2×12' },
  { text: 'Scapular pull-ups (κινούνται μόνο οι ωμοπλάτες): 2×8', video: 'mr74_9VkeOk' },
  { text: 'Scapular push-ups: 2×10', video: 'CNaQ69ybkek' },
  { text: '1–2 εύκολα σετ της πρώτης βασικής άσκησης' },
]

export interface LadderStep { ex: string; passSets: number; passSec: number; passText: string; stage?: string }

export const FLAG_LADDER: LadderStep[] = [
  { ex: 'flag1', passSets: 3, passSec: 15, passText: '3×15 δλ. ανά πλευρά, με όλο και περισσότερο βάρος στα χέρια' },
  { ex: 'flag2', passSets: 3, passSec: 10, passText: '3×10 δλ. ανά πλευρά' },
  { ex: 'flag3', passSets: 3, passSec: 5, passText: '3 κάθοδοι των 5 δλ. ανά πλευρά' },
  { ex: 'flag4', passSets: 3, passSec: 10, passText: '3×10 δλ. ανά πλευρά' },
  { ex: 'flag5', passSets: 3, passSec: 8, passText: '3×8 δλ. ανά πλευρά, και με τα δύο πόδια' },
  { ex: 'flag6', passSets: 3, passSec: 8, passText: '3×8 δλ. ανά πλευρά' },
  { ex: 'flag7', passSets: 3, passSec: 5, passText: 'Ο στόχος' },
]

export const PLANCHE_LADDER: LadderStep[] = [
  { ex: 'planche_lean', passSets: 4, passSec: 20, passText: '4×20 δλ. με καθαρή θέση', stage: 'Θεμέλια' },
  { ex: 'support', passSets: 3, passSec: 30, passText: '3×30 δλ. σταθερά', stage: 'Θεμέλια' },
  { ex: 'tuck_planche', passSets: 3, passSec: 15, passText: '3×15 δλ.', stage: 'Θεμέλια' },
  { ex: 'adv_tuck', passSets: 3, passSec: 15, passText: '3×15 δλ.', stage: 'Planche' },
  { ex: 'rto_support', passSets: 3, passSec: 30, passText: '3×30 δλ.', stage: 'Planche' },
  { ex: 'straddle_planche', passSets: 3, passSec: 5, passText: '3×5 δλ. καθαρά', stage: 'Planche' },
  { ex: 'full_planche', passSets: 3, passSec: 5, passText: '3×5 δλ. καθαρά', stage: 'Planche' },
  { ex: 'maltese_lean', passSets: 3, passSec: 15, passText: '3×15 δλ.', stage: 'Maltese' },
  { ex: 'band_maltese', passSets: 3, passSec: 8, passText: '3×8 δλ. με όλο και ελαφρύτερο λάστιχο', stage: 'Maltese' },
  { ex: 'maltese', passSets: 1, passSec: 2, passText: 'Ο στόχος', stage: 'Maltese' },
]
