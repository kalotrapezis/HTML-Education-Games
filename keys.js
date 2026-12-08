// Πληκτρολόγιο για ό,τι πατιέται με το ποντίκι, σε όλα τα παιχνίδια:
//   Ctrl+Alt+S  αριθμοί πάνω στα κουμπιά· γράφεις τον αριθμό και «κλικάρεται». Esc ή Ctrl+Alt+S: τέλος.
//   βελάκια     κίτρινο πλαίσιο που πηγαίνει στο διπλανό κουμπί· Enter ή Space το πατάει, Esc το κρύβει.
// Παιχνίδια που παίζονται με τα βελάκια: <meta name="keys" content="noarrows"> και τα βελάκια μένουν δικά τους.
(function () {
  var on = false, layer, items = [], num = '', numT, cur = null, ring;
  var NATIVE = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[onclick],[role=button],[tabindex]:not([tabindex="-1"])';
  var TYPING = /^(INPUT|TEXTAREA|SELECT)$/;
  var DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  var noArrows = !!document.querySelector('meta[name=keys][content~=noarrows]');
  function clickable(el) {
    if (el.disabled || el === layer || el === ring || (layer && layer.contains(el))) return false;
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
  function targets(anywhere) {
    var out = [], all = document.body.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) { var r = clickable(all[i]) && shown(all[i], anywhere); if (r) out.push({ el: all[i], r: r }); }
    return out;
  }
  function press(el) {
    if (el.matches('input,select,textarea')) el.focus();
    if (!el.matches('input[type=text],input:not([type]),textarea,select')) el.click();
    setTimeout(function () { if (on) draw(); if (cur) place(); }, 400);  // η οθόνη αλλάζει μετά το κλικ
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
  function move(d) {
    var list = targets(true); if (!list.length) return false;
    var c = cur && list.filter(function (t) { return t.el === cur; })[0];
    var best = null, bs = Infinity;
    if (!c) {  // πρώτο βελάκι: το πρώτο κουμπί που φαίνεται στην οθόνη
      list.forEach(function (t) { var s = t.r.top * 4 + t.r.left; if (t.r.top >= -1 && t.r.top < innerHeight && s < bs) { bs = s; best = t; } });
    } else {
      var cx = c.r.left + c.r.width / 2, cy = c.r.top + c.r.height / 2;
      list.forEach(function (t) {
        if (t.el === cur || t.el.contains(cur) || cur.contains(t.el)) return;
        var dx = t.r.left + t.r.width / 2 - cx, dy = t.r.top + t.r.height / 2 - cy;
        var along = dx * d[0] + dy * d[1], side = Math.abs(d[0] ? dy : dx);
        if (along <= 1) return;  // όχι προς αυτή τη μεριά
        var s = along + side * 2;  // πιο κοντά στην ίδια γραμμή/στήλη
        if (s < bs) { bs = s; best = t; }
      });
    }
    if (!best) return false;  // τίποτα προς τα εκεί: το βελάκι κάνει απλό scroll
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();  // να μην πατήσει το Enter και κάτι άλλο
    cur = best.el;
    cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    place();
    return true;
  }

  addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.altKey && e.code === 'KeyS') { e.preventDefault(); e.stopImmediatePropagation(); if (on) stop(); else { on = true; draw(); } return; }
    var typing = TYPING.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
    if (e.key === 'Escape' && (on || cur)) { stop(); hide(); if (typing) document.activeElement.blur(); }
    else if (e.ctrlKey || e.altKey || e.metaKey || typing) return;
    else if (on && /^[0-9]$/.test(e.key)) {
      num += e.key; clearTimeout(numT);
      if (+num * 10 > items.length) go(); else numT = setTimeout(go, 900);  // περιμένει 2ο ψηφίο μόνο αν χωράει
    } else if (on && e.key === 'Enter' && num) go();
    else if (on && e.key === 'Backspace') num = num.slice(0, -1);
    else if (DIR[e.key] && !noArrows) { if (!move(DIR[e.key])) return; }
    else if ((e.key === 'Enter' || e.key === ' ') && cur) press(cur);
    else return;  // τα άλλα πλήκτρα πάνε στο παιχνίδι
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  addEventListener('pointerdown', hide, true);  // με το ποντίκι φεύγει το πλαίσιο
  var raf; function redraw() { if ((on || cur) && !raf) raf = requestAnimationFrame(function () { raf = 0; if (on) draw(); if (cur) place(); }); }
  addEventListener('scroll', redraw, true);
  addEventListener('resize', redraw);
  addEventListener('hashchange', function () { setTimeout(redraw, 50); });  // η αρχική αλλάζει οθόνη με το #: το πλαίσιο να μη μείνει πάνω σε κρυμμένη κάρτα
})();
