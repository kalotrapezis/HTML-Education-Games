// Checks simple arithmetic questions ("Πόσο κάνει 345 + 27;", "12 × 8 = ;") against the marked answer.
//   node arith.js file.js
let bank; global.window = { registerQuiz: o => (bank = o) }; require(process.argv[2]);
const num = s => Number(String(s).replace(/\./g, '').replace(',', '.'));  // 1.250 → 1250, 2,5 → 2.5
const RE = /(\d[\d.]*(?:,\d+)?)\s*([+\-−×x*:÷])\s*(\d[\d.]*(?:,\d+)?)(?!\s*[+\-−×x*:÷]\s*\d)/;
let checked = 0, bad = 0;
for (const c of bank.chapters) for (const q of c.questions) {
  const m = q.q.match(RE); if (!m || /[a-zα-ω]\s*$/i.test(q.q.split(m[0])[0].slice(-2)) && false) continue;
  if ((q.q.match(/[+\-−×x*:÷]\s*\d/g) || []).length !== 1) continue;  // only single-operation expressions
  const a = num(m[1]), b = num(m[3]), op = m[2];
  const r = op === '+' ? a + b : '-−'.includes(op) ? a - b : '×x*'.includes(op) ? a * b : a / b;
  const ans = String(q.answers[q.correct]).match(/-?\d[\d.]*(?:,\d+)?/);
  if (!ans) continue;
  checked++;
  if (Math.abs(num(ans[0]) - r) > 1e-9) { bad++; console.log(`✘ ${q.q}  marked: ${q.answers[q.correct]}  computed: ${r}`); }
}
console.log(`${process.argv[2].split('/').pop()}: ${checked} arithmetic questions checked, ${bad} mismatches`);
