// Ασκήσεις του διαδραστικού βιβλίου (pliroforiki.html) που η θεωρία του μαθήματός τους μάλλον δεν εξηγεί:
// για κάθε ερώτηση πολλαπλής επιλογής, πόσες από τις λέξεις της σωστής απάντησης υπάρχουν στις σελίδες
// «Διαβάζουμε μαζί» (info) και «Θεωρία» (theory) του ίδιου μαθήματος.
//   node tools/book-gaps.js            → tools/book-gaps.md
//   node tools/book-gaps.js --lesson "Τι είναι αλγόριθμος;"  → η θεωρία και οι ερωτήσεις ενός μαθήματος
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'pliroforiki.html'), 'utf8');
const js = html.slice(html.indexOf('const BOOK_A = ['), html.indexOf('\nconst GUIDE = {'));  // τα βιβλία + η συγχώνευση των ασκήσεων εξάσκησης
const pre = html.slice(html.lastIndexOf('<script>', html.indexOf('const BOOK_A = [')) + 8, html.indexOf('const BOOK_A = ['));
// ό,τι δεν ορίζεται εδώ (συναρτήσεις της σελίδας) γίνεται μια ακίνδυνη συνάρτηση
const ctx = vm.createContext(new Proxy({ console, Math, JSON, Object, Array, String, Number, Set, Map }, {
  has: () => true, get: (t, k) => k in t ? t[k] : (typeof k === 'symbol' ? undefined : (...a) => ''),
}));
try { vm.runInContext(pre, ctx); } catch (e) { /* ό,τι θέλει DOM αγνοείται */ }
vm.runInContext(js + ';this.__B = BOOKS;', ctx);
const BOOKS = ctx.__B;
const plain = h => String(Array.isArray(h) ? h.join(' ') : (h && h.html) || h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const norm = t => plain(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const stems = t => new Set((norm(t).match(/[\p{L}]{5,}/gu) || []).map(w => w.slice(0, 6)));
const STOP = new Set(['ειναι', 'ποιος', 'καθε', 'οταν', 'μπορε', 'κανου', 'εχουμ', 'πρεπε', 'παρακ', 'οποιο', 'κανει', 'δηλαδ', 'σωστα', 'σωστο', 'ποιες', 'ποιον', 'γινετ', 'αλλες']);
const theoryText = l => l.acts.filter(a => a.type === 'theory' || a.type === 'info')
  .map(a => a.type === 'info' ? (a.cards || []).map(c => plain(c[1])).join(' · ') : (a.sections || []).map(s => plain(s[0]) + ': ' + plain(s[1]) + ' ' + (s[2] || []).map(plain).join(' ')).join(' · ')).join(' · ');

const want = process.argv[2] === '--lesson' ? process.argv[3] : null, out = [];
let total = 0, flagged = 0;
BOOKS.forEach(B => { if (B.extra || !B.chapters) return; B.chapters.forEach((ch, c) => ch.lessons.forEach((l, li) => {
  if (want && l.title !== want) return;
  const th = new Set([...stems(theoryText(l))]), rows = [];
  l.acts.forEach((a, ai) => { if (a.type !== 'mcq') return; a.questions.forEach((q, qi) => {
    total++;
    const ans = [...stems(q.options[q.answer])].filter(s => !STOP.has(s));
    const cov = ans.length ? ans.filter(s => th.has(s)).length / ans.length : 1;
    if (want || (ans.length >= 2 && cov < 0.25)) { flagged++; rows.push(`- [${ai}.${qi}] «${plain(q.q || '')}» → ✓«${plain(q.options[q.answer])}» (κάλυψη ${cov.toFixed(2)})`); }
  }); });
  if (rows.length) out.push(`## ${B.grade} · Κεφ. ${c + 1} · Μάθημα ${li + 1}: ${l.title}`, want ? `Θεωρία: ${theoryText(l)}\n` : '', ...rows, '');
})); });
const head = `# Ασκήσεις που η θεωρία μάλλον δεν εξηγεί\n\n${flagged} από ${total} ερωτήσεις πολλαπλής επιλογής (node tools/book-gaps.js).\n`;
if (want) console.log(out.join('\n')); else { fs.writeFileSync(path.join(__dirname, 'book-gaps.md'), head + '\n' + out.join('\n')); console.log(`${flagged}/${total} → tools/book-gaps.md`); }
