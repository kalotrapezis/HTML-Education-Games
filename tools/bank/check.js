// Objective quality metrics for a bank file: node check.js file.js [file2.js ...]
const stem = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 5);
const words = s => s.split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 4).map(stem);
for (const f of process.argv.slice(2)) {
  let bank; global.window = { registerQuiz: o => (bank = o) };
  delete require.cache[require.resolve(f)]; require(f);
  const qs = bank.chapters.flatMap(c => c.questions);
  const bad = [], pos = [0, 0, 0, 0], d = {};
  let longest = 0, leak = 0, longQ = 0, longA = 0;
  const seen = new Map();
  for (const x of qs) {
    if (x.answers.length !== 4 || !(x.correct >= 0 && x.correct < 4)) bad.push(x.q);
    if (new Set(x.answers).size !== x.answers.length) bad.push('dup answers: ' + x.q);
    pos[x.correct]++; d[x.d] = (d[x.d] || 0) + 1;
    const L = x.answers.map(a => a.length), c = L[x.correct];
    if (L.filter(l => l >= c).length === 1 && c > Math.max(...L.filter((_, i) => i !== x.correct)) + 3) longest++;
    const qw = new Set(words(x.q));
    const cw = words(x.answers[x.correct]).filter(w => qw.has(w));
    const ow = x.answers.filter((_, i) => i !== x.correct).some(a => words(a).some(w => qw.has(w)));
    if (cw.length && !ow) leak++;
    if (x.q.length > 120) longQ++;
    if (x.answers.some(a => a.length > 45)) longA++;
    const key = words(x.q).sort().join(' ');
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  const dups = [...seen.values()].filter(v => v > 1).length;
  console.log(`${f.split('/').pop()}: ${qs.length} q | correct pos ${pos} | d ${JSON.stringify(d)} | correct=clearly longest ${longest} | word-leak ${leak} | q>120 ${longQ} | ans>45 ${longA} | near-dup ${dups} | malformed ${bad.length}`);
}
