/* Fire-Work Safety Kft. — page behaviour (GSAP + ScrollTrigger + Lenis; the page works without them) */
(() => {
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  menu();
  checker();
  const lenis = smoothScroll();
  stage();
  nav();
  motion();

  /* ---------- 3D model ---------- */
  function stage() {
    const canvas = $('.stage canvas');
    if (!canvas || !window.createStage) return;
    const steps = $$('[data-step]'), stageEl = canvas.parentElement;
    if (canvas.dataset.station) stageEl.style.setProperty('--veil', 1);
    const fixed = canvas.dataset.station ? +canvas.dataset.station : null;
    const inners = steps.map(s => s.firstElementChild);
    const ticks = $$('.rail a');
    let centers = [], api = null, current = -1;

    const measure = () => { centers = steps.map(s => { const r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); };
    const progress = () => {
      const mid = scrollY + innerHeight / 2;
      if (mid <= centers[0]) return 0;
      for (let i = 0; i < centers.length - 1; i++) if (mid < centers[i + 1]) return i + (mid - centers[i]) / (centers[i + 1] - centers[i]);
      return centers.length - 1;
    };
    const update = () => {
      if (fixed !== null) { api && api.setOrbit(clamp(scrollY / innerHeight, 0, 1) * 16); return; }
      const p = progress();
      api && api.setProgress(p);
      stageEl.style.setProperty('--veil', clamp((p - .3) * 2, 0, 1));
      const near = Math.round(p);
      if (!reduced && html.classList.contains('has-stage')) inners.forEach((el, i) => {
        const d = p - i;
        el.style.opacity = i === steps.length - 1 && d >= 0 ? 1 : clamp(1.9 - Math.abs(d) * 3.4, 0, 1);
        el.style.pointerEvents = Math.abs(d) < .45 ? '' : 'none';
      });
      if (near !== current) {
        current = near;
        ticks.forEach((a, i) => { i + 1 === near ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      }
      // the storm at the lightning stop turns the page's text light
      const inTour = $('.tour').getBoundingClientRect().bottom > innerHeight * .5;
      html.classList.toggle('is-storm', html.classList.contains('has-stage') && inTour && Math.abs(p - 5) < .48);
    };

    // has-stage is set early so the fallback photos don't flash, and is removed again if WebGL isn't available
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2'))) return;
    html.classList.add('has-stage');
    if (fixed === 5) html.classList.add('is-storm');
    if (steps.length) measure();
    const startAt = fixed !== null ? fixed : progress();
    window.createStage(canvas, { reduced, start: startAt, assemble: fixed === null && startAt < .5 })
      .then(a => { api = a; window.__stage = a; canvas.classList.add('is-ready'); update(); })
      .catch(err => { console.warn('A 3D makett nem indult el:', err); html.classList.remove('has-stage', 'is-storm'); inners.forEach(el => el.removeAttribute('style')); });

    addEventListener('scroll', update, { passive: true });
    if (steps.length) {
      const re = () => { measure(); update(); };
      addEventListener('resize', re); addEventListener('load', re);
      new ResizeObserver(re).observe($('.tour'));
      document.fonts && document.fonts.ready.then(re);
    }
    if (fixed === 5) {
      new IntersectionObserver(([e]) => html.classList.toggle('is-storm', e.isIntersecting && html.classList.contains('has-stage')), { rootMargin: '-60px 0px 0px 0px' }).observe($('.page-hero'));
    }
  }

  /* ---------- "Mi vonatkozik Önre?" ---------- */
  // the choices are kept for the visit, so the home page and the Munkavédelem page show the same ones
  function checker() {
    const KEY = 'fws-checker';
    const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
    const save = on => { try { sessionStorage.setItem(KEY, JSON.stringify(on)); } catch { /* storage blocked: the list still works */ } };
    $$('.checker').forEach(root => {
      const sync = () => {
        let n = 0;
        $$('input', root).forEach(i => $$(`[data-for="${i.value}"]`, root).forEach(li => {
          li.classList.toggle('is-off', !i.checked);
          li.setAttribute('aria-hidden', String(!i.checked));
          if (i.checked) n++;
        }));
        $('.checker__none', root).hidden = n > 0;
      };
      const restore = () => {
        const on = load();
        if (Array.isArray(on)) $$('input', root).forEach(i => { i.checked = on.includes(i.value); });
        sync();
      };
      root.addEventListener('change', () => { save($$('input:checked', root).map(i => i.value)); sync(); });
      addEventListener('pageshow', restore); // also when coming back with the browser's back button
      restore();
    });
  }

  /* ---------- navigation ---------- */
  function menu() {
    const btn = $('.nav__burger'), panel = $('.menu');
    if (!btn) return;
    const set = open => {
      html.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
      panel.inert = !open;
    };
    set(false);
    btn.addEventListener('click', () => set(!html.classList.contains('menu-open')));
    $$('a', panel).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && html.classList.contains('menu-open')) { set(false); btn.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && set(false));
  }

  function nav() {
    const el = $('.nav');
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      el.classList.toggle('is-solid', !$('.tour') || y > innerHeight * .4);
      if (Math.abs(y - last) > 6) {
        el.classList.toggle('is-hidden', y > last && y > 300 && !html.classList.contains('menu-open') && !el.contains(document.activeElement));
        last = y;
      }
    };
    addEventListener('scroll', on, { passive: true });
    el.addEventListener('focusin', () => el.classList.remove('is-hidden'));
    on();
  }

  function smoothScroll() {
    if (reduced || !window.Lenis || !window.gsap) return null;
    const l = new Lenis({ duration: 1.05 });
    if (window.ScrollTrigger) l.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => l.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      // a tour stop is centred on screen: that is where the camera has arrived
      const r = t.getBoundingClientRect(), stop = t.matches('.step');
      l.scrollTo(stop ? r.top + scrollY + (r.height - innerHeight) / 2 : t, { duration: 1.5, onComplete: () => { if (t.id === 'main') t.focus({ preventScroll: true }); } });
    }));
    return l;
  }

  /* ---------- scroll motion ---------- */
  function motion() {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // hero title: lines rise out of their masks while the model assembles
    $$('.hero h1 .line > span, .page-hero h1 .line > span').forEach((l, i) =>
      gsap.from(l, { yPercent: 112, duration: 1.3, delay: .15 + i * .12, ease: 'expo.out' }));
    gsap.from('.hero__rest > *, .page-hero__rest > *', { y: 26, autoAlpha: 0, duration: 1, delay: .7, stagger: .12, ease: 'expo.out' });

    $$('[data-rise]').forEach(el => {
      el.innerHTML = `<span class="line"><span>${el.innerHTML}</span></span>`;
      gsap.from(el.firstChild.firstChild, { yPercent: 110, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    $$('[data-light]').forEach(el => {
      el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
      gsap.fromTo(el.children, { opacity: .22 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: true } });
    });

    $$('.photo').forEach(el => {
      gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 82%' } });
      gsap.fromTo($('img', el), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    $$('.facts strong').forEach(el => gsap.from(el, { xPercent: -12, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

    const refs = $$('.refs li');
    if (refs.length) {
      gsap.set(refs, { opacity: .16 });
      const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); gsap.to(e.target, { opacity: 1, duration: .8, ease: 'power2.out' }); } }), { rootMargin: '0px 0px -10% 0px' });
      refs.forEach(li => seen.observe(li));
    }

    $$('.big-list li').forEach(li => gsap.from(li, { '--draw': 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 94%' } }));

    $$('.call__tel').forEach((el, i) => gsap.from(el, { xPercent: i % 2 ? 14 : -14, ease: 'none', scrollTrigger: { trigger: '.call', start: 'top bottom', end: 'top 15%', scrub: true } }));

    // measured live on every scroll, so it always ends fully orange even if the page height has changed
    const word = $('.footer__word');
    if (word) {
      const fill = () => {
        const r = word.getBoundingClientRect(), atEnd = scrollY + innerHeight >= html.scrollHeight - 4;
        word.style.setProperty('--fill', (atEnd ? 100 : clamp((innerHeight - r.top) / r.height, 0, 1) * 100) + '%');
      };
      addEventListener('scroll', fill, { passive: true }); addEventListener('resize', fill);
      new ResizeObserver(fill).observe(document.body);
      fill();
    }

    addEventListener('load', () => ScrollTrigger.refresh());
  }
})();
