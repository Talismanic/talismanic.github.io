// The theme follows the OS until a visitor chooses an override.
const theme = document.querySelector('.theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
function showTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(document.documentElement).getPropertyValue('--deep').trim();
  theme.setAttribute('aria-pressed', String(dark));
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
let custom;
try { custom = localStorage.getItem('theme'); } catch {}
showTheme(custom ? custom === 'dark' : preference.matches);
preference.addEventListener('change', () => { if (!custom) showTheme(preference.matches); });
theme.hidden = false;
theme.addEventListener('click', () => {
  showTheme(document.documentElement.dataset.theme !== 'dark');
  custom = document.documentElement.dataset.theme;
  try { localStorage.setItem('theme', custom); } catch {}
});

// Keep the navigation accessible without JavaScript, including on small screens.
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const narrow = matchMedia('(max-width: 900px)');
function setMenu(open) {
  menu.hidden = !narrow.matches;
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = narrow.matches && !open;
}
setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(nav.hidden));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !nav.hidden && narrow.matches) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (narrow.matches && !nav.hidden && !nav.contains(event.target) && event.target !== menu) {
    setMenu(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !nav.hidden && narrow.matches) {
    setMenu(false);
    menu.focus();
  }
});

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
let current;
function updateNav() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .32);
  if (index === current) return;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  current = index;
}
window.addEventListener('scroll', updateNav, {passive: true});
window.addEventListener('resize', updateNav);
updateNav();

// Keep the figure height stable as the example changes.
document.querySelectorAll('.diff').forEach(figure => {
  const tabs = figure.querySelector('.diff-tabs');
  function show(name) {
    tabs.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.diff === name)));
    figure.querySelectorAll('.diff-body').forEach(pane =>
      pane.hidden = pane.dataset.pane !== name);
  }
  tabs.hidden = false;
  show(tabs.querySelector('button').dataset.diff);
  tabs.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) show(button.dataset.diff);
  });
});

const reveal = document.querySelector('.reveal');
const archive = document.getElementById('older-papers');
const showMore = 'Show ' + archive.children.length + ' more publications';
reveal.textContent = showMore;
reveal.hidden = false;
archive.hidden = true;
reveal.addEventListener('click', () => {
  archive.hidden = !archive.hidden;
  reveal.setAttribute('aria-expanded', String(!archive.hidden));
  reveal.textContent = archive.hidden ? showMore : 'Show fewer publications';
});

// Post-training shows every match. Other filters preview two highlights per role.
const previewLimit = 2;
const lens = document.querySelector('.lens');
const statusLine = document.getElementById('lens-status');
function prepareRole(role) {
  const items = [...role.querySelectorAll('li')];
  const list = role.querySelector('ul');
  let extraItems = [];
  const title = role.querySelector('h3').textContent;
  list.id = role.id + '-work';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'detail-toggle';
  button.setAttribute('aria-controls', list.id);
  const body = document.createElement('div');
  role.append(body);
  body.append(list, button);
  function expand(open) {
    button.setAttribute('aria-expanded', String(open));
    const label = open ? 'Show less' : 'Show ' + extraItems.length + ' more';
    button.textContent = label + (open ? ' −' : ' +');
    button.setAttribute('aria-label', label + ' for ' + title);
    extraItems.forEach(item => item.hidden = !open);
  }
  button.addEventListener('click', () => expand(button.getAttribute('aria-expanded') !== 'true'));
  return function filterRole(name) {
    const matches = items.filter(item => name === 'all' || item.dataset.t.split(' ').includes(name));
    items.forEach(item => item.hidden = !matches.includes(item));
    extraItems = name === 'training' ? [] : matches.slice(previewLimit);
    button.hidden = extraItems.length === 0;
    expand(false);
    role.hidden = matches.length === 0;
    return !role.hidden;
  };
}
const roleFilters = [...document.querySelectorAll('.role')].map(prepareRole);
const experience = document.getElementById('experience');
const pager = experience.querySelector('.lens-pager');
const filters = [...lens.querySelectorAll('button')];
const dots = filters.map((button, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.title = button.textContent;
  dot.setAttribute('aria-label', button.textContent);
  dot.setAttribute('aria-controls', 'roles');
  pager.querySelector('.lens-dots').append(dot);
  dot.addEventListener('click', () => browse(index));
  button.addEventListener('click', () => setLens(index));
  return dot;
});
let activeFilter = filters.findIndex(button => button.getAttribute('aria-pressed') === 'true');

function setLens(index) {
  activeFilter = index;
  const name = filters[index].dataset.lens;
  filters.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    dots[i].setAttribute('aria-pressed', String(i === index));
  });
  let count = 0;
  for (const filterRole of roleFilters) {
    if (filterRole(name)) count++;
  }
  statusLine.textContent = filters[index].textContent + ', ' + count + (count === 1 ? ' role' : ' roles');
}

function browse(index) {
  const next = (index + filters.length) % filters.length;
  if (next === activeFilter) return;
  setLens(next);
  // Categories vary in length. Start the new results at the first role.
  filters[next].focus({preventScroll: true});
  if (lens.getBoundingClientRect().top < document.querySelector('.bar').offsetHeight) {
    experience.scrollIntoView({block: 'start', behavior: 'instant'});
  }
}
pager.querySelector('.previous').addEventListener('click', () => browse(activeFilter - 1));
pager.querySelector('.next').addEventListener('click', () => browse(activeFilter + 1));
experience.addEventListener('keydown', event => {
  if (!lens.contains(event.target) && !pager.contains(event.target)) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  browse(activeFilter + (event.key === 'ArrowLeft' ? -1 : 1));
});

// Ignore vertical scrolling, text selection and multi-touch gestures.
let start;
experience.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
experience.addEventListener('touchend', event => {
  if (!start || !window.getSelection().isCollapsed) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) {
    browse(activeFilter + (dx < 0 ? 1 : -1));
  }
}, {passive: true});

setLens(activeFilter);
lens.hidden = false;
pager.hidden = false;
