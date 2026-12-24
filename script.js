// Experience filter
const lens = document.querySelector('.lens');
const status = document.getElementById('lens-status');

function setLens(name) {
  lens.querySelectorAll('button').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.lens === name)));
  let shown = 0;
  document.querySelectorAll('.role').forEach(role => {
    let hits = 0;
    role.querySelectorAll('li').forEach(li => {
      const match = name === 'all' || li.dataset.t.split(' ').includes(name);
      li.hidden = !match;
      if (match) hits++;
    });
    role.hidden = hits === 0;
    shown += hits;
  });
  status.textContent = `Showing ${shown} highlights`;
}

lens.hidden = false;
lens.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) setLens(b.dataset.lens);
});
document.querySelectorAll('a[data-lens]').forEach(a =>
  a.addEventListener('click', () => setLens(a.dataset.lens)));
// A career-path link must always find its role, even when filtered out
document.querySelectorAll('.path a').forEach(a =>
  a.addEventListener('click', () => {
    if (document.querySelector(a.hash).hidden) setLens('all');
  }));
window.addEventListener('beforeprint', () => setLens('all'));

// Research plates: each figure's buttons switch its own panes
document.querySelectorAll('.diff').forEach(fig => {
  const tabs = fig.querySelector('.diff-tabs');
  const show = name => {
    tabs.querySelectorAll('button').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.diff === name)));
    fig.querySelectorAll('.diff-body').forEach(p => { p.hidden = p.dataset.pane !== name; });
  };
  tabs.hidden = false;
  fig.classList.add('on');
  show(tabs.querySelector('button').dataset.diff);
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) show(b.dataset.diff);
  });
});

// Mark the current section in the nav
const navLinks = [...document.querySelectorAll('.bar nav a')];
const observer = new IntersectionObserver(entries => {
  entries.forEach(en => {
    const link = navLinks.find(a => a.hash === '#' + en.target.id);
    if (!link) return;
    if (en.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-30% 0px -69% 0px' });
navLinks.forEach(a => observer.observe(document.querySelector(a.hash)));
