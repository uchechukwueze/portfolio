{
const bar = document.querySelector('.top i'), text = document.querySelector('.text');
const links = [...document.querySelectorAll('.toc a')];
const marks = links.map(a => document.getElementById(a.hash.slice(1)));
const move = () => {
  const r = text.getBoundingClientRect();
  bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))})`;
  let n = -1;
  marks.forEach((m, i) => { if (m.getBoundingClientRect().top < innerHeight * .35) n = i; });
  links.forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
addEventListener('scroll', move, { passive: true });
addEventListener('resize', move);
move();

// Charts draw themselves when they come into view
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
}), { threshold: .3 });
document.querySelectorAll('.fig').forEach(f => { f.classList.add('wait'); seen.observe(f); });

const share = document.getElementById('share');
share.addEventListener('click', async () => {
  if (navigator.share) { navigator.share({ title: document.title, url: location.href }).catch(() => {}); return; }
  const word = share.querySelector('span');
  try { await navigator.clipboard.writeText(location.href); word.textContent = 'Link copied'; } catch { word.textContent = 'Copy the address above'; }
  setTimeout(() => { word.textContent = 'Share'; }, 2500);
});

// Videos play while they are on screen, unless the reader pauses them
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.dataset.stopped && !v.ended) v.play().catch(() => {}); }
    else if (!v.paused) { v.dataset.auto = 1; v.pause(); }
  }), { threshold: .5 });
  document.querySelectorAll('.film video').forEach(v => {
    v.addEventListener('pause', () => { if (v.dataset.auto) delete v.dataset.auto; else if (!v.ended) v.dataset.stopped = 1; });
    v.addEventListener('play', () => { delete v.dataset.stopped; });
    watch.observe(v);
  });
}
}
