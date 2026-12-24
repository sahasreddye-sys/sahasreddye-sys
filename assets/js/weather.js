// The slider sets a forecast. The band on the thermometer is the model's 3.29°F mean absolute error either side.
(function () {
  var MAE = 3.29, input = document.getElementById('temp'), svg = document.getElementById('sky');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stops = [[10, [150, 178, 199]], [40, [168, 205, 222]], [68, [134, 205, 232]], [88, [250, 198, 104]], [105, [240, 132, 76]]];
  var flakes = '';
  for (var i = 0; i < 70; i++) flakes += '<circle r="' + (3 + i % 4) + '" data-x="' + (i * 211 % 1440) + '" data-y="' + (i * 137 % 600) + '"/>';
  svg.innerHTML = '<rect id="air" width="1440" height="560"/><g id="sunny"><g id="rays" stroke="#fff3c4" stroke-width="10" stroke-linecap="round">' +
    [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { return '<path d="M0-104V-132" transform="rotate(' + a + ')"/>'; }).join('') +
    '</g><circle r="82" fill="#fff3c4"/></g>' +
    '<g id="cl" fill="#fff"><path d="M0 0a40 40 0 0 1 74-18 34 34 0 0 1 52 22 22 22 0 0 1 0 43H6A24 24 0 0 1 0 0z"/><path id="cl2" transform="translate(-120 -190) scale(.6)" d="M0 0a40 40 0 0 1 74-18 34 34 0 0 1 52 22 22 22 0 0 1 0 43H6A24 24 0 0 1 0 0z"/></g>' +
    '<g id="snow" fill="#fff">' + flakes + '</g>' +
    '<g id="thermo"><rect x="-34" y="60" width="68" height="400" rx="34" fill="#fff"/><circle cy="450" r="58" fill="#fff"/><rect id="err" x="-34" width="68" fill="#f3b73e"/><circle cy="450" r="42" fill="#c93a2b"/><rect id="merc" x="-14" width="28" fill="#c93a2b"/><path id="mark" d="M-34 0H34" stroke="#23282d" stroke-width="4"/></g>';
  var g = function (id) { return document.getElementById(id); };
  var snow = [].slice.call(g('snow').children), cur = +input.value, visible = false;
  var y = function (t) { return 400 - (t - 10) * 3.3; };

  function colour(t) {
    for (var k = 1; k < stops.length - 1 && t > stops[k][0]; k++);
    var a = stops[k - 1], b = stops[k], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    return 'rgb(' + a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * f); }) + ')';
  }
  function draw(time) {
    var s = time / 1000, narrow = innerWidth < 860;
    // on phones the scene is cropped to the middle, so everything moves inward and up
    var tx = narrow ? 720 : 1210, sx = narrow ? 645 : 900, k = narrow ? 0.5 : 1;
    g('air').setAttribute('fill', colour(cur));
    g('thermo').setAttribute('transform', 'translate(' + (tx + (narrow ? 60 : 0)) + (narrow ? ' 0) scale(0.42)' : ' 10)'));
    g('sunny').setAttribute('transform', 'translate(' + sx + ' ' + ((narrow ? 95 : 180)) + ') scale(' + k * (0.8 + Math.max(0, cur - 50) / 110) + ')');
    g('sunny').setAttribute('opacity', Math.max(0, Math.min(1, (cur - 28) / 24)));
    g('cl2').setAttribute('opacity', narrow ? 0 : 1);
    g('rays').setAttribute('transform', 'rotate(' + s * 6 + ')');
    g('cl').setAttribute('transform', 'translate(' + ((narrow ? 600 : 780) + 26 * Math.sin(s / 4)) + ' ' + (narrow ? 150 : 270) + ') scale(' + (narrow ? 0.5 : 1.1) + ')');
    g('cl').setAttribute('opacity', Math.max(0, Math.min(1, (92 - cur) / 18)));
    g('snow').setAttribute('opacity', Math.max(0, Math.min(1, (36 - cur) / 8)));
    if (cur < 37) snow.forEach(function (f, i) {
      f.setAttribute('cx', +f.dataset.x + 18 * Math.sin(s + i)); f.setAttribute('cy', (+f.dataset.y + s * (40 + i % 5 * 12)) % 600 - 20);
    });
    g('merc').setAttribute('y', y(cur)); g('merc').setAttribute('height', 450 - y(cur));
    g('mark').setAttribute('transform', 'translate(0 ' + y(cur) + ')');
    g('err').setAttribute('y', y(cur + MAE)); g('err').setAttribute('height', y(cur - MAE) - y(cur + MAE));
  }
  function loop(t) { cur += (input.value - cur) * 0.12; draw(t); if (visible && !still) requestAnimationFrame(loop); }
  input.addEventListener('input', function () {
    var v = +input.value;
    g('tv').textContent = v;
    g('band').textContent = 'An average miss puts the real temperature at ' + Math.round(v - MAE) + ' or ' + Math.round(v + MAE) + '.';
    if (still) { cur = v; draw(0); }
  });
  new IntersectionObserver(function (e) { var was = visible; visible = e[0].isIntersecting; if (visible && !was) requestAnimationFrame(loop); }).observe(svg);
  draw(0);
})();
