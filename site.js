// Shrinks the top bar once the page is scrolled (styles in site.css).
// Two thresholds keep it from flickering: the bar's height change shifts the page by 24px,
// so it shrinks past 64px of scroll and only grows back near the very top.
(function () {
  var root = document.documentElement;
  var SHRINK_AT = 64, GROW_AT = 16;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    var scrolled = root.classList.contains('scrolled');
    if (!scrolled && y > SHRINK_AT) root.classList.add('scrolled');
    else if (scrolled && y < GROW_AT) root.classList.remove('scrolled');
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });

  update(); // a page reopened partway down starts with the small bar

  // Logo intro animation: once per visit, not on every page change (styles in site.css)
  try {
    if (!sessionStorage.getItem('logoIntro')) {
      sessionStorage.setItem('logoIntro', '1');
      root.classList.add('logo-intro');
      setTimeout(function () { root.classList.remove('logo-intro'); }, 2000);
    }
  } catch (e) {}
})();
