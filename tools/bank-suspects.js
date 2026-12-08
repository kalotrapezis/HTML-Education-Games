// Γρήγορος «ταξινομητής» λαθών για την τράπεζα: κάθε ερώτηση παίρνει βαθμό 0–1 (πόσο πιθανό είναι να είναι χαλασμένη)
// από ελέγχους που υπολογίζονται, ώστε άνθρωπος ή μοντέλο να κοιτάξει μόνο τις ύποπτες.
//   node tools/bank-suspects.js            → tools/bank-suspects.md (ταξινομημένες, με την αιτία) + σύνοψη στην κονσόλα
//   node tools/bank-suspects.js 0.5        → μόνο όσες έχουν βαθμό ≥ 0.5
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIN = +process.argv[2] || 0.3;

const plain = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ς/g, 'σ').trim();
// ελληνική γραφή αριθμών: 12.543 = δώδεκα χιλιάδες, 3,5 = τρία και μισό
const num = s => {
  const m = String(s).replace(/\s/g, '').match(/^[-−]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$|^[-−]?\d+(?:,\d+)?$/);
  return m ? +m[0].replace(/−/, '-').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.') : null;
};
const numParts = s => {  // αριθμός + μονάδα μιας απάντησης όπως «24 €», «15 cm», «3,5 μ.» (χωρίς άλλο αριθμό μετά)
  const m = String(s).match(/^\s*([-−]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|[-−]?\d+(?:,\d+)?)(?!\s*[\/:,])\s*([^\d]{0,12})$/);
  return m ? { v: num(m[1]), u: plain(m[2]) } : null;
};
const numIn = s => { const p = numParts(s); return p ? p.v : null; };

// πράξη μέσα στην ερώτηση: «48 ÷ 6 =», «12 + 7 × 2 = ;» — όχι όταν λείπει αριθμός (□, _, …)
const OPS = /((?:\(\s*)*[-−]?\d[\d.,]*(?:\s*\)*\s*[+\-−×x*÷:\/]\s*(?:\(\s*)*\d[\d.,]*\s*\)*)+)\s*=\s*(;|\?|…|_+|$)(.*)$/;
function evalExpr(e) {
  const toks = e.replace(/−/g, '-').match(/\d[\d.,]*|[+\-×x*÷:\/()]/g);
  if (!toks) return null;
  const js = toks.map(t => /\d/.test(t) ? num(t) : { '×': '*', x: '*', '*': '*', '÷': '/', ':': '/', '/': '/', '+': '+', '-': '-', '(': '(', ')': ')' }[t]);
  if (js.some(v => v === null || v === undefined)) return null;
  try { const v = Function('return (' + js.join(' ') + ')')(); return Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : null; } catch (e) { return null; }
}

// μόνο εκεί που η απάντηση ΠΡΕΠΕΙ να έχει την ίδια ρίζα (όχι χρόνοι ή βαθμοί: «βλέπω → είδα», «καλός → άριστος»)
const WORD_ASK = /(ιδια οικογενεια|οικογενεια λεξεων|ιδια ριζα|προερχεται απο|βγαινει απο|υποκοριστικ)/;
function check(q, file = 'glossa') {
  const why = [], add = (p, r) => why.push([p, r]);
  const A = q.answers || [], c = q.correct, Q = q.q || '', P = plain(Q);
  if (!(c >= 0 && c < A.length)) { add(1, 'δεν υπάρχει σωστή απάντηση (correct εκτός ορίων)'); return why; }
  const ok = A[c], pa = A.map(plain);
  // ίδιες επιλογές
  const seen = {}; A.forEach((a, i) => { const k = a.trim().toLowerCase().replace(/\s+/g, ' '); if (seen[k] !== undefined) add(.85, `δύο ίδιες επιλογές: «${a}»`); seen[k] = i; });  // με τόνους: «σχολειο»/«σχολείο» είναι σκόπιμα διαφορετικά
  const nums = A.map(numIn);
  const parts = A.map(numParts);  // ίδιος αριθμός ΚΑΙ ίδια μονάδα με άλλη γραφή («0,5» / «0,50»)
  parts.forEach((x, i) => parts.forEach((y, j) => { if (i < j && x && y && x.v === y.v && x.u === y.u && pa[i] !== pa[j]) add(.6, `δύο επιλογές με την ίδια τιμή: «${A[i]}» / «${A[j]}»`); }));
  // ίδια τιμή σε άλλη μορφή: 3/10 = 30/100 = 0,3 (δύο σωστές απαντήσεις)
  const val = a => { const t = String(a).replace(/\s/g, ''); let m;
    if ((m = t.match(/^(\d+)\/(\d+)$/))) return +m[2] ? +m[1] / +m[2] : null;
    if ((m = t.match(/^(\d+)(?:,(\d+))?%$/))) return num(m[0].slice(0, -1)) / 100;
    return /^\d+(,\d+)?$/.test(t) ? num(t) : null; };
  const vals = A.map(val);
  if (vals.filter(v => v !== null).length >= 2 && A.some(a => /\/|%/.test(a)))
    vals.forEach((v, i) => vals.forEach((w, j) => {
      if (!(i < j && v !== null && w !== null && Math.abs(v - w) < 1e-9 && pa[i] !== pa[j])) return;
      if (i === c || j === c) add(.95, `δύο σωστές: η «${A[i === c ? j : i]}» είναι ίση με τη σωστή «${ok}»`);
      else add(.25, `δύο λάθος επιλογές ίσες μεταξύ τους: «${A[i]}» = «${A[j]}»`);
    }));
  // πράξη: υπολογίζουμε και συγκρίνουμε με τη σωστή
  const m = Q.match(OPS);
  if (m && m[3].trim().length < 3 && !/[□_…?]\s*[+\-−×x*÷:\/]|[+\-−×x*÷:\/]\s*[□_…]/.test(Q)) {
    const v = evalExpr(m[1]);
    if (v !== null && nums[c] !== null && Math.abs(nums[c] - v) > 1e-6) {
      const other = nums.findIndex((w, i) => i !== c && w !== null && Math.abs(w - v) < 1e-6);
      if (other >= 0) add(.95, `η πράξη ${m[1].trim()} κάνει ${v}: σωστή είναι η «${A[other]}», όχι η «${ok}»`);
      else if (!/(περιπου|στρογγυλ|υπολοιπο|πηλικο)/.test(P)) add(.5, `η πράξη ${m[1].trim()} κάνει ${v}, η σωστή λέει «${ok}»`);
    }
  }
  // προβλήματα (Μαθηματικά): απλές πράξεις με τους αριθμούς της ερώτησης· αν βγάζουν άλλη επιλογή κι όχι τη σωστή → ύποπτη
  if (/^mathimatika/.test(file) && !m && nums[c] !== null) {
    const ns = (Q.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g) || []).map(num).filter(v => v !== null).slice(0, 4);
    if (ns.length >= 2) {
      const R = new Set(), op = (x, y) => [x + y, x - y, y - x, x * y, y ? x / y : NaN, x ? y / x : NaN];
      const K = [2, 100, 180, 360, 1000, 60];  // συνηθισμένο δεύτερο βήμα: περίμετρος ×2, ποσοστά ÷100, γωνίες τριγώνου 180−…, λίτρα/ml, ώρες/λεπτά
      ns.forEach((x, i) => ns.forEach((y, j) => { if (i < j) op(x, y).forEach(r => { R.add(r); ns.forEach((z, k) => { if (k !== i && k !== j) op(r, z).forEach(t => R.add(t)); }); K.forEach(z => op(r, z).forEach(t => R.add(t))); }); }));
      ns.forEach(x => K.forEach(z => op(x, z).forEach(t => R.add(t))));
      const hit = v => v !== null && [...R].some(r => Math.abs(r - v) < 1e-6);
      const other = nums.findIndex((v, i) => i !== c && hit(v));
      if (!hit(nums[c]) && other >= 0) add(.2, `με τους αριθμούς της ερώτησης βγαίνει η «${A[other]}», όχι η σωστή «${ok}»`);
    }
  }
  // μονάδες: με βάση τι ΡΩΤΑΕΙ η ερώτηση (η τελευταία της πρόταση), όχι τι δίνει
  const sq = /τετραγων|τ\.\s?(εκ|μ|χ)|cm²|m²|²|τ\.μ/i, ask = P.split(/[.!]\s+/).pop(), given = P.slice(0, P.length - ask.length);
  if (/περιμετρ/.test(ask) && sq.test(ok)) add(.7, 'ζητά περίμετρο, η σωστή είναι σε τετραγωνικές μονάδες');
  if (/εμβαδ/.test(ask) && /\d/.test(ok) && /(εκ\.|cm|μ\.|μετρα|χιλιοστ)/i.test(ok) && !sq.test(ok)) add(.6, 'ζητά εμβαδόν, η σωστή είναι σε απλές μονάδες μήκους');
  // δίνει μόνο εμβαδόν και ζητά περίμετρο (χωρίς πλευρά, μήκος ή πλάτος): δεν βγαίνει
  if (/περιμετρ/.test(ask) && /εμβαδ/.test(given + ask.replace(/περιμετρ\S*/, '')) && !/(μηκοσ|πλατοσ|πλευρ|τετραγων[οη]\s)/.test(given.replace(/τετραγωνικ\S*/g, ''))) add(.6, 'δίνει εμβαδόν και ζητά περίμετρο: χωρίς πλευρά δεν βγαίνει');
  // Γλώσσα: η λέξη στα «» και η σωστή απάντηση πρέπει να έχουν την ίδια ρίζα
  const w = Q.match(/«([^»\s]{3,})»/);
  if (w && /^glossa/.test(file) && WORD_ASK.test(P) && /^[\p{L}\s-]+$/u.test(ok) && ok.split(/\s+/).length <= 3) {
    const stem = plain(w[1]).slice(0, 3), okStem = plain(ok.split(/\s+/).pop()).slice(0, 3);
    const same = pa.map(a => plain(a.split(/\s+/).pop()).slice(0, 3) === stem);
    if (okStem !== stem && same.some((s, i) => s && i !== c)) add(.7, `η «${w[1]}» δεν μοιάζει με τη σωστή «${ok}», μοιάζει με άλλη επιλογή`);
  }
  // ζητά μετοχή: η σωστή πρέπει να έχει κατάληξη μετοχής (το «κόμμα» για το «κόβω» δεν έχει)
  if (/(ποια|ποιο|πως γραφεται|ειναι)[^;]*(^|[\s«])μετοχ/.test(P) && !/(ουσιαστικ|δεν |τι ειναι)/.test(P) && /^[\p{L}-]+$/u.test(ok) && !/(μενοσ|μενη|μενο|μενοι|μενεσ|μενα|οντασ|ωντασ|ων|ουσα|ον|ντα)$/.test(plain(ok)))
    add(.75, `ζητά μετοχή, η σωστή «${ok}» δεν έχει κατάληξη μετοχής`);
  // μικρότερα σημάδια
  if (ok.length >= 6 && P.includes(plain(ok)) && !/(ποια|ποιο|ποιος)\s.*(σωστ|λαθος)/.test(P)) add(.1, 'η σωστή απάντηση είναι γραμμένη μέσα στην ερώτηση');
  if (pa.some(a => /(ολα|κανενα) (τα|απο τα) παραπανω/.test(a))) add(.3, '«όλα / κανένα από τα παραπάνω»: συχνά δύο σωστές');
  const others = A.filter((_, i) => i !== c), longest = Math.max(...others.map(a => a.length));
  if (ok.length > 45 && ok.length > 2.2 * longest) add(.2, 'η σωστή είναι πολύ πιο μεγάλη από τις άλλες (μαρτυράει την απάντηση)');
  return why;
}

function load(f) { const out = []; global.window = { registerQuiz: o => out.push(o) }; new Function(fs.readFileSync(path.join(ROOT, 'bank', f), 'utf8'))(); return out; }
const rows = []; let total = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'bank')).filter(f => f.endsWith('.js') && f !== 'manifest.js').sort())
  for (const o of load(f)) for (const ch of o.chapters) (ch.questions || []).forEach((q, i) => {
    total++;
    const why = check(q, f);
    if (!why.length) return;
    const p = 1 - why.reduce((a, [x]) => a * (1 - x), 1);  // πολλά σημάδια μαζί → μεγαλύτερη πιθανότητα
    if (p >= MIN) rows.push({ p, f, id: `${ch.id}#${i}`, q, why: why.map(x => x[1]) });
  });
// αντιφάσεις: ίδια ερώτηση (σε άλλη τάξη ή κεφάλαιο) με άλλη σωστή απάντηση, ή η σωστή της μιας είναι λάθος επιλογή στην άλλη
const byQ = {};
for (const f of fs.readdirSync(path.join(ROOT, 'bank')).filter(f => f.endsWith('.js') && f !== 'manifest.js'))
  for (const o of load(f)) for (const ch of o.chapters) (ch.questions || []).forEach((q, i) => (byQ[plain(q.q).replace(/[\s;;?.!,«»"']+/g, ' ').trim()] ||= []).push({ f, id: `${ch.id}#${i}`, q }));
let conflicts = 0;
for (const list of Object.values(byQ)) {
  if (list.length < 2) continue;
  for (const x of list) for (const y of list) {
    if (x === y) continue;
    const okX = plain(x.q.answers[x.q.correct]), wrongInY = y.q.answers.some((a, k) => k !== y.q.correct && plain(a) === okX);
    if (!wrongInY) continue;
    conflicts++;
    const r = rows.find(r => r.f === x.f && r.id === x.id), why = `ίδια ερώτηση στο bank/${y.f} ${y.id} έχει άλλη σωστή («${y.q.answers[y.q.correct]}»)`;
    if (r) { r.why.push(why); r.p = Math.max(r.p, .9); } else rows.push({ p: .9, f: x.f, id: x.id, q: x.q, why: [why] });
  }
}
rows.sort((a, b) => b.p - a.p);
const md = ['# Ύποπτες ερωτήσεις της τράπεζας', '', `${rows.length} από ${total} ερωτήσεις με βαθμό ≥ ${MIN} (node tools/bank-suspects.js). Βαθμός = πόσο πιθανό είναι λάθος.`, ''];
for (const r of rows) md.push(`- **${r.p.toFixed(2)}** \`bank/${r.f}\` \`${r.id}\` — «${r.q.q}» → ${r.q.answers.map((a, k) => k === r.q.correct ? `✓«${a}»` : `«${a}»`).join(' ')}`, `  - ${r.why.join('\n  - ')}`);
fs.writeFileSync(path.join(__dirname, 'bank-suspects.md'), md.join('\n') + '\n');
const band = t => rows.filter(r => r.p >= t).length;
console.log(`${total} ερωτήσεις · ${conflicts} αντιφάσεις · ύποπτες: ≥0.9 ${band(.9)} · ≥0.7 ${band(.7)} · ≥0.5 ${band(.5)} · ≥${MIN} ${rows.length} → tools/bank-suspects.md`);

// αυτοέλεγχος με τα δύο λάθη που είχαμε βρει
console.assert(check({ q: 'Πόσο κάνει 48 ÷ 6 = ;', answers: ['6', '8', '9', '7'], correct: 0 }).some(([p]) => p > .9), 'πράξη');
console.assert(check({ q: 'Ποια είναι η μετοχή του ρήματος «κόβω»;', answers: ['κόμμα', 'κομμένος', 'κοπή', 'κόφτης'], correct: 0 }).length, 'ρίζα');
console.assert(check({ q: 'Ορθογώνιο με εμβαδόν 18 τ.εκ. κόβεται σε 3 ίσα κομμάτια. Τι περίμετρο έχει το καθένα;', answers: ['6 τ.εκ.', '12 εκ.', '9 εκ.', '18 εκ.'], correct: 0 }).length, 'εμβαδόν/περίμετρος');
