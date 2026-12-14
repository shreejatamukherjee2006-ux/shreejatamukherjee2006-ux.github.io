document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

// Nav border once the page scrolls
const nav = document.getElementById('nav');
const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade-in on scroll (also starts the stat bars)
const reveals = document.querySelectorAll('.reveal, .stats');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

// Copy email
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy, label = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied ✓';
    } catch (e) {
      btn.textContent = text;
    }
    setTimeout(() => { btn.textContent = label; }, 2200);
  });
});

// Case study: highlight the current section in the side contents
const tocLinks = document.querySelectorAll('.toc a');
if (tocLinks.length && 'IntersectionObserver' in window) {
  const map = new Map([...tocLinks].map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        tocLinks.forEach(a => a.classList.remove('active'));
        const a = map.get(e.target.id);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

// ---------- Evidence trail ----------
// How I work: follow one project through the stages (tabs with arrow-key support)
const lensTabs = [...document.querySelectorAll('.lens-tab')];
const lensPanel = document.getElementById('process-steps');
if (lensTabs.length && lensPanel) {
  const select = (tab, focus) => {
    lensTabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    lensPanel.dataset.project = tab.dataset.project;
    lensPanel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
  };
  lensTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', e => {
      const last = lensTabs.length - 1;
      const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (next !== undefined) { e.preventDefault(); select(lensTabs[next], true); }
    });
  });
}

// Scroll spy (plain scroll position, works in every browser):
// draws the stage thread once it is on screen, and marks the current section in the trail
const threadSteps = document.querySelector('.trail-steps');
const trailEl = document.querySelector('.trail');
const trailLinks = [...document.querySelectorAll('.trail a[data-trail]')];
const trailSections = trailLinks.map(a => document.getElementById(a.dataset.trail)).filter(Boolean);
let spyQueued = false;
const spy = () => {
  spyQueued = false;
  const vh = window.innerHeight;
  if (threadSteps && !threadSteps.classList.contains('in') && threadSteps.getBoundingClientRect().top < vh * 0.8) {
    threadSteps.classList.add('in');
  }
  if (trailLinks.length) {
    const line = vh * 0.45;
    let current = null;
    trailSections.forEach(sec => { if (sec.getBoundingClientRect().top <= line) current = sec.id; });
    trailLinks.forEach(a => {
      if (a.dataset.trail === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (trailEl) trailEl.classList.toggle('on-dark', current === 'contact');
  }
};
const queueSpy = () => { if (!spyQueued) { spyQueued = true; requestAnimationFrame(spy); } };
addEventListener('scroll', queueSpy, { passive: true });
addEventListener('resize', queueSpy, { passive: true });
spy();
