// Δείχνει κάθε emoji ως εικόνα SVG: το κείμενο μένει (για textContent, αντιγραφή, σύγκριση απαντήσεων),
// γίνεται διάφανο και από πίσω μπαίνει η εικόνα. Έτσι φαίνονται ίδια και στα Windows 7.
(function () {
  var D = window.EMOJI_SVG;
  if (!D || !D.k || !document.createTreeWalker) return;
  var HTML = 'http://www.w3.org/1999/xhtml';
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, OPTGROUP: 1, SELECT: 1, TITLE: 1, NOSCRIPT: 1, INPUT: 1 };
  var keys = Object.keys(D.k).sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp(keys.map(function (k) { return k.replace(/[*#]/g, '\\$&'); }).join('|'), 'g');
  var url = {};
  // Προεπιλογή τα emoji των Windows 11 (Microsoft Fluent, φάκελος emoji/) αντί για SVG, που σε παλιούς υπολογιστές έβγαιναν μουτζούρες.
  // Διακόπτης στην αρχική, δίπλα στο ηχείο → localStorage['emoji-style'] = 'svg'. Όσα δεν είναι στο D.f, ή αν λείπει ο φάκελος: η δική μας εικόνα.
  // Ο καμβάς (πιο κάτω) μένει πάντα με τις δικές μας: ζωγραφίζει αμέσως και διαβάζει πίσω τα χρώματα, δεν περιμένει αρχείο.
  var win11 = true; try { win11 = localStorage.getItem('emoji-style') !== 'svg'; } catch (e) {}
  function pic(s) {
    return win11 && (D.f || []).indexOf(s) >= 0 ? 'emoji/' + Array.from(s.replace(/\uFE0F/g, '')).map(function (c) { return c.codePointAt(0).toString(16); }).join('-') + '.webp' : src(D.k[s]);
  }
  if (win11) {
    var probe = new Image();
    probe.onerror = function () {
      win11 = false;
      [].forEach.call(document.getElementsByTagName('emoji-svg'), function (e) { e.style.backgroundImage = 'url("' + pic(e.textContent) + '")'; });
    };
    probe.src = 'emoji/1f600.webp';
  }
  function src(i) { return url[i] || (url[i] = 'data:image/svg+xml,' + encodeURIComponent(D.p[i])); }

  var css = document.createElement('style');
  css.textContent = 'emoji-svg{display:inline-block;width:1.15em;height:1.15em;vertical-align:-0.2em;overflow:hidden;' +
    'background:center/contain no-repeat;color:transparent!important;-webkit-text-fill-color:transparent!important;' +
    'text-shadow:none!important;line-height:1.15em;white-space:nowrap;text-indent:0;letter-spacing:0;font-style:normal}';
  (document.head || document.documentElement).appendChild(css);

  function fix(t) {
    var p = t.parentNode, s = t.nodeValue;
    if (!p || p.namespaceURI !== HTML || SKIP[p.nodeName] || p.nodeName === 'EMOJI-SVG' || p.isContentEditable) return;
    RE.lastIndex = 0;
    if (!RE.test(s)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), last = 0, m;
    while ((m = RE.exec(s))) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      var e = document.createElement('emoji-svg');  // δικό του όνομα: κανένας κανόνας «.x span» της σελίδας δεν το πιάνει
      e.style.backgroundImage = 'url("' + pic(m[0]) + '")';
      e.textContent = m[0];
      frag.appendChild(e);
      last = RE.lastIndex;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, t);
  }
  function walk(n) {
    if (n.nodeType === 3) return fix(n);
    if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
    var w = document.createTreeWalker(n, 4, null, false), list = [], t;
    while ((t = w.nextNode())) list.push(t);
    list.forEach(fix);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fix(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  // Καμβάς: όταν ένα fillText γράφει σκέτο emoji, ζωγραφίζεται η εικόνα (ίδιο μέγεθος και θέση με τη γραμματοσειρά)
  var C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (!C) return;
  var fillText = C.fillText, imgs = {};
  C.fillText = function (s, x, y) {
    var i = D.k[s];
    if (i === undefined) return fillText.apply(this, arguments);
    var im = imgs[i];
    if (!im) { im = imgs[i] = new Image(); im.src = src(i); }
    if (!im.complete || !im.naturalWidth) return fillText.apply(this, arguments);
    var px = parseFloat((/([\d.]+)px/.exec(this.font) || [])[1]) || 10;
    var b = this.textBaseline, a = this.textAlign;
    var base = b === 'top' || b === 'hanging' ? y + px * D.a : b === 'middle' ? y + px * (D.a + D.d) / 2 : y;
    var left = a === 'center' ? x - px / 2 : a === 'right' || a === 'end' ? x - px : x;
    this.drawImage(im, left, base - px * D.a, px, px * (D.a - D.d));
  };
})();
