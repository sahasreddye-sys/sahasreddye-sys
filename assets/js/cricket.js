// Six-ball over. One button: bowl, then swing. Runs depend on how close the swing is to the ball arriving.
(function () {
  var svg = document.getElementById('pitch'), btn = document.getElementById('play');
  var boxes = document.querySelectorAll('#over li'), score = document.getElementById('score');
  var BAT = { x: 452, y: 318 }, RELEASE = { x: 926, y: 196 }, GROUND = 356;

  svg.innerHTML =
    '<g class="clouds" fill="#fff" opacity=".85"><path d="M640 82a26 26 0 0 1 48-12 22 22 0 0 1 34 14 14 14 0 0 1 0 28h-78a16 16 0 0 1-4-30zM1060 40a20 20 0 0 1 38-9 17 17 0 0 1 26 11 11 11 0 0 1 0 22h-60a12 12 0 0 1-4-24z"/></g>' +
    '<rect x="-600" y="262" width="2400" height="170" fill="var(--grass)"/><path d="M-600 262H1800" stroke="#fff" stroke-width="5" opacity=".8"/>' +
    '<path d="M330 344H1010L1060 384H290Z" fill="#d9b98a"/><path d="M432 344 414 384M906 344 930 384" stroke="#fff" stroke-width="4"/>' +
    '<g id="stumps" stroke-linecap="round" stroke-width="6"><path d="M372 362V300" stroke="#f3b73e"/><path d="M382 364V302" stroke="#dd9a26"/><path d="M392 366V304" stroke="#b87a18"/></g>' +
    '<g id="bowler" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M960 360 948 312 966 270 990 316 1004 360" stroke="#fff" stroke-width="13"/><path d="M966 272 958 226" stroke="#22596a" stroke-width="26"/><circle cx="954" cy="196" r="15" fill="#c98a63"/><path d="M937 194a17 17 0 0 1 32-6z" fill="#22596a"/><path id="arm" d="M0 0V-46" stroke="#c98a63" stroke-width="9" transform="translate(956 222) rotate(200)"/></g>' +
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M424 362 430 316 424 276 446 318 456 362" stroke="#fff" stroke-width="15"/><path d="M426 276 432 232" stroke="#f3b73e" stroke-width="27"/><circle cx="440" cy="202" r="16" fill="#c98a63"/><path d="M421 203a19 19 0 0 1 36-9l9 4z" fill="#24465a"/>' +
      '<g id="swing" transform="translate(450 262) rotate(120)"><path d="M0-4V22" stroke="#24465a" stroke-width="7"/><path d="M0 26V74" stroke="#e6c48e" stroke-width="15"/></g><path d="M434 238 450 262" stroke="#c98a63" stroke-width="10"/></g>' +
    '<ellipse id="bshadow" rx="9" ry="3" fill="#10181c" opacity="0"/><g id="ball" opacity="0"><circle r="9" fill="#c93a2b"/><path d="M-6-6Q3 0-3 8" stroke="#fff" stroke-width="2" fill="none"/></g>' +
    '<text id="shout" x="600" y="170" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="92" fill="var(--ink)" opacity="0"></text>';

  // phones get a closer crop so both players stay in view
  function crop() { svg.setAttribute('viewBox', innerWidth < 860 ? '345 90 680 340' : '0 0 1200 430'); }
  crop(); addEventListener('resize', crop);

  var g = function (id) { return document.getElementById(id); };
  var ball = g('ball'), bs = g('bshadow'), bat = g('swing'), arm = g('arm'), shout = g('shout'), stumps = g('stumps').children;
  var state = 'ready', n = 0, runs = 0, wickets = 0, t0, flight, bounce, line, swungAt, result;

  function show(x, y, s) {
    ball.setAttribute('opacity', 1); ball.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ') rotate(' + x * 2 + ')');
    bs.setAttribute('cx', x); bs.setAttribute('cy', GROUND + 6); bs.setAttribute('opacity', Math.max(0, 0.3 - (GROUND - y) / 900));
  }
  var turnBat = function (a) { bat.setAttribute('transform', 'translate(450 262) rotate(' + a + ')'); };
  var turnArm = function (a) { arm.setAttribute('transform', 'translate(956 222) rotate(' + a + ')'); };

  function bowl() {
    if (n === 6) { n = runs = wickets = 0; boxes.forEach(function (b) { b.textContent = ''; b.className = ''; }); score.textContent = '0 runs'; }
    state = 'bowling'; btn.textContent = 'Swing'; t0 = performance.now(); swungAt = null; result = null;
    flight = 780 + Math.random() * 480; bounce = 560 + Math.random() * 130; line = Math.random() < 0.7;
    shout.setAttribute('opacity', 0); ball.setAttribute('opacity', 0); turnBat(120);
    [].forEach.call(stumps, function (s) { s.removeAttribute('transform'); });
    requestAnimationFrame(frame);
  }
  function swing(t) {
    swungAt = t;
    var off = Math.abs(t - t0 - 600 - flight + 70); // the bat takes about 70ms to come down
    result = off < 45 ? 6 : off < 85 ? 4 : off < 130 ? 2 : off < 185 ? 1 : 0;
  }
  function pathBefore(p) { // p: 0 at release, 1 at the bat, beyond 1 through to the keeper
    var q = (RELEASE.x - bounce) / (RELEASE.x - BAT.x), x = RELEASE.x + (BAT.x - RELEASE.x) * p, y;
    if (p < q) y = RELEASE.y + (GROUND - RELEASE.y) * Math.pow(p / q, 1.7);
    else { var u = (p - q) / (1 - q); y = GROUND - (GROUND - BAT.y) * (u < 1 ? Math.sin(u * Math.PI / 2) : 1); }
    return [x, y];
  }
  function frame(t) {
    var e = t - t0 - 600; // 600ms wind-up before release
    if (e < 0) turnArm(200 + 330 * Math.pow(1 + e / 600, 2)); else turnArm(Math.min(650, 530 + e * 0.6));
    if (swungAt) { var s = Math.min(1, (t - swungAt) / 190); turnBat(120 - 235 * s); }
    var hit = result && e >= flight;
    if (e >= 0 && !hit) {
      var p = e / flight, xy = pathBefore(p);
      if (line && xy[0] <= 386) return bowled(t);
      if (p > 1.75) return finish(0, 'Dot ball');
      show(xy[0], xy[1]);
    }
    if (hit) {
      var h = (e - flight) / 1000;
      if (result === 6) show(BAT.x + 620 * h, BAT.y - 640 * h + 210 * h * h, 1 + h * 0.5);
      else if (result === 4) show(BAT.x + 900 * h, Math.min(GROUND, BAT.y + 200 * h) - Math.abs(Math.sin(h * 9)) * 26 * Math.max(0, 1 - h));
      else { var d = 1 - Math.exp(-h * 2.200); show(BAT.x + (result === 2 ? 470 : 260) * d, Math.min(GROUND, BAT.y + 260 * h)); }
      if (h > 1.05) return finish(result, result === 6 ? 'Six!' : result === 4 ? 'Four!' : result === 1 ? 'One run' : 'Two runs');
    }
    requestAnimationFrame(frame);
  }
  function bowled(t1) {
    (function fall(t) {
      var p = Math.min(1, (t - t1) / 450);
      show(386 - 40 * p, 318 - 50 * Math.sin(p * 3) + 30 * p);
      [].forEach.call(stumps, function (s, i) { s.setAttribute('transform', 'translate(' + (-26 + i * 6) * p + ' ' + (-30 * Math.sin(p * Math.PI)) + ') rotate(' + (-70 + i * 32) * p + ' ' + (372 + i * 10) + ' 364)'); });
      if (p < 1) requestAnimationFrame(fall); else finish('W', 'Bowled!');
    })(t1);
  }
  function finish(res, words) {
    var b = boxes[n++];
    b.textContent = res === 0 ? '•' : res; b.className = res === 'W' ? 'w' : 'f';
    if (res === 'W') wickets++; else runs += res;
    shout.textContent = words; shout.setAttribute('opacity', 1);
    var tot = runs + (runs === 1 ? ' run' : ' runs') + (wickets ? ', ' + wickets + ' out' : '');
    score.textContent = n === 6 ? 'Over: ' + tot + (runs === 36 ? '. Perfect.' : '') : tot;
    state = 'ready'; btn.textContent = n === 6 ? 'Another over' : 'Bowl'; turnArm(200);
  }
  function press() {
    if (state === 'ready') bowl();
    else if (!swungAt && performance.now() - t0 > 600) swing(performance.now());
  }
  // pointerdown rather than click, because click fires late enough to spoil the timing
  [btn, svg].forEach(function (el) { el.addEventListener('pointerdown', function (e) { if (e.button === 0) press(); }); });
  btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
  btn.addEventListener('click', function (e) { if (e.detail === 0 && !e.pointerType) press(); }); // screen readers
})();
