// Πληκτρολόγιο για ό,τι πατιέται με το ποντίκι, σε όλα τα παιχνίδια:
//   Ctrl+Alt+S  αριθμοί πάνω στα κουμπιά· γράφεις τον αριθμό και «κλικάρεται». Esc ή Ctrl+Alt+S: τέλος.
//   βελάκια     κίτρινο πλαίσιο που πηγαίνει στο διπλανό κουμπί· Enter ή Space το πατάει, Esc το κρύβει.
// Παιχνίδια που παίζονται με τα βελάκια: <meta name="keys" content="noarrows"> και τα βελάκια μένουν δικά τους·
// ή, μόνο για λίγο, window.KEYS_NO_ARROWS = true (π.χ. σε μια δραστηριότητα που κινεί ήρωα).
(function () {
  var on = false, layer, items = [], num = '', numT, cur = null, ring;
  var NATIVE = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[onclick],[role=button],[tabindex]:not([tabindex="-1"])';
  var TYPING = /^(INPUT|TEXTAREA|SELECT)$/;
  var DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  var noArrows = !!document.querySelector('meta[name=keys][content~=noarrows]');
  function clickable(el) {
    if (el.disabled || el === layer || el === ring || el.id === 'speakMode' || (layer && layer.contains(el))) return false;
    if (el.matches(NATIVE)) return true;
    var p = el.parentElement;  // το cursor κληρονομείται: μετράει μόνο το εξωτερικό στοιχείο με «χεράκι»
    return getComputedStyle(el).cursor === 'pointer' && !(p && getComputedStyle(p).cursor === 'pointer');
  }
  // r του στοιχείου αν φαίνεται· anywhere: και έξω από την οθόνη (για τα βελάκια, που κατεβάζουν τη σελίδα)
  function shown(el, anywhere) {
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || getComputedStyle(el).visibility === 'hidden') return null;
    var inView = r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    if (!inView) return anywhere && el.offsetParent !== null ? r : null;
    var x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
    var hit = document.elementFromPoint(x, y);  // όχι κρυμμένο κάτω από άλλο
    return hit && (hit === el || el.contains(hit) || hit.contains(el) || hit === ring) ? r : null;
  }
  // window.KEYS_SCOPE: στοιχείο (ή συνάρτηση που το δίνει) μέσα στο οποίο κινούνται τα βελάκια αυτή τη στιγμή
  // (π.χ. βήμα-βήμα: πρώτα τάξη, μετά κεφάλαιο, μετά μάθημα). Χωρίς αυτό: όλη η σελίδα.
  function scope() { var sc = window.KEYS_SCOPE; return typeof sc === 'function' ? sc() : sc; }
  function targets(anywhere) {
    var out = [], sc = scope(), all = (sc && sc.querySelectorAll ? sc : document.body).querySelectorAll('*');
    for (var i = 0; i < all.length; i++) { var r = clickable(all[i]) && shown(all[i], anywhere); if (r) out.push({ el: all[i], r: r }); }
    return out;
  }
  function press(el) {
    if (el.matches('input,select,textarea')) el.focus();
    if (!el.matches('input[type=text],input:not([type]),textarea,select')) el.click();
    [400, 1500].forEach(function (ms) { setTimeout(function () { if (on) draw(); if (cur) place(); }, ms); });  // η οθόνη αλλάζει μετά το κλικ (1500: «Σωστά!» και μετά η επόμενη)
  }

  // ---- αριθμοί (Ctrl+Alt+S)
  function draw() {
    if (!layer) { layer = document.createElement('div'); layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647'; }
    document.body.appendChild(layer);
    layer.innerHTML = '';
    items = targets(false).map(function (t, i) {
      var b = document.createElement('span');
      b.textContent = i + 1;
      b.style.cssText = 'position:absolute;left:' + Math.max(t.r.left - 4, 0) + 'px;top:' + Math.max(t.r.top - 4, 0) + 'px;' +
        'background:#ffd23f;color:#1e3c72;font:900 16px/1 Arial,sans-serif;padding:3px 6px;border-radius:8px;' +
        'border:2px solid #1e3c72;box-shadow:0 2px 6px rgba(0,0,0,.4)';
      layer.appendChild(b);
      return t.el;
    });
  }
  function stop() { on = false; num = ''; if (layer) layer.remove(); }
  function go() { var el = items[+num - 1]; num = ''; clearTimeout(numT); if (el) press(el); }

  // ---- βελάκια
  function place() {
    if (!cur || !document.contains(cur) || !shown(cur, true)) { hide(); return; }
    if (!ring) { ring = document.createElement('div'); ring.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;border:4px solid #ffd23f;border-radius:12px;box-shadow:0 0 0 3px #1e3c72,0 0 18px #ffd23f'; }
    var r = cur.getBoundingClientRect();
    ring.style.left = r.left - 6 + 'px'; ring.style.top = r.top - 6 + 'px';
    ring.style.width = r.width + 4 + 'px'; ring.style.height = r.height + 4 + 'px';
    document.body.appendChild(ring);
  }
  function hide() { cur = null; if (ring) ring.remove(); }
  // ---- Ανάγνωση με φωνή (για παιδί που δεν βλέπει, με ακουστικά): ανοίγει μόνη της με το πρώτο βελάκι,
  // κλείνει/ανοίγει με το κουμπί-ηχείο πάνω δεξιά· μένει ίδια και στις επόμενες σελίδες. Αν την κλείσει κάποιος
  // με το κουμπί, τα βελάκια δεν την ξανανοίγουν σε αυτή τη σελίδα. Οι σελίδες ρωτούν SpeakMode.on() για να διαβάζουν μόνες τους.
  var speakOn = false, manualOff = false, spk = null;
  try { speakOn = localStorage.getItem('speak-mode') === '1'; } catch (e) {}
  function setSpeak(v, byHand) {
    var was = speakOn; speakOn = v; if (byHand && !v) manualOff = true;
    // μόλις ανοίξει η φωνή: η σελίδα μπορεί να πει καλωσόρισμα (μετά την ανάγνωση του κουμπιού, γι' αυτό με setTimeout)
    if (v && !was) setTimeout(function () { dispatchEvent(new Event('speakon')); }, 0);
    try { localStorage.setItem('speak-mode', v ? '1' : '0'); } catch (e) {}
    if (spk) { spk.textContent = v ? '🔊' : '🔇'; spk.title = v ? 'Ανάγνωση με φωνή: ανοιχτή (πάτα για να κλείσει)' : 'Ανάγνωση με φωνή: κλειστή (πάτα για να ανοίξει)'; spk.classList.toggle('on', v); }
    if (!v && window.Voice) window.Voice.stop();
  }
  // για τις σελίδες: Keys.active() = το παιδί κινείται με τα βελάκια· Keys.first() = πλαίσιο στο πρώτο στοιχείο της περιοχής
  window.Keys = { current: function () { return cur; }, active: function () { return !!cur; }, first: function () { if (ring) ring.remove(); cur = null; return move([1, 0]); },
    to: function (el) { if (!el) return false; cur = el; cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); place(); speak(cur); return true; } };
    window.SpeakMode = { set: function (v) { manualOff = false; setSpeak(!!v); }, on: function () { return speakOn && !!window.Voice; }, say: function (list) { if (speakOn && window.Voice) window.Voice.say(list); } };
  function speakerButton() {
    if (!window.Voice || spk) return;
    var css = document.createElement('style');
    css.textContent = '#speakMode{position:fixed;top:8px;right:8px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:3px solid #fff;' +
      'background:rgba(30,60,114,.85);font-size:26px;line-height:1;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4);padding:0}' +
      '#speakMode.on{background:#2e7d32;box-shadow:0 0 0 4px #ffd23f,0 3px 10px rgba(0,0,0,.4)}';
    document.head.appendChild(css);
    spk = document.createElement('button'); spk.id = 'speakMode'; spk.setAttribute('aria-label', 'Ανάγνωση με φωνή');
    spk.onclick = function () { setSpeak(!speakOn, true); if (speakOn) manualOff = false; };
    document.body.appendChild(spk);
    setSpeak(speakOn);
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', speakerButton); else speakerButton();
  addEventListener('load', speakerButton);  // όπου το voice.js φορτώνει αργότερα

  // όπου υπάρχει έτοιμη φωνή (voice.js), διαβάζει την επιλογή στην οποία πήγε το πλαίσιο: data-say ή το κείμενό της
  function speak(el) {
    var V = window.Voice; if (!V || !speakOn) return;
    var t = el.getAttribute('data-say') || (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (t && V.has(t)) V.say(t);
  }
  // Κίνηση σαν ανάγνωση σελίδας: αριστερά/δεξιά μόνο στην ίδια σειρά (στο τέλος της, συνεχίζει στην αρχή της επόμενης),
  // πάνω/κάτω στην πιο κοντινή σειρά και εκεί στο κουμπί που είναι πιο κοντά οριζόντια. Χωρίς άλματα σε άλλο σημείο της οθόνης.
  function midX(r) { return (r.left + r.right) / 2; }
  function sameRow(a, b) { return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.3 * Math.min(a.height, b.height); }
  function nearest(list, x) { var b = null, bs = Infinity; list.forEach(function (t) { var s = Math.abs(midX(t.r) - x); if (s < bs) { bs = s; b = t; } }); return b; }
  function rowOf(list, down) {  // τα στοιχεία της πρώτης σειράς προς τα κάτω (down) ή προς τα πάνω
    if (!list.length) return [];
    var edge = down ? Math.min.apply(null, list.map(function (t) { return t.r.top; })) : Math.max.apply(null, list.map(function (t) { return t.r.bottom; }));
    return list.filter(function (t) { return down ? t.r.top <= edge + t.r.height / 2 : t.r.bottom >= edge - t.r.height / 2; });
  }
  function move(d) {
    var list = targets(true); if (!list.length) return false;
    var c = cur && list.filter(function (t) { return t.el === cur; })[0];
    var best = null;
    if (!c) {  // πρώτο βελάκι: το πρώτο κουμπί της σελίδας που φαίνεται (πάνω αριστερά)
      var vis = list.filter(function (t) { return t.r.bottom > 0 && t.r.top < innerHeight; });
      var row = rowOf(vis.length ? vis : list, true);
      row.forEach(function (t) { if (!best || t.r.left < best.r.left) best = t; });
    } else {
      var r = c.r, cx = midX(r);
      var others = list.filter(function (t) { return t.el !== cur && !t.el.contains(cur) && !cur.contains(t.el); });
      if (d[0]) {
        var side = others.filter(function (t) { return sameRow(t.r, r) && (d[0] > 0 ? midX(t.r) > cx + 1 : midX(t.r) < cx - 1); });
        best = nearest(side, cx);
        if (!best) {  // τέλος σειράς: δεξιά → αρχή της επόμενης, αριστερά → τέλος της προηγούμενης
          var next = rowOf(others.filter(function (t) { return d[0] > 0 ? t.r.top >= r.bottom - 4 : t.r.bottom <= r.top + 4; }), d[0] > 0);
          next.forEach(function (t) { if (!best || (d[0] > 0 ? t.r.left < best.r.left : t.r.right > best.r.right)) best = t; });
        }
      } else {
        best = nearest(rowOf(others.filter(function (t) { return d[1] > 0 ? t.r.top >= r.bottom - 4 : t.r.bottom <= r.top + 4; }), d[1] > 0), cx);
      }
    }
    if (!best) return false;  // τίποτα προς τα εκεί: το βελάκι κάνει απλό scroll
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();  // να μην πατήσει το Enter και κάτι άλλο
    cur = best.el;
    cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    place();
    document.body.classList.add('kbd');  // οι σελίδες μπορούν να δείχνουν βοήθειες μόνο σε όποιον κινείται με τα βελάκια
    if (!speakOn && !manualOff && window.Voice) setSpeak(true);  // βελάκια = μάλλον δεν βλέπει την οθόνη: ανοίγει η φωνή
    speak(cur);
    return true;
  }

  addEventListener('keydown', function (e) {
    if (cur && !document.contains(cur)) hide();  // το κουμπί έφυγε από την οθόνη: το Enter να μην πατάει κάτι που δεν υπάρχει
    if (e.ctrlKey && e.altKey && e.code === 'KeyS') { e.preventDefault(); e.stopImmediatePropagation(); if (on) stop(); else { on = true; draw(); } return; }
    var typing = TYPING.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
    if (e.key === 'Escape' && (on || cur)) { stop(); hide(); if (typing) document.activeElement.blur(); }
    else if (e.ctrlKey || e.altKey || e.metaKey || typing) return;
    else if (on && /^[0-9]$/.test(e.key)) {
      num += e.key; clearTimeout(numT);
      if (+num * 10 > items.length) go(); else numT = setTimeout(go, 900);  // περιμένει 2ο ψηφίο μόνο αν χωράει
    } else if (on && e.key === 'Enter' && num) go();
    else if (on && e.key === 'Backspace') num = num.slice(0, -1);
    else if (DIR[e.key] && !noArrows && !window.KEYS_NO_ARROWS) { if (!move(DIR[e.key])) return; }  // KEYS_NO_ARROWS: η σελίδα θέλει τα βελάκια τώρα (π.χ. κινεί ήρωα)
    else if ((e.key === 'Enter' || e.key === ' ') && cur) press(cur);
    else return;  // τα άλλα πλήκτρα πάνε στο παιχνίδι
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  addEventListener('pointerdown', function () { hide(); document.body.classList.remove('kbd'); }, true);  // με το ποντίκι φεύγει το πλαίσιο
  var raf; function redraw() { if ((on || cur) && !raf) raf = requestAnimationFrame(function () { raf = 0; if (on) draw(); if (cur) place(); }); }
  addEventListener('scroll', redraw, true);
  addEventListener('resize', redraw);
  addEventListener('hashchange', function () { setTimeout(redraw, 50); });  // η αρχική αλλάζει οθόνη με το #: το πλαίσιο να μη μείνει πάνω σε κρυμμένη κάρτα

  // «← Πίσω» = ένα βήμα πίσω, όχι πάντα στην αρχή της αρχικής:
  //  0) data-gear στο κουμπί: το παιχνίδι ανοίγει κατευθείαν, οι ρυθμίσεις δεν είναι βήμα πίσω·
  //  1) αν παίζουμε, πρώτα στο μενού/ρυθμίσεις του ίδιου παιχνιδιού (το ορατό κουμπί του που κάνει αυτή τη δουλειά)·
  //  2) αλλιώς στη σελίδα από όπου ήρθαμε (διαδρομή στο sessionStorage) και, για την αρχική, στην ίδια κατηγορία/ενότητα (#mathima/1).
  var page = location.pathname.split('/').pop() || 'index.html', trail = [];
  try { trail = JSON.parse(sessionStorage.getItem('trail') || '[]'); } catch (e) {}
  var back = null; try { back = sessionStorage.getItem('goingBack'); sessionStorage.removeItem('goingBack'); } catch (e) {}
  var at = trail.lastIndexOf(page);
  if (back === page && at >= 0) trail = trail.slice(0, at + 1);  // ήρθαμε με «← Πίσω»: φεύγει ό,τι ήταν μετά
  else if (trail[trail.length - 1] !== page) trail.push(page);     // ήρθαμε με σύνδεσμο (ή ανανέωση: ίδια σελίδα, δεν ξαναμπαίνει)
  try { sessionStorage.setItem('trail', JSON.stringify(trail.slice(-20))); } catch (e) {}
  if (page === 'index.html') { var keepHash = function () { try { sessionStorage.setItem('homeHash', location.hash); } catch (e) {} }; keepHash(); addEventListener('hashchange', keepHash); }
  var MENU = '#toSetup,#toMenu,#toMenu2,#backSetupBtn,#backToMenuBtn,#newMatchBtn,#wizBack,[data-back]';
  function seen(el) { return !el.hasAttribute('data-gear') && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden'; }
  function backTo(href) {
    var prev = trail.length > 1 ? trail[trail.length - 2] : href;
    if (prev === 'index.html') { try { prev += sessionStorage.getItem('homeHash') || ''; } catch (e) {} }
    return prev;
  }
  // στο window και στη φάση capture: πριν από το SHIM του offline αρχείου (Διαδραστικά.html), που στέλνει τους συνδέσμους στο μενού
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return;
    var h = a.getAttribute('href');
    if (!/^(index|abc)\.html$/.test(h)) return;  // μόνο τα κουμπιά επιστροφής (με # ή άλλη σελίδα: όπως είναι)
    var m = [].filter.call(document.querySelectorAll(MENU), seen)[0];
    if (m) {
      e.preventDefault(); e.stopPropagation(); m.click();
      if (!seen(m)) return;  // γύρισε στο μενού του παιχνιδιού· αν δεν άλλαξε τίποτα, φεύγουμε κανονικά
      if (window.parent !== window) { parent.postMessage({ open: h }, '*'); return; }
    }
    if (window.parent !== window) return;  // offline: το μενού κρατά μόνο του την κατηγορία όπου ήμασταν
    e.preventDefault();
    var to = backTo(h);
    try { sessionStorage.setItem('goingBack', to.split('#')[0]); } catch (x) {}
    location.href = to;
  }, true);
  console.assert(/^[\w-]+\.html$/.test(page) || page === 'index.html', 'page name');
})();
