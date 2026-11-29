// Prints the agent prompt for each job: node jobs.js [subject-grade ...]   (no args: list jobs)
const fs = require('fs');
const S = '/home/teo/Έγγραφα/Claude/Coding/htmlGames/tools/bank';
const BANK = '/home/teo/Έγγραφα/Claude/Coding/htmlGames/bank';
const GR = { a: 'Α΄', b: 'Β΄', g: 'Γ΄', d: 'Δ΄', e: 'Ε΄', st: 'ΣΤ΄' };
const PL = { a: 'A', b: 'B', g: 'C', d: 'D', e: 'E', st: 'ST' };
const books = (g, re) => fs.readdirSync(`${S}/txt/${g}`).filter(f => re.test(f)).map(f => `S/txt/${g}/${f}`);
const SUBJ = {
  istoria: ['Ιστορία', 'gdest', /Istoria/, 100],
  glossa: ['Γλώσσα', 'abgdest', /Glossa/, 100, 'Προτίμησε γραμματική, ορθογραφία, λεξιλόγιο (συνώνυμα, αντίθετα, οικογένειες λέξεων), είδη κειμένων. Ερωτήσεις για το περιεχόμενο ενός κειμένου μόνο αν είναι κεντρικό και θυμάται κανείς χωρίς το κείμενο.'],
  mathimatika: ['Μαθηματικά', 'abgdest', /Mathimatika/, 100],
  geografia: ['Γεωγραφία', 'est', /Geografia/, 100],
  fisiki: ['Φυσικά', 'est', /Fysika/, 100],
  thriskeftika: ['Θρησκευτικά', 'gdest', /Thriskeutika/, 100],
  koinoniki: ['Κοινωνική & Πολιτική Αγωγή', 'est', /Koinoniki/, 100],
  agglika: ['Αγγλικά', 'abgdest', /Agglika|Magic-Book/, 80],
  eikastika: ['Εικαστικά', 'abgdest', /Eikastika/, 60, 'Το βιβλίο είναι κοινό για δύο τάξεις: κάλυψε όλη την ύλη του, αλλά με γλώσσα και δυσκολία για την τάξη σου.'],
  meleti: ['Μελέτη Περιβάλλοντος', 'abgd', /Meleti/, 120],
};
const jobs = {};
for (const [s, [name, gs, re, n, note]] of Object.entries(SUBJ))
  for (const g of gs.match(/st|[abgde]/g)) jobs[`${s}-${g}`] = { s, g, name, n, note, books: books(g, re) };
for (const g of Object.keys(GR)) {
  jobs[`pliroforiki-${g}`] = { s: 'pliroforiki', g, name: 'Πληροφορική (Τ.Π.Ε.)', n: /a|b/.test(g) ? 100 : 150,
    books: fs.readdirSync(`${S}/txt/pliroforiki`).filter(f => f.startsWith(`Pliroforiki_${PL[g]}`)).map(f => `S/txt/pliroforiki/${f}`),
    note: 'Υπάρχουν δύο εκδόσεις του βιβλίου (παλιά και νέα)· πάρε υλικό και από τις δύο, χωρίς διπλές ερωτήσεις. Ερωτήσεις για έννοιες, ασφάλεια, χρήση εργαλείων, αλγοριθμική σκέψη· όχι για βήματα σε συγκεκριμένα κουμπιά προγραμμάτων.' };
  jobs[`giortes-${g}`] = { s: 'giortes', g, name: 'Γιορτές & Επέτειοι', n: { a: 60, b: 60, g: 80, d: 80, e: 100, st: 100 }[g], books: [],
    note: `ΔΕΝ υπάρχει βιβλίο για αυτό το θέμα. Κεφάλαια (ένα ανά γιορτή): 28η Οκτωβρίου, ${/a|b/.test(g) ? '' : '17 Νοεμβρίου (Πολυτεχνείο), '}Χριστούγεννα, Πρωτοχρονιά & Θεοφάνεια, ${/a|b/.test(g) ? '' : 'Τριών Ιεραρχών, '}Απόκριες & Καθαρά Δευτέρα, 25η Μαρτίου, Πάσχα, Πρωτομαγιά.
Πηγές: (α) ό,τι γράφουν τα βιβλία ΑΥΤΗΣ της τάξης: ψάξε με grep -i σε S/txt/${g}/*.txt λέξεις όπως Χριστούγεννα, κάλαντα, Πάσχα, Ανάσταση, Απόκριες, Καθαρά Δευτέρα, Πρωτομαγιά, 25η Μαρτίου, 1821, 28η Οκτωβρίου, 1940, Πολυτεχνείο, Τριών Ιεραρχών, Θεοφάνεια, και (β) γενικά γνωστά, αδιαμφισβήτητα στοιχεία (ημερομηνίες, έθιμα, φαγητά, σύμβολα, πρόσωπα που διδάσκονται στο Δημοτικό). Καμία αμφίβολη λεπτομέρεια, καμία πολιτική τοποθέτηση· στο Πολυτεχνείο μόνο τα βασικά γεγονότα, με τρόπο κατάλληλο για παιδιά.
Δυσκολία ανάλογη της τάξης: Α΄–Β΄ έθιμα, σύμβολα, πότε γιορτάζουμε· μεγαλύτερες τάξεις και ιστορικά στοιχεία. Οι λέξεις (words) να είναι ζωγραφίσιμες και έθιμα/σύμβολα των γιορτών.` };
}
const prompt = (k, j) => `Διάβασε και ακολούθησε τις οδηγίες στο ${S}/BRIEF.md (S είναι ο φάκελος εκεί).

Η εργασία σου:
- Μάθημα: ${j.name}, ${GR[j.g]} Δημοτικού. SUBJECT = "${j.s}", GRADE = "${j.g}".
${j.books.length ? '- Βιβλία:\n' + j.books.map(b => '  ' + b).join('\n') : '- Βιβλία: κανένα (δες σημείωση).'}
- BANK: ${BANK}/${k}.js (${fs.existsSync(`${BANK}/${k}.js`) ? 'υπάρχει· διάβασέ το πρώτα' : 'δεν υπάρχει ακόμα· νέο μάθημα'})
- OUT: S/gen/${k}.js
- Στόχος: ${j.n} ${fs.existsSync(`${BANK}/${k}.js`) ? 'νέες ' : ''}ερωτήσεις.${j.note ? '\n- Σημείωση: ' + j.note : ''}`;
// New 2027–28 books (Melispi, several publishers): node jobs.js --mel [job ...] | --diff [job ...]
// One main publisher per job gets full generation; the others are only diffed (by a cheap model) into S/work/melispi-diff/<job>.md.
const MAIN = { glossa: 'pedio', mathimatika: 'poukamisas', meleti: 'poukamisas', istoria: 'pedio', thriskeftika: 'stamouli',
  geografia: 'poukamisas', koinoniki: 'pedio', pliroforiki: 'pedio' };
const MAIN_BY_JOB = { 'mathimatika-e': 'pataki' };
const mel = {};
for (const g of Object.keys(GR)) {
  const dir = `${S}/txt/melispi/${g}`;
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt'))) {
    const [s, pub] = f.replace('.txt', '').split('_'), k = `${s}-${g}`;
    const main = MAIN_BY_JOB[k] || MAIN[s];
    const j = mel[k] = mel[k] || { s, g, name: (SUBJ[s] || jobs[k] || {})[0] || jobs[k]?.name, main, books: [], others: {} };
    if (pub === main) j.books.push(`S/txt/melispi/${g}/${f}`);
    else (j.others[pub] = j.others[pub] || []).push(`S/txt/melispi/${g}/${f}`);
  }
}
const DIFF = k => `${S}/work/melispi-diff/${k}.md`;
const melPrompt = (k, j) => `Διάβασε και ακολούθησε τις οδηγίες στο ${S}/BRIEF.md (S είναι ο φάκελος εκεί).

Η εργασία σου:
- Μάθημα: ${j.name}, ${GR[j.g]} Δημοτικού. SUBJECT = "${j.s}", GRADE = "${j.g}".
- ΝΕΑ βιβλία (ισχύουν από το 2027–28, εκδότης ${j.main}):
${j.books.map(b => '  ' + b).join('\n')}
- BANK: ${BANK}/${k}.js (υπάρχει· έχει ήδη ερωτήσεις από τα ΤΩΡΙΝΑ βιβλία· διάβασέ το πρώτα)
- OUT: S/gen/${k}.js
- Στόχος: 60 νέες ερωτήσεις από το νέο βιβλίο${fs.existsSync(DIFF(k)) ? ` + 10–20 ακόμα από το ${DIFF(k)} (διαφορές των άλλων εκδοτών του ίδιου μαθήματος: ενότητες και ασκήσεις που λείπουν από το κύριο βιβλίο· μόνο ό,τι γράφει εκεί)` : ''}.
- Σημείωση: η τράπεζα καλύπτει ήδη την ύλη των τωρινών βιβλίων. ΜΗΝ ξαναγράψεις ό,τι υπάρχει (ούτε με άλλα λόγια)· προτίμησε ό,τι είναι νέο ή διαφορετικό στο νέο βιβλίο. Ύλη που ταιριάζει σε υπάρχον κεφάλαιο → ίδιο id. Για ενότητες χωρίς κεφάλαιο φτιάξε νέα με id "${j.g}-mel1", "${j.g}-mel2"… (ΟΧΙ -n ή -m, αυτά είναι πιασμένα) και όνομα όπως στο νέο βιβλίο. Λέξεις: 8–15 ανά κεφάλαιο που αγγίζεις, όχι ήδη υπάρχουσες.${(SUBJ[j.s] || [])[4] ? '\n- ' + SUBJ[j.s][4] : ''}${j.s === 'pliroforiki' ? '\n- ' + jobs[k].note.split('. ').slice(1).join('. ') : ''}`;
const diffPrompt = (k, j) => `Συγκρίνεις σχολικά βιβλία. Κείμενα από PDF (σπασμένες γραμμές). Μάθημα: ${j.name}, ${GR[j.g]} Δημοτικού.
ΚΥΡΙΟ βιβλίο (εκδότης ${j.main}):
${j.books.map(b => '  ' + b.replace('S/', S + '/')).join('\n')}
ΑΛΛΟΙ εκδότες:
${Object.entries(j.others).map(([p, bs]) => `  ${p}:\n` + bs.map(b => '    ' + b.replace('S/', S + '/')).join('\n')).join('\n')}

Βρες ΜΟΝΟ τις διαφορές των άλλων σε σχέση με το κύριο: ενότητες/κεφάλαια/θέματα που έχουν οι άλλοι και ΔΕΝ έχει το κύριο, και ασκήσεις ή παραδείγματα αισθητά διαφορετικού είδους. Τρόπος: διάβασε πρώτα τα περιεχόμενα (αρχή κάθε αρχείου) όλων, σύγκρινε, και μετά άνοιξε (grep -n, sed -n) μόνο τα σημεία των διαφορών. ΜΗ διαβάσεις ολόκληρα τα βιβλία.
Γράψε με το Write το αρχείο ${DIFF(k)} (μόνο αυτό, τίποτε άλλο), έως ~120 γραμμές, μορφή:
# ${k}: διαφορές άλλων εκδοτών (κύριο: ${j.main})
## <εκδότης>
- Ενότητες που λείπουν από το κύριο: …
### <θέμα που λείπει>
<2–6 γραμμές με το περιεχόμενο όπως το λέει το βιβλίο: ορισμοί, κανόνες, γεγονότα, αριθμοί, παραδείγματα ασκήσεων — ώστε κάποιος να βγάλει ερωτήσεις πολλαπλής επιλογής χωρίς να ανοίξει το βιβλίο>
Μόνο ό,τι γράφει το βιβλίο, τίποτα από μνήμης. Αν δεν βρεις ουσιαστικές διαφορές, γράψε το. Τέλος απάντησε με μία γραμμή: πόσες διαφορές βρήκες ανά εκδότη.`;

const args = process.argv.slice(2);
if (args[0] === '--mel' || args[0] === '--diff') {
  const ks = args.length > 1 ? args.slice(1) : Object.keys(mel).sort();
  for (const k of ks) {
    const j = mel[k];
    if (args.length === 1) console.log(k, j.main, j.books.length, 'others:', Object.keys(j.others).join(',') || '-');
    else console.log((args[0] === '--mel' ? melPrompt : diffPrompt)(k, j) + '\n=====');
  }
} else if (!args.length) for (const [k, j] of Object.entries(jobs)) console.log(k, j.n, j.books.length ? j.books.map(b => b.split('/').pop().slice(0, 40)).join(' + ') : '(none)');
else for (const k of args) console.log(prompt(k, jobs[k]) + '\n=====');
