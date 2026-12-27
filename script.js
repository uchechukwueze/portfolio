{
const $ = id => document.getElementById(id);

// Gallery viewer
const pics = [...document.querySelectorAll('.belt figure:not([aria-hidden]) button')];
const box = $('box');
let at = 0;
const show = i => {
  at = (i + pics.length) % pics.length;
  $('big').src = `img/${pics[at].dataset.img}.webp`;
  $('big').alt = pics[at].nextElementSibling.textContent;
  $('bn').textContent = `${at + 1} of ${pics.length}`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-img]');
  if (!b) return;
  show(pics.findIndex(p => p.dataset.img === b.dataset.img));
  box.showModal();
});
$('bp').addEventListener('click', () => show(at - 1));
$('bx').addEventListener('click', () => show(at + 1));
$('bc').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
});

// Three films in turn. They play while on screen, and each one loads only when it is needed
{
  const reel = $('films'), films = [...reel.querySelectorAll('video')], texts = [...reel.querySelector('.say-film').children];
  const tabs = [...document.querySelectorAll('[data-film]')], stop = $('stop');
  let now = 0, wanted = !matchMedia('(prefers-reduced-motion:reduce)').matches, seen = false, turn = 0;
  const load = v => {
    if (!v.dataset.src) return;
    v.poster = v.dataset.poster;
    v.src = v.dataset.src;
    v.preload = 'auto';
    delete v.dataset.src;
  };
  const label = () => {
    stop.classList.toggle('off', !wanted);
    stop.setAttribute('aria-label', wanted ? 'Pause the videos' : 'Play the videos');
  };
  const run = () => {
    const v = films[now];
    if (wanted && seen) v.play().catch(e => { if (e.name === 'NotAllowedError') { wanted = false; label(); } });
    else hush(v);
  };
  // Marks a pause as ours, so it isn't taken for the visitor's
  const hush = v => { if (!v.paused) { v.ours = true; v.pause(); } };
  const ready = v => v.readyState > 1 ? Promise.resolve() : new Promise(done => {
    v.addEventListener('loadeddata', done, { once: true });
    setTimeout(done, 2500);
  });
  const go = async i => {
    const mine = ++turn, v = films[i], last = films[now];
    tabs.forEach((t, n) => { t.setAttribute('aria-pressed', n === i); t.style.setProperty('--p', 0); });
    if (v !== last) hush(last);
    load(v);
    await ready(v);
    if (mine !== turn) return;
    if (v.currentTime) v.currentTime = 0;
    now = i;
    films.forEach((f, n) => f.classList.toggle('on', n === i));
    texts.forEach((t, n) => t.classList.toggle('on', n === i));
    run();
  };
  films.forEach((v, i) => {
    v.addEventListener('timeupdate', () => {
      if (i !== now || !v.duration || tabs[i].getAttribute('aria-pressed') !== 'true') return;
      tabs[i].style.setProperty('--p', v.currentTime / v.duration);
      if (v.duration - v.currentTime < 6) load(films[(i + 1) % films.length]);
    });
    v.addEventListener('play', () => { if (i === now && !wanted) { wanted = true; label(); } });
    v.addEventListener('pause', () => {
      if (v.ours) { v.ours = false; return; }
      if (i === now && !v.ended) { wanted = false; label(); }
    });
    v.addEventListener('ended', () => {
      const mine = turn;
      // Hold the last frame for a moment, then move on, unless the film fills the screen
      setTimeout(() => {
        if (mine === turn && i === now && v.ended && !document.fullscreenElement && !v.webkitDisplayingFullscreen) go((i + 1) % films.length);
      }, 1800);
    });
  });
  tabs.forEach((t, i) => t.addEventListener('click', () => { wanted = true; label(); go(i); }));
  stop.addEventListener('click', () => { wanted = !wanted; label(); run(); });
  label();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .5 }).observe(reel.querySelector('.reel'));
}

const address = 'uchechukwu.nca@gmail.com';
$('copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(address); b.textContent = 'Copied'; } catch { b.textContent = 'Select the address'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 2500);
});

// The form writes the email in the visitor's own mail app
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`;
  location.href = `mailto:${address}?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(body)}`;
});

// Opening 3: the country under the pointer
const cols = [...document.querySelectorAll('.plot button')];
const pickCountry = b => {
  cols.forEach(x => x.toggleAttribute('aria-current', x === b));
  $('rc').textContent = b.dataset.c;
  $('rv').textContent = b.dataset.v;
  $('rk').textContent = +b.dataset.v > 66.67 ? 'High risk' : 'Medium risk';
};
cols.forEach(b => ['pointerenter', 'focus', 'click'].forEach(t => b.addEventListener(t, () => pickCountry(b))));
pickCountry(cols[1]);

// On phones the experience section starts folded, apart from the first entry
if (innerWidth <= 760) document.querySelectorAll('.xp details').forEach((d, i) => { d.open = i === 0; });
else document.querySelectorAll('.xp summary').forEach(s => { s.tabIndex = -1; s.addEventListener('click', e => e.preventDefault()); });

// The opening moves through three scenes. The bar in the active control is the clock.
const hero = $('hero'), dots = [...hero.querySelectorAll('[data-go]')];
const still = matchMedia('(prefers-reduced-motion:reduce)');
const go = n => {
  hero.dataset.scene = n;
  dots.forEach(d => d.setAttribute('aria-pressed', d.dataset.go === String(n)));
};
const hold = on => {
  hero.classList.toggle('held', on);
  $('hold').setAttribute('aria-label', on ? 'Play' : 'Pause');
};
dots.forEach(d => {
  d.addEventListener('click', () => { hold(true); go(d.dataset.go); });
  d.addEventListener('animationend', () => go(hero.dataset.scene % 3 + 1));
});
$('hold').addEventListener('click', () => hold(!hero.classList.contains('held')));

// Wait while someone uses the chart, tabs through the opening, or can't see it
const why = new Set();
const wait = (k, on) => { why[on ? 'add' : 'delete'](k); hero.classList.toggle('wait', why.size > 0); };
const chart = hero.querySelector('.risk');
chart.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wait('chart', true); });
chart.addEventListener('pointerleave', () => wait('chart', false));
chart.addEventListener('click', () => hold(true));
hero.addEventListener('focusin', e => wait('focus', e.target.matches(':focus-visible')));
hero.addEventListener('focusout', () => wait('focus', false));
new IntersectionObserver(([e]) => wait('away', !e.isIntersecting), { threshold: .3 }).observe(hero);
document.addEventListener('visibilitychange', () => wait('hidden', document.hidden));

// Play the first scene in from nothing
if (still.matches) hold(true);
else { go(0); hero.offsetWidth; go(1); }
}
