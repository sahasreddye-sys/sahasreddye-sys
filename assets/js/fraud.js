// 579 cards, one fake: 284,807 transactions / 492 frauds is about 579.
(function () {
  var cv = document.getElementById('cards'), ctx = cv.getContext('2d');
  var verdict = document.getElementById('verdict'), btn = document.getElementById('deal');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N = 579, tints = ['#7ba1ad', '#8db4c0', '#9fc0ca', '#6f97a4'];
  var fake, found, wrong, started, dealt = 0, w, cols, cw, ch, visible = false, raf = 0;

  function layout() {
    w = cv.clientWidth; cols = w < 560 ? 20 : 29; cw = w / cols; ch = cw * 0.7;
    var h = Math.ceil(N / cols) * ch, k = Math.min(2, devicePixelRatio || 1);
    cv.style.height = h + 'px'; cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
    paint();
  }
  function card(i, t) {
    // cards are dealt left to right, top to bottom
    var p = still ? 1 : Math.min(1, Math.max(0, (t - dealt - i * 1.6) / 320));
    if (!p) return false;
    var x = (i % cols + 0.5) * cw, y = (Math.floor(i / cols) + 0.5) * ch - (1 - p) * 40, cwd = cw * 0.84, chh = ch * 0.8, isFake = i === fake;
    var big = isFake && found ? 1.7 + (still ? 0 : 0.2 * Math.sin(t / 160)) : 1;
    // after 15 seconds the fake starts to fidget
    var tilt = isFake && !found && !still && started && t - started > 15000 ? Math.sin(t / 70) * 0.14 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(big, big); ctx.rotate(tilt); ctx.globalAlpha = p;
    ctx.fillStyle = isFake && found ? '#c93a2b' : wrong[i] ? '#4b6a78' : tints[(i * 7) % 4];
    ctx.fillRect(-cwd / 2, -chh / 2, cwd, chh);
    ctx.fillStyle = '#1d2a31'; ctx.fillRect(-cwd / 2, isFake ? chh * 0.16 : -chh * 0.34, cwd, chh * 0.18);
    ctx.restore();
    return p === 1;
  }
  function paint() {
    var t = performance.now(), done = true;
    ctx.clearRect(0, 0, w, cv.height);
    for (var i = 0; i < N; i++) if (i !== fake && !card(i, t)) done = false;
    card(fake, t); // last, so it sits on top when it grows
    return done;
  }
  function loop() {
    raf = 0; var done = paint();
    if (visible && !(still && done)) raf = requestAnimationFrame(loop);
  }
  function deal() {
    fake = Math.floor(Math.random() * N); found = false; wrong = {}; started = dealt = performance.now();
    verdict.textContent = 'Click the one you suspect.'; btn.textContent = 'Show me';
    paint();
  }
  btn.addEventListener('click', function () {
    if (found) return deal();
    found = true; paint(); verdict.textContent = 'There it is, in red.'; btn.textContent = 'Deal again';
  });
  cv.addEventListener('click', function (e) {
    if (found) return;
    var b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / cw), r = Math.floor((e.clientY - b.top) / ch), i = r * cols + c;
    // the cards are tiny on a phone, so a near miss counts
    var reach = cw < 24 ? 1 : 0, hit = Math.abs(fake % cols - c) <= reach && Math.abs(Math.floor(fake / cols) - r) <= reach;
    if (hit) {
      found = true; btn.textContent = 'Deal again';
      verdict.textContent = 'Found it in ' + ((performance.now() - started) / 1000).toFixed(1) + ' seconds.';
    } else if (i >= 0 && i < N) {
      wrong[i] = 1; var n = Object.keys(wrong).length;
      verdict.textContent = 'That one is real. ' + n + (n === 1 ? ' false alarm' : ' false alarms') + ' so far.';
    }
    paint();
  });
  var first = true;
  fake = 0; wrong = {}; layout();
  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting;
    if (visible && first) { first = false; deal(); }
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }, { threshold: 0.2 }).observe(cv);
  var lastW = w; new ResizeObserver(function () { if (cv.clientWidth !== lastW) { lastW = cv.clientWidth; layout(); } }).observe(cv);
})();
