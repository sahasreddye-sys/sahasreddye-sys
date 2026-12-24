// The king from the logo on a 6x6 board. He moves like a king: one square, any direction.
(function () {
  var N = 6, W = 53, H = 31, NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var X = function (c, r) { return (c - r) * W; }, Y = function (c, r) { return (c + r) * H; };

  // Drawn like the logo: light on the left half, dark on the right.
  var art = {
    ipl: '<g stroke-width="6" stroke-linecap="round"><path stroke="#f3b73e" d="M-15-2V-58"/><path stroke="#dd9a26" d="M0-2V-58"/><path stroke="#b87a18" d="M15-2V-58"/></g><path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M-15-63H-2M2-63H15"/><circle cx="25" cy="-9" r="10" fill="#c93a2b"/><path d="M20-17q8 8 2 18" stroke="#fff" stroke-width="2" fill="none"/>',
    fraud: '<g transform="rotate(-8 0 -26)"><rect x="-33" y="-50" width="66" height="44" rx="5" fill="#c93a2b"/><path d="M0-50H28a5 5 0 0 1 5 5V-11a5 5 0 0 1-5 5H0z" fill="#a82c1f"/><path d="M-33-42H33v9H-33z" fill="#262a2f"/><rect x="-26" y="-24" width="13" height="10" rx="2" fill="#f3b73e"/><path d="M6-14H26" stroke="#fff" stroke-width="3"/></g>',
    weather: '<circle cx="12" cy="-46" r="17" fill="#f3b73e"/><path d="M-22-8a13 13 0 0 1 0-26 18 18 0 0 1 34-4 15 15 0 0 1 8 30z" fill="#5fb0cf"/><path d="M0-8V-46a18 18 0 0 1 12 8 15 15 0 0 1 8 30z" fill="#2f7f9f"/>',
    homes: '<path d="M-24-34H0V0H-24z" fill="#8db4c0"/><path d="M0-34H24V0H0z" fill="#4d8292"/><path d="M-32-32 0-62V-32z" fill="#c93a2b"/><path d="M0-62 32-32H0z" fill="#97261a"/><path d="M-17-24h10v10h-10z" fill="#f3b73e"/><path d="M7-20h10V0H7z" fill="#262a2f"/>',
    tools: '<path d="M-25-52H25V-14H-25Z" fill="#262a2f"/><path d="M-21-48H21V-18H-21Z" fill="#dff0f4"/><path d="M-15-18V-28h7v10zM-4-18V-36H3v18z" fill="#7ba1ad"/><path d="M8-18V-43h7v25z" fill="#c93a2b"/><path d="M-33-6-25-14H25L33-6V0H-33Z" fill="#8c989e"/><path d="M0-14H25L33-6V0H0Z" fill="#66737a"/>',
    misses: '<path d="M-12-62 4-68 18-60 14-42H-14z" fill="#f3b73e"/><path d="M4-68 18-60 14-42 2-48z" fill="#dd9a26"/><path d="M-22-46H0V0H-16z" fill="#7a868d"/><path d="M0-46H22L16 0H0z" fill="#4c565e"/><path d="M-11-38-8-7M11-38 8-7M0-38V-7" stroke="#262a2f" stroke-width="3"/>'
  };
  var names = { ipl: 'IPL cricket', fraud: 'Card fraud', weather: 'Weather', homes: 'Home values', tools: 'Tools', misses: "What didn't work" };
  var setup = { ipl: [4, 1], fraud: [3, 2], weather: [2, 0], homes: [0, 2], tools: [5, 3], misses: [1, 5] };
  var start = [3, 4];

  // ---- draw ----
  var tiles = '', T = 24;
  for (var s = 0; s <= 2 * N - 2; s++) for (var c = 0; c < N; c++) {
    var r = s - c; if (r < 0 || r >= N) continue;
    var x = X(c, r), y = Y(c, r), k = (c + r) % 2 ? 'b' : 'a';
    if (r === N - 1) tiles += '<polygon class="e' + k + '" points="' + [x - W, y, x, y + H, x, y + H + T, x - W, y + T] + '"/>';
    if (c === N - 1) tiles += '<polygon class="e' + k + '" style="filter:brightness(.82)" points="' + [x + W, y, x, y + H, x, y + H + T, x + W, y + T] + '"/>';
    tiles += '<polygon class="t t' + k + '" data-c="' + c + '" data-r="' + r + '" points="' + [x, y - H, x + W, y, x, y + H, x - W, y] + '"/>';
  }
  $('tiles').innerHTML = tiles;

  var tray = document.querySelector('.tray');
  tray.innerHTML = Object.keys(art).map(function (k) {
    return '<button type="button" data-k="' + k + '" aria-pressed="false"><svg viewBox="-38 -72 76 76" aria-hidden="true">' + art[k] + '</svg><span>' + names[k] + '</span></button>';
  }).join('');

  var pieces = $('pieces'), live, pos, walking = null, queue = [], touched = false, chosen = null;
  function group(cls, inner) { var g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); g.innerHTML = inner; pieces.appendChild(g); return g; }
  var king = group('king', '<ellipse class="shadow" rx="33" ry="14" cx="4" cy="3"/><g class="body"><g transform="scale(.31) translate(-256 -420)"><use href="#king"/></g></g>');
  var body = king.querySelector('.body');

  function sort() { // back of the board first
    [].slice.call(pieces.children).sort(function (a, b) { return a._d - b._d; }).forEach(function (g) { pieces.appendChild(g); });
  }
  function put(g, c, r) { g.setAttribute('transform', 'translate(' + X(c, r) + ' ' + Y(c, r) + ')'); g._d = c + r + (g === king ? 0.1 : 0); }
  function note(k) {
    document.querySelectorAll('[data-note]').forEach(function (n) { n.classList.toggle('on', n.dataset.note === k); });
    tray.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
  }
  function dots() {
    var h = '';
    for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) {
      var c = pos[0] + a, r = pos[1] + b;
      if ((a || b) && c >= 0 && r >= 0 && c < N && r < N) h += '<ellipse cx="' + X(c, r) + '" cy="' + Y(c, r) + '" rx="13" ry="7.600"/>';
    }
    $('dots').innerHTML = h;
  }
  function tween(ms, f, done) {
    if (still) { f(1); if (done) done(); return; }
    var t0 = performance.now();
    (function go(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / ms)); f(p);
      if (p < 1) requestAnimationFrame(go); else if (done) done();
    })(t0);
  }

  function reset() {
    Object.keys(live || {}).forEach(function (k) { live[k].remove(); });
    live = {}; pos = start.slice(); queue = []; walking = null; chosen = null;
    Object.keys(setup).forEach(function (k, i) {
      var g = live[k] = group('piece', '<ellipse class="shadow" rx="27" ry="11" cx="3" cy="2"/><g class="body">' + art[k] + '</g>');
      g.dataset.k = k; put(g, setup[k][0], setup[k][1]);
      drop(g, i * 90);
    });
    put(king, pos[0], pos[1]); sort(); drop(king, 750); dots(); note('start');
  }
  // pieces fall in and bounce once
  function drop(g, wait) {
    var b = g.querySelector('.body'), sh = g.querySelector('.shadow');
    if (still) return;
    b.setAttribute('transform', 'translate(0 -460)'); b.style.opacity = 0; sh.style.opacity = 0;
    setTimeout(function () {
      b.style.opacity = 1;
      tween(620, function (p) {
        var h = p < 0.6 ? 460 * (1 - (p / 0.6) * (p / 0.6)) : 34 * Math.sin((p - 0.6) / 0.4 * Math.PI);
        b.setAttribute('transform', 'translate(0 ' + -h + ')'); sh.style.opacity = 0.25 * Math.min(1, p / 0.6);
      });
    }, wait);
  }

  function capture(k) {
    var g = live[k]; delete live[k];
    var b = g.querySelector('.body'); g.querySelector('.shadow').remove();
    tween(420, function (p) { b.setAttribute('transform', 'translate(0 ' + (-150 * p) + ') scale(' + (1 + 0.3 * p) + ')'); b.style.opacity = 1 - p * p; }, function () { g.remove(); });
    if (!chosen) note(k);
    if (!Object.keys(live).length && !chosen) setTimeout(function () { if (!Object.keys(live).length) { note('done'); spin(); } }, 2600);
  }
  function spin() {
    tween(900, function (p) {
      body.setAttribute('transform', 'translate(0 ' + (-70 * Math.sin(p * Math.PI)) + ') scale(' + Math.cos(p * Math.PI * 4) + ' 1)');
    });
  }

  function walk() {
    if (walking || !queue.length) return;
    var to = queue[0], dc = Math.sign(to[0] - pos[0]), dr = Math.sign(to[1] - pos[1]);
    if (!dc && !dr) { queue.shift(); dots(); return walk(); }
    var a = pos, b = [pos[0] + dc, pos[1] + dr];
    $('dots').innerHTML = ''; walking = true;
    var switched = false;
    tween(300, function (p) {
      var e = p * p * (3 - 2 * p), c = a[0] + (b[0] - a[0]) * e, r = a[1] + (b[1] - a[1]) * e;
      king.setAttribute('transform', 'translate(' + X(c, r) + ' ' + Y(c, r) + ')');
      if (!switched && p >= 0.5) { switched = true; king._d = Math.max(a[0] + a[1], b[0] + b[1]) + 0.1; sort(); }
      body.setAttribute('transform', 'translate(0 ' + (-46 * Math.sin(p * Math.PI)) + ') rotate(' + ((b[0] - b[1] - a[0] + a[1]) * 5 * Math.sin(p * Math.PI)) + ')');
    }, function () {
      pos = b; walking = null; king._d = b[0] + b[1] + 0.1; sort();
      tween(160, function (p) { var q = 0.12 * Math.sin(p * Math.PI); if (!walking) body.setAttribute('transform', 'scale(' + (1 + q) + ' ' + (1 - q) + ')'); });
      Object.keys(live).forEach(function (k) { if (setup[k][0] === pos[0] && setup[k][1] === pos[1]) capture(k); });
      if (pos[0] === to[0] && pos[1] === to[1]) queue.shift();
      if (queue.length) walk(); else dots();
    });
  }
  function go(c, r) { touched = true; queue = [[c, r]]; walk(); }
  // a tapped topic opens straight away, without waiting for the king to get there
  function open(k) { chosen = k; note(k); if (live[k]) go(setup[k][0], setup[k][1]); }

  $('board').addEventListener('click', function (e) {
    var t = e.target.closest('.t'), p = e.target.closest('.piece');
    if (t) { chosen = null; go(+t.dataset.c, +t.dataset.r); }
    else if (p) open(p.dataset.k);
  });
  $('board').addEventListener('keydown', function (e) {
    // on screen the board is turned 45 degrees, so "up" is one square up and one across
    var d = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1] }[e.key];
    if (!d) return;
    e.preventDefault(); if (walking) return;
    chosen = null;
    var c = Math.min(N - 1, Math.max(0, pos[0] + d[0])), r = Math.min(N - 1, Math.max(0, pos[1] + d[1]));
    if (c !== pos[0] || r !== pos[1]) go(c, r);
  });
  tray.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    open(b.dataset.k);
  });
  $('reset').addEventListener('click', function () { reset(); $('board').focus({ preventScroll: true }); });

  // until someone moves, one piece at a time gives a small hop
  if (!still) setInterval(function () {
    if (touched || document.hidden) return;
    var ks = Object.keys(live), b = live[ks[Math.floor(Math.random() * ks.length)]].querySelector('.body');
    tween(520, function (p) { b.setAttribute('transform', 'translate(0 ' + (-26 * Math.sin(p * Math.PI)) + ')'); });
  }, 2400);
  reset();
})();
