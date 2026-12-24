// 100 houses. 82 light up as you scroll, for the 81.6% of homes estimated within 10% of the county value.
(function () {
  var svg = document.getElementById('street'), cols = 0, houses = [], ticking = false;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var walls = ['#7ba1ad', '#5f8a97', '#c9714f', '#a7577a', '#8f7fb0', '#d59a4c'], roofs = ['#3a4a5c', '#6b2f3a', '#43355f'];

  function build() {
    var c = innerWidth < 860 ? 10 : 20; if (c === cols) return; cols = c;
    var W = c * 72, rows = 100 / c, H = rows * 92 + 60, s = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (var r = 0; r < rows; r++) {
      var base = 88 + r * 92, land = ['#3a2f59', '#352a50', '#2f2547', '#29203e'][r % 4];
      for (var i = 0; i < c; i++) {
        var n = r * c + i, h = 34 + n * 13 % 5 * 5, x = i * 72 + 9 + n * 7 % 9, y = base - h, wall = walls[n * 11 % 6];
        s += '<g data-n="' + n + '"><path fill="' + wall + '" d="M' + x + ' ' + y + 'h46v' + (h + 8) + 'h-46z"/><path fill="' + roofs[n * 5 % 3] + '" d="M' + (x - 5) + ' ' + y + 'l28-20 28 20z"/>' +
          '<path class="win" d="M' + (x + 7) + ' ' + (y + 9) + 'h11v12h-11zM' + (x + 28) + ' ' + (y + 9) + 'h11v12h-11z"/></g>';
      }
      s += '<rect y="' + (base + 2) + '" width="' + W + '" height="' + (r === rows - 1 ? 60 : 14) + '" fill="' + land + '"/>';
    }
    svg.innerHTML = s; houses = [].slice.call(svg.querySelectorAll('g')); light();
  }
  // 37 shares no factor with 100, so this shuffles 0-99; the last 18 stay dark
  function order(n) { return (n * 37 + 11) % 100; }
  function light() {
    ticking = false;
    var b = svg.getBoundingClientRect(), p = still ? 1 : (innerHeight - b.top - 60) / (Math.min(b.height, innerHeight) * 0.75);
    var on = Math.min(82, Math.max(0, Math.round(p * 82)));
    houses.forEach(function (h) { h.classList.toggle('lit', order(+h.dataset.n) < on); });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(light); } }, { passive: true });
  addEventListener('resize', build);
  build();
})();
