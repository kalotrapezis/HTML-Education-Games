/* Κοινό μέρος για τις σελίδες εξάσκησης (praxeis, klasmata, zygaria, tetragonika, provlimata, grammatiki, synthetes):
   ανοίγουν κατευθείαν στην πρώτη άσκηση (αυτόματα, από τα εύκολα)· τάξη ή μία άσκηση διαλέγεις από το ⚙· σκάλα δυσκολίας, μία άσκηση τη φορά, πληκτρολόγιο.

   Askisi.start({ title, icon, intro, topics, grades, extra, auto? })
     topics = [{ name, icon, rungs: [{ name, make: () => άσκηση }] }]          κάθε θέμα έχει τα σκαλοπάτια του, από εύκολο σε δύσκολο
     grades = [{ name: 'Γ΄', path: [[θέμα, χαμηλότερο, αρχή, ψηλότερο], …] }]   τι κάνει κάθε τάξη, με τη σειρά
     auto   = [[θέμα, σκαλοπάτι], …]  η αυτόματη σειρά· αν λείπει, βγαίνει από τις τάξεις (ladder)

     before(θέμα, go), stop: ό,τι δείχνει η σελίδα πριν από τις ασκήσεις ενός θέματος (go() → αρχίζουν), και πώς κρύβεται στο μενού

   Άσκηση με επιλογές:   { q, pic?, opts: [html…], a: η σωστή (ίδιο κείμενο), why?: τι λέμε στο λάθος, full?: φράση που φαίνεται στο τέλος, say?: κείμενο φωνής }
   Άσκηση που γράφεις:   { q, pic?, html, hints?: { n: κείμενο }, why?, full? } όπου μέσα στο html:
        <i data-n="1" data-a="7"></i>            ένα ψηφίο, ελέγχεται μόλις γραφτεί
        <i data-n="2" data-a="125" class="w"></i> ολόκληρος αριθμός, ελέγχεται με ✔ ή Enter
     (συμπληρώνονται με τη σειρά του data-n)
        later(1, 6)   το αποτέλεσμα του κουτιού 1 μέσα στο επόμενο βήμα: δείχνει ? μέχρι να βρεθεί
   Φωνή (🔊, πακέτο voices/askisi από το make-voices.js): διαβάζει ό,τι δείχνει τώρα η άσκηση, αν έχει ήχο: q (ή say) → why/hints στο λάθος → full στο σωστό.
     Askisi.fixed(40, make): 40 έτοιμες ασκήσεις, πάντα οι ίδιες, για κείμενα με τυχαίους αριθμούς που πρέπει να έχουν ήχο
   Άσκηση σειράς:        { q, pic?, tiles: [κομμάτια στη σωστή σειρά], sep?: τι μπαίνει ανάμεσα, why?, full?, say? } */
window.Askisi = (function () {
  // ---- σκάλα: ως το πρώτο λάθος κάθε σωστό ανεβάζει· μετά 3 σωστά στη σειρά → πάνω, 3 λάθη στη σειρά → κάτω
  // auto: μία σκάλα για όλες τις τάξεις, κατεβαίνει και στο προηγούμενο θέμα· στο τέλος μένει ανάμεσα στα 4 πιο δύσκολα
  function ladder(grades) {  // κάθε σκαλοπάτι μία φορά, στη σειρά που το συναντούν οι τάξεις: Α΄ → ΣΤ΄
    var out = [], seen = {};
    grades.forEach(function (g) { g.path.forEach(function (p) { for (var r = p[1]; r <= p[3]; r++) if (!seen[p[0] + '.' + r]) { seen[p[0] + '.' + r] = 1; out.push([p[0], r]); } }); });
    return out;
  }
  function skala(path, auto) {
    var s = { i: 0, r: path[0][2], fast: true, streak: 0, bad: 0, mixed: false };
    function topic(i) { s.i = i; s.r = path[i][2]; }
    s.topic = function () { return path[s.i][0]; };
    s.done = function (clean) {
      if (!clean) { s.fast = false; s.streak = 0; if (++s.bad === 3) { s.bad = 0; if (s.r > path[s.i][1]) s.r--; else if (auto && s.i) topic(s.i - 1); } return; }  // 3 λάθη στη σειρά: ένα κάτω
      s.bad = 0;
      if (++s.streak < 3 && !s.fast) return;
      s.streak = 0;
      if (s.r < path[s.i][3]) s.r++;
      else if (!s.mixed && s.i + 1 < path.length) topic(s.i + 1);
      else {  // τα τελείωσε όλα: ανάμεικτα, στο πιο ψηλό σκαλοπάτι του κάθε θέματος
        s.mixed = true; s.fast = true;
        var from = auto ? Math.max(0, path.length - 4) : 0, len = path.length - from, n = Math.floor(Math.random() * len);
        s.i = from + (len > 1 && from + n === s.i ? (n + 1) % len : n); s.r = path[s.i][3];
      }
    };
    return s;
  }

  // ίδιο στυλ με τα «Παίζω με τις Λέξεις»: μπλε-μωβ κάρτα, πορτοκαλί κουμπιά. Σχέδια και πράξεις πάνω σε λευκό (#kPic, #kBody = τετράδιο με κουτάκια)
  var CSS = '*{box-sizing:border-box;margin:0;padding:0}' +
    'body{font-family:"Segoe UI",Tahoma,sans-serif;color:#1b2b4b;min-height:100vh;padding:50px 16px 4px;display:flex;flex-direction:column;align-items:center;background:linear-gradient(135deg,#1e3c72,#2a5298 50%,#6b2a8a) fixed;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
    'button{font-family:inherit;cursor:pointer}' +
    '.back{position:absolute;top:12px;left:12px;z-index:5}.back a,.back button{display:inline-block;margin-right:8px;color:#fff;background:#14224a;text-decoration:none;font:inherit;font-size:18px;padding:9px 16px;border-radius:10px;border:0}' +
    '.off{visibility:hidden}[hidden]{display:none!important}' +
    'h1{font-size:38px;text-align:center;color:#ffb347}h2{font-size:26px;margin:22px 0 10px;color:#ffb347;text-align:center}.intro{font-size:20px;text-align:center;margin:6px auto 0;max-width:760px;line-height:1.4}' +
    '#kMenu{width:100%;max-width:1060px;background:#0f1a3a;color:#fff;border:4px solid #ffb347;border-radius:24px;padding:20px 22px 26px}' +
    '#kGrades{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}#kGrades button{min-width:112px;padding:14px 20px;font-size:40px;font-weight:bold;color:#1e3c72;background:#ffb347;border:0;border-radius:18px;box-shadow:0 6px 0 #c47f1c}' +
    '#kFree{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:stretch}.tp{flex:1 1 300px;max-width:500px;background:#1b2a55;border:3px solid #3d558f;border-radius:16px;padding:12px}' +
    '#kAuto{display:block;margin:16px auto 0;padding:12px 34px;font-size:28px;font-weight:bold;color:#1b1b2f;background:#ff9500;border:0;border-radius:16px;box-shadow:0 5px 0 #c46c00}' +
    '.tp h3{color:#ffb347;font-size:22px;margin-bottom:8px}.tp h3 span{font-size:30px;vertical-align:middle;margin-right:6px}.tp button{display:block;width:100%;text-align:left;font-size:18px;margin-top:6px;padding:9px 12px;background:#0f1a3a;color:#fff;border:2px solid #5c78b8;border-radius:10px}' +
    '.tp button b{display:inline-block;min-width:30px;color:#ffb347}button:hover{filter:brightness(1.07)}' +
    '#kPlay{width:100%;max-width:1120px;display:flex;flex-direction:column;align-items:center;gap:12px}' +
    '#kName{font-size:20px;font-weight:bold;color:#ffb347;background:#14224a;border:2px solid #ffb347;border-radius:20px;padding:1px 20px;display:flex;gap:18px;flex-wrap:wrap;justify-content:center}' +
    'html.hc #kCard,html.hc #kMenu,html.hc #story{background:#000;border-color:#fff}' +
    '#kBody .grid{background:none!important;padding:0!important}' +
    '#kCount:empty{display:none}#kCard{width:100%;background:linear-gradient(160deg,#2a5298,#6b2a8a);color:#fff;border:4px solid #ffb347;border-radius:24px;padding:16px 18px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}' +
    '#kQ{font-size:32px;line-height:1.4;font-weight:600;max-width:880px}#kQ .sm{font-size:22px;font-weight:normal}#kQ mark{background:none;color:#ffd23f;padding:0 4px}' +
    '#kPic{font-size:44px;line-height:1.25;max-width:100%;background:#fff;color:#1b2b4b;border-radius:16px;padding:8px 22px}#kPic svg,#kBody svg{max-width:100%;height:auto;max-height:33vh}#kPic:empty{display:none}' +
    '#kSay{font-size:20px;padding:6px 18px;border-radius:12px;border:0;background:#1c2d63;color:#fff;font-weight:bold}' +
    '#kOpts{display:flex;flex-wrap:wrap;gap:18px;justify-content:center;counter-reset:o}' +
    '#kOpts button{counter-increment:o;position:relative;min-width:130px;padding:14px 26px;font-size:32px;font-weight:bold;color:#1e3c72;background:#ffb347;border:0;border-radius:18px;box-shadow:0 6px 0 #c47f1c;line-height:1.25}' +
    '#kOpts.num button::before{content:counter(o);position:absolute;left:-10px;top:-12px;width:34px;height:34px;line-height:30px;border:2px solid #fff;border-radius:50%;background:#1e3c72;color:#fff;font-size:18px;text-align:center}' +
    '#kOpts.long button{flex:1 1 100%;font-size:25px;text-align:left}#kOpts button.no{background:#9a9a9a;color:#333;box-shadow:0 6px 0 #666;text-decoration:line-through}#kOpts button.yes{background:#2e7d32;box-shadow:0 6px 0 #1b5220;color:#fff}' +
    '#kBody{font-size:34px;font-weight:bold;max-width:100%;line-height:1.75;color:#1b2b4b;border-radius:16px;padding:8px 26px;background:linear-gradient(#dbe7f7 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#dbe7f7 1px,transparent 1px) 0 0/24px 24px,#fff}#kBody:empty{display:none}' +
    'i[data-a]{font-style:normal;display:inline-block;min-width:1.35em;height:1.45em;line-height:1.35em;border:3px solid #8fb0dd;border-radius:9px;background:#f3f7ff;text-align:center;vertical-align:middle;cursor:pointer;padding:0 .15em}' +
    'i[data-a].w{min-width:2.6em}i[data-a].now{border-color:#e65100;background:#fff3c4;box-shadow:0 0 0 3px #ffb74d}i[data-a].ok{border-color:transparent;background:#d7f2d9;color:#14532d;cursor:default}i[data-a].bad{background:#ffcdd2;border-color:#c62828;animation:kshake .3s}' +
    '.slot{display:inline-block;min-width:1.6em;min-height:1.5em;line-height:1.5em;border:3px dashed #8fb0dd;border-radius:10px;margin:3px;padding:0 .3em;vertical-align:middle}.slot.ok{border:3px solid #2e7d32;background:#d7f2d9}#kOpts button.used{visibility:hidden}#kOpts button.bad{background:#ffcdd2;box-shadow:0 6px 0 #c62828;animation:kshake .3s}' +
    '@keyframes kshake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}' +
    '#kPad{display:flex;flex-wrap:wrap;gap:11px 8px;justify-content:center;max-width:640px}#kPad button{width:56px;height:56px;font-size:28px;font-weight:bold;color:#1e3c72;background:#ffb347;border:0;border-radius:12px;box-shadow:0 5px 0 #c47f1c}#kPad .okb{color:#fff;background:#2e7d32;box-shadow:0 5px 0 #1b5220;width:120px}#kPad .del{color:#fff;background:#607d8b;box-shadow:0 5px 0 #37474f}' +
    '#kMsg{color:#1b2b4b;font-size:24px;line-height:1.4;min-height:60px;max-width:900px;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:14px;padding:8px 18px}#kMsg:not(:empty){background:#fff8e1;border:3px solid #e0a100}#kMsg.good:not(:empty){background:#e3f6e5;border-color:#2e7d32}' +
    '#kFoot{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap}#kNext{padding:12px 34px;font-size:26px;font-weight:bold;color:#1b1b2f;background:#ff9500;border:0;border-radius:16px;box-shadow:0 5px 0 #c46c00}' +
    'u.later{text-decoration:none;display:inline-block;min-width:1.35em;padding:0 .25em;line-height:1.35em;border-radius:9px;background:#ffe082;color:#7a3e00;text-align:center}u.later.ok{background:none;color:inherit;padding:0;min-width:0}' +
    '.fr{display:inline-block;vertical-align:middle;text-align:center;line-height:1.15;margin:0 .15em}.fr>span{display:block;padding:0 .2em}.fr>span:first-child{border-bottom:4px solid currentColor}.fr i[data-a]{margin:3px 0}' +
    // φαρδιά οθόνη: το πληκτρολόγιο δεξιά, για να χωράνε όλα χωρίς κύλιση
    '@media(min-width:900px){#kCard{position:relative}#kCard{justify-content:center;min-height:340px}#kCard.pad{padding-left:215px;padding-right:215px;min-height:370px}#kCard.pad #kPad{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:184px}#kPad .okb{width:120px}}' +
    '@media(min-width:900px) and (max-height:760px){#kPlay{gap:8px}#kMsg{min-height:52px}#kCard{gap:12px}#kCard #kPic svg{max-height:26vh}}' +
    '@media(max-width:640px){body{padding-top:66px}h1{font-size:28px}#kQ{font-size:25px}#kOpts button{font-size:25px;min-width:90px;padding:12px 16px}#kBody{font-size:26px}#kPad button{width:48px;height:48px}}';

  var $ = function (id) { return document.getElementById(id); };
  function snd(k) { try { GameSounds[k](); } catch (e) {} }
  var cfg, S = null, ex = null, clean = true, solved = false, timer = 0, count = 0, active = null, buf = '', last = '', shown = -1, tell = null, tellTimer = 0;

  function start(c) {
    cfg = c;
    var st = document.createElement('style'); st.textContent = CSS; document.head.insertBefore(st, document.head.firstChild);
    var n = 0;
    document.body.insertAdjacentHTML('beforeend',
      '<div class="back"><a href="index.html">← Πίσω</a><button id="toMenu" data-gear hidden>⚙ Ρυθμίσεις</button></div>' +
      '<div id="kMenu"><h1>' + c.icon + ' ' + c.title + '</h1><p class="intro">' + c.intro + '</p><button id="kAuto">✨ Αυτόματα</button><h2>Ή διάλεξε τάξη</h2><div id="kGrades">' +
      c.grades.map(function (g, i) { return '<button data-g="' + i + '">' + g.name + '</button>'; }).join('') +
      '</div><div id="kExtra"></div><h2>Ή διάλεξε μία άσκηση και μείνε σε αυτή</h2><div id="kFree">' +
      c.topics.map(function (t, i) {
        return '<div class="tp"><h3><span>' + t.icon + '</span>' + t.name + '</h3>' + t.rungs.map(function (r, k) { return '<button data-t="' + i + '" data-r="' + k + '"><b>' + (++n) + '</b> ' + r.name + '</button>'; }).join('') + '</div>';
      }).join('') + '</div></div>' +
      '<div id="kPlay" hidden><div id="kName"><span id="kRung"></span><span id="kCount"></span></div><div id="kCard"><div id="kPic"></div><div id="kQ"></div><button id="kSay" hidden>🔊 Άκου</button><div id="kBody"></div><div id="kOpts"></div><div id="kPad"></div></div>' +
      '<div id="kFoot"><div id="kMsg" aria-live="polite"></div><button id="kNext" class="off">Επόμενο ▶</button></div></div>');
    $('kPad').innerHTML = '1234567890'.split('').map(function (d) { return '<button data-d="' + d + '">' + d + '</button>'; }).join('') + '<button class="del" data-d="⌫" aria-label="σβήσε">⌫</button><button class="okb" data-d="✔" aria-label="έτοιμο">✔</button>';
    $('kMenu').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-g],button[data-t]'); if (!b) return;
      if (b.dataset.g) play(skala(c.grades[+b.dataset.g].path));
      else { var t = +b.dataset.t, r = +b.dataset.r; play(skala([[t, r, r, r]])); }
    });
    var auto = (c.auto || ladder(c.grades)).map(function (p) { return [p[0], p[1], p[1], p[1]]; });
    $('kAuto').onclick = function () { play(skala(auto, true)); };
    $('toMenu').onclick = menu;
    $('kNext').onclick = next;
    $('kPad').onclick = function (e) { var b = e.target.closest('button'); if (b) key(b.dataset.d); };
    $('kBody').onclick = function (e) { if (e.target.dataset.a && !solved && e.target.classList.contains('w') && !e.target.classList.contains('ok')) focus(e.target); };
    $('kSay').onclick = function () { if (window.Voice && tell) Voice.say(tell); };
    KeyPick.watch('#kGrades button');
    KeyPick.watch('#kFree button', function (b) { return b.querySelector('b').textContent; });
    KeyPick.watch('#kOpts button', function (b) { return b.dataset.k; });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || $('kPlay').hidden) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'Escape') { e.preventDefault(); return menu(); }
      if (solved) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
      if (!active) return;
      var k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? '✔' : '';
      if (k) { e.preventDefault(); key(k); }
    });
    if (c.extra) c.extra($('kExtra'), one);
    play(skala(auto, true));  // κατευθείαν στο παιχνίδι
  }
  function menu() { clearTimeout(timer); clearTimeout(tellTimer); if (cfg.stop) cfg.stop(); S = null; active = null; if (window.Voice) Voice.stop(); $('kPlay').hidden = true; $('toMenu').hidden = true; $('kMenu').hidden = false; scrollTo(0, 0); }
  function play(s) { S = s; count = 0; shown = -1; $('kMenu').hidden = true; $('kPlay').hidden = false; $('toMenu').hidden = false; scrollTo(0, 0); next(); }
  // μία άσκηση με δικούς σου αριθμούς· μετά ξανά στο μενού
  function one(name, exercise) { S = null; count = 0; $('kMenu').hidden = true; $('kPlay').hidden = false; $('toMenu').hidden = false; scrollTo(0, 0); show(name, exercise); }

  function next() {
    clearTimeout(timer);
    if (!S) return menu();
    if (cfg.before && S.topic() !== shown) { shown = S.topic(); $('kPlay').hidden = true; return cfg.before(shown, function () { $('kPlay').hidden = false; scrollTo(0, 0); next(); }); }  // π.χ. istoria: πρώτα ακούμε την ιστορία
    var r = cfg.topics[S.topic()].rungs[S.r], x, n = 0;
    do x = r.make(); while (JSON.stringify([x.q, x.html, x.pic]) === last && ++n < 8);  // όχι δύο φορές η ίδια στη σειρά
    last = JSON.stringify([x.q, x.html, x.pic]);
    show(r.name, x);
  }
  function show(name, x) {
    $('kCard').className = x.html ? 'pad' : '';
    ex = x; clean = true; solved = false; active = null; buf = '';
    $('kRung').textContent = name; $('kCount').textContent = count ? '✅ ' + count : '';
    $('kPic').innerHTML = x.pic || ''; $('kQ').innerHTML = x.q; $('kBody').innerHTML = x.html || '';
    $('kMsg').textContent = ''; $('kMsg').className = ''; $('kNext').classList.add('off');
    clearTimeout(tellTimer); if (window.Voice) Voice.stop();
    tell = null; $('kSay').hidden = ![x.say, x.q, x.why, x.full].concat(Object.keys(x.hints || {}).map(function (n) { return x.hints[n]; })).some(voiced); $('kSay').classList.add('off');
    var box = $('kOpts'); box.innerHTML = '';
    if (x.opts) {
      var plain = x.opts.every(function (o) { return /^\d+$/.test(o); });  // σκέτοι αριθμοί: γράφεις τον ίδιο τον αριθμό
      box.className = (plain ? '' : 'num') + (x.opts.some(function (o) { return o.replace(/<[^>]*>/g, '').length > 26; }) ? ' long' : '');
      shuffle(x.opts).forEach(function (o, i) {
        var b = document.createElement('button'); b.innerHTML = o; b.dataset.k = plain ? o : i + 1; b.onclick = function () { choose(b, o); }; box.appendChild(b);
      });
    }
    if (x.tiles) {
      var ord = x.tiles.map(function (_, i) { return i; }), sh;
      do sh = shuffle(ord); while (sh.every(function (k, i) { return x.tiles[k] === x.tiles[i]; }) && !x.tiles.every(function (z) { return z === x.tiles[0]; }));
      box.className = 'num'; x.at = 0;
      $('kBody').innerHTML = x.tiles.map(function () { return '<span class="slot"></span>'; }).join(x.sep || '');
      sh.forEach(function (k, i) {
        var b = document.createElement('button'); b.innerHTML = x.tiles[k]; b.dataset.k = i + 1; b.onclick = function () { place(b, x.tiles[k]); }; box.appendChild(b);
      });
    }
    $('kPad').hidden = !x.html; box.hidden = !x.opts && !x.tiles;
    if (x.html) step();
    talk(x.say || x.q, 0);
  }
  function voiced(t) { return !!t && !!window.Voice && [].concat(t).every(Voice.has); }
  // τι λέει τώρα το 🔊· με ανοιχτή ανάγνωση το λέει μόνο του, αφού τελειώσει ο ήχος σωστό/λάθος. Χωρίς ήχο μένει το προηγούμενο
  function talk(t, wait) {
    if (!voiced(t)) return;
    tell = t; $('kSay').classList.remove('off'); clearTimeout(tellTimer);
    if (window.SpeakMode && SpeakMode.on()) tellTimer = setTimeout(function () { SpeakMode.say(t); }, wait);
  }
  function msg(t, good) { $('kMsg').className = good ? 'good' : ''; $('kMsg').innerHTML = t || ''; }
  function choose(b, o) {
    if (solved || b.classList.contains('no')) return;
    if (o === ex.a) { b.classList.add('yes'); return win(); }
    b.classList.add('no'); clean = false; snd('wrong'); msg(ex.why || 'Όχι αυτό. Δοκίμασε ξανά.'); talk(ex.why, 600);
  }
  function place(b, t) {  // τα κομμάτια μπαίνουν ένα ένα· ίδια κομμάτια (π.χ. δύο α) μετράνε και τα δύο
    if (solved || b.classList.contains('used')) return;
    if (t !== ex.tiles[ex.at]) { clean = false; snd('wrong'); b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 350); talk(ex.why, 600); return msg(ex.why || 'Δεν μπαίνει εδώ ακόμα. Ποιο έρχεται πρώτο;'); }
    var sl = $('kBody').querySelectorAll('.slot')[ex.at++]; sl.innerHTML = t; sl.classList.add('ok'); b.classList.add('used'); msg(''); snd('pop');
    if (ex.at === ex.tiles.length) win();
  }
  // ---- κουτάκια
  function left() { return [].slice.call($('kBody').querySelectorAll('i[data-a]:not(.ok)')).sort(function (a, b) { return a.dataset.n - b.dataset.n; }); }
  function focus(c) { if (active) { active.classList.remove('now'); if (!active.classList.contains('ok')) active.textContent = ''; } active = c; buf = ''; c.textContent = ''; c.classList.add('now'); }
  function step() {
    var l = left(); if (!l.length) { active = null; return win(); }
    focus(l[0]);
    $('kPad').querySelector('.okb').classList.toggle('off', !l[0].classList.contains('w'));
    if (ex.tell && ex.tell[l[0].dataset.n] && !$('kMsg').textContent) msg(ex.tell[l[0].dataset.n]);
  }
  function key(k) {
    if (solved || !active) return;
    var whole = active.classList.contains('w');
    if (k === '⌫') buf = buf.slice(0, -1);
    else if (k === '✔') { if (whole && buf) check(); return; }
    else if (buf.length < 6) buf += k;
    active.textContent = buf;
    if (!whole && buf) check();
  }
  function check() {
    var c = active;
    if (buf === c.dataset.a) { c.classList.remove('now'); c.classList.add('ok'); c.textContent = buf; active = null; msg('');
      [].forEach.call($('kBody').querySelectorAll('u[data-after="' + c.dataset.n + '"]'), function (u) { u.textContent = u.dataset.v; u.classList.add('ok'); });
      snd('pop'); return step(); }
    clean = false; snd('wrong'); c.classList.add('bad'); buf = '';
    var why = (ex.hints && ex.hints[c.dataset.n]) || ex.why;
    msg(why || 'Όχι αυτό. Δοκίμασε ξανά.'); talk(why, 600);
    setTimeout(function () { c.classList.remove('bad'); if (active === c && !buf) c.textContent = ''; }, 450);
  }
  function win() {
    solved = true; count++; $('kCard').classList.add('solved'); snd('correct'); $('kCount').textContent = '✅ ' + count;
    msg('✅ Σωστά!' + (ex.full ? ' ' + ex.full : ''), true); talk(ex.full, 900);
    if (S) S.done(clean);
    $('kNext').classList.remove('off'); $('kNext').textContent = S ? 'Επόμενο ▶' : '⚙ Ρυθμίσεις';
    $('kNext').scrollIntoView({ block: 'nearest' });
    if (S && clean) timer = setTimeout(next, ex.full ? (voiced(ex.full) && window.SpeakMode && SpeakMode.on() ? 7000 : 3200) : 1500);  // μετά από λάθος περιμένει, για να δει το σωστό
  }

  // ---- βοηθητικά για τις σελίδες
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[rnd(0, a.length - 1)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fixed(n, make) {  // ίδιες ασκήσεις στη σελίδα και στο make-voices.js: τυχαίοι αριθμοί με σταθερό σπόρο
    var old = Math.random, s = 7, all = [];
    Math.random = function () { s = s * 16807 % 2147483647; return s / 2147483647; };
    try { while (all.length < n) all.push(make()); } finally { Math.random = old; }
    return function () { return pick(all); };
  }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); }  // 4785 → 4.785
  function near(a, list, n) {  // λάθος απαντήσεις: πρώτα τα συνηθισμένα λάθη της λίστας, μετά κοντινοί αριθμοί
    var out = []; list.forEach(function (x) { if (x !== a && x > 0 && out.indexOf(x) < 0) out.push(x); });
    out = shuffle(out).slice(0, n - 1);
    for (var d = 1; out.length < n - 1; d++) [a + d, a - d].forEach(function (x) { if (out.length < n - 1 && x > 0 && out.indexOf(x) < 0) out.push(x); });
    return [a].concat(out).map(String);
  }
  function fr(a, b) { return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function cell(n, a, w) { return '<i data-n="' + n + '" data-a="' + a + '"' + (w ? ' class="w"' : '') + '></i>'; }

  function later(n, v) { return '<u class="later" data-after="' + n + '" data-v="' + v + '">?</u>'; }

  // αυτοέλεγχος της σκάλας
  var t = skala([[0, 1, 2, 3], [1, 0, 0, 0]]);
  t.done(true); console.assert(t.r === 3, 'γρήγορα πάνω');
  t.done(false); t.done(false); console.assert(t.r === 3 && !t.fast, '2 λάθη: μένει'); t.done(false); console.assert(t.r === 2, '3 λάθη: ένα κάτω');
  for (var w = 0; w < 6; w++) t.done(false); console.assert(t.r === 1, 'όχι κάτω από το όριο της τάξης');
  t.done(true); t.done(true); console.assert(t.r === 1); t.done(true); console.assert(t.r === 2, '3 σωστά: πάνω');
  for (var q = 0; q < 6; q++) t.done(true); console.assert(t.topic() === 1 && t.r === 0, 'επόμενο θέμα');
  var a = skala([[0, 0, 0, 0], [1, 0, 0, 0], [0, 1, 1, 1]], true);
  a.done(true); a.done(true); console.assert(a.i === 2, 'αυτόματα: ένα σωστό, ένα σκαλί');
  for (w = 0; w < 3; w++) a.done(false); console.assert(a.i === 1, 'αυτόματα: 3 λάθη, στο προηγούμενο θέμα');
  for (w = 0; w < 9; w++) a.done(false); console.assert(a.i === 0, 'όχι κάτω από το πρώτο');
  console.assert(JSON.stringify(ladder([{ path: [[0, 0, 0, 1], [1, 0, 0, 0]] }, { path: [[0, 1, 1, 2]] }])) === '[[0,0],[0,1],[1,0],[0,2]]', 'ladder');

  console.assert(fixed(1, function () { return rnd(1, 1e6); })() === fixed(1, function () { return rnd(1, 1e6); })(), 'fixed');

  return { start: start, fixed: fixed, rnd: rnd, pick: pick, shuffle: shuffle, num: num, near: near, fr: fr, cell: cell, later: later, skala: skala };
})();
