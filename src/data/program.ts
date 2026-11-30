/** Το πρόγραμμα: σκάλες (tracks), τρία στάδια προπόνησης και ζέσταμα. Εδώ αλλάζεις πρόγραμμα. */
export type DayKey = 'A' | 'B' | 'C' | 'D'
export type StageId = 1 | 2 | 3
export type TrackId = 'flag' | 'planche' | 'pull' | 'row' | 'lever' | 'dip' | 'pushup' | 'pike' | 'balance' | 'legraise' | 'hollow' | 'sideplank' | 'legs' | 'hinge'

export interface Step {
  ex: string
  /** Εύρος που αντικαθιστά αυτό της θέσης του προγράμματος. */
  min?: number; max?: number
  /** Στόχος περάσματος για τα skills. */
  passSets?: number; passSec?: number; passNote?: string
  /** Σκαλί στήριξης: δουλεύεται στη θέση «στήριγμα» και όχι στη θέση planche. */
  support?: boolean
  /** Σκαλί με κιλά. Το επόμενο σκαλί προτείνεται από αυτά τα κιλά και πάνω. */
  loadable?: boolean; promoteAtKg?: number
  group?: string
}
export interface Track { id: TrackId; title: string; kind: 'skill' | 'basic'; start: string; steps: Step[] }

const hold = (ex: string, passSets: number, passSec: number, extra: Partial<Step> = {}): Step =>
  ({ ex, passSets, passSec, min: Math.max(2, Math.round(passSec / 3)), max: passSec, ...extra })
const basic = (id: TrackId, title: string, start: string, steps: (string | Step)[]): Track =>
  ({ id, title, kind: 'basic', start, steps: steps.map((x) => (typeof x === 'string' ? { ex: x } : x)) })

export const FLAG_LADDER: Step[] = [
  hold('flag1', 3, 15, { passNote: 'με όλο και λιγότερο βάρος στα πόδια', group: 'Μαθαίνω τη λαβή' }),
  hold('flag1_one_leg', 3, 12, { group: 'Μαθαίνω τη λαβή' }),
  hold('flag1_light', 3, 6, { group: 'Μαθαίνω τη λαβή' }),
  hold('flag2', 3, 10, { group: 'Στον αέρα' }),
  hold('flag3', 3, 6, { group: 'Στον αέρα' }),
  hold('flag4_band', 3, 12, { group: 'Οριζόντια' }),
  hold('flag4', 3, 10, { group: 'Οριζόντια' }),
  hold('flag_adv_tuck', 3, 10, { group: 'Οριζόντια' }),
  hold('flag5', 3, 8, { passNote: 'και με τα δύο πόδια', group: 'Μακραίνω το σώμα' }),
  hold('flag6_band', 3, 10, { group: 'Μακραίνω το σώμα' }),
  hold('flag6', 3, 8, { group: 'Μακραίνω το σώμα' }),
  hold('flag7_negative', 3, 6, { group: 'Full flag' }),
  hold('flag7', 3, 8, { group: 'Full flag' }),
]
export const PLANCHE_LADDER: Step[] = [
  hold('planche_lean', 4, 20, { group: 'Θεμέλια' }),
  hold('support', 3, 30, { support: true, group: 'Θεμέλια' }),
  hold('planche_lean_feet', 3, 20, { group: 'Θεμέλια' }),
  hold('band_tuck_planche', 3, 15, { group: 'Θεμέλια' }),
  hold('tuck_planche', 3, 15, { group: 'Θεμέλια' }),
  hold('adv_tuck', 3, 15, { group: 'Planche' }),
  hold('rto_support', 3, 30, { support: true, group: 'Planche' }),
  hold('band_straddle_planche', 3, 12, { group: 'Planche' }),
  hold('straddle_planche', 3, 8, { group: 'Planche' }),
  hold('full_planche', 3, 8, { group: 'Planche' }),
  hold('maltese_lean', 3, 15, { group: 'Maltese' }),
  hold('band_maltese', 3, 8, { passNote: 'με όλο και πιο λεπτό λάστιχο', group: 'Maltese' }),
  hold('maltese', 1, 3, { group: 'Maltese' }),
]

export const TRACKS: Record<TrackId, Track> = {
  flag: { id: 'flag', title: 'Human flag', kind: 'skill', start: 'flag1', steps: FLAG_LADDER },
  planche: { id: 'planche', title: 'Planche προς maltese', kind: 'skill', start: 'planche_lean', steps: PLANCHE_LADDER },
  pull: basic('pull', 'Έλξεις', 'pullup', ['band_pullup', 'pullup', 'pause_pullup', { ex: 'weighted_pullup', loadable: true, promoteAtKg: 15, min: 3, max: 6 }, { ex: 'archer_pullup', min: 3, max: 6 }]),
  row: basic('row', 'Οριζόντιες έλξεις', 'australian', ['australian_bent', 'australian', 'australian_high', { ex: 'archer_row', min: 4, max: 8 }]),
  lever: basic('lever', 'Front lever', 'tuck_front_lever', [{ ex: 'tuck_front_lever', min: 5, max: 15 }, { ex: 'adv_tuck_front_lever', min: 4, max: 12 }]),
  dip: basic('dip', 'Βυθίσεις', 'dips', ['band_dip', 'dips', { ex: 'weighted_dips', loadable: true, promoteAtKg: 20 }, 'ring_dips']),
  pushup: basic('pushup', 'Κάμψεις', 'pushup', ['incline_pushup', 'pushup', 'decline_pushup', 'ring_pushup', { ex: 'archer_pushup', min: 4, max: 8 }]),
  pike: basic('pike', 'Σπρώξιμο προς τα πάνω', 'pike', ['pike_high_hands', 'pike', 'pike_elevated', { ex: 'wall_hspu_negative', min: 3, max: 5 }, { ex: 'wall_hspu', min: 3, max: 8 }]),
  balance: basic('balance', 'Ισορροπία και κατακόρυφος', 'frog', [{ ex: 'frog', min: 8, max: 30 }, { ex: 'hs_incline', min: 10, max: 30 }, { ex: 'wall_handstand', min: 10, max: 45 }, { ex: 'wall_taps', min: 10, max: 30 }]),
  legraise: basic('legraise', 'Κοιλιά στη μπάρα', 'knee_raise', ['knee_raise', 'leg_raise', { ex: 'toes_to_bar', min: 4, max: 10 }]),
  hollow: basic('hollow', 'Hollow', 'hollow', ['hollow_tuck', 'hollow', 'hollow_rocks']),
  sideplank: basic('sideplank', 'Πλάγια σανίδα', 'side_plank', ['side_plank_knees', 'side_plank', 'side_plank_star']),
  legs: basic('legs', 'Bulgarian split squat', 'bulgarian', [{ ex: 'bulgarian', loadable: true }]),
  hinge: basic('hinge', 'Μονοποδική ρουμανική άρση', 'sl_rdl', [{ ex: 'sl_rdl', loadable: true, min: 8, max: 12 }]),
}
export const TRACK_IDS = Object.keys(TRACKS) as TrackId[]

/** A slot is a fixed exercise, your current step in a ladder, or the support hold that matches your planche step. */
export type SlotRef = { ex: string } | { track: TrackId; light?: boolean } | { supportHold: true }
export interface Slot { key: string; ref: SlotRef; sets: number; min: number; max: number; rir?: number; rest: number; note?: string }
export interface Day { key: DayKey; title: string; weekday: string; why: string; needs: string; slots: Slot[] }

type Ref = SlotRef | string
const s = (key: string, ref: Ref, sets: number, min: number, max: number, rest: number, rir?: number, note?: string): Slot =>
  ({ key, ref: typeof ref === 'string' ? { ex: ref } : ref, sets, min, max, rest, rir, note })
const t = (track: TrackId): SlotRef => ({ track })
const light = (track: TrackId): SlotRef => ({ track, light: true })
const SUPPORT: SlotRef = { supportHold: true }
const day = (key: DayKey, weekday: string, title: string, why: string, needs: string, slots: Slot[]): Day => ({ key, weekday, title, why, needs, slots })

const WEAK = 'Ξεκινάς πάντα από την αδύναμη πλευρά.'
const LIGHT = 'Ένα σκαλί πιο εύκολο από το τωρινό σου. Δεν φτάνεις στα όριά σου.'

export interface Stage { id: StageId; title: string; goal: string; changes: string[]; gear: string; days: Record<DayKey, Day> }

export const STAGES: Record<StageId, Stage> = {
  1: { id: 1, title: 'Θεμέλια', goal: 'Μαθαίνεις τις κινήσεις και χτίζεις βασική δύναμη.', gear: 'Μονόζυγο, δίζυγο, χαμηλή μπάρα, λάστιχα, στύλος ή πολύζυγο',
    changes: ['Μέτριος αριθμός σετ.', 'Πρώτα σκαλιά flag και planche.', 'Ισορροπία στα χέρια.'], days: {
    A: day('A', 'Δευτέρα', 'Flag και δύναμη έλξης', 'Δουλεύεις το flag όσο είσαι ξεκούραστος και μετά δυναμώνεις το τράβηγμα και τα πλαϊνά του κορμού.', 'Μονόζυγο, χαμηλή μπάρα, σταθερό στύλο ή πολύζυγο', [
      s('A1', t('flag'), 5, 5, 15, 150, undefined, WEAK), s('A2', t('pull'), 4, 4, 6, 150, 2), s('A3', 'negative_pullup', 2, 3, 3, 120, 2, 'Κάθε κατέβασμα κρατά 5 δευτερόλεπτα.'),
      s('A4', t('row'), 3, 8, 12, 90, 2), s('A5', t('sideplank'), 3, 20, 45, 60), s('A6', t('legraise'), 3, 8, 12, 75, 2)]),
    B: day('B', 'Τρίτη', 'Planche και δύναμη ώθησης', 'Μαθαίνεις να γέρνεις και να ισορροπείς στα χέρια, και δυναμώνεις το σπρώξιμο. Είναι η αρχή του δρόμου για maltese.', 'Δίζυγο, λίγο χώρο στο πάτωμα, ένα μαξιλάρι (και τοίχο στα πιο πάνω σκαλιά ισορροπίας)', [
      s('B1', light('planche'), 4, 10, 20, 120, undefined, LIGHT), s('B2', t('balance'), 4, 10, 20, 90), s('B3', t('dip'), 4, 6, 10, 150, 2),
      s('B4', t('pike'), 4, 5, 8, 120, 2), s('B5', t('pushup'), 3, 8, 15, 90, 2), s('B6', t('hollow'), 3, 20, 40, 60)]),
    C: day('C', 'Πέμπτη', 'Flag, όγκος έλξης, πόδια', 'Πιο ελαφριά δουλειά στο flag, κι άλλο τράβηγμα για πλάτη και μπράτσα, και πόδια.', 'Μονόζυγο, χαμηλή μπάρα, στύλο ή πολύζυγο, πάγκο', [
      s('C1', light('flag'), 4, 5, 15, 120, undefined, LIGHT), s('C2', 'chinup', 4, 4, 8, 150, 2), s('C3', 'australian_pause', 3, 6, 10, 90, 2),
      s('C4', 'arch', 3, 20, 30, 60), s('C5', t('legs'), 3, 8, 12, 75, 2), s('C6', t('hinge'), 3, 8, 12, 75, 2)]),
    D: day('D', 'Παρασκευή', 'Ίσια χέρια, κάμψεις, πόδια', 'Δουλειά με ίσια χέρια, για να συνηθίσουν σιγά οι αγκώνες. Μετά σπρώξιμο και πόδια.', 'Δίζυγο, πάτωμα, σκαλοπάτι', [
      s('D1', t('planche'), 5, 8, 15, 150), s('D2', SUPPORT, 4, 10, 30, 120), s('D3', 'pppu', 4, 4, 8, 150, 2), s('D4', 'dips_pause', 3, 4, 8, 120, 2),
      s('D5', t('pushup'), 3, 10, 15, 90, 2, 'Αν θέλεις να βελτιωθείς ειδικά στις κάμψεις, κάν’ τες δεύτερες, μετά την πρώτη άσκηση.'), s('D6', 'jump_squat', 3, 8, 8, 75, 2), s('D7', 'calf_raise', 3, 15, 15, 60, 2)]),
  } },
  2: { id: 2, title: 'Δύναμη', goal: 'Πιο βαριά σετ, περισσότερος χρόνος στα skills και νέες κινήσεις.', gear: 'Όσα στο στάδιο 1, και τοίχος. Βάρη όταν φτάσεις στις ασκήσεις με κιλά',
    changes: ['Περισσότερα και πιο βαριά σετ με λιγότερες επαναλήψεις.', 'Νέα: εκρηκτικές έλξεις και front lever.', 'Η planche δουλεύεται στο κανονικό σκαλί και τις δύο μέρες.'], days: {
    A: day('A', 'Δευτέρα', 'Flag και βαριά έλξη', 'Περισσότερα σετ στο flag, βαριές και εκρηκτικές έλξεις και αρχή στο front lever.', 'Μονόζυγο, στύλο ή πολύζυγο, πάτωμα', [
      s('2A1', t('flag'), 6, 5, 15, 150, undefined, WEAK), s('2A2', t('pull'), 5, 3, 6, 180, 2), s('2A3', 'high_pullup', 4, 3, 5, 150, 2),
      s('2A4', t('lever'), 4, 5, 15, 120), s('2A5', t('sideplank'), 3, 20, 45, 60), s('2A6', t('legraise'), 4, 6, 10, 90, 2)]),
    B: day('B', 'Τρίτη', 'Planche και όρθιο σπρώξιμο', 'Planche στο τωρινό σου σκαλί, κατακόρυφος και βαρύ σπρώξιμο.', 'Δίζυγο, τοίχο, μαξιλάρι', [
      s('2B1', t('planche'), 5, 8, 15, 150), s('2B2', t('balance'), 5, 10, 30, 90), s('2B3', t('dip'), 5, 4, 8, 180, 2),
      s('2B4', t('pike'), 5, 4, 8, 150, 2), s('2B5', t('pushup'), 3, 8, 15, 90, 2), s('2B6', t('hollow'), 3, 20, 45, 60)]),
    C: day('C', 'Πέμπτη', 'Flag, όγκος πλάτης, πόδια', 'Ελαφρύτερο flag με αρκετά σετ, όγκος στην πλάτη και πόδια με βάρος.', 'Μονόζυγο, χαμηλή μπάρα, στύλο, πάγκο', [
      s('2C1', light('flag'), 5, 5, 15, 120, undefined, LIGHT), s('2C2', t('row'), 4, 6, 10, 120, 2), s('2C3', 'chinup', 4, 4, 8, 150, 2),
      s('2C4', 'arch', 3, 20, 40, 60), s('2C5', t('legs'), 4, 8, 12, 90, 2), s('2C6', t('hinge'), 4, 8, 12, 90, 2)]),
    D: day('D', 'Παρασκευή', 'Δύναμη με ίσια χέρια', 'Η πιο σημαντική μέρα για τον δρόμο προς maltese: ίσια χέρια και κλίση μπροστά.', 'Δίζυγο ή κρίκους, πάτωμα', [
      s('2D1', t('planche'), 5, 8, 15, 180), s('2D2', SUPPORT, 4, 15, 30, 120), s('2D3', 'pppu', 5, 4, 8, 150, 2),
      s('2D4', 'dips_pause', 4, 4, 8, 120, 2), s('2D5', t('lever'), 3, 5, 15, 120), s('2D6', 'calf_raise', 3, 15, 15, 60, 2)]),
  } },
  3: { id: 3, title: 'Προχωρημένο', goal: 'Δύναμη ειδικά για full flag, planche και αργότερα maltese.', gear: 'Όσα στο στάδιο 2, κρίκοι και parallettes. Εδώ αξίζει να έχεις έμπειρο προπονητή.',
    changes: ['Νέα: flag raises, tuck planche push-ups, κρίκοι και ring flys.', 'Μεγαλύτερα διαλείμματα, γιατί τα σετ είναι πολύ απαιτητικά.'], days: {
    A: day('A', 'Δευτέρα', 'Flag με κίνηση και βαριά έλξη', 'Κράτημα και κίνηση στο flag, μαζί με την πιο βαριά σου έλξη.', 'Μονόζυγο, στύλο ή πολύζυγο', [
      s('3A1', t('flag'), 6, 5, 15, 180, undefined, WEAK), s('3A2', 'flag_raise', 3, 3, 6, 150, 2), s('3A3', t('pull'), 5, 3, 5, 180, 2),
      s('3A4', t('lever'), 4, 5, 15, 150), s('3A5', t('legraise'), 4, 6, 10, 90, 2)]),
    B: day('B', 'Τρίτη', 'Planche και δύναμη ώθησης', 'Κράτημα planche και κάμψεις στη θέση της, μετά κατακόρυφος και βυθίσεις.', 'Parallettes, τοίχο, δίζυγο, κρίκους', [
      s('3B1', t('planche'), 6, 8, 15, 180), s('3B2', 'tuck_planche_pushup', 4, 3, 6, 180, 2, 'Με λάστιχο, αν χρειάζεται.'), s('3B3', t('pike'), 5, 3, 8, 180, 2),
      s('3B4', t('dip'), 4, 4, 8, 180, 2), s('3B5', t('balance'), 4, 10, 30, 90), s('3B6', t('hollow'), 3, 25, 45, 60)]),
    C: day('C', 'Πέμπτη', 'Ελαφρύ flag, πλάτη, πόδια', 'Μέρα όγκου με χαμηλότερη ένταση στο flag.', 'Μονόζυγο, χαμηλή μπάρα, στύλο, πάγκο', [
      s('3C1', light('flag'), 5, 5, 15, 150, undefined, LIGHT), s('3C2', 'high_pullup', 4, 3, 5, 150, 2), s('3C3', t('row'), 4, 6, 10, 120, 2),
      s('3C4', t('sideplank'), 3, 20, 45, 60), s('3C5', t('legs'), 4, 8, 12, 90, 2), s('3C6', t('hinge'), 3, 8, 12, 90, 2)]),
    D: day('D', 'Παρασκευή', 'Κρίκοι και δρόμος προς maltese', 'Ελαφρύτερη planche και δουλειά που δυναμώνει σιγά το άνοιγμα των χεριών.', 'Κρίκους, πάτωμα, σκαλοπάτι', [
      s('3D1', light('planche'), 4, 8, 15, 180, undefined, LIGHT), s('3D2', 'ring_fly', 4, 4, 8, 180, 3, 'Ξεκίνα σχεδόν όρθιος. Αυτή η άσκηση ανεβαίνει πολύ αργά.'), s('3D3', SUPPORT, 4, 15, 30, 150),
      s('3D4', 'pppu', 4, 4, 8, 150, 2), s('3D5', 'ring_pushup', 3, 6, 12, 120, 2), s('3D6', 'calf_raise', 3, 15, 15, 60, 2)]),
  } },
}
export const STAGE_IDS: StageId[] = [1, 2, 3]
export const DAY_ORDER: DayKey[] = ['A', 'B', 'C', 'D']
export const WEEKDAYS: Record<DayKey, string> = { A: 'Δευτέρα', B: 'Τρίτη', C: 'Πέμπτη', D: 'Παρασκευή' }
export const SLOTS: Record<string, Slot> = Object.fromEntries(STAGE_IDS.flatMap((i) => Object.values(STAGES[i].days).flatMap((d) => d.slots)).map((x) => [x.key, x]))

/** Κριτήρια για να περάσεις στο επόμενο στάδιο. Πρακτικοί οδηγοί. */
export interface Gate { sessions: number; tests: { key: 'pullups' | 'dips' | 'pushups' | 'sidePlank' | 'hollow'; label: string; need: number }[]; skills: { track: TrackId; ex: string }[] }
export const GATES: Record<2 | 3, Gate> = {
  2: { sessions: 24, tests: [{ key: 'pullups', label: 'Έλξεις', need: 8 }, { key: 'dips', label: 'Βυθίσεις', need: 12 }, { key: 'pushups', label: 'Κάμψεις', need: 20 }, { key: 'sidePlank', label: 'Πλάγια σανίδα, δευτερόλεπτα', need: 30 }, { key: 'hollow', label: 'Hollow, δευτερόλεπτα', need: 30 }],
    skills: [{ track: 'planche', ex: 'support' }, { track: 'flag', ex: 'flag1_one_leg' }] },
  3: { sessions: 32, tests: [{ key: 'pullups', label: 'Έλξεις', need: 12 }, { key: 'dips', label: 'Βυθίσεις', need: 20 }, { key: 'pushups', label: 'Κάμψεις', need: 30 }, { key: 'sidePlank', label: 'Πλάγια σανίδα, δευτερόλεπτα', need: 45 }, { key: 'hollow', label: 'Hollow, δευτερόλεπτα', need: 45 }],
    skills: [{ track: 'planche', ex: 'adv_tuck' }, { track: 'flag', ex: 'flag4' }] },
}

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
