// Wisper landing interactions — WISPER_DESIGN_SPEC.md §15.1.
(function () {
  'use strict';

  // sticky nav
  const nav = document.getElementById('nav');
  if (nav) addEventListener('scroll', () => nav.classList.toggle('is-stuck', scrollY > 80), { passive: true });

  // scroll reveal
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll('[data-reveal], .roles, .voice').forEach(el => io.observe(el));

  // hill parallax
  const back = document.getElementById('hill-back');
  const front = document.getElementById('hill-front');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && back && front) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, 900);
        back.style.transform = `translateY(${y * 0.15}px)`;
        front.style.transform = `translateY(${y * 0.30}px)`;
        ticking = false;
      });
    }, { passive: true });
  }

  // bus drives forward across the screen as you scroll (after its entrance)
  const bus = document.getElementById('bus');
  const hero = document.querySelector('.hero');
  if (!reduce && bus && hero) {
    const PARK_X = -120, EXIT_X = 1520, Y = 250;
    let parked = false;
    const place = () => {
      const range = Math.max(hero.offsetHeight - 160, 400);
      const p = Math.min(Math.max(scrollY / range, 0), 1);
      bus.style.transform = `translate(${PARK_X + p * (EXIT_X - PARK_X)}px, ${Y}px)`;
    };
    const start = () => { if (parked) return; parked = true; bus.style.animation = 'none'; place(); };
    bus.addEventListener('animationend', start);
    setTimeout(start, 2300); // fallback if the entrance animationend never fires
    addEventListener('scroll', () => { if (parked) requestAnimationFrame(place); }, { passive: true });
  }

  // deterministic waveform
  function buildWave(el, bars = 40, seed = 7) {
    let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    el.innerHTML = '';
    for (let i = 0; i < bars; i++) {
      const h = 25 + Math.round((Math.sin(i * 0.55) * 0.5 + 0.5) * 45 + rnd() * 30);
      const b = document.createElement('i'); b.style.height = h + '%'; el.appendChild(b);
    }
  }

  function initPlayer(root) {
    const wave = root.querySelector('.voice-player__wave');
    const time = root.querySelector('.voice-player__time');
    const btn = root.querySelector('.voice-player__play');
    const dur = +root.dataset.duration || 14;
    buildWave(wave);
    const bars = [...wave.children];
    let t = 0, timer = null;
    const fmt = s => `0:${String(Math.round(s)).padStart(2, '0')}`;
    const render = () => {
      const n = Math.round((t / dur) * bars.length);
      bars.forEach((b, i) => b.classList.toggle('is-played', i < n));
      time.textContent = fmt(timer ? t : dur);
    };
    btn.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; root.classList.remove('is-playing'); btn.setAttribute('aria-label', 'Play voice note'); return; }
      if (t >= dur) t = 0;
      root.classList.add('is-playing'); btn.setAttribute('aria-label', 'Pause voice note');
      timer = setInterval(() => { t += 0.1; if (t >= dur) { clearInterval(timer); timer = null; root.classList.remove('is-playing'); } render(); }, 100);
    });
    t = dur * 0.2; render();
  }
  document.querySelectorAll('.voice-player').forEach(initPlayer);
})();
