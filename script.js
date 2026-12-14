// Fire-Work Safety Kft. — header, mobile menu, scroll-in animations, hero parallax.
// Loaded in <head>, so the "js" class is set before anything paints.
// Without JS everything is visible and the menu is always open.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: solid (and brand docked) once scrolled past 60px ---------- */
  var header = document.querySelector('.site-header');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 60);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Brand label: resting spot = just above the hero title ---------- */
  var brand = document.querySelector('.brand-float');
  var heroTitle = document.querySelector('.hero h1');
  function placeBrand() {
    if (!brand || !heroTitle) return;
    var gap = parseFloat(getComputedStyle(heroTitle).marginTop) || 0;
    var top = heroTitle.getBoundingClientRect().top + window.scrollY - gap;
    // Snap into place without animating (only the scroll docking animates)
    brand.style.transition = 'none';
    root.style.setProperty('--brand-top', Math.round(top) + 'px');
    void brand.offsetHeight;
    brand.style.transition = '';
  }
  placeBrand();
  window.addEventListener('resize', placeBrand);
  window.addEventListener('load', placeBrand);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeBrand);

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  function setNav(open) {
    root.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
    }
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setNav(!root.classList.contains('nav-open')); });
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('nav-open')) { setNav(false); toggle.focus(); }
    });
  }

  /* ---------- Titles: split into words so they can rise one by one ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var span = document.createElement('span');
            span.className = 'w';
            span.style.setProperty('--i', i++);
            span.textContent = part;
            frag.appendChild(span);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
    el.classList.add('is-split');
  });

  /* ---------- Reveal on scroll, with a small stagger per batch ---------- */
  var targets = document.querySelectorAll('[data-reveal], .media-frame');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (Math.min(batch, 8) * 90) + 'ms');
        batch++;
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Hero photo parallax (desktop pointer devices only) ---------- */
  var heroMedia = document.querySelector('.hero-media');
  if (heroMedia && !reduce && window.matchMedia('(min-width: 900px) and (hover: hover)').matches) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        heroMedia.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }
});
