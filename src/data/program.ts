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

export interface Day { key: DayKey; title: string; weekday: string; why: string; needs: string; slots: Slot[] }

const s = (key: string, ref: SlotRef | string, sets: number, min: number, max: number, rest: number, rir?: number, note?: string): Slot =>
  ({ key, ref: typeof ref === 'string' ? { ex: ref } : ref, sets, min, max, rest, rir, note })

export const DAYS: Record<DayKey, Day> = {
  A: { key: 'A', title: 'Flag και δύναμη έλξης', weekday: 'Δευτέρα', why: 'Δουλεύεις το flag όσο είσαι ξεκούραστος και μετά δυναμώνεις το τράβηγμα και τα πλαϊνά του κορμού.', needs: 'Μονόζυγο, χαμηλή μπάρα, σταθερό στύλο ή πολύζυγο', slots: [
    s('A1', { skill: 'flag' }, 5, 5, 15, 150, undefined, 'Ξεκινάς πάντα από την αδύναμη πλευρά.'),
    s('A2', 'pullup', 4, 4, 6, 150, 2),
    s('A3', 'negative_pullup', 2, 3, 3, 120, 2, 'Κάθε κατέβασμα κρατά 5 δευτερόλεπτα.'),
    s('A4', 'australian', 3, 8, 12, 90, 2),
    s('A5', 'side_plank', 3, 20, 45, 60),
    s('A6', 'knee_raise', 3, 8, 12, 75, 2),
  ] },
  B: { key: 'B', title: 'Planche και δύναμη ώθησης', weekday: 'Τρίτη', why: 'Μαθαίνεις να γέρνεις και να ισορροπείς στα χέρια, και δυναμώνεις το σπρώξιμο. Είναι η αρχή του δρόμου για maltese.', needs: 'Δίζυγο, λίγο χώρο στο πάτωμα, ένα μαξιλάρι', slots: [
    s('B1', 'planche_lean', 4, 10, 20, 120),
    s('B2', 'frog', 4, 10, 20, 90),
    s('B3', 'dips', 4, 6, 10, 150, 2),
    s('B4', 'pike', 4, 5, 8, 120, 2),
    s('B5', 'pushup', 3, 8, 15, 90, 2),
    s('B6', 'hollow', 3, 20, 40, 60),
  ] },
  C: { key: 'C', title: 'Flag, όγκος έλξης, πόδια', weekday: 'Πέμπτη', why: 'Πιο ελαφριά δουλειά στο flag, κι άλλο τράβηγμα για πλάτη και μπράτσα, και πόδια.', needs: 'Μονόζυγο, χαμηλή μπάρα, στύλο ή πολύζυγο, πάγκο', slots: [
    s('C1', { skill: 'flagLight' }, 4, 5, 15, 120, undefined, 'Πιο ελαφριά από την προπόνηση Α. Δεν φτάνεις στα όριά σου.'),
    s('C2', 'chinup', 4, 4, 8, 150, 2),
    s('C3', 'australian_pause', 3, 6, 10, 90, 2),
    s('C4', 'arch', 3, 20, 30, 60),
    s('C5', 'bulgarian', 3, 8, 12, 75, 2),
    s('C6', 'sl_rdl', 3, 10, 10, 75, 2),
  ] },
  D: { key: 'D', title: 'Ίσια χέρια, κάμψεις, πόδια', weekday: 'Παρασκευή', why: 'Δουλειά με ίσια χέρια, για να συνηθίσουν σιγά οι αγκώνες. Μετά σπρώξιμο και πόδια.', needs: 'Δίζυγο, πάτωμα, σκαλοπάτι', slots: [
    s('D1', { skill: 'planche' }, 5, 8, 15, 150, undefined, 'Αν σου βγάζει planche lean, γείρε λίγο λιγότερο απ’ ό,τι στην προπόνηση Β.'),
    s('D2', { skill: 'support' }, 4, 10, 30, 120),
    s('D3', 'pppu', 4, 4, 8, 150, 2),
    s('D4', 'dips_pause', 3, 4, 8, 120, 2),
    s('D5', 'pushup', 3, 10, 15, 90, 2, 'Αν θέλεις να βελτιωθείς ειδικά στις κάμψεις, κάν’ τες δεύτερες, μετά την πρώτη άσκηση.'),
    s('D6', 'jump_squat', 3, 8, 8, 75, 2),
    s('D7', 'calf_raise', 3, 15, 15, 60, 2),
  ] },
}
export const DAY_ORDER: DayKey[] = ['A', 'B', 'C', 'D']

export interface WarmStep { title: string; how: string; amount: string; video?: string }
export const WARMUP: WarmStep[] = [
  { title: 'Ανέβασε παλμούς', how: 'Σχοινάκι, γρήγορο περπάτημα ή jumping jacks (πηδηματάκια ανοίγοντας χέρια και πόδια). Να ζεσταθείς, όχι να λαχανιάσεις πολύ.', amount: '3 λεπτά' },
  { title: 'Ζέσταμα καρπών', how: 'Στα τέσσερα: μικροί κύκλοι, αργό γέρσιμο μπρος-πίσω, με τις παλάμες κάτω και μετά με τη ράχη του χεριού κάτω, πολύ απαλά.', amount: '2 λεπτά', video: 'Hs33MXHcHnw' },
  { title: 'Περάσματα ώμων με λάστιχο', how: 'Κράτα το λάστιχο πολύ ανοιχτά και πέρνα το με ίσια χέρια από μπροστά, πάνω από το κεφάλι, προς τα πίσω. Όσο χρειάζεται άνοιξε τα χέρια για να μην πονάει.', amount: '2 φορές από 10' },
  { title: 'Στροφή ώμου με λάστιχο', how: 'Δέσε το λάστιχο στο ύψος του αγκώνα. Με τον αγκώνα κολλημένο στα πλευρά και λυγισμένο σε ορθή γωνία, άνοιξε το χέρι προς τα έξω. Και με τα δύο χέρια.', amount: '2 φορές από 12' },
  { title: 'Scapular pull-ups', how: 'Κρεμάσου με ίσια χέρια. Χωρίς να λυγίσεις αγκώνες, κατέβασε τους ώμους ώστε το σώμα να ανέβει λίγο, και χαλάρωσε αργά.', amount: '2 φορές από 8', video: 'mr74_9VkeOk' },
  { title: 'Scapular push-ups', how: 'Σε θέση κάμψης με ίσια χέρια. Άφησε το στήθος να κατέβει λίγο ανάμεσα στους ώμους και μετά διώξε το πάτωμα μακριά. Οι αγκώνες μένουν ίσιοι.', amount: '2 φορές από 10', video: 'CNaQ69ybkek' },
  { title: 'Δοκιμαστικά σετ', how: 'Κάνε την πρώτη βασική άσκηση της ημέρας σε εύκολη μορφή, χωρίς να κουραστείς.', amount: '1–2 εύκολα σετ' },
]

export interface LadderStep { ex: string; passSets: number; passSec: number; passText: string; stage?: string }

export const FLAG_LADDER: LadderStep[] = [
  { ex: 'flag1', passSets: 3, passSec: 15, passText: '3 σετ των 15 δευτερολέπτων σε κάθε πλευρά, με όλο και περισσότερο βάρος στα χέρια' },
  { ex: 'flag2', passSets: 3, passSec: 10, passText: '3 σετ των 10 δευτερολέπτων σε κάθε πλευρά' },
  { ex: 'flag3', passSets: 3, passSec: 5, passText: '3 αργά κατεβάσματα των 5 δευτερολέπτων σε κάθε πλευρά' },
  { ex: 'flag4', passSets: 3, passSec: 10, passText: '3 σετ των 10 δευτερολέπτων σε κάθε πλευρά' },
  { ex: 'flag5', passSets: 3, passSec: 8, passText: '3 σετ των 8 δευτερολέπτων σε κάθε πλευρά, και με τα δύο πόδια' },
  { ex: 'flag6', passSets: 3, passSec: 8, passText: '3 σετ των 8 δευτερολέπτων σε κάθε πλευρά' },
  { ex: 'flag7', passSets: 3, passSec: 5, passText: 'Ο στόχος' },
]

export const PLANCHE_LADDER: LadderStep[] = [
  { ex: 'planche_lean', passSets: 4, passSec: 20, passText: '4 σετ των 20 δευτερολέπτων με καθαρή θέση', stage: 'Θεμέλια' },
  { ex: 'support', passSets: 3, passSec: 30, passText: '3 σετ των 30 δευτερολέπτων σταθερά', stage: 'Θεμέλια' },
  { ex: 'tuck_planche', passSets: 3, passSec: 15, passText: '3 σετ των 15 δευτερολέπτων', stage: 'Θεμέλια' },
  { ex: 'adv_tuck', passSets: 3, passSec: 15, passText: '3 σετ των 15 δευτερολέπτων', stage: 'Planche' },
  { ex: 'rto_support', passSets: 3, passSec: 30, passText: '3 σετ των 30 δευτερολέπτων', stage: 'Planche' },
  { ex: 'straddle_planche', passSets: 3, passSec: 5, passText: '3 σετ των 5 δευτερολέπτων καθαρά', stage: 'Planche' },
  { ex: 'full_planche', passSets: 3, passSec: 5, passText: '3 σετ των 5 δευτερολέπτων καθαρά', stage: 'Planche' },
  { ex: 'maltese_lean', passSets: 3, passSec: 15, passText: '3 σετ των 15 δευτερολέπτων', stage: 'Maltese' },
  { ex: 'band_maltese', passSets: 3, passSec: 8, passText: '3 σετ των 8 δευτερολέπτων με όλο και ελαφρύτερο λάστιχο', stage: 'Maltese' },
  { ex: 'maltese', passSets: 1, passSec: 2, passText: 'Ο στόχος', stage: 'Maltese' },
]
