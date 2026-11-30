# SkillForge: πορεία προς human flag και maltese

Προσωπική εφαρμογή καλλισθενικής (PWA, Progressive Web App: ιστοσελίδα που εγκαθίσταται στο κινητό και δουλεύει offline).
React + TypeScript + Vite. Χωρίς server και χωρίς λογαριασμούς. Τα δεδομένα μένουν στη συσκευή.

## Τι κάνει
- Κύκλος 13 εβδομάδων: προσαρμογή (1–2), χτίσιμο, αποφόρτιση (7), αποφόρτιση και τεστ (13).
- Καθοδηγούμενη προπόνηση: ζέσταμα, καταγραφή σετ, χρονόμετρο κρατημάτων, διαλείμματα, πόνος και RIR (Repetitions In Reserve, επαναλήψεις στο ρεζερβουάρ).
- Coach με κανόνες: στόχος ημέρας, πότε δυσκολεύεις ή διευκολύνεις, μπλοκάρισμα προόδου σε πόνο 4+/10.
- Κλίμακες skills: 7 βήματα flag, 10 βήματα προς maltese.
- Αναλυτικές οδηγίες και βίντεο ανά άσκηση. Μπορείς να βάλεις δικό σου σύνδεσμο.
- Γραφήματα, τεστ, αντιγραφή σε στήλες Excel, CSV, αντίγραφο ασφαλείας.

## Δομή
| Αρχείο | Τι περιέχει |
| --- | --- |
| `src/data/types.ts` | Το σχήμα μιας άσκησης |
| `src/data/exercises.ts` | Όλες οι ασκήσεις: οδηγίες, λάθη, βίντεο |
| `src/data/program.ts` | Οι 4 μέρες, το ζέσταμα, οι κλίμακες skills |
| `src/logic/state.ts` | Τι αποθηκεύεται, φόρτωμα, έλεγχος αντιγράφου |
| `src/logic/coach.ts` | Οι κανόνες του coach, ως καθαρές συναρτήσεις (χωρίς οθόνη, άρα εύκολα ελέγξιμες) |
| `src/logic/export.ts` | Excel/CSV και ανάγνωση συνδέσμων YouTube |
| `src/logic/logic.test.ts` | Αυτόματοι έλεγχοι της λογικής |
| `src/ui/store.tsx` | Κοινή κατάσταση της εφαρμογής (React Context) και αυτόματη αποθήκευση |
| `src/ui/Video.tsx` | Βίντεο: το YouTube φορτώνει μόνο όταν πατήσεις |
| `src/ui/ExerciseSheet.tsx` | Η σελίδα μιας άσκησης |
| `src/ui/timer.ts` | Χρόνος, ήχος, οθόνη που δεν σβήνει |
| `src/screens/` | Μία οθόνη ανά αρχείο: Home, Workout, Library, Skills, Progress, Settings |
| `src/App.tsx`, `src/main.tsx` | Πλοήγηση και εκκίνηση |
| `src/styles.css` | Η εμφάνιση |
| `public/` | Εικονίδια |
| `index.html` | Η σελίδα που φορτώνει την εφαρμογή |
| `vite.config.ts` | Build και ρυθμίσεις PWA (manifest, service worker για offline) |
| `tsconfig.json` | Ρυθμίσεις TypeScript |
| `package.json`, `package-lock.json` | Βιβλιοθήκες και οι ακριβείς εκδόσεις τους |
| `.github/workflows/deploy.yml` | Σε κάθε push: εγκατάσταση, tests, build, δημοσίευση |
| `.gitignore` | Τι δεν ανεβαίνει (π.χ. `node_modules`) |

Πώς ρέουν τα δεδομένα: `data` → `logic/coach.ts` φτιάχνει το πλάνο της ημέρας → `screens` το δείχνουν → ό,τι καταγράφεις πάει στο `ui/store.tsx` → αποθήκευση στο localStorage.

## Τοπικά (Node 22)
```
npm ci        # εγκατάσταση των ακριβών εκδόσεων
npm run dev   # τρέχει στον υπολογιστή με ζωντανή ανανέωση
npm test      # έλεγχοι
npm run build # τελική έκδοση στον φάκελο dist
```

## Δημοσίευση στο GitHub Pages (Git Bash)
1. Στο github.com: **New repository**, όνομα `skillforge`, Public, χωρίς README ή άλλα αρχεία.
2. Στο νέο repo: **Settings → Pages → Source: GitHub Actions**.
3. Αποσυμπίεσε το zip, άνοιξε Git Bash μέσα στον φάκελο `skillforge` (εκεί που φαίνεται το `package.json`) και τρέξε:
```
git init                      # κάνει τον φάκελο repository
git add .                     # διαλέγει όλα τα αρχεία (εκτός όσων λέει το .gitignore)
git commit -m "SkillForge v1" # αποθηκεύει ένα στιγμιότυπο
git branch -M main            # το branch ονομάζεται main
git remote add origin https://github.com/Paraskeuasdellis/skillforge.git
git push -u origin main       # ανεβάζει
```
4. Καρτέλα **Actions**: περίμενε το πράσινο ✓. Αν απέτυχε επειδή το βήμα 2 έγινε αργότερα, πάτα **Re-run all jobs**.
5. Άνοιξε `https://paraskeuasdellis.github.io/skillforge/`.
6. iPhone (Safari): Κοινή χρήση → Προσθήκη στην οθόνη Αφετηρίας. Android (Chrome): μενού → Εγκατάσταση εφαρμογής.
   Στο iPhone, γράψε τα δεδομένα σου από το εικονίδιο και όχι από το Safari, γιατί κρατούν ξεχωριστή αποθήκευση.

## Αλλαγές αργότερα
Αλλάζεις αρχείο → `npm test` → `git add .` → `git commit -m "τι άλλαξε"` → `git push`. Η δημοσίευση γίνεται αυτόματα.

## Όρια
- Τα βίντεο επιλέχθηκαν από τίτλους και περιγραφές αναζήτησης. Δεν έχουν παρακολουθηθεί.
- Τα κριτήρια προόδου και τα χρονοδιαγράμματα είναι πρακτικοί οδηγοί, όχι επιστημονικά όρια.
- Η εφαρμογή δεν αντικαθιστά γιατρό, φυσικοθεραπευτή ή προπονητή.
