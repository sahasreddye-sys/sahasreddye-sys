// Shared by every page: theme button and the small project drawings.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  document.getElementById('theme').addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    dispatchEvent(new Event('themechange'));
  });

  function rep(n, f) { var s = ''; for (var i = 0; i < n; i++) s += f(i); return s; }

  // Each drawing uses a real number from the write-up.
  var figures = {
    // 81.6% of homes within 10% of the county value, so 82 of 100 houses are filled in
    homes: function () {
      return rep(100, function (i) {
        var x = 34 + (i % 10) * 34, y = 24 + Math.floor(i / 10) * 26;
        // 37 has no common factor with 100, so this scatters the 18 misses
        var miss = (i * 37 + 11) % 100 >= 82;
        return '<path class="pop ' + (miss ? 'off' : 'on') + '" style="animation-delay:' + (i * 8) + 'ms" d="M' + x + ' ' + (y + 9) + 'l12-10 12 10v10h-24z"/>';
      });
    },
    // test accuracy of the six models, drawn up or down from 50%
    ipl: function () {
      var acc = [61.5, 53.3, 52.5, 51.6, 50.4, 48.8];
      return acc.map(function (a, i) {
        var h = Math.max(Math.abs(a - 50) * 14, 3), up = a >= 50;
        return '<rect class="bar grow ' + (i ? 'off' : 'on') + '" style="animation-delay:' + i * 90 + 'ms' + (up ? '' : ';transform-origin:50% 0') + '" x="' + (46 + i * 54) + '" y="' + (up ? 208 - h : 208) + '" width="38" height="' + h + '"/>';
      }).join('') +
      '<path d="M24 208H376" stroke="#c93a2b" stroke-width="3" stroke-dasharray="7 6"/>' +
      '<text x="24" y="252" font-size="17" font-weight="600" fill="#c93a2b">coin flip, 50%</text>' +
      '<text x="92" y="66" font-size="17" font-weight="600" fill="#22596a">logistic regression, 61.5%</text>';
    },
    // band is the 3.29°F mean absolute error
    weather: function () {
      return '<rect x="176" y="28" width="48" height="200" rx="24" fill="#fff" stroke="#22596a" stroke-width="5"/>' +
        '<rect x="110" y="82" width="180" height="40" fill="#f3b73e" opacity=".55"/>' +
        '<circle class="hot" cx="200" cy="236" r="36"/><rect class="hot merc" x="188" y="102" width="24" height="120" rx="6"/>' +
        rep(9, function (i) { return '<path d="M224 ' + (52 + i * 18) + 'h' + (i % 2 ? 10 : 18) + '" stroke="#22596a" stroke-width="3"/>'; }) +
        '<text x="298" y="90" font-size="17" font-weight="600" fill="#22596a">+3.3°F</text><text x="298" y="124" font-size="17" font-weight="600" fill="#22596a">−3.3°F</text>';
    },
    // 284,807 / 492 is about 579 transactions per fraud
    fraud: function () {
      return rep(579, function (i) {
        var x = 26 + (i % 30) * 12, y = 34 + Math.floor(i / 30) * 12.2;
        return i === 403 ? '' : '<circle class="off" cx="' + x + '" cy="' + y.toFixed(1) + '" r="3.6"/>';
      }) + '<circle class="hot beat" cx="182" cy="192.600" r="5"/>';
    }
  };
  var figs = document.querySelectorAll('[data-fig]');
  figs.forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 400 300" font-family="Hanken Grotesk, sans-serif">' + figures[el.dataset.fig]() + '</svg>';
  });
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } });
  }, { threshold: 0.25 });
  figs.forEach(function (el) { seen.observe(el); });
})();
