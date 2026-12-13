// Fire-Work Safety Kft. — kis kiegészítések. Az oldal JS nélkül is teljesen működik.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  // Mobil menü nyitása/zárása
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('fomenu');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Menüből ugráskor nyíljon le az adott szolgáltatás részletezése
  function openFromHash() {
    var target = location.hash && document.querySelector(location.hash);
    var details = target && target.querySelector('details');
    if (details) details.open = true;
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // Finom megjelenés görgetéskor
  var items = document.querySelectorAll('.reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  items.forEach(function (el) { io.observe(el); });
});
