import { loadProjects, findProject, formatDate, TYPE_LABELS } from './projects.js';
import { esc, safeUrl, safeAspect, projectVisual, initNav } from './ui.js';

const $ = id => document.getElementById(id);
const stage = $('stage');

function showMessage(title, body) {
  document.title = `${title} — Robert Dresner`;
  $('play-type').textContent = 'Oops';
  $('play-title').textContent = title;
  $('play-tagline').innerHTML = body;
  stage.innerHTML = `<div class="overlay"><h2 class="gradient-text" style="font-size:clamp(64px,10vw,120px)" aria-hidden="true">?</h2>
    <a class="btn btn-primary" href="./#projects">Back to all projects <span class="arrow" aria-hidden="true">→</span></a></div>`;
}

function renderStage(p) {
  stage.style.aspectRatio = safeAspect(p.aspect);
  const url = safeUrl(p.playUrl);

  if (p.status !== 'live' || !url) {
    stage.innerHTML = `${projectVisual(p)}
      <div class="overlay soft"><span class="badge soon">Coming soon</span>
        <h2>${esc(p.title)} is on its way</h2>
        <p>This project isn't playable here yet. Check back soon.</p></div>`;
    return;
  }

  stage.innerHTML = `
    <iframe src="${esc(url)}" title="${esc(p.title)}" allow="fullscreen; autoplay; gamepad; clipboard-write" allowfullscreen></iframe>
    <div class="overlay" id="loading"><div class="spinner" aria-hidden="true"></div>
      <h2>Loading ${esc(p.title)}</h2><p id="loading-note">Downloading the game. Larger builds can take a few seconds.</p></div>`;
  const frame = stage.querySelector('iframe');
  const loading = $('loading');
  frame.addEventListener('load', () => loading.classList.add('hidden'), { once: true });
  setTimeout(() => {
    if (!loading.classList.contains('hidden')) {
      $('loading-note').innerHTML = `Still loading… you can also <a href="${esc(url)}" target="_blank" rel="noopener" style="color:var(--amber)">open it in a new tab</a>.`;
    }
  }, 15000);

  const hint = $('play-hint');
  hint.textContent = 'Tip: click inside the game first so it receives your keyboard input.';
  hint.hidden = false;
}

function renderActions(p) {
  const url = safeUrl(p.playUrl);
  const repo = safeUrl(p.repoUrl);
  const live = p.status === 'live' && url;
  $('play-actions').innerHTML = [
    live && '<button class="btn btn-primary" type="button" id="fullscreen">Fullscreen <span class="arrow" aria-hidden="true">⤢</span></button>',
    live && `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">New tab <span class="arrow out" aria-hidden="true">↗</span></a>`,
    repo && `<a class="btn" href="${esc(repo)}" target="_blank" rel="noopener">Source code <span class="arrow out" aria-hidden="true">↗</span></a>`,
  ].filter(Boolean).join('');
  $('fullscreen')?.addEventListener('click', () => {
    (stage.requestFullscreen || stage.webkitRequestFullscreen)?.call(stage);
  });
}

function renderDetails(p) {
  const controls = (p.controls || []).map(c => `<li>${esc(c)}</li>`).join('');
  const tags = (p.tech || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  const facts = [
    ['Type', TYPE_LABELS[p.type] || 'Project'],
    ['Status', p.status === 'live' ? 'Playable' : 'Coming soon'],
    ['Released', p.date ? formatDate(p.date) : 'In progress'],
  ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');

  $('play-details').innerHTML = `
    <div class="details">
      <div>
        <div class="eyebrow">About this project</div>
        ${p.description ? `<p>${esc(p.description)}</p>` : ''}
      </div>
      <div>
        ${controls ? `<div class="panel"><div class="eyebrow">Controls</div><ul>${controls}</ul></div>` : ''}
        <div class="panel"><div class="eyebrow">Details</div><dl class="facts">${facts}</dl>
          ${tags ? `<div class="tags">${tags}</div>` : ''}</div>
      </div>
    </div>`;
}

function renderPager(list, p) {
  const i = list.indexOf(p);
  const newer = list[i - 1];
  const older = list[i + 1];
  const link = (proj, cls, label) => proj
    ? `<a class="${cls}" href="play.html?p=${encodeURIComponent(proj.id)}"><small>${label}</small><b>${esc(proj.title)}</b></a>`
    : '';
  $('pager').innerHTML = link(newer, 'prev', '← Newer') + link(older, 'next', 'Older →');
}

async function init() {
  initNav();
  $('year').textContent = new Date().getFullYear();
  const id = new URLSearchParams(location.search).get('p');

  let list;
  try {
    list = await loadProjects();
  } catch (err) {
    console.error(err);
    return showMessage('Couldn’t load projects', 'The project list failed to load. Try refreshing the page.');
  }

  const project = findProject(list, id);
  if (!project) {
    return showMessage('Project not found', 'That project doesn’t exist, or it may have been renamed.');
  }

  document.title = `${project.title} — Robert Dresner`;
  $('play-type').textContent = TYPE_LABELS[project.type] || 'Project';
  $('play-title').textContent = project.title;
  $('play-tagline').textContent = project.tagline || '';
  renderStage(project);
  renderActions(project);
  renderDetails(project);
  renderPager(list, project);
}

init();
