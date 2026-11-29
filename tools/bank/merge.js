// Merge a generated file into a bank file without touching old questions.
//   node merge.js <bank/x.js> <gen/x.js> [--dry]
// Chapters with an existing id get new questions/words appended; other chapters are added at the end.
// New questions that repeat an old one (same normalized text) are dropped; malformed ones are dropped and reported.
const fs = require('fs');
const [bankPath, genPath] = process.argv.slice(2), DRY = process.argv.includes('--dry');
const load = f => { let o; global.window = { registerQuiz: x => (o = x) }; new Function('window', fs.readFileSync(f, 'utf8'))(global.window); return o; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const D = new Set(['easy', 'medium', 'hard']);

const gen = load(genPath);
const exists = fs.existsSync(bankPath);
const bank = exists ? load(bankPath) : { grade: gen.grade, subject: gen.subject, chapters: [] };
if (exists && (bank.grade !== gen.grade || bank.subject !== gen.subject)) throw new Error(`grade/subject mismatch ${bankPath}`);
const header = exists ? fs.readFileSync(bankPath, 'utf8').split('window.registerQuiz')[0]
  : fs.readFileSync(genPath, 'utf8').split('window.registerQuiz')[0];

const seen = new Set(bank.chapters.flatMap(c => c.questions.map(q => norm(q.q))));
const bad = [];
let addedQ = 0, addedW = 0, newCh = 0;
const okQ = q => typeof q.q === 'string' && q.q.trim() && Array.isArray(q.answers) && q.answers.length === 4
  && new Set(q.answers.map(norm)).size === 4 && q.answers.every(a => String(a).trim())
  && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4 && D.has(q.d);
const okW = w => typeof w === 'string' && /^[\p{L}]{3,14}\|.{3,90}$/u.test(w) && !norm(w.split('|')[1]).includes(norm(w.split('|')[0]));

for (const gc of gen.chapters) {
  let ch = bank.chapters.find(c => c.id === gc.id);
  if (!ch) { ch = { id: gc.id, name: gc.name, questions: [] }; bank.chapters.push(ch); newCh++; }
  for (const q of gc.questions || []) {
    if (!okQ(q)) { bad.push('Q ' + JSON.stringify(q).slice(0, 120)); continue; }
    const k = norm(q.q); if (seen.has(k)) continue; seen.add(k);
    ch.questions.push({ q: q.q.trim(), answers: q.answers.map(a => String(a).trim()), correct: q.correct, d: q.d }); addedQ++;
  }
  const words = (gc.words || []).filter(w => okW(w) || (bad.push('W ' + w), false));
  if (words.length) {
    const have = new Set((ch.words || []).map(w => norm(w.split('|')[0])));
    ch.words = ch.words || [];
    for (const w of words) { const k = norm(w.split('|')[0]); if (!have.has(k)) { have.add(k); ch.words.push(w); addedW++; } }
  }
}
bank.chapters = bank.chapters.filter(c => c.questions.length || (c.words || []).length);

const S = JSON.stringify;
const out = header + 'window.registerQuiz({\n'
  + `  grade: ${S(bank.grade)},\n  subject: ${S(bank.subject)},\n  chapters: [\n`
  + bank.chapters.map(c => '    {\n'
    + `      id: ${S(c.id)}, name: ${S(c.name)},\n      questions: [\n`
    + c.questions.map(q => `        { q: ${S(q.q)}, answers: [${q.answers.map(S).join(', ')}], correct: ${q.correct}, d: ${S(q.d)} }`).join(',\n')
    + '\n      ]' + (c.words && c.words.length ? `,\n      words: [\n        ${c.words.map(S).join(', ')}\n      ]` : '')
    + '\n    }').join(',\n')
  + '\n  ]\n});\n';

// self-check: the written file loads and keeps every old question
const check = (() => { const f = genPath + '.merged.tmp'; fs.writeFileSync(f, out); const o = load(f); fs.unlinkSync(f); return o; })();
const before = exists ? load(bankPath).chapters.flatMap(c => c.questions.map(q => q.q)) : [];
const after = new Set(check.chapters.flatMap(c => c.questions.map(q => q.q)));
if (!before.every(q => after.has(q))) throw new Error('old question lost — not writing ' + bankPath);

if (!DRY) fs.writeFileSync(bankPath, out);
console.log(`${bankPath.split('/').pop()}: +${addedQ} q, +${addedW} words, +${newCh} new chapters, total ${check.chapters.reduce((n, c) => n + c.questions.length, 0)} q; rejected ${bad.length}${bad.length ? '\n  ' + bad.slice(0, 8).join('\n  ') : ''}`);
