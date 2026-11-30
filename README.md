# SkillForge: πορεία προς human flag και maltese

Προσωπική εφαρμογή καλλισθενικής (PWA, Progressive Web App: ιστοσελίδα που εγκαθίσταται στο κινητό και δουλεύει offline).
React + TypeScript + Vite. Χωρίς server και χωρίς λογαριασμούς. Τα δεδομένα μένουν στη συσκευή.

## Τι κάνει (έκδοση 2, με οδηγό τον αρχάριο)
- Πρώτη γνωριμία 4 οθονών και μετά τρεις καρτέλες: Σήμερα, Μάθε, Η πορεία μου.
- Καθοδηγούμενη προπόνηση, ένα πράγμα ανά οθόνη: ζέσταμα → εξήγηση άσκησης → σετ → διάλειμμα → «πώς πήγε;» → σύνοψη.
- Κάθε άσκηση: βίντεο, τι είναι, γιατί την κάνεις, στήσιμο, εκτέλεση, πού τη νιώθεις, λάθη.
- Οδηγός «Μάθε»: πώς ξεκινάς να κυνηγάς skills, πώς διαβάζεις το πρόγραμμα, πόνος, λεξικό.
- Coach με κανόνες, σκάλες flag και maltese, τεστ, γραφήματα, εξαγωγή για Excel, αντίγραφο ασφαλείας.

## Δομή
| Αρχείο | Τι περιέχει |
| --- | --- |
| `src/data/types.ts` | Το σχήμα μιας άσκησης |
| `src/data/exercises.ts` | Τεχνικές οδηγίες, λάθη και βίντεο κάθε άσκησης |
| `src/data/plain.ts` | Τα απλά λόγια: τι είναι, γιατί την κάνεις, πού τη νιώθεις |
| `src/data/guide.ts` | Τα κείμενα της καρτέλας «Μάθε» |
| `src/data/program.ts` | Οι 4 προπονήσεις, το ζέσταμα, οι σκάλες skills |
| `src/logic/state.ts` | Τι αποθηκεύεται, φόρτωμα, έλεγχος αντιγράφου |
| `src/logic/coach.ts` | Οι κανόνες του coach |
| `src/logic/flow.ts` | Η σειρά των οθονών μέσα στην προπόνηση |
| `src/logic/export.ts` | Excel/CSV και ανάγνωση συνδέσμων YouTube |
| `src/logic/logic.test.ts` | Αυτόματοι έλεγχοι |
| `src/ui/store.tsx` | Κοινή κατάσταση και αυτόματη αποθήκευση |
| `src/ui/parts.tsx` | Μικρά κομμάτια που χρησιμοποιούν πολλές οθόνες |
| `src/ui/ExerciseSheet.tsx` | Η σελίδα μιας άσκησης |
| `src/ui/Video.tsx` | Βίντεο: το YouTube φορτώνει μόνο όταν πατήσεις |
| `src/ui/timer.ts` | Χρόνος, ήχος, οθόνη που δεν σβήνει |
| `src/screens/Welcome.tsx` | Η πρώτη γνωριμία |
| `src/screens/Home.tsx` | Σήμερα |
| `src/screens/Workout.tsx` | Η προπόνηση |
| `src/screens/Learn.tsx` | Μάθε και λίστα ασκήσεων |
| `src/screens/Progress.tsx`, `Skills.tsx` | Η πορεία μου: τεστ, ιστορικό, σκάλες |
| `src/screens/Settings.tsx` | Ρυθμίσεις |
| `src/App.tsx`, `src/main.tsx` | Πλοήγηση και εκκίνηση |
| `src/styles.css` | Η εμφάνιση |
| `public/` | Εικονίδια |
| `index.html`, `vite.config.ts`, `tsconfig.json` | Σελίδα εκκίνησης, build και PWA, TypeScript |
| `package.json`, `package-lock.json` | Βιβλιοθήκες και ακριβείς εκδόσεις |
| `.github/workflows/deploy.yml` | Σε κάθε push: εγκατάσταση, tests, build, δημοσίευση |
| `.gitignore` | Τι δεν ανεβαίνει |

Ροή δεδομένων: `data` → `coach.ts` φτιάχνει το πλάνο της ημέρας → `flow.ts` αποφασίζει ποια οθόνη έρχεται → `screens` τη δείχνουν → ό,τι γράφεις πάει στο `store.tsx` → localStorage.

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
3. Αποσυμπίεσε το zip, άνοιξε Git Bash μέσα στον φάκελο `skillforge` (έλεγξε με `ls` ότι φαίνεται το `package.json`) και τρέξε:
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
