/* Δικά μας εικονίδια SVG για την αρχική (αντί για emoji): ένα μοναδικό για κάθε κάρτα, κατηγορία και ενότητα,
   σε φόντο με το χρώμα της κατηγορίας. Τρέχει πριν από το emoji.js (μπαίνει πριν από αυτό στο <head>):
   ό,τι emoji δεν έχει δικό του εικονίδιο εδώ, το ζωγραφίζει μετά το emoji.js όπως πριν.
   Κλειδιά: href της κάρτας (ή href@emoji-κατηγορίας όταν η ίδια κάρτα είναι σε δύο κατηγορίες),
   cat:emoji για κατηγορία, sub:emoji για ενότητα, και σκέτο emoji για όσα είναι μέσα σε κείμενο. */
(function () {
  var NO = function (s) { return s.replace(/\uFE0F/g, ''); };
  // χρώμα φόντου ανά κατηγορία / ενότητα (το emoji της επικεφαλίδας)
  var BG = { '📚': '#f97316', '🔢': '#3b82f6', '🔤': '#e5484d', '✋': '#16a34a', '🎲': '#8b5cf6', '💻': '#0d9488',
    '🔗': '#d97706', '🎉': '#db2777', '🖥': '#4f46e5', '🔍': '#0891b2', '📄': '#64748b', '💾': '#475569', '🧰': '#a16207', '📖': '#b45309' };

  // pixel art: γραμμές με X → τετράγωνα
  function px(rows, x0, y0, c, fill) {
    var o = '';
    rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') o += '<rect x="' + (x0 + x * c) + '" y="' + (y0 + y * c) + '" width="' + c + '" height="' + c + '" fill="' + (fill[r[x]] || fill.X) + '"/>'; });
    return o;
  }
  var PAL = ['#ef4444', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#db2777'];
  var CT = function (x, y, size, str, gap, from) {  // πολύχρωμο κείμενο, ένα γράμμα κάθε φορά
    var a = [...str], o = '';
    a.forEach(function (ch, i) { o += '<text x="' + (x + (i - (a.length - 1) / 2) * gap) + '" y="' + y + '" font-size="' + size + '" fill="' + PAL[(i + (from || 0)) % PAL.length] + '" stroke="#fff" stroke-width="1.2" paint-order="stroke">' + ch + '</text>'; });
    return o;
  };
  var T = function (x, y, size, cls, s) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '" font-size="' + size + '">' + s + '</text>'; };

  var I = {
    // ---- κατηγορίες
    'cat:📚': '<path d="M8 16c9-3 17-2 24 3v31c-7-5-15-6-24-3z" fill="#fff" stroke="#ef4444" stroke-width="3"/><path d="M56 16c-9-3-17-2-24 3v31c7-5 15-6 24-3z" fill="#fff" stroke="#2563eb" stroke-width="3"/><path d="M14 25h12M14 32h12M14 39h9" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/><path d="M38 25h12M38 32h12M38 39h9" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>',
    'cat:🔗': '<g class="k" transform="rotate(-40 32 32)" style="stroke-width:5"><rect x="7" y="24" width="27" height="16" rx="8"/><rect x="30" y="24" width="27" height="16" rx="8"/></g>',
    'cat:🎉': '<path class="y" d="M10 54l11-31 20 20z"/><path class="kn" d="M15 43l7 7M18 34l12 12"/><circle class="w" cx="44" cy="13" r="3"/><circle class="r" cx="53" cy="27" r="3.5"/><rect class="w" x="33" y="8" width="4" height="9" rx="2" transform="rotate(25 35 12)"/><rect class="y" x="48" y="38" width="4" height="9" rx="2" transform="rotate(-30 50 42)"/><path class="k" d="M37 26c4-7 11-7 15-3"/>',
    'cat:🖥': '<rect class="w" x="9" y="10" width="46" height="32" rx="3"/><path class="kn" d="M15 34l9-9 7 6 9-12 9 9"/><path class="k" d="M32 42v10M21 54h22"/>',
    'cat:💾': '<rect class="w" x="9" y="11" width="46" height="40" rx="5"/><rect class="n" x="9" y="11" width="46" height="10" rx="4"/><circle class="r" cx="15" cy="16" r="2"/><circle class="y" cx="21" cy="16" r="2"/><circle cx="32" cy="37" r="8" fill="none" stroke="#1e3c72" stroke-width="6" stroke-dasharray="4 2.3"/><circle class="w" cx="32" cy="37" r="3"/>',
    'cat:🧰': '<path class="y" d="M12 16l5-4 24 24-4 5z"/><path class="n" d="M41 36l12 12-5 5-12-12z"/><path class="w" d="M46 8a10 10 0 0 0-9 14L14 45a4 4 0 0 0 6 6l23-23a10 10 0 0 0 14-9l-7 6-6-2-2-6z"/>',
    'cat:📖': '<rect class="w" x="14" y="9" width="36" height="46" rx="4"/><rect class="n" x="14" y="9" width="8" height="46" rx="3"/><path class="r" d="M38 9v17l5-4 5 4V9z"/><path class="kn" d="M28 34h16M28 41h12"/>',
    // ---- ενότητες
    'sub:🔢': ['#ef4444', '#16a34a', '#2563eb'].map(function (c, i) { return '<rect x="' + (5 + i * 19) + '" y="' + (14 + (i % 2) * 8) + '" width="17" height="22" rx="4" fill="' + c + '"/>' + T(13.5 + i * 19, 31 + (i % 2) * 8, 17, 'tw', i + 1); }).join('') + '<path d="M10 52h44" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>',
    'sub:🔤': '<rect x="6" y="14" width="24" height="28" rx="5" fill="#ef4444"/><rect x="34" y="20" width="24" height="28" rx="5" fill="#2563eb"/>' + T(18, 36, 22, 'tw', 'Α') + T(46, 42, 22, 'tw', 'β') + '<path d="M10 54h44" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>',
    'sub:✋': '<g fill="#f1c27d" stroke="#b45309" stroke-width="1.5"><rect x="18" y="29" width="28" height="24" rx="11"/><rect x="18" y="15" width="6.5" height="24" rx="3.2"/><rect x="26" y="10" width="6.5" height="27" rx="3.2"/><rect x="34" y="12" width="6.5" height="25" rx="3.2"/><rect x="42" y="18" width="6" height="20" rx="3"/><rect x="7" y="30" width="16" height="7" rx="3.5" transform="rotate(35 15 33)"/></g><circle cx="52" cy="12" r="5" fill="#ef4444"/><circle cx="8" cy="14" r="4" fill="#22c55e"/>',
    'sub:🎲': '<path class="y" d="M19 10h26v11a13 13 0 0 1-26 0z"/><path class="k" d="M19 14h-6a7 7 0 0 0 8 11M45 14h6a7 7 0 0 1-8 11"/><rect class="y" x="29" y="33" width="6" height="9"/><rect class="w" x="20" y="42" width="24" height="9" rx="2"/><path class="n" d="M32 13l2 4.5 5 .5-3.8 3.3 1.2 4.7-4.4-2.6-4.4 2.6 1.2-4.7-3.8-3.3 5-.5z"/>',
    'sub:💻': '<rect x="12" y="12" width="40" height="28" rx="3" fill="#334155"/><rect x="15" y="15" width="34" height="22" fill="#38bdf8"/><path d="M28 20l-6 6 6 6M36 20l6 6-6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 44h52l-5 7H11z" fill="#94a3b8"/>',
    'sub:🖥': '<rect class="w" x="18" y="10" width="36" height="26" rx="3" opacity=".55"/><rect class="w" x="10" y="18" width="36" height="26" rx="3"/><path class="kn" d="M16 26h16M16 33h22"/><path class="k" d="M28 44v9M20 54h16"/>',
    'sub:🔍': '<circle cx="27" cy="27" r="15" fill="none" stroke="#fff" stroke-width="5"/>' + T(27, 31, 11, 'tw', 'www') + '<path class="k" d="M38 38l14 14" style="stroke-width:8"/>',
    'sub:📄': '<path class="w" d="M15 7h23l11 11v39H15z"/><path class="n" d="M38 7v11h11z" opacity=".35"/><path class="kn" d="M21 28h22M21 35h22M21 42h15"/>',

    // ---- Α1 Μαθηματικά
    'MathGame.html': '<rect x="6" y="8" width="52" height="48" rx="5" fill="#fde68a" stroke="#92400e" stroke-width="5"/><path d="M9 20h46M9 32h46M9 44h46" stroke="#a16207" stroke-width="2.2"/>' + [[20, '#ef4444', [14, 21, 28, 46]], [32, '#2563eb', [14, 21, 39, 46]], [44, '#16a34a', [14, 32, 39, 46]]].map(function (r) { return r[2].map(function (x) { return '<circle cx="' + x + '" cy="' + r[0] + '" r="4.6" fill="' + r[1] + '" stroke="#fff" stroke-width="1"/>'; }).join(''); }).join(''),
    'tugofwar.html': '<path d="M7 38c9-4 16 4 25 0s16-4 25 0" fill="none" stroke="#e9c46a" stroke-width="5" stroke-linecap="round"/><path class="r" d="M32 38V16l12 5-12 5"/><circle class="w" cx="10" cy="24" r="5"/><path class="k" d="M10 29v9"/><circle class="y" cx="54" cy="24" r="5"/><path d="M54 29v9" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>',
    'xrimata.html#plirono': '<g transform="rotate(-10 27 28)"><rect x="6" y="16" width="40" height="23" rx="3" fill="#86efac"/><circle cx="26" cy="27.5" r="6" fill="none" stroke="#166534" stroke-width="2"/><rect x="10" y="20" width="6" height="4" rx="1" fill="#166534"/></g><circle class="y" cx="45" cy="43" r="12" stroke="#b45309" stroke-width="2"/>' + T(45, 49, 15, 't', '€'),
    'xrimata.html#resta': '<path class="w" d="M13 7h30v46l-5-4-5 4-5-4-5 4-5-4-5 4z"/><path class="kn" d="M19 17h18M19 24h18M19 31h11"/><circle class="y" cx="46" cy="44" r="11" stroke="#b45309" stroke-width="2"/><path d="M50 44h-8M45 40l-4 4 4 4" fill="none" stroke="#1e3c72" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
    'abc.html#count': T(32, 20, 13, 'tw', '1 2 3') + [16, 32, 48].map(function (x) { return '<circle class="r" cx="' + x + '" cy="39" r="8"/><path d="M' + x + ' 31c1-3 3-4 5-4" stroke="#16a34a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; }).join(''),
    'abc.html#add': '<circle class="y" cx="11" cy="32" r="6"/><circle class="y" cx="25" cy="32" r="6"/><path class="k" d="M34 32h8M38 28v8"/><circle class="y" cx="52" cy="32" r="6"/><path class="k" d="M10 46h44" style="stroke-width:2.5;opacity:.6"/>',
    'abc.html#sub': '<ellipse class="r" cx="18" cy="24" rx="8" ry="10"/><ellipse class="y" cx="32" cy="22" rx="8" ry="10"/><ellipse cx="46" cy="24" rx="8" ry="10" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><path d="M18 34c-2 6 2 10 0 18M32 32c2 7-2 11 0 20" fill="none" stroke="#fff" stroke-width="1.5"/><path class="k" d="M40 48h12"/>',
    'abc.html#clock': '<circle class="w" cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="22" fill="none" stroke="#ffd23f" stroke-width="4"/><path d="M32 14v4M50 32h-4M32 50v-4M14 32h4" stroke="#1e3c72" stroke-width="2.5"/><path class="kn" d="M32 32V19M32 32l9 6"/><circle class="n" cx="32" cy="32" r="3"/>',
    // ---- Α2 Γλώσσα
    'kremala.html': '<path d="M10 54h22M16 54V11h20v7" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36" cy="23" r="4.5" fill="none" stroke="#334155" stroke-width="3"/>' + CT(46, 44, 17, 'Α_', 10) + '<path d="M36 54h8M48 54h8" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>',
    'wordle.html': (function () { var c = [['#22c55e', '#facc15', '#94a3b8', '#22c55e', '#94a3b8'], ['#94a3b8', '#22c55e', '#22c55e', '#facc15', '#22c55e'], ['#22c55e', '#22c55e', '#22c55e', '#22c55e', '#22c55e']], o = ''; c.forEach(function (r, y) { r.forEach(function (f, x) { o += '<rect x="' + (8 + x * 10) + '" y="' + (16 + y * 11) + '" width="8.5" height="9" rx="1.5" fill="' + f + '"/>'; }); }); return o; })(),
    'boggle.html': '<rect x="9" y="9" width="46" height="46" rx="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M20 21L32 33L44 33L44 45" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>' + CT(32, 25, 11, 'ΛΕΟ', 12) + CT(32, 37, 11, 'ΙΑΣ', 12, 2) + CT(32, 49, 11, 'ΠΝΙ', 12, 4),
    'abc.html': '<circle cx="18" cy="18" r="8" fill="#c08552"/><circle cx="46" cy="18" r="8" fill="#c08552"/><circle cx="32" cy="35" r="19" fill="#c08552"/><ellipse cx="32" cy="42" rx="9" ry="7" fill="#f1dcc4"/><circle class="n" cx="25" cy="31" r="2.6"/><circle class="n" cx="39" cy="31" r="2.6"/><ellipse class="n" cx="32" cy="39" rx="3.2" ry="2.3"/><path d="M29 44q3 2 6 0" fill="none" stroke="#1e3c72" stroke-width="1.6" stroke-linecap="round"/>',
    'abc.html#first': '<rect class="y" x="7" y="16" width="20" height="28" rx="4"/>' + T(17, 38, 22, 't', 'Γ') + T(43, 38, 17, 'tw', '_άτα'),
    'abc.html#word': '<rect class="w" x="7" y="14" width="24" height="24" rx="4"/><circle class="y" cx="19" cy="26" r="7"/><path d="M19 15v3M19 34v3M8 26h3M27 26h3" stroke="#f59e0b" stroke-width="2"/><path class="k" d="M34 26h7M38 22l4 4-4 4"/>' + T(32, 54, 13, 'tw', 'ήλιος'),
    'abc.html#pair': '<rect x="5" y="14" width="24" height="32" rx="5" fill="#2563eb"/><rect x="35" y="14" width="24" height="32" rx="5" fill="#f59e0b"/>' + T(17, 39, 24, 'tw', 'Α') + T(47, 39, 24, 'tw', 'α') + '<path d="M24 54h16M27 51l-3 3 3 3M37 51l3 3-3 3" fill="none" stroke="#db2777" stroke-width="2.5" stroke-linecap="round"/>',
    'lexeis.html': '<rect x="4" y="20" width="26" height="22" rx="5" fill="#16a34a"/><rect x="34" y="20" width="26" height="22" rx="5" fill="#9333ea"/>' + T(17, 37, 15, 'tw', 'ΜΗ') + T(47, 37, 15, 'tw', 'ΛΟ') + '<path d="M32 10v44" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 3"/><circle cx="32" cy="8" r="3" fill="#ef4444"/>',
    // ---- Α3 Λεπτή κινητικότητα & μνήμη
    'pixelart.html': px(['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'], 14.5, 14, 7, { X: '#ef4444' }) + '<rect x="14.5" y="14" width="35" height="35" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1" stroke-dasharray="2 5"/>',
    'puzzle.html': '<path class="y" d="M10 18h11a5 5 0 1 1 10 0h11v11a5 5 0 1 0 0 10v11H31a5 5 0 1 0-10 0H10z"/><path class="w" d="M45 34h9v18H40v-6a4 4 0 1 0 0-8v-4z" opacity=".9"/>',
    'mnimi.html': '<rect class="y" x="9" y="13" width="22" height="32" rx="4" transform="rotate(-9 20 29)"/>' + T(19, 36, 18, 't', '?') + '<rect class="w" x="33" y="17" width="22" height="32" rx="4" transform="rotate(8 44 33)"/><path class="r" d="M44 40l-6.5-6.5a4 4 0 0 1 6.5-4.6 4 4 0 0 1 6.5 4.6z"/>',
    'diafores.html': '<rect class="w" x="6" y="17" width="24" height="30" rx="3"/><rect class="w" x="34" y="17" width="24" height="30" rx="3"/><circle class="b" cx="18" cy="28" r="5"/><path d="M10 42l6-7 4 4 4-3 4 6z" fill="#22c55e"/><circle class="b" cx="46" cy="28" r="5"/><path d="M38 42l6-7 4 4 4-3 4 6z" fill="#22c55e"/><circle cx="46" cy="28" r="9" fill="none" stroke="#ef4444" stroke-width="2.5"/>',
    'abc.html#copy': '<rect class="w" x="6" y="18" width="52" height="30" rx="5"/>' + (function () { var f = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#4ade80', '#60a5fa'], o = ''; for (var r = 0; r < 2; r++) for (var i = 0; i < 6; i++) o += '<rect x="' + (10 + i * 7.6 + r * 2) + '" y="' + (22 + r * 8) + '" width="6" height="6" rx="1.2" fill="' + f[i] + '"/>'; return o; })() + '<rect class="n" x="18" y="38" width="28" height="5" rx="2"/>',
    'abc.html#free': '<rect class="w" x="11" y="9" width="32" height="46" rx="3"/><path class="kn" d="M17 19h20M17 26h20M17 33h14M17 40h18"/><path class="y" d="M35 52l3-11 15-15 7 7-15 15z"/><path class="n" d="M35 52l3-11 7 7z" opacity=".5"/>',
    'typing.html': '<circle cx="39" cy="13" r="5" fill="#f1c27d"/><path d="M37 20l-6 14 8 6 2 12M31 34l-8 10" fill="none" stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 24l9 6 6-4M34 25l-9 2-4 6" fill="none" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 30h11M4 38h11M8 46h9" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>',
    'falling.html': CT(32, 24, 16, 'ΑΒΓ', 15) + '<path d="M17 27v5M32 27v5M47 27v5" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/>' + CT(32, 46, 16, 'ΔΕ', 18, 3) + '<path d="M5 56h54" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/>',
    // ---- Α4 Παιχνιδοποίηση
    'milioner.html': [[8, 16, 'Α', '#ef4444'], [34, 16, 'Β', '#2563eb'], [8, 34, 'Γ', '#16a34a'], [34, 34, 'Δ', '#f59e0b']].map(function (a) { return '<rect x="' + a[0] + '" y="' + a[1] + '" width="22" height="13" rx="6.5" fill="' + a[3] + '"/>' + T(a[0] + 7, a[1] + 10, 9, 'tw', a[2]); }).join('') + '<path d="M8 55h48" stroke="#9333ea" stroke-width="3" stroke-linecap="round"/>',
    'wheel.html': '<circle class="w" cx="32" cy="35" r="23"/><circle cx="32" cy="35" r="11.5" fill="none" stroke="#ffd23f" stroke-width="23" stroke-dasharray="9 9.06"/><circle cx="32" cy="35" r="23" fill="none" stroke="#1e3c72" stroke-width="2"/><circle class="n" cx="32" cy="35" r="4"/><path class="r" d="M26 5h12l-6 10z"/>',
    'gyros.html': '<g fill="none" stroke-width="6" stroke-linecap="round"><path d="M10 14h12" stroke="#ef4444"/><path d="M26 14h12" stroke="#ffd23f"/><path d="M42 14h12" stroke="#22c55e"/><path d="M54 18v10" stroke="#60a5fa"/><path d="M10 18v12" stroke="#fff"/></g><rect class="w" x="22" y="28" width="24" height="24" rx="5"/><circle class="n" cx="28" cy="34" r="2.5"/><circle class="n" cx="34" cy="40" r="2.5"/><circle class="n" cx="40" cy="46" r="2.5"/><path class="y" d="M12 41l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/>',
    // ---- Α5 Πληροφορική
    'pliroforiki.html': '<path d="M8 14c8-3 16-2 24 3v34c-8-4-16-5-24-3z" fill="#fff" stroke="#0d9488" stroke-width="3"/><path d="M56 14c-8-3-16-2-24 3v34c8-4 16-5 24-3z" fill="#fff" stroke="#9333ea" stroke-width="3"/><path d="M44 40V26M39 31l5-5 5 5" fill="none" stroke="#9333ea" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 28h9M20 24l4 4-4 4" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    'ypologistis.html': '<rect x="5" y="11" width="38" height="27" rx="3" fill="#334155"/><rect x="8" y="14" width="32" height="20" fill="#38bdf8"/><path d="M12 30l6-6 4 3 7-7 6 6" fill="none" stroke="#fde047" stroke-width="2.5"/><path d="M24 38v7M15 47h18" stroke="#334155" stroke-width="4" stroke-linecap="round"/><rect x="46" y="11" width="13" height="40" rx="2" fill="#64748b"/><circle cx="52.5" cy="18" r="2" fill="#22c55e"/><path d="M49 27h7M49 32h7" stroke="#cbd5e1" stroke-width="2"/>',
    'kaisaras_kryptografia.html': '<path class="k" d="M21 29v-7a11 11 0 0 1 22 0v7" style="stroke-width:5"/><rect class="y" x="14" y="28" width="36" height="26" rx="5"/>' + T(32, 46, 12, 't', 'Α→Δ'),
    'parity.html': (function () { var g = ['1011', '0110', '1101', '0010'], o = ''; g.forEach(function (r, y) { for (var x = 0; x < 4; x++) o += '<rect x="' + (10 + x * 11) + '" y="' + (10 + y * 11) + '" width="10" height="10" rx="2" fill="' + (r[x] === '1' ? '#fff' : '#134e4a') + '"/>'; }); return o + '<rect x="30" y="19" width="12" height="12" rx="3" fill="none" stroke="#ffd23f" stroke-width="2.5"/>'; })(),
    'battleship.html': '<rect x="4" y="4" width="56" height="56" rx="8" fill="#7dd3fc"/><path d="M8 20h48M8 32h48M8 44h48M20 8v48M32 8v48M44 8v48" stroke="#0284c7" stroke-opacity=".5" stroke-width="1.5"/><path d="M10 36h36l-6 9H16z" fill="#64748b"/><rect x="22" y="28" width="12" height="8" rx="1" fill="#94a3b8"/><path d="M28 28v-6" stroke="#334155" stroke-width="2.5"/><circle cx="50" cy="17" r="5" fill="#ef4444"/><path d="M45 12l10 10M55 12L45 22" stroke="#fff" stroke-width="2"/>',
    'mastermind.html': [['#ef4444', '#facc15', '#22c55e', '#60a5fa'], ['#facc15', '#ef4444', '#60a5fa', '#22c55e']].map(function (r, y) { return r.map(function (f, x) { return '<circle cx="' + (11 + x * 10) + '" cy="' + (22 + y * 16) + '" r="4.5" fill="' + f + '"/>'; }).join('') + '<circle cx="51" cy="' + (19 + y * 16) + '" r="2" fill="#fff"/><circle cx="56" cy="' + (19 + y * 16) + '" r="2" fill="' + (y ? '#fff' : '#1e3c72') + '"/><circle cx="51" cy="' + (25 + y * 16) + '" r="2" fill="#1e3c72"/><circle cx="56" cy="' + (25 + y * 16) + '" r="2" fill="' + (y ? '#fff' : '#1e3c72') + '"/>'; }).join('') + '<rect x="6" y="48" width="40" height="9" rx="4.5" fill="#fff" opacity=".35"/>',

    // ---- Β Εξωτερικοί σύνδεσμοι
    'wordwall.html': (function () { var o = '', c = ['#ef4444', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#db2777', '#0d9488']; [[6, 12, 24], [32, 12, 26], [6, 25, 14], [22, 25, 22], [46, 25, 12], [6, 38, 28], [36, 38, 22]].forEach(function (b, i) { o += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + (b[2] - 2) + '" height="11" rx="2" fill="' + c[i] + '"/>'; }); return o + '<path d="M10 17.5h10M36 17.5h12M10 43.5h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'; })(),
    'https://plhroforikh.gr/games/tpe-game/paixnidi.html': '<path d="M22 8l15 22h-8l11 15H4l11-15H7z" fill="#15803d"/><rect x="19" y="45" width="6" height="9" fill="#7c4a1e"/>' + T(47, 42, 14, 'tw', '&lt;/&gt;'),
    'https://beebot.terrapinlogo.com/': '<ellipse class="w" cx="20" cy="18" rx="9" ry="6" opacity=".9" transform="rotate(-20 20 18)"/><ellipse class="w" cx="44" cy="18" rx="9" ry="6" opacity=".9" transform="rotate(20 44 18)"/><ellipse class="y" cx="32" cy="38" rx="22" ry="16"/><path d="M22 23.5v29M32 22v32M42 23.5v29" stroke="#1e3c72" stroke-width="4"/><circle class="w" cx="51" cy="34" r="3"/><circle class="n" cx="51.5" cy="34" r="1.5"/>',
    'https://codejr.org/': '<rect class="w" x="6" y="22" width="16" height="16" rx="3"/><path class="kn" d="M10 30h8M15 26l4 4-4 4"/><rect class="y" x="24" y="22" width="16" height="16" rx="3"/><path class="kn" d="M32 34v-8M28 29l4-4 4 4"/><rect class="w" x="42" y="22" width="16" height="16" rx="3"/><path class="kn" d="M54 30a5 5 0 1 1-2-4M52 23v3h3"/><path class="k" d="M10 46h44" style="stroke-dasharray:2 6"/>',
    'https://scratch.mit.edu/': '<path d="M8 10h14l3 3h6l3-3h22v12H34l-3 3h-6l-3-3H8z" fill="#ffd23f"/><path d="M8 25h14l3 3h6l3-3h14v12H34l-3 3h-6l-3-3H8z" fill="#60a5fa"/><path d="M8 40h14l3 3h6l3-3h18v12H8z" fill="#c084fc"/><path class="kn" d="M13 16h14M13 31h10M13 46h18" style="stroke-width:2.5"/>',
    'https://makecode.microbit.org/': '<rect x="6" y="15" width="52" height="34" rx="7" fill="#1e293b"/>' + px(['.X.X.', '.....', 'X...X', '.XXX.'], 22, 20, 4.2, { X: '#f87171' }).replace(/<rect /g, '<rect rx="1" ') + '<circle class="w" cx="13" cy="32" r="4"/><circle class="w" cx="51" cy="32" r="4"/><path d="M14 49v5M24 49v5M32 49v5M40 49v5M50 49v5" stroke="#ffd23f" stroke-width="3"/>',
    'https://ptyxiouxos.gr/': '<path class="n" d="M5 26l27-12 27 12-27 12z"/><path class="n" d="M17 32v11c9 6 21 6 30 0V32l-15 6z"/><path d="M53 29v14" stroke="#ffd23f" stroke-width="3"/><circle class="y" cx="53" cy="45" r="3.5"/>',
    'https://www.typerush.com/': '<path class="r" d="M8 40l4-10 12-4h14l10 7 8 2v7H8z"/><path class="w" d="M26 29h10l6 5H24z" opacity=".85"/><circle class="n" cx="19" cy="42" r="6"/><circle class="n" cx="46" cy="42" r="6"/><circle class="w" cx="19" cy="42" r="2"/><circle class="w" cx="46" cy="42" r="2"/><path d="M4 22h10M2 30h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    'https://www.turtlediary.com/game/typing-ninja.html': '<circle class="n" cx="30" cy="32" r="21"/><rect x="12" y="26" width="36" height="11" rx="5.5" fill="#f1dcc4"/><circle class="n" cx="23" cy="31.5" r="2.6"/><circle class="n" cx="37" cy="31.5" r="2.6"/><path d="M49 24l10-6M50 30l11-1" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/>',
    'https://toonytool.com/': '<path d="M8 12h48v28H32L20 51V40H8z" fill="#fff" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>' + CT(32, 33, 16, 'ΩΧ!', 11),
    'https://www.canva.com/abc': '<path class="w" d="M32 8C17 8 7 19 7 31c0 11 9 19 18 16 5-1 4 5 9 6 13 2 23-9 23-22S46 8 32 8z"/><circle class="r" cx="20" cy="25" r="4.5"/><circle class="y" cx="31" cy="18" r="4.5"/><circle cx="43" cy="22" r="4.5" fill="#22c55e"/><circle class="b" cx="46" cy="34" r="4.5"/><circle cx="20" cy="40" r="5" fill="#f5d0c5" opacity=".7"/>',
    'https://skribbl.io/': '<path class="k" d="M8 46c5-13 10-15 14-6s9 8 14-7"/><path class="y" d="M38 40l3-10 14-14 7 7-14 14z"/><path class="n" d="M38 40l3-10 7 7z" opacity=".5"/>' + T(17, 26, 18, 'ty', '?'),
    'https://makeitmeme.com/': '<rect class="w" x="9" y="7" width="46" height="50" rx="4"/><rect x="14" y="17" width="36" height="28" fill="#93c5fd"/><circle class="y" cx="24" cy="25" r="4"/><path d="M14 45l11-11 8 7 6-5 11 9z" fill="#22c55e"/><path class="kn" d="M19 12.5h26M21 51h22" style="stroke-width:2.5"/>',

    // ---- Γ Για διασκέδαση
    'pong.html': '<path d="M32 7v50" stroke="#64748b" stroke-opacity=".6" stroke-width="2" stroke-dasharray="4 4"/><rect x="9" y="14" width="6" height="18" rx="3" fill="#2563eb"/><rect x="49" y="32" width="6" height="18" rx="3" fill="#ef4444"/><circle cx="38" cy="24" r="5" fill="#f59e0b"/><path d="M19 32l14-7" stroke="#f59e0b" stroke-opacity=".6" stroke-width="2" stroke-dasharray="2 3"/>',
    'tetris.html': px(['.XXX..', '..X...', '......', '......', 'YY.ZZB', 'YYZZ.B', 'RRRRBB'], 11, 7, 7, { X: '#c084fc', Y: '#60a5fa', Z: '#4ade80', B: '#facc15', R: '#f87171' }) + '<path d="M28 24v8M25 29l3 3 3-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    'breakout.html': (function () { var o = '', f = ['#f87171', '#facc15', '#4ade80']; for (var r = 0; r < 3; r++) for (var i = 0; i < 4; i++) o += '<rect x="' + (7 + i * 13) + '" y="' + (9 + r * 7) + '" width="11.5" height="5.5" rx="1" fill="' + f[r] + '"/>'; return o + '<circle class="w" cx="36" cy="40" r="3.5"/><rect class="w" x="22" y="50" width="22" height="5" rx="2.5"/>'; })(),
    'invaders.html': px(['..X.X..', '.XXXXX.', 'XX.X.XX', 'XXXXXXX', 'X.X.X.X', '.X...X.'], 7.5, 13, 7, { X: '#a3e635' }),
    'trilizaInfinite.html': '<path d="M24 10v38M40 10v38M10 24h44M10 38h44" stroke="#334155" stroke-width="3" stroke-linecap="round"/><path d="M13 13l8 8M21 13l-8 8M43 41l8 8M51 41l-8 8" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="31" r="4.5" fill="none" stroke="#2563eb" stroke-width="3"/><path d="M24 56c3-5 6-5 8 0s5 5 8 0c-3-5-6-5-8 0s-5 5-8 0z" fill="none" stroke="#9333ea" stroke-width="2.2"/>',
    'soccer.htm': '<circle cx="24" cy="24" r="15" fill="#f1c27d"/><path d="M10 20c4-12 24-14 28-2-8-5-19-4-28 2z" fill="#7c4a1e"/><circle class="n" cx="19" cy="26" r="2"/><circle class="n" cx="29" cy="26" r="2"/><path d="M20 32q4 3 8 0" fill="none" stroke="#1e3c72" stroke-width="2"/><circle class="w" cx="46" cy="46" r="11"/><path class="n" d="M46 40l5 3.5-2 6h-6l-2-6z"/><path d="M46 35v5M55 43l-4 .5M37 43l4 .5" stroke="#1e3c72" stroke-width="1.6"/>',
    'blobby.htm': '<path d="M30 56V30" stroke="#fff" stroke-width="3"/><path d="M6 56a12 12 0 0 1 24 0z" fill="#38bdf8"/><circle class="w" cx="22" cy="48" r="2.5"/><path d="M34 56a12 12 0 0 1 24 0z" fill="#fb923c"/><circle class="w" cx="42" cy="48" r="2.5"/><circle class="y" cx="22" cy="18" r="6"/><path d="M26 22q8 6 14 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 3"/>',
    'mnimi.html@🎉': '<rect class="w" x="8" y="14" width="22" height="32" rx="4" transform="rotate(-8 19 30)"/><rect class="w" x="34" y="14" width="22" height="32" rx="4" transform="rotate(8 45 30)"/><path class="y" d="M19 22l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z"/><path class="y" d="M45 22l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z"/><path class="k" d="M24 52q8 6 16 0" style="stroke-width:3"/>',
    'diafores.html@🎉': '<circle cx="27" cy="27" r="16" fill="#fff" opacity=".95"/><circle cx="21" cy="25" r="4.5" fill="#ef4444"/><circle cx="33" cy="25" r="4.5" fill="#60a5fa"/>' + T(27, 39, 11, 't', '≠') + '<circle cx="27" cy="27" r="16" fill="none" stroke="#1e3c72" stroke-width="3"/><path d="M39 39l14 14" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',

    // ---- Ζ Εργαλεία
    'klirotida.html': '<circle cx="30" cy="30" r="20" fill="#fff" opacity=".25" stroke="#fff" stroke-width="3"/><circle class="r" cx="24" cy="36" r="6"/><circle class="y" cx="35" cy="38" r="6"/><circle class="b" cx="30" cy="27" r="6"/><circle cx="40" cy="27" r="5" fill="#4ade80"/><path class="k" d="M50 30h8v10"/><path d="M22 52h16l-2-4H24z" fill="#fff"/>',
    'skribbl.html': '<rect class="w" x="10" y="8" width="34" height="48" rx="3"/>' + [18, 28, 38, 48].map(function (y, i) { return '<circle cx="16" cy="' + y + '" r="2.2" fill="' + ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'][i] + '"/><path d="M21 ' + y + 'h' + [17, 13, 18, 11][i] + '" stroke="#1e3c72" stroke-width="2.6" stroke-linecap="round"/>'; }).join('') + '<path class="y" d="M38 56l3-10 13-13 6 6-13 13z"/>',

    // ---- Ιστορίες (μόνο στο Διαδραστικά.html)
    'story-0.html': '<path d="M8 56C20 40 14 30 28 26s20-8 24-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path class="k" d="M50 8v18"/><path class="r" d="M50 8h10l-3 4 3 4H50z"/><circle class="y" cx="10" cy="54" r="4"/>',
    'story-1.html': '<path class="k" d="M32 7v6"/><circle class="y" cx="32" cy="7" r="3"/><rect class="w" x="12" y="14" width="40" height="30" rx="8"/><circle class="b" cx="24" cy="28" r="5"/><circle class="b" cx="40" cy="28" r="5"/><rect class="n" x="24" y="37" width="16" height="3" rx="1.5"/><rect class="w" x="20" y="46" width="24" height="10" rx="3" opacity=".8"/><path class="k" d="M8 26v8M56 26v8"/>',
    'story-2.html': '<path class="k" d="M32 22L22 56M32 22l10 34M26 42h12"/><circle class="y" cx="32" cy="20" r="4"/><path class="k" d="M22 12a14 14 0 0 0 0 16M42 12a14 14 0 0 1 0 16M15 7a22 22 0 0 0 0 26M49 7a22 22 0 0 1 0 26" style="stroke-width:3"/>',
    'story-3.html': '<path d="M32 56V30" stroke="#4ade80" stroke-width="4" stroke-linecap="round"/><path d="M32 36c-14 0-18-10-18-16 10 0 18 4 18 16zM32 30c0-12 8-18 18-18 0 8-6 18-18 18z" fill="#4ade80"/><path d="M8 56h48" stroke="#7c4a1e" stroke-width="5" stroke-linecap="round"/><circle class="y" cx="12" cy="12" r="5"/>',
    'story-4.html': '<rect class="w" x="16" y="16" width="32" height="32" rx="5"/><rect class="n" x="23" y="23" width="18" height="18" rx="3"/><path class="k" d="M24 9v6M32 9v6M40 9v6M24 49v6M32 49v6M40 49v6M9 24h6M9 32h6M9 40h6M49 24h6M49 32h6M49 40h6" style="stroke-width:3"/><path class="y" d="M32 26l1.8 4.2 4.2 1.8-4.2 1.8L32 38l-1.8-4.2-4.2-1.8 4.2-1.8z"/>',
    'story-5.html': '<path class="b" d="M6 42v-8l6-10h24l10 10 12 2v6z"/><path class="w" d="M16 26h8v8H12zM28 26h6l6 8H28z" opacity=".85"/><circle class="n" cx="18" cy="44" r="7"/><circle class="n" cx="46" cy="44" r="7"/><circle class="w" cx="18" cy="44" r="2.5"/><circle class="w" cx="46" cy="44" r="2.5"/>',
    'story-6.html': '<path class="w" d="M40 8c10 0 16 6 16 16L36 44l-16-16z"/><circle class="b" cx="42" cy="22" r="5"/><path class="r" d="M20 28l-8 2-4 8 10-2zM36 44l-2 8-8 4 2-10z"/><path class="y" d="M22 42c-6 2-10 8-12 14 6-2 12-6 14-12z"/><circle class="w" cx="12" cy="12" r="1.8"/><circle class="w" cx="22" cy="6" r="1.2"/><circle class="w" cx="56" cy="52" r="1.6"/>',
  };

  // ---- Εικονίδια για τα emoji των παιχνιδιών (μενού, τίτλοι, κουμπιά): [σχέδιο, φόντο ή '' για σκέτη ζωγραφιά].
  // Μπαίνουν στη θέση της εικόνας Twemoji του emoji.js, άρα φαίνονται παντού (και στον καμβά), ενώ το κείμενο μένει από κάτω.
  // Εφεδρεία: ό,τι λείπει εδώ ή δεν διαβάζεται σωστά, μένει το emoji του emoji.js. localStorage.noIcons = 1 → μόνο emoji.
  var C = function (c) { return '<circle cx="32" cy="32" r="26" fill="' + c + '"/><circle cx="24" cy="23" r="7" fill="#fff" opacity=".3"/>'; };
  var S = function (c) { return '<rect x="7" y="7" width="50" height="50" rx="7" fill="' + c + '"/><rect x="12" y="12" width="20" height="7" rx="3.5" fill="#fff" opacity=".25"/>'; };
  var K = function (n) { return T(32, 45, 32, 'tw', n); };
  var MAG = '<circle cx="26" cy="26" r="17" fill="#bae6fd" stroke="#1e3c72" stroke-width="5"/><path d="M38 38l17 17" stroke="#1e3c72" stroke-width="8" stroke-linecap="round"/><path d="M18 22a9 9 0 0 1 8-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';
  var HAND = '<path d="M27 8a5 5 0 0 1 10 0v20h2a5 5 0 0 1 5 3 5 5 0 0 1 8 4v9c0 9-7 16-16 16h-4c-9 0-14-6-16-12l-4-11a5 5 0 0 1 9-3l2 4V8z" fill="#f1c27d" stroke="#b45309" stroke-width="2"/>';
  var LOCK = function (open) { return '<path d="' + (open ? 'M20 30v-8a12 12 0 0 1 23-5' : 'M20 30v-8a12 12 0 0 1 24 0v8') + '" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/><rect x="12" y="28" width="40" height="30" rx="5" fill="#facc15" stroke="#b45309" stroke-width="2.5"/><circle cx="32" cy="40" r="4" fill="#92400e"/><rect x="30" y="42" width="4" height="8" rx="2" fill="#92400e"/>'; };
  var FLAG = function (inner) { return '<svg x="4" y="13" width="56" height="38" viewBox="0 0 56 38">' + inner + '</svg><rect x="4" y="13" width="56" height="38" fill="none" stroke="#1e293b" stroke-opacity=".3"/>'; };
  var E = {
    // ίδιο σχέδιο με την κάρτα του παιχνιδιού
    '🎨': [I['https://www.canva.com/abc'], '#db2777'], '🎉': [I['cat:🎉'], '#db2777'], '🧸': [I['abc.html'], ''], '🕒': [I['abc.html#clock'], ''],
    '⌨': [I['abc.html#copy'], '#16a34a'], '📝': [I['abc.html#free'], '#16a34a'], '🃏': [I['mnimi.html'], '#16a34a'], '🚢': [I['battleship.html'], '#0d9488'],
    '💻': [I['sub:💻'], '#0d9488'], '🚀': [I['story-6.html'], '#4f46e5'], '🔤': [I['sub:🔤'], '#e5484d'], '🤖': [I['story-1.html'], '#64748b'],
    '✋': [I['sub:✋'], '#16a34a'], '👾': [I['invaders.html'], '#1e293b'], '🔐': [I['kaisaras_kryptografia.html'], '#0d9488'], '🎱': [I['klirotida.html'], '#a16207'],
    '🎗': [I['kremala.html'], '#e5484d'], '🧩': [I['puzzle.html'], '#16a34a'], '📖': [I['cat:📚'], '#b45309'], '🏓': [I['pong.html'], '#db2777'],
    '🪢': [I['tugofwar.html'], '#3b82f6'], '🏃': [I['typing.html'], '#16a34a'], '🏎': [I['https://www.typerush.com/'], '#d97706'], '🔗': [I['cat:🔗'], '#d97706'],
    '🎡': [I['wheel.html'], '#8b5cf6'], '💶': [I['xrimata.html#plirono'], '#3b82f6'], '🧾': [I['xrimata.html#resta'], '#3b82f6'], '🖥': [I['ypologistis.html'], '#0d9488'],
    '🧱': [I['breakout.html'], '#db2777'], '🌧': [I['falling.html'], '#16a34a'], '✂': [I['lexeis.html'], '#e5484d'],
    // σύμβολα σε κουτάκι
    '🔊': ['<path class="w" d="M10 26h9l13-11v34L19 38h-9z"/><path class="k" d="M40 24a10 10 0 0 1 0 16M46 17a19 19 0 0 1 0 30"/>', '#0ea5e9'],
    '⚔': ['<path class="k" d="M14 14l34 34M50 14L16 48" style="stroke-width:5"/><path d="M40 48l8-8M16 40l8 8" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>', '#64748b'],
    '⏱': ['<circle class="w" cx="32" cy="36" r="20"/><rect class="w" x="27" y="7" width="10" height="6" rx="2"/><path class="k" d="M32 13v4M48 18l4-4"/><path class="kn" d="M32 36V24M32 36l7 5"/>', '#0891b2'],
    '➕': ['<path class="k" d="M16 32h32M32 16v32" style="stroke-width:7"/>', '#3b82f6'], '➖': ['<path class="k" d="M16 32h32" style="stroke-width:7"/>', '#3b82f6'],
    '✖': ['<path class="k" d="M19 19l26 26M45 19L19 45" style="stroke-width:7"/>', '#3b82f6'],
    '➗': ['<path class="k" d="M15 32h34" style="stroke-width:7"/><circle class="w" cx="32" cy="18" r="5"/><circle class="w" cx="32" cy="46" r="5"/>', '#3b82f6'],
    '🔄': ['<path class="k" d="M48 27a17 17 0 0 0-31-5M16 37a17 17 0 0 0 31 5" style="stroke-width:5"/><path class="w" d="M13 11v14h14zM51 53V39H37z"/>', '#16a34a'],
    '💾': ['<path class="w" d="M12 10h34l8 8v36H12z"/><rect class="n" x="20" y="10" width="22" height="14"/><rect class="w" x="34" y="13" width="5" height="8"/><rect x="18" y="32" width="28" height="18" rx="2" fill="#bfdbfe"/>', '#2563eb'],
    '📈': ['<path class="k" d="M12 10v42h42"/><path d="M18 44l10-12 8 6 14-18M44 18h7v7" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', '#16a34a'],
    '🔢': [T(32, 42, 24, 'tw', '123'), '#3b82f6'], '🅰': [T(32, 46, 34, 'tw', 'Α'), '#ef4444'],
    '🔠': [T(32, 42, 22, 'tw', 'ΑΒΓ'), '#e5484d'], '🔡': [T(32, 40, 22, 'tw', 'αβγ'), '#e5484d'], '🆘': [T(32, 41, 19, 'tw', 'SOS'), '#ef4444'],
    '⚙': ['<circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="6.28 6.28"/><circle class="w" cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="6" fill="#64748b"/>', '#64748b'],
    '⏩': ['<path class="w" d="M12 16l18 16-18 16zM32 16l18 16-18 16z"/>', '#3b82f6'],
    '⏭': ['<path class="w" d="M9 16l16 16-16 16zM27 16l16 16-16 16z"/><rect class="w" x="45" y="16" width="6" height="32" rx="2"/>', '#3b82f6'],
    '🔀': ['<path class="k" d="M10 20h10c10 0 14 24 24 24h6M10 44h10c10 0 14-24 24-24h6"/><path class="w" d="M48 13l9 7-9 7zM48 37l9 7-9 7z"/>', '#8b5cf6'],
    '♾': ['<path d="M32 32c-6-8-10-12-16-12a12 12 0 0 0 0 24c6 0 10-4 16-12s10-12 16-12a12 12 0 0 1 0 24c-6 0-10-4-16-12z" fill="none" stroke="#fff" stroke-width="6"/>', '#8b5cf6'],
    '🌐': ['<circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="32" cy="32" rx="10" ry="22" fill="none" stroke="#fff" stroke-width="3"/><path d="M10 32h44M14 20h36M14 44h36" stroke="#fff" stroke-width="3"/>', '#0891b2'],
    '📥': ['<path class="k" d="M32 8v24M22 22l10 10 10-10"/><path class="w" d="M8 36h14l4 8h12l4-8h14v18H8z"/>', '#0891b2'],
    '1⃣': [K('1'), '#475569'], '2⃣': [K('2'), '#475569'], '3⃣': [K('3'), '#475569'], '4⃣': [K('4'), '#475569'], '5⃣': [K('5'), '#475569'], '6⃣': [K('6'), '#475569'], '8⃣': [K('8'), '#475569'],
    // ζωγραφιές χωρίς κουτάκι
    '🎯': ['<circle cx="32" cy="32" r="27" fill="#ef4444"/><circle cx="32" cy="32" r="19" fill="#fff"/><circle cx="32" cy="32" r="11" fill="#ef4444"/><circle cx="32" cy="32" r="4" fill="#fff"/><path d="M32 32L54 10" stroke="#1e3c72" stroke-width="4" stroke-linecap="round"/><path d="M50 8l7-1-1 7z" fill="#1e3c72"/>', ''],
    '🧒': ['<circle cx="32" cy="34" r="22" fill="#f1c27d"/><path d="M10 30c0-16 12-22 22-22s22 6 22 22c-6-8-14-10-22-10S16 22 10 30z" fill="#7c4a1e"/><circle cx="24" cy="35" r="3" fill="#1e3c72"/><circle cx="40" cy="35" r="3" fill="#1e3c72"/><path d="M25 45q7 6 14 0" fill="none" stroke="#1e3c72" stroke-width="3" stroke-linecap="round"/><circle cx="17" cy="42" r="3.5" fill="#f9a8a8"/><circle cx="47" cy="42" r="3.5" fill="#f9a8a8"/>', ''],
    '🔵': [C('#3b82f6'), ''], '🔴': [C('#ef4444'), ''], '🟢': [C('#22c55e'), ''], '🟠': [C('#f97316'), ''], '🟡': [C('#facc15'), ''], '🟤': [C('#92400e'), ''],
    '🟧': [S('#f97316'), ''], '🟦': [S('#3b82f6'), ''], '🟩': [S('#22c55e'), ''], '🟨': [S('#facc15'), ''], '⬛': ['<rect x="8" y="8" width="48" height="48" rx="6" fill="#334155"/>', ''],
    '😌': ['<circle cx="32" cy="32" r="27" fill="#ffd23f"/><path d="M18 28q5 4 10 0M36 28q5 4 10 0" fill="none" stroke="#7c4a1e" stroke-width="3" stroke-linecap="round"/><path d="M22 41q10 8 20 0" fill="none" stroke="#7c4a1e" stroke-width="3.5" stroke-linecap="round"/><circle cx="17" cy="38" r="4" fill="#fb923c" opacity=".5"/><circle cx="47" cy="38" r="4" fill="#fb923c" opacity=".5"/>', ''],
    '🫙': ['<rect x="18" y="8" width="28" height="9" rx="2" fill="#a16207"/><path d="M16 20h32c4 0 6 3 6 7v22c0 5-3 8-8 8H18c-5 0-8-3-8-8V27c0-4 2-7 6-7z" fill="#bae6fd" stroke="#1e3c72" stroke-width="2.5"/><path d="M18 30v18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>', ''],
    '🍕': ['<path d="M32 58L8 14q24-12 48 0z" fill="#fcd34d" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/><path d="M8 14q24-12 48 0" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="24" r="4.5" fill="#ef4444"/><circle cx="38" cy="30" r="4.5" fill="#ef4444"/><circle cx="31" cy="41" r="4" fill="#ef4444"/>', ''],
    '❤': ['<path d="M32 55L10 33a12 12 0 0 1 22-17 12 12 0 0 1 22 17z" fill="#ef4444"/><circle cx="20" cy="24" r="4" fill="#fff" opacity=".4"/>', ''],
    '🏆': ['<path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#facc15" stroke="#b45309" stroke-width="2.5"/><path d="M18 13h-7a8 8 0 0 0 9 13M46 13h7a8 8 0 0 1-9 13" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round"/><rect x="28" y="35" width="8" height="9" fill="#facc15" stroke="#b45309" stroke-width="2"/><rect x="18" y="44" width="28" height="11" rx="2" fill="#92400e"/><rect x="24" y="47" width="16" height="4" rx="1" fill="#facc15"/>', ''],
    '🌟': ['<path d="M32 4l8 17 18 2.5-13 12.5 3.3 18L32 46l-16.3 9 3.3-18L6 24.5 24 22z" fill="#ffd23f" stroke="#f59e0b" stroke-width="2"/><path d="M52 44l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM12 44l1.5 3.5 3.5 1.5-3.5 1.5L12 54l-1.5-3.5L7 49l3.5-1.5z" fill="#fde68a"/>', ''],
    '💦': ['<path d="M22 8c6 10 12 16 12 24a12 12 0 0 1-24 0c0-8 6-14 12-24z" fill="#38bdf8"/><path d="M46 26c4 7 8 11 8 16a8 8 0 0 1-16 0c0-5 4-9 8-16z" fill="#7dd3fc"/>', ''],
    '🍎': ['<path d="M32 20c-6-6-22-5-22 13 0 12 9 24 17 22 3-1 7-1 10 0 8 2 17-10 17-22 0-18-16-19-22-13z" fill="#ef4444"/><path d="M32 20c0-6 2-10 6-13" stroke="#7c4a1e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M35 14c4-6 12-7 15-4-3 5-10 7-15 4z" fill="#22c55e"/><ellipse cx="21" cy="30" rx="3.5" ry="6" fill="#fff" opacity=".35"/>', ''],
    '🐱': ['<path d="M10 12l13 11h18l13-11v28a22 18 0 0 1-44 0z" fill="#fb923c"/><ellipse cx="23" cy="36" rx="3.5" ry="4.5" fill="#1e3c72"/><ellipse cx="41" cy="36" rx="3.5" ry="4.5" fill="#1e3c72"/><path d="M29 43h6l-3 3z" fill="#f472b6"/><path d="M26 49q6 3 12 0M5 40h13M5 46h13M46 40h13M46 46h13" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>', ''],
    '🐥': ['<circle cx="32" cy="38" r="19" fill="#facc15"/><circle cx="32" cy="21" r="13" fill="#facc15"/><circle cx="27" cy="19" r="2.5" fill="#1e3c72"/><circle cx="37" cy="19" r="2.5" fill="#1e3c72"/><path d="M28 25l4 4 4-4z" fill="#f97316"/><path d="M14 38q-6-2-8 4 6 2 10 0zM50 38q6-2 8 4-6 2-10 0z" fill="#eab308"/><path d="M25 56v5M39 56v5" stroke="#f97316" stroke-width="3" stroke-linecap="round"/>', ''],
    '🎈': ['<ellipse cx="32" cy="26" rx="17" ry="20" fill="#ef4444"/><path d="M29 46h6l-3 4z" fill="#b91c1c"/><path d="M32 50c-4 4 4 6 0 12" stroke="#94a3b8" stroke-width="2" fill="none"/><ellipse cx="25" cy="18" rx="4" ry="7" fill="#fff" opacity=".35"/>', ''],
    '🔍': [MAG, ''], '🔎': ['<g transform="translate(64 0) scale(-1 1)">' + MAG + '</g>', ''],
    '📂': ['<path d="M6 16h18l5 5h27v30H6z" fill="#eab308"/><path d="M6 51l8-22h46l-8 22z" fill="#facc15"/>', ''],
    '⚓': ['<circle cx="32" cy="12" r="5" fill="none" stroke="#94a3b8" stroke-width="4"/><path d="M32 17v38M20 26h24M10 38c2 10 12 16 22 17 10-1 20-7 22-17" fill="none" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/><path d="M6 40l5-6 4 7zM58 40l-5-6-4 7z" fill="#94a3b8"/>', ''],
    '🇬🇷': [FLAG('<rect width="56" height="38" fill="#0d5eaf"/><path d="M0 6.3h56M0 14.8h56M0 23.2h56M0 31.7h56" stroke="#fff" stroke-width="4.2"/><rect width="21" height="21" fill="#0d5eaf"/><path d="M10.5 0v21M0 10.5h21" stroke="#fff" stroke-width="4.2"/>'), ''],
    '🇬🇧': [FLAG('<rect width="56" height="38" fill="#1e3a8a"/><path d="M0 0l56 38M56 0L0 38" stroke="#fff" stroke-width="7"/><path d="M0 0l56 38M56 0L0 38" stroke="#dc2626" stroke-width="2.5"/><path d="M28 0v38M0 19h56" stroke="#fff" stroke-width="11"/><path d="M28 0v38M0 19h56" stroke="#dc2626" stroke-width="6"/>'), ''],
    '🎲': ['<g transform="rotate(-12 32 32)"><rect x="10" y="10" width="44" height="44" rx="9" fill="#fff" stroke="#1e3c72" stroke-width="3"/><circle cx="21" cy="21" r="4" fill="#ef4444"/><circle cx="32" cy="32" r="4" fill="#1e3c72"/><circle cx="43" cy="43" r="4" fill="#1e3c72"/><circle cx="43" cy="21" r="4" fill="#1e3c72"/><circle cx="21" cy="43" r="4" fill="#1e3c72"/></g>', ''],
    '🏡': ['<rect x="4" y="48" width="56" height="10" rx="3" fill="#22c55e"/><path d="M15 28v22h30V28L30 15z" fill="#fde68a"/><path d="M10 30L30 12l20 18" fill="none" stroke="#dc2626" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="36" width="9" height="14" fill="#92400e"/><rect x="18" y="32" width="6" height="6" fill="#60a5fa"/><circle cx="53" cy="38" r="7" fill="#16a34a"/><rect x="52" y="44" width="2.5" height="6" fill="#7c4a1e"/>', ''],
    '🐠': ['<path d="M8 32c8-14 28-16 40-4l10-8v24l-10-8C36 48 16 46 8 32z" fill="#f97316"/><path d="M22 20c2 8 2 16 0 24M32 19c2 9 2 17 0 26" stroke="#fff" stroke-width="4"/><circle cx="15" cy="29" r="2.5" fill="#1e3c72"/>', ''],
    '🐣': ['<circle cx="32" cy="24" r="13" fill="#facc15"/><circle cx="27" cy="22" r="2.2" fill="#1e3c72"/><circle cx="37" cy="22" r="2.2" fill="#1e3c72"/><path d="M29 27l3 3 3-3z" fill="#f97316"/><path d="M10 36l6-6 6 6 6-6 6 6 6-6 6 6 6-6 2 6c0 12-10 20-22 20S10 48 10 36z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>', ''],
    '🦊': ['<path d="M8 10l14 14h20l14-14v20c0 14-10 26-24 26S8 44 8 30z" fill="#f97316"/><path d="M14 36c6 0 12 4 18 18 6-14 12-18 18-18-2 12-10 20-18 20s-16-8-18-20z" fill="#fff"/><circle cx="23" cy="32" r="3" fill="#1e3c72"/><circle cx="41" cy="32" r="3" fill="#1e3c72"/><ellipse cx="32" cy="46" rx="3.5" ry="2.5" fill="#1e3c72"/>', ''],
    '🦁': ['<circle cx="32" cy="32" r="27" fill="#b45309"/><circle cx="18" cy="17" r="5" fill="#fbbf24"/><circle cx="46" cy="17" r="5" fill="#fbbf24"/><circle cx="32" cy="34" r="18" fill="#fbbf24"/><circle cx="25" cy="31" r="2.8" fill="#1e3c72"/><circle cx="39" cy="31" r="2.8" fill="#1e3c72"/><path d="M28 39h8l-4 4z" fill="#7c2d12"/><path d="M32 43v3M27 47q5 3 10 0" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/>', ''],
    '🧮': ['<rect x="6" y="8" width="52" height="48" rx="4" fill="none" stroke="#92400e" stroke-width="5"/><path d="M8 22h48M8 34h48M8 46h48" stroke="#a16207" stroke-width="2"/>' + [[22, '#ef4444', [14, 21, 28]], [34, '#3b82f6', [14, 21, 44, 51]], [46, '#22c55e', [14, 37, 44, 51]]].map(function (r) { return r[2].map(function (x) { return '<circle cx="' + x + '" cy="' + r[0] + '" r="3.5" fill="' + r[1] + '"/>'; }).join(''); }).join(''), ''],
    '👆': [HAND, ''], '👇': ['<g transform="translate(0 64) scale(1 -1)">' + HAND + '</g>', ''],
    '👁': ['<path d="M4 32c8-14 18-20 28-20s20 6 28 20c-8 14-18 20-28 20S12 46 4 32z" fill="#fff" stroke="#1e3c72" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#3b82f6"/><circle cx="32" cy="32" r="5" fill="#1e3c72"/><circle cx="35" cy="29" r="2" fill="#fff"/>', ''],
    '👀': ['<ellipse cx="20" cy="32" rx="12" ry="16" fill="#fff" stroke="#1e3c72" stroke-width="3"/><ellipse cx="44" cy="32" rx="12" ry="16" fill="#fff" stroke="#1e3c72" stroke-width="3"/><circle cx="24" cy="34" r="6" fill="#1e3c72"/><circle cx="48" cy="34" r="6" fill="#1e3c72"/><circle cx="26" cy="32" r="2" fill="#fff"/><circle cx="50" cy="32" r="2" fill="#fff"/>', ''],
    '🙈': ['<circle cx="32" cy="32" r="24" fill="#a16207"/><circle cx="10" cy="32" r="7" fill="#fcd9a8"/><circle cx="54" cy="32" r="7" fill="#fcd9a8"/><ellipse cx="32" cy="40" rx="17" ry="14" fill="#fcd9a8"/><path d="M8 30c8-6 18-6 24 0 6-6 16-6 24 0v7H8z" fill="#d97706"/><path d="M16 30v7M22 28v9M42 28v9M48 30v7" stroke="#92400e" stroke-width="1.5"/><ellipse cx="32" cy="44" rx="3" ry="2" fill="#7c2d12"/><path d="M26 50q6 3 12 0" stroke="#7c2d12" stroke-width="2" fill="none" stroke-linecap="round"/>', ''],
    '🐢': ['<circle cx="55" cy="34" r="6" fill="#84cc16"/><circle cx="57" cy="32" r="1.5" fill="#1e3c72"/><ellipse cx="18" cy="49" rx="5" ry="3.5" fill="#84cc16"/><ellipse cx="44" cy="49" rx="5" ry="3.5" fill="#84cc16"/><path d="M12 38l-6 2" stroke="#84cc16" stroke-width="4" stroke-linecap="round"/><ellipse cx="31" cy="37" rx="20" ry="14" fill="#16a34a"/><path d="M19 35h24M25 26l-4 20M37 26l4 20" stroke="#86efac" stroke-width="2.5"/>', ''],
    '🐇': ['<ellipse cx="22" cy="12" rx="4" ry="11" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2" transform="rotate(-15 22 12)"/><ellipse cx="31" cy="12" rx="4" ry="11" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2" transform="rotate(10 31 12)"/><ellipse cx="38" cy="44" rx="18" ry="13" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/><circle cx="28" cy="28" r="11" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/><circle cx="56" cy="42" r="4" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/><circle cx="24" cy="27" r="2" fill="#1e3c72"/><circle cx="18" cy="31" r="2" fill="#f472b6"/>', ''],
    '🐌': ['<path d="M4 54c0-4 4-6 10-6h30c8 0 12-4 12-14l4 2c0 14-6 18-16 18z" fill="#a3e635"/><circle cx="30" cy="34" r="15" fill="#d97706"/><path d="M21 34a9 9 0 1 0 9-9 5 5 0 1 0 5 5" fill="none" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/><path d="M54 32l-2-10M58 34l2-10" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round"/>', ''],
    '🏁': ['<path d="M12 8v52" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>' + px(['XoXoX', 'oXoXo', 'XoXoX', 'oXoXo'], 14, 10, 8, { X: '#1e293b', o: '#fff' }), ''],
    '🛡': ['<path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z" fill="#3b82f6" stroke="#1e3c72" stroke-width="3"/><path d="M32 12v40c10-4 16-12 16-22V18z" fill="#60a5fa"/><path d="M22 28l10 8 10-8" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>', ''],
    '🔫': ['<path d="M6 20h40l6 6h6v8H30l-4 4v12a3 3 0 0 1-3 3h-8l2-17H10l-4-6z" fill="#22c55e" stroke="#166534" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="26" r="3" fill="#ffd23f"/><rect x="34" y="23" width="10" height="5" rx="2" fill="#ffd23f"/>', ''],
    '🏛': ['<path d="M6 22L32 8l26 14z" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><rect x="8" y="22" width="48" height="4" fill="#cbd5e1"/>' + [11, 20.5, 29.5, 38.5, 47].map(function (x) { return '<rect x="' + x + '" y="27" width="6" height="22" fill="#e2e8f0" stroke="#94a3b8"/>'; }).join('') + '<rect x="6" y="49" width="52" height="7" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>', ''],
    '📘': ['<rect x="12" y="6" width="38" height="52" rx="3" fill="#2563eb"/><rect x="12" y="6" width="7" height="52" rx="2" fill="#1e3a8a"/><rect x="24" y="14" width="20" height="8" rx="2" fill="#bfdbfe"/>', ''],
    '✨': ['<path d="M24 6l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#ffd23f"/><path d="M46 32l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#fde68a"/><path d="M48 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fef9c3"/>', ''],
    '💡': ['<path d="M32 6a17 17 0 0 0-10 31c2 2 3 4 3 7h14c0-3 1-5 3-7A17 17 0 0 0 32 6z" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/><rect x="24" y="46" width="16" height="5" rx="2" fill="#94a3b8"/><rect x="25" y="52" width="14" height="5" rx="2" fill="#64748b"/><path d="M27 32l5-6 5 6" fill="none" stroke="#ca8a04" stroke-width="2.5" stroke-linecap="round"/>', ''],
    '🔒': [LOCK(false), ''], '🔓': [LOCK(true), ''],
    '📋': ['<rect x="10" y="10" width="44" height="50" rx="4" fill="#b45309"/><rect x="15" y="16" width="34" height="40" rx="2" fill="#fff"/><rect x="22" y="5" width="20" height="10" rx="3" fill="#94a3b8"/><path d="M20 28h24M20 36h24M20 44h16" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>', ''],
    '🗑': ['<rect x="10" y="12" width="44" height="7" rx="2" fill="#64748b"/><rect x="26" y="7" width="12" height="6" rx="2" fill="#64748b"/><path d="M14 21h36l-3 35H17z" fill="#94a3b8"/><path d="M24 27v24M32 27v24M40 27v24" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>', ''],
    '👥': ['<circle cx="22" cy="20" r="9" fill="#60a5fa"/><path d="M6 50c0-10 7-17 16-17s16 7 16 17z" fill="#60a5fa"/><circle cx="42" cy="22" r="9" fill="#3b82f6"/><path d="M26 54c0-10 7-17 16-17s16 7 16 17z" fill="#3b82f6"/>', ''],
    '👤': ['<circle cx="32" cy="20" r="11" fill="#60a5fa"/><path d="M12 56c0-12 9-21 20-21s20 9 20 21z" fill="#60a5fa"/>', ''],
    '⚖': ['<path d="M32 8v44M20 56h24M12 18h40" stroke="#475569" stroke-width="4" stroke-linecap="round"/><path d="M12 18L5 34h14zM52 18l-7 16h14z" fill="none" stroke="#475569" stroke-width="2"/><path d="M4 34a8 5 0 0 0 16 0zM44 34a8 5 0 0 0 16 0z" fill="#facc15"/><circle cx="32" cy="8" r="3" fill="#facc15"/>', ''],
    '🔨': ['<path d="M36 28L10 54" stroke="#b45309" stroke-width="8" stroke-linecap="round"/><rect x="28" y="8" width="30" height="14" rx="3" fill="#64748b" transform="rotate(45 43 15)"/>', ''],
    '👏': ['<rect x="14" y="16" width="20" height="36" rx="10" fill="#f1c27d" stroke="#b45309" stroke-width="2" transform="rotate(-20 24 34)"/><rect x="30" y="16" width="20" height="36" rx="10" fill="#fcd9a8" stroke="#b45309" stroke-width="2" transform="rotate(20 40 34)"/><path d="M8 14l4 5M32 4v6M56 14l-4 5" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>', ''],
    '🧠': ['<path d="M32 10c-4-4-14-3-16 4-7 1-10 8-7 14-4 5-2 13 4 15 1 7 9 10 15 6 2 3 2 3 4 3s2 0 4-3c6 4 14 1 15-6 6-2 8-10 4-15 3-6 0-13-7-14-2-7-12-8-16-4z" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/><path d="M32 12v40M22 22c4 2 4 6 0 8M42 22c-4 2-4 6 0 8M20 38c4-2 8 0 8 4M44 38c-4-2-8 0-8 4" fill="none" stroke="#db2777" stroke-width="2.5" stroke-linecap="round"/>', ''],
    '📍': ['<path d="M32 58S12 36 12 24a20 20 0 0 1 40 0c0 12-20 34-20 34z" fill="#ef4444"/><circle cx="32" cy="24" r="8" fill="#fff"/>', ''],
    '⚠': ['<path d="M32 6L60 54H4z" fill="#facc15" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><path d="M32 22v16" stroke="#1e3c72" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="46" r="3.5" fill="#1e3c72"/>', ''],
    '👍': ['<path d="M22 28l10-18c4-2 8 1 7 6l-3 10h14c4 0 7 4 6 8l-4 18c-1 4-4 6-8 6H22z" fill="#f1c27d" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="28" width="12" height="30" rx="3" fill="#3b82f6"/>', ''],
    '📏': ['<rect x="4" y="22" width="56" height="20" rx="3" fill="#facc15" stroke="#b45309" stroke-width="2"/><path d="M12 22v8M20 22v5M28 22v8M36 22v5M44 22v8M52 22v5" stroke="#92400e" stroke-width="2"/>', ''],
    '🍀': ['<circle cx="22" cy="22" r="10" fill="#22c55e"/><circle cx="42" cy="22" r="10" fill="#16a34a"/><circle cx="22" cy="40" r="10" fill="#16a34a"/><circle cx="42" cy="40" r="10" fill="#22c55e"/><path d="M32 31c4 10 8 18 14 26" stroke="#15803d" stroke-width="4" fill="none" stroke-linecap="round"/>', ''],
    '👨‍🏫': ['<rect x="26" y="6" width="34" height="26" rx="2" fill="#166534" stroke="#a16207" stroke-width="3"/><path d="M32 14h12M32 22h20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M2 60c0-14 6-24 14-24s14 10 14 24z" fill="#3b82f6"/><path d="M24 40l10-10" stroke="#f1c27d" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="24" r="8" fill="#f1c27d"/><path d="M8 22c0-8 16-8 16 0-4-3-12-3-16 0z" fill="#7c4a1e"/>', ''],
    '💼': ['<rect x="22" y="10" width="20" height="10" rx="3" fill="none" stroke="#7c2d12" stroke-width="4"/><rect x="6" y="18" width="52" height="36" rx="5" fill="#b45309"/><rect x="6" y="30" width="52" height="4" fill="#7c2d12"/><rect x="28" y="28" width="8" height="8" rx="1" fill="#facc15"/>', ''],
    '✏': ['<g transform="rotate(45 32 32)"><rect x="24" y="2" width="16" height="44" fill="#facc15" stroke="#b45309" stroke-width="2"/><rect x="24" y="2" width="16" height="8" fill="#f472b6"/><path d="M24 46l8 14 8-14z" fill="#fde68a" stroke="#b45309" stroke-width="2"/><path d="M29 55l3 5 3-5z" fill="#1e3c72"/></g>', ''],
    '🐶': ['<ellipse cx="14" cy="26" rx="8" ry="16" fill="#92400e"/><ellipse cx="50" cy="26" rx="8" ry="16" fill="#92400e"/><circle cx="32" cy="34" r="20" fill="#fcd9a8"/><ellipse cx="32" cy="44" rx="10" ry="8" fill="#fff"/><circle cx="25" cy="31" r="3" fill="#1e3c72"/><circle cx="39" cy="31" r="3" fill="#1e3c72"/><ellipse cx="32" cy="40" rx="4.5" ry="3.5" fill="#1e3c72"/><path d="M32 44v3M27 48q5 3 10 0" stroke="#1e3c72" stroke-width="2" fill="none" stroke-linecap="round"/>', ''],
    '🐲': ['<path d="M16 16l-4-10 12 8zM48 16l4-10-12 8z" fill="#facc15"/><circle cx="32" cy="32" r="20" fill="#22c55e"/><ellipse cx="32" cy="44" rx="14" ry="10" fill="#86efac"/><circle cx="24" cy="28" r="4" fill="#fff"/><circle cx="40" cy="28" r="4" fill="#fff"/><circle cx="24" cy="28" r="2" fill="#1e3c72"/><circle cx="40" cy="28" r="2" fill="#1e3c72"/><circle cx="27" cy="42" r="1.8" fill="#166534"/><circle cx="37" cy="42" r="1.8" fill="#166534"/>', ''],
    '🪄': ['<path d="M12 54L44 22" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/><path d="M40 26l6-6" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M50 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd23f"/><circle cx="56" cy="30" r="2.5" fill="#ffd23f"/><circle cx="34" cy="10" r="2" fill="#ffd23f"/>', ''],
    '🪣': ['<path d="M12 20h40l-5 36H17z" fill="#3b82f6"/><ellipse cx="32" cy="20" rx="20" ry="5" fill="#1e3a8a"/><path d="M12 20c0-16 40-16 40 0" fill="none" stroke="#64748b" stroke-width="3"/><path d="M44 22c4 2 6 6 4 12-2 4 2 6 4 4" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>', ''],
    '💧': ['<path d="M32 6c10 16 18 24 18 34a18 18 0 0 1-36 0c0-10 8-18 18-34z" fill="#38bdf8"/><path d="M22 40a10 10 0 0 0 8 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>', ''],
    '🖼': ['<rect x="6" y="10" width="52" height="44" rx="3" fill="#b45309"/><rect x="12" y="16" width="40" height="32" fill="#bae6fd"/><circle cx="22" cy="25" r="5" fill="#facc15"/><path d="M12 48l14-14 9 8 7-6 10 12z" fill="#22c55e"/>', ''],
    '📚': ['<rect x="8" y="44" width="48" height="10" rx="2" fill="#ef4444"/><rect x="12" y="33" width="44" height="10" rx="2" fill="#3b82f6"/><rect x="6" y="22" width="44" height="10" rx="2" fill="#22c55e"/><rect x="14" y="11" width="40" height="10" rx="2" fill="#facc15"/>', ''],
    '🧹': ['<path d="M44 6L28 30" stroke="#92400e" stroke-width="5" stroke-linecap="round"/><path d="M22 28l12 8-6 22c-8-2-18-8-22-14z" fill="#facc15" stroke="#b45309" stroke-width="2"/><path d="M14 44l8-8M18 50l9-10M24 54l7-12" stroke="#b45309" stroke-width="1.8"/>', ''],
    '🔑': ['<circle cx="18" cy="32" r="12" fill="none" stroke="#facc15" stroke-width="7"/><path d="M30 32h28M50 32v10M42 32v7" stroke="#facc15" stroke-width="7" stroke-linecap="round"/>', ''],
    '🐧': ['<ellipse cx="32" cy="36" rx="20" ry="24" fill="#1e293b"/><ellipse cx="32" cy="40" rx="13" ry="18" fill="#fff"/><circle cx="26" cy="22" r="3" fill="#fff"/><circle cx="38" cy="22" r="3" fill="#fff"/><circle cx="26" cy="22" r="1.5" fill="#1e293b"/><circle cx="38" cy="22" r="1.5" fill="#1e293b"/><path d="M27 28h10l-5 6z" fill="#f59e0b"/><ellipse cx="22" cy="60" rx="7" ry="3" fill="#f59e0b"/><ellipse cx="42" cy="60" rx="7" ry="3" fill="#f59e0b"/>', ''],
    '📅': ['<rect x="8" y="10" width="48" height="46" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M8 15a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v9H8z" fill="#ef4444"/><path d="M20 6v8M44 6v8" stroke="#475569" stroke-width="4" stroke-linecap="round"/>' + T(32, 50, 22, 't', '17'), ''],
    '📷': ['<rect x="6" y="18" width="52" height="36" rx="6" fill="#475569"/><path d="M22 18l4-8h12l4 8z" fill="#475569"/><circle cx="32" cy="36" r="12" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/><circle cx="28" cy="32" r="3" fill="#fff" opacity=".6"/><circle cx="50" cy="25" r="2.5" fill="#facc15"/>', ''],
    '⚽': ['<circle cx="32" cy="32" r="26" fill="#fff" stroke="#1e293b" stroke-width="2.5"/><path d="M32 22l9 6-3 10H26l-3-10z" fill="#1e293b"/><path d="M32 22V7M41 28l13-5M38 38l8 12M26 38l-8 12M23 28L10 23" stroke="#1e293b" stroke-width="2"/>', ''],
    '💬': ['<path d="M8 12h48v32H28L16 56V44H8z" fill="#fff" stroke="#1e3c72" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="28" r="3" fill="#1e3c72"/><circle cx="32" cy="28" r="3" fill="#1e3c72"/><circle cx="42" cy="28" r="3" fill="#1e3c72"/>', ''],
    '🧑‍✈': ['<circle cx="32" cy="34" r="18" fill="#f1c27d"/><path d="M12 24c4-14 36-14 40 0z" fill="#1e3a8a"/><rect x="10" y="22" width="44" height="6" rx="3" fill="#1e293b"/><circle cx="32" cy="17" r="4" fill="#facc15"/><circle cx="25" cy="36" r="2.5" fill="#1e3c72"/><circle cx="39" cy="36" r="2.5" fill="#1e3c72"/><path d="M26 44q6 4 12 0" stroke="#1e3c72" stroke-width="2.5" fill="none" stroke-linecap="round"/>', ''],
    '🎥': ['<rect x="6" y="22" width="36" height="28" rx="4" fill="#475569"/><path d="M42 30l16-8v28l-16-8z" fill="#475569"/><circle cx="16" cy="14" r="8" fill="#1e293b"/><circle cx="34" cy="14" r="8" fill="#1e293b"/><circle cx="16" cy="14" r="3" fill="#94a3b8"/><circle cx="34" cy="14" r="3" fill="#94a3b8"/><circle cx="14" cy="30" r="3" fill="#ef4444"/>', ''],
    '🪟': ['<rect x="8" y="8" width="48" height="48" rx="3" fill="#bae6fd" stroke="#92400e" stroke-width="5"/><path d="M32 8v48M8 32h48" stroke="#92400e" stroke-width="5"/><path d="M14 22l6-8M38 22l8-10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', ''],
    '🦆': ['<ellipse cx="34" cy="42" rx="22" ry="14" fill="#facc15"/><circle cx="22" cy="22" r="12" fill="#facc15"/><path d="M6 22h8l-2 6H4z" fill="#f97316"/><circle cx="20" cy="19" r="2.5" fill="#1e3c72"/><path d="M30 40c6 6 14 6 18-2" fill="none" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>', ''],
    '🗂': ['<rect x="14" y="10" width="14" height="8" rx="2" fill="#ef4444"/><rect x="30" y="12" width="14" height="8" rx="2" fill="#3b82f6"/><path d="M8 16h16l4 6h28v32H8z" fill="#f59e0b"/><path d="M8 24h48v30H8z" fill="#fbbf24"/><path d="M16 36h32M16 44h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', ''],
    '🖱': ['<rect x="16" y="6" width="32" height="52" rx="16" fill="#fff" stroke="#1e3c72" stroke-width="3"/><path d="M32 6v20M16 26h32" stroke="#1e3c72" stroke-width="3"/><rect x="29" y="12" width="6" height="10" rx="3" fill="#3b82f6"/>', ''],
    '📐': ['<path d="M8 56V8l48 48z" fill="#facc15" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 48V28l20 20z" fill="#fde68a"/><path d="M8 16h5M8 24h5M8 32h5M8 40h5" stroke="#92400e" stroke-width="2"/>', ''],
    '🎵': ['<path d="M24 14l28-6v34M24 14v34" fill="none" stroke="#8b5cf6" stroke-width="5" stroke-linejoin="round"/><ellipse cx="17" cy="49" rx="8" ry="6" fill="#8b5cf6"/><ellipse cx="45" cy="43" rx="8" ry="6" fill="#8b5cf6"/>', ''],
    '💥': ['<path d="M32 4l6 16 16-8-8 16 16 6-16 6 8 16-16-8-6 16-6-16-16 8 8-16-16-6 16-6-8-16 16 8z" fill="#f97316"/><path d="M32 18l3 9 9-4-4 9 9 4-9 4 4 9-9-4-3 9-3-9-9 4 4-9-9-4 9-4-4-9 9 4z" fill="#ffd23f"/>', ''],
    '❔': ['<circle cx="32" cy="32" r="27" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M23 24a9 9 0 1 1 13 8c-3 2-4 3-4 7" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="48" r="4" fill="#64748b"/>', ''],
    '🛒': ['<path d="M18 18h36l-5 18H22z" fill="#60a5fa"/><path d="M4 10h8l8 30h30l6-22H16" fill="none" stroke="#1e3c72" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="52" r="5" fill="#1e3c72"/><circle cx="46" cy="52" r="5" fill="#1e3c72"/>', ''],
    '🪙': ['<circle cx="32" cy="32" r="26" fill="#facc15" stroke="#b45309" stroke-width="3"/><circle cx="32" cy="32" r="19" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="3 3"/><text x="32" y="42" font-size="26" fill="#92400e">€</text>', ''],
    // μέσα σε κείμενο και στην αρχική
    '🎮': ['<rect x="4" y="20" width="56" height="28" rx="14" fill="#ffd23f"/><path d="M18 28v12M12 34h12" stroke="#1e3c72" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="30" r="3.5" fill="#e5484d"/><circle cx="50" cy="38" r="3.5" fill="#3b82f6"/>', ''],
    '📄': ['<path d="M14 5h24l12 12v42H14z" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/><path d="M38 5v12h12z" fill="#94a3b8"/><path d="M20 28h24M20 36h24M20 44h16" stroke="#f97316" stroke-width="4" stroke-linecap="round"/>', ''],
    '⬇': ['<path d="M32 6v32M18 26l14 14 14-14" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 46v10h48V46" fill="none" stroke="#1e3c72" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', ''],
    '🧭': ['<circle cx="32" cy="32" r="25" fill="#fff"/><circle cx="32" cy="32" r="25" fill="none" stroke="#ffd23f" stroke-width="5"/><path d="M32 12l7 20H25z" fill="#ef4444"/><path d="M32 52l-7-20h14z" fill="#1e3c72"/>', ''],
    '❓': ['<circle cx="32" cy="32" r="27" fill="#ffd23f"/><path d="M23 24a9 9 0 1 1 13 8c-3 2-4 3-4 7" fill="none" stroke="#1e3c72" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="48" r="4" fill="#1e3c72"/>', ''],
    '⭐': ['<path d="M32 5l8 17 18 2.5-13 12.5 3.3 18L32 46l-16.3 9 3.3-18L6 24.5 24 22z" fill="#ffd23f" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>', ''],
    '🔥': ['<path d="M32 4c4 12 18 18 18 34a18 18 0 0 1-36 0c0-9 5-14 8-18 1 6 4 9 7 10-2-10 1-19 3-26z" fill="#f97316"/><path d="M32 30c3 7 9 10 9 18a9 9 0 0 1-18 0c0-6 6-9 9-18z" fill="#ffd23f"/>', ''],
    '⚡': ['<path d="M38 4L12 36h16l-4 24 28-34H36z" fill="#ffd23f" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>', ''],
    '🏀': ['<circle cx="32" cy="32" r="26" fill="#f97316"/><path d="M6 32h52M32 6v52M14 13c8 9 8 29 0 38M50 13c-8 9-8 29 0 38" fill="none" stroke="#7c2d12" stroke-width="3"/>', ''],
    '🎳': ['<path d="M32 4c6 0 7 8 5 14-2 5 9 13 9 26 0 10-6 16-14 16s-14-6-14-16c0-13 11-21 9-26-2-6-1-14 5-14z" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/><path d="M26 18h12M25 23h14" stroke="#ef4444" stroke-width="3"/>', ''],
    '💨': ['<path d="M6 22h30a8 8 0 1 0-8-8M6 34h44a8 8 0 1 1-8 8M6 46h22" fill="none" stroke="#7dd3fc" stroke-width="5" stroke-linecap="round"/>', ''],
    '🧲': ['<path d="M14 10v22a18 18 0 0 0 36 0V10H38v22a6 6 0 0 1-12 0V10z" fill="#ef4444"/><path d="M14 10h12v8H14zM38 10h12v8H38z" fill="#e2e8f0"/>', ''],
    '🏠': ['<path d="M15 28v26h34V28" fill="#fff"/><rect x="27" y="38" width="10" height="16" fill="#1e3c72"/><path d="M8 30L32 8l24 22" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', ''],
  };

  var gid = 0;
  // bg: χρώμα, ή αριθμός = απόχρωση → φόντο σε δύο τόνους (ανοιχτό πάνω αριστερά, σκούρο και λίγο αλλιώτικο κάτω δεξιά)
  function svg(g, bg, cls) {
    var fill = bg, defs = '';
    if (typeof bg === 'number') {
      var id = 'ig' + (++gid);
      defs = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + bg + ',95%,93%)"/><stop offset="1" stop-color="hsl(' + (bg + 35) + ',85%,78%)"/></linearGradient></defs>';
      cls += ' p'; g = g.replace(/stroke="#fff"(?! stroke-width="1)/g, 'stroke="#1e3c72"');  // παστέλ: το άσπρο δεν θα φαινόταν
      fill = 'url(#' + id + ')';
    }
    return '<svg class="ico ' + cls + '" viewBox="0 0 64 64" aria-hidden="true">' + defs
      + (bg !== '' && bg != null ? '<rect width="64" height="64" rx="15" fill="' + fill + '"/><path d="M15 2h34a13 13 0 0 1 13 13v6C40 27 20 18 2 24v-9A13 13 0 0 1 15 2z" fill="#fff" opacity=".18"/>' : '') + g + '</svg>';
  }
  var RULES = '.w{fill:#fff}.y{fill:#ffd23f}.n{fill:#1e3c72}.r{fill:#ef4444}.b{fill:#60a5fa}'
    + '.k{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}'
    + '.kn{fill:none;stroke:#1e3c72;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
    + 'text{font-family:Arial,sans-serif;font-weight:900;text-anchor:middle}.t{fill:#1e3c72}.tw{fill:#fff}.ty{fill:#ffd23f}';
  var css = RULES.replace(/(^|\})([^{}]+)\{/g, function (a, b, sel) { return b + sel.split(',').map(function (x) { return '.ico ' + x; }).join(',') + '{'; })
    + '.card .emoji{flex:0 0 auto;margin-right:6px;line-height:0}'
    + '.card .header{padding-right:64px}.grid.subs .card .header{padding-right:80px}'  // χώρος για τον αριθμό της κάρτας (Α5 VIII) πάνω δεξιά
    + '.card .emoji .ico{width:76px;height:76px;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}'
    + '.catcard .emoji .ico{width:88px;height:88px;display:block;margin:0 auto;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}'
    + '.ico.p .w{stroke:#1e3c72;stroke-width:1.6}.ico.p .k{stroke:#1e3c72}.ico.p .tw{fill:#1e3c72}.ico.p .ty{fill:#d97706}.ico.p .y{stroke:#b45309;stroke-width:1.4}'
    + '.ico.h{width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:.3em}';

  // ---- τα σχέδια μπαίνουν στη θέση των εικόνων του emoji.js (που ορίζει το EMOJI_SVG μετά από εμάς)
  var off = false; try { off = !!localStorage.getItem('noIcons'); } catch (e) {}
  function standalone(g, bg, a, d) {
    var H = a && d ? 64 * (a - d) : 64, y = (64 - H) / 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ' + y.toFixed(2) + ' 64 ' + H.toFixed(2) + '"><style>' + RULES + '</style>'
      + (bg ? '<rect width="64" height="64" rx="15" fill="' + bg + '"/><path d="M15 2h34a13 13 0 0 1 13 13v6C40 27 20 18 2 24v-9A13 13 0 0 1 15 2z" fill="#fff" opacity=".2"/><rect y="40" width="64" height="24" rx="15" fill="#000" opacity=".12"/>' : '') + g + '</svg>';
  }
  function good(x) {  // μόνο σωστό SVG· αλλιώς μένει το emoji
    try { return !window.DOMParser || !new DOMParser().parseFromString(x, 'image/svg+xml').getElementsByTagName('parsererror').length; } catch (e) { return false; }
  }
  function apply(v) {
    if (off || !v || !v.k || !v.p || v.ownIcons) return;
    v.ownIcons = 1;
    Object.keys(E).forEach(function (e) {
      var c = [e, e + '️', e.replace('⃣', '️⃣')], i;
      for (var j = 0; j < c.length && i === undefined; j++) i = v.k[c[j]];
      if (i === undefined || !E[e][0]) return;
      var x = standalone(E[e][0], E[e][1], v.a, v.d);
      if (good(x)) v.p[i] = x;
    });
  }
  if (window.EMOJI_SVG) apply(window.EMOJI_SVG);
  else try {
    var store;
    Object.defineProperty(window, 'EMOJI_SVG', { configurable: true, enumerable: true, get: function () { return store; },
      set: function (v) { try { apply(v); } catch (e) {} store = v; } });
  } catch (e) {}

  // ---- χρώματα: κύρια χρώματα για τις πρώτες κατηγορίες, μετά τα ενδιάμεσα (μισή απόσταση), και πάλι στο μισό
  var HUE = { '📚': 0, '🔗': 50, '🎉': 215, '🖥': 28, '💾': 125, '🧰': 280, '📖': 175 };
  function col(h, l) { h = ((h % 360) + 360) % 360; return 'hsl(' + h + ',' + (h > 38 && h < 70 ? 92 : 72) + '%,' + (l || (h > 38 && h < 70 ? 46 : 47)) + '%)'; }
  // οι ενότητες: απλώνονται γύρω από το χρώμα της κατηγορίας ως ~95° (Α: κίτρινο → πορτοκαλί → κόκκινο → βυσσινί → ματζέντα)
  var secHue = function (h, k, n) { return n > 1 ? h + ((n - 1) / 2 - k) * Math.min(24, 95 / (n - 1)) : h; };
  var dark = function (h) { h = ((h % 360) + 360) % 360; return h > 38 && h < 70; };  // κίτρινο: σκούρα γράμματα
  // τίτλοι των παιχνιδιών: το σχέδιο της κάρτας τους, στο χρώμα της ενότητάς τους · [emoji, κάρτα, λέξη του τίτλου, απόχρωση]
  var A = function (k) { return secHue(0, k, 5); };
  var TITLE = [['🧸', 'abc.html', 'Πρώτα', A(1)], ['🚢', 'battleship.html', 'Ναυμαχία', A(4)], ['🔎', 'boggle.html', 'Κρυμμένες', A(1)],
    ['🧱', 'breakout.html', 'BREAKOUT', 215], ['🔍', 'diafores.html', 'Διαφορές', A(2)], ['🌧', 'falling.html', 'Βροχή', A(2)],
    ['👾', 'invaders.html', 'INVADERS', 215], ['🏛', 'kaisaras_kryptografia.html', 'Καίσαρα', A(4)], ['🎱', 'klirotida.html', 'Κληρωτίδα', 280],
    ['🎗', 'kremala.html', 'ΚΡΕΜΑΛΑ', A(1)], ['🎯', 'mastermind.html', 'Σπαστός', A(4)], ['🃏', 'mnimi.html', 'Μνήμης', A(2)],
    ['🪄', 'parity.html', 'Bit', A(4)], ['🎨', 'pixelart.html', 'Pixel', A(2)], ['💻', 'pliroforiki.html', 'Πληροφορική', A(4)],
    ['🏓', 'pong.html', 'PONG', 215], ['✏', 'skribbl.html', 'Skribbl', 280], ['⚽', 'soccer.htm', 'Soccer', 215], ['♾', 'trilizaInfinite.html', 'Τρίλιζα', 215],
    ['🪢', 'tugofwar.html', 'Tug', A(0)], ['⌨', 'typing.html', 'Τρέξε', A(2)], ['🎡', 'wheel.html', 'Τροχός', A(3)], ['🌐', 'wordwall.html', 'Wordwall', 50],
    ['💶', 'xrimata.html#plirono', 'Χρήματα', A(0)], ['🖥', 'ypologistis.html', 'υπολογιστή', A(4)], ['🧩', 'tetris.html', 'TETRIS', 215],
    ['🧩', 'puzzle.html', 'Παζλ', A(2)], ['🔤', 'lexeis.html', 'Λέξεις', A(1)], ['🔤', 'wordle.html', 'Λέξη', A(1)]];

  // το πρώτο κομμάτι του κειμένου (το emoji) γίνεται εικονίδιο
  function lead(el, g, bg) {
    var t = el.firstChild;
    while (t && t.nodeType !== 3) t = t.nextSibling;
    var m = t && /^\s*(\S+)\s/.exec(t.nodeValue);
    if (!m || !g) return;
    t.nodeValue = t.nodeValue.slice(m[0].length);
    el.insertBefore(document.createRange().createContextualFragment(svg(g, bg, 'h')), t);
  }
  function first(el) { var m = /^\s*(\S+)/.exec(el.textContent); return m ? NO(m[1]) : ''; }

  function run() {
    if (off) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    // τίτλος παιχνιδιού
    var h1 = document.querySelector('h1');
    if (h1 && !document.querySelector('h2.category')) {
      var em = first(h1), txt = h1.textContent;
      TITLE.some(function (t) { if (t[0] === em && txt.indexOf(t[2]) >= 0) { lead(h1, I[t[1]], t[3]); return true; } });
    }
    // αρχική: χρώμα σε κάθε κατηγορία και ενότητα
    var BGC = {}, SUBC = {}, cat = '', sec = '', ci = 0, n = 0;
    document.querySelectorAll('h2.category').forEach(function (h) {
      var em = first(h), hue = em in HUE ? HUE[em] : ci * 51, g = h.nextElementSibling;
      while (g && !g.classList.contains('grid')) g = g.nextElementSibling;
      var subs = g ? g.querySelectorAll('.subcat') : [];
      BGC[em] = hue; ci++;
      [].forEach.call(subs, function (s, k) { SUBC[first(s)] = secHue(hue, k, subs.length); });
    });
    document.querySelectorAll('h2.category, .subcat, .card').forEach(function (el) {
      if (el.matches('h2.category')) { cat = first(el); sec = ''; el.style.borderBottomColor = col(BGC[cat]); lead(el, I['cat:' + cat], BGC[cat]); return; }
      if (el.matches('.subcat')) { sec = first(el); el.style.borderLeftColor = col(SUBC[sec]); lead(el, I['sub:' + sec], SUBC[sec]); return; }
      var hue = sec ? SUBC[sec] : BGC[cat];
      if (hue === undefined) return;
      el.style.borderTop = '6px solid ' + col(hue);
      var e = el.querySelector('.emoji'), h = el.getAttribute('href');
      if (!e || !h) return;
      var k = I[h + '@' + cat] ? h + '@' + cat : h;
      if (I[k]) e.innerHTML = svg(I[k], Math.round(n++ * 137.5) % 360, 'c');
    });
    // κάρτες κατηγοριών και ενοτήτων (τις φτιάχνει το index.html από το emoji της επικεφαλίδας): όλη η κάρτα στο χρώμα της
    document.querySelectorAll('.catcard').forEach(function (b) {
      var e = b.querySelector('.emoji'); if (!e) return;
      var em = NO(e.textContent.trim()), main = !!b.closest('#catnav'), hue = main ? BGC[em] : SUBC[em];
      if (hue === undefined) return;
      var k = (main ? 'cat:' : 'sub:') + em;
      b.style.background = 'linear-gradient(160deg,' + col(hue, dark(hue) ? 56 : 50) + ',' + col(hue, dark(hue) ? 42 : 34) + ')';
      b.style.borderColor = col(hue, 70);
      [].forEach.call(b.querySelectorAll('.name,.count'), function (t) { t.style.color = dark(hue) ? '#1e293b' : '#fff'; t.style.textShadow = dark(hue) ? 'none' : '0 1px 3px rgba(0,0,0,.4)'; });
      if (I[k]) e.innerHTML = svg(I[k], hue + 200, 'c');  // απέναντι απόχρωση: ξεχωρίζει πάνω στην κάρτα
    });
  }
  window.SITE_ICONS = I; window.GAME_ICONS = E;  // για έλεγχο
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
