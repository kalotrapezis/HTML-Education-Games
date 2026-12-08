// Τυπώνει τις ερωτήσεις ενός αρχείου της τράπεζας, μία ανά γραμμή, για έλεγχο:
//   node tools/bank-dump.js bank/mathimatika-d.js        → «κεφάλαιο#α/α | ερώτηση | Α · ✓Β · Γ · Δ»
//   node tools/bank-dump.js --list                         → όλα τα αρχεία με πλήθος ερωτήσεων
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
function load(f) {
  const out = []; global.window = { registerQuiz: o => out.push(o) };
  new Function(fs.readFileSync(path.resolve(ROOT, f), 'utf8'))();
  return out;
}
const arg = process.argv[2];
if (!arg || arg === '--list') {
  for (const f of fs.readdirSync(path.join(ROOT, 'bank')).filter(f => f.endsWith('.js') && f !== 'manifest.js').sort()) {
    const n = load('bank/' + f).reduce((a, o) => a + o.chapters.reduce((b, c) => b + (c.questions || []).length, 0), 0);
    console.log(`${f}\t${n}`);
  }
} else {
  for (const o of load(arg)) for (const c of o.chapters) (c.questions || []).forEach((q, i) =>
    console.log(`${c.id}#${i} | ${q.q} | ${q.answers.map((a, k) => (k === q.correct ? '✓' : '') + a).join(' · ')}`));
}
