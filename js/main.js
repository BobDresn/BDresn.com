import { loadProjects, filterProjects, formatDate, TYPE_LABELS } from './projects.js';
import { esc, projectVisual, initNav, observeReveals, reducedMotion } from './ui.js';

const grid = document.getElementById('grid');
const filtersEl = document.getElementById('filters');
const statsEl = document.getElementById('stats');
let projects = [];
let activeFilter = 'all';

function renderCard(p, i, featured) {
  const live = p.status === 'live';
  const typeLabel = TYPE_LABELS[p.type] || 'Project';
  const when = p.date ? formatDate(p.date) : 'In progress';
  const tags = (p.tech || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  return `
    <a class="card reveal${featured ? ' featured' : ''}" style="--i:${i % 6};--vt-card:card-${esc(p.id)}"
       href="play.html?p=${encodeURIComponent(p.id)}" data-id="${esc(p.id)}">
      <div class="visual">
        ${projectVisual(p)}
        <div class="badges">
          ${live
            ? '<span class="badge live"><span class="dot"></span>Playable</span>'
            : '<span class="badge soon">Coming soon</span>'}
          ${featured ? '<span class="badge latest">Latest</span>' : ''}
        </div>
      </div>
      <div class="card-body">
        <div class="meta"><span class="type">${esc(typeLabel)}</span><span aria-hidden="true">•</span><span>${esc(when)}</span></div>
        <h3>${esc(p.title)}</h3>
        ${p.tagline ? `<p>${esc(p.tagline)}</p>` : ''}
        ${tags ? `<div class="tags">${tags}</div>` : ''}
        <span class="card-cta">${live ? 'Play now' : 'Take a look'} <span class="arrow" aria-hidden="true">→</span></span>
      </div>
    </a>`;
}

function renderGrid({ instant = false } = {}) {
  const list = filterProjects(projects, activeFilter);
  grid.innerHTML = list.length
    ? list.map((p, i) => renderCard(p, i, activeFilter === 'all' && i === 0)).join('')
    : '<p class="empty">No projects of this type yet. Check back soon.</p>';
  if (instant) grid.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  else observeReveals(grid);
}

function renderFilters() {
  const types = [...new Set(projects.map(p => p.type).filter(t => TYPE_LABELS[t]))];
  const chips = [['all', 'All', projects.length], ...types.map(t => [t, TYPE_LABELS[t], projects.filter(p => p.type === t).length])];
  filtersEl.innerHTML = chips.map(([value, label, n]) =>
    `<button class="chip" type="button" data-filter="${value}" aria-pressed="${value === activeFilter}">${esc(label)}<span class="n">${n}</span></button>`
  ).join('');
}

function renderStats() {
  const playable = projects.filter(p => p.status === 'live').length;
  const tech = new Set(projects.flatMap(p => p.tech || [])).size;
  statsEl.innerHTML = [
    [projects.length, 'Projects'],
    [playable, 'Playable now'],
    [tech, 'Technologies'],
  ].map(([n, label]) => `<div class="stat"><b>${n}</b><span>${label}</span></div>`).join('');
}

function setFilter(value) {
  if (value === activeFilter) return;
  activeFilter = value;
  filtersEl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === value)));
  if (reducedMotion) return renderGrid({ instant: true });
  if (document.startViewTransition) {
    document.startViewTransition(() => renderGrid({ instant: true }));
  } else {
    grid.classList.add('swapping');
    setTimeout(() => { renderGrid({ instant: true }); grid.classList.remove('swapping'); }, 220);
  }
}

// Spotlight + slight tilt that follows the pointer.
function onPointerMove(e) {
  const card = e.target.closest('.card');
  if (!card || reducedMotion) return;
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  card.style.setProperty('--mx', `${x * 100}%`);
  card.style.setProperty('--my', `${y * 100}%`);
  card.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
  card.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
}
function onPointerOut(e) {
  const card = e.target.closest('.card');
  if (card && !card.contains(e.relatedTarget)) {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  }
}

// Name the clicked card's art/title so the browser morphs them into the play page.
function clearTransitionNames() {
  grid.querySelectorAll('.card, .visual, h3').forEach(el => { el.style.viewTransitionName = ''; });
}
function onCardClick(e) {
  const card = e.target.closest('.card');
  if (!card) return;
  clearTransitionNames();
  card.style.viewTransitionName = 'none';
  card.querySelector('.visual').style.viewTransitionName = 'vt-visual';
  card.querySelector('h3').style.viewTransitionName = 'vt-title';
}
window.addEventListener('pageshow', clearTransitionNames);

async function init() {
  initNav();
  observeReveals();
  document.getElementById('year').textContent = new Date().getFullYear();
  filtersEl.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip) setFilter(chip.dataset.filter);
  });
  grid.addEventListener('pointermove', onPointerMove);
  grid.addEventListener('pointerout', onPointerOut);
  grid.addEventListener('click', onCardClick);

  try {
    projects = await loadProjects();
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<div class="error"><p>Couldn't load the project list.</p>
      <p>If you opened this file directly, run a local server instead: <code>python3 -m http.server</code></p></div>`;
    return;
  }
  renderFilters();
  renderStats();
  renderGrid();
}

init();
