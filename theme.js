// Loaded in <head> so the saved theme applies before the page paints (no white flash).
(function () {
  var KEY = 'theme';
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var dark = saved ? saved === 'dark'
    : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', dark);

  function sync(btn) {
    var on = root.classList.contains('dark');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Switch to light mode' : 'Switch to dark mode');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    sync(btn);
    function apply(on) {
      root.classList.toggle('dark', on);
      try { localStorage.setItem(KEY, on ? 'dark' : 'light'); } catch (e) {}
      sync(btn);
    }

    btn.addEventListener('click', function () {
      var next = !root.classList.contains('dark');
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Browsers without View Transitions, or visitors who prefer less motion, get an instant switch.
      if (!document.startViewTransition || reduce) { apply(next); return; }

      // Circle grows out from the button's center to the farthest corner of the screen.
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var small = 'circle(0px at ' + x + 'px ' + y + 'px)';
      var big = 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)';

      root.classList.toggle('theme-to-light', !next);
      var t = document.startViewTransition(function () { apply(next); });
      t.ready.then(function () {
        root.animate(
          { clipPath: next ? [small, big] : [big, small] },
          {
            duration: 650,
            easing: 'cubic-bezier(.4, 0, .2, 1)',
            // Hold the last frame. Going to light, the dark layer would otherwise snap back
            // to full size for a frame before the transition ends: the blink.
            fill: 'forwards',
            pseudoElement: next ? '::view-transition-new(root)' : '::view-transition-old(root)'
          }
        );
      });
      t.finished.then(function () { root.classList.remove('theme-to-light'); },
                      function () { root.classList.remove('theme-to-light'); });
    });
  });
})();
