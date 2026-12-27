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

// The film plays when it comes into view
const film = $('film');
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  new IntersectionObserver(([e]) => { if (e.isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: .5 }).observe(film);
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
