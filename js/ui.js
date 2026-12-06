// Shared UI helpers: escaping, generated project art, nav and scroll reveals.

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/** Only allow http(s) and relative URLs from projects.json. */
export function safeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url, location.href);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
  } catch {
    return '';
  }
}

export function safeAspect(aspect) {
  return /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(aspect || '') ? aspect : '16 / 9';
}

// Small seeded PRNG so each project always gets the same art.
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const PALETTE = ['#ff4d1a', '#ff7a1a', '#ff9a3c', '#ffb547', '#ffd08a'];
let artCount = 0;

function circlesArt(r) {
  let out = '';
  for (let i = 0; i < 14; i++) {
    const cx = (r() * 400).toFixed(1);
    const cy = (r() * 250).toFixed(1);
    const rad = (6 + r() * 34).toFixed(1);
    const color = PALETTE[Math.floor(r() * PALETTE.length)];
    const filled = r() > 0.45;
    const style = `--dx:${(r() * 40 - 20).toFixed(0)}px;--dy:${(r() * 40 - 20).toFixed(0)}px;--t:${(6 + r() * 8).toFixed(1)}s`;
    out += filled
      ? `<circle class="drift" style="${style}" cx="${cx}" cy="${cy}" r="${rad}" fill="${color}" opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>`
      : `<circle class="drift" style="${style}" cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${color}" stroke-width="2" opacity="0.8"/>`;
  }
  out += '<circle class="player" cx="200" cy="140" r="9" fill="#fff"/>';
  return out;
}

function cubesArt(r) {
  const step = 34, s = 24, n = 4;
  let out = '';
  // Draw back-to-front (by i + j) so nearer cubes overlap farther ones.
  const cells = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push([i, j]);
  cells.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  for (const [i, j] of cells) {
    {
      if (r() < 0.25) continue;
      const h = 18 + Math.floor(r() * 3) * 14;
      const x = 200 + (i - j) * step;
      const y = 70 + (i + j) * (step / 2) - h + 24;
      const lift = r() < 0.35;
      const top = `${x},${y - s / 2} ${x + s},${y} ${x},${y + s / 2} ${x - s},${y}`;
      const left = `${x - s},${y} ${x},${y + s / 2} ${x},${y + s / 2 + h} ${x - s},${y + h}`;
      const right = `${x},${y + s / 2} ${x + s},${y} ${x + s},${y + h} ${x},${y + s / 2 + h}`;
      out += `<g class="${lift ? 'bob' : ''}" style="--t:${(2.5 + r() * 2.5).toFixed(1)}s">`
        + `<polygon points="${top}" fill="#ffb547"/>`
        + `<polygon points="${left}" fill="#ff7a1a"/>`
        + `<polygon points="${right}" fill="#c2410c"/></g>`;
    }
  }
  return out;
}

function barsArt(r) {
  const bars = 26;
  const w = 400 / bars;
  let out = '';
  for (let i = 0; i < bars; i++) {
    const height = 40 + r() * 140;
    const color = PALETTE[i % PALETTE.length];
    out += `<rect class="eq" style="--t:${(0.8 + r() * 1.2).toFixed(2)}s;--d:-${(r() * 2).toFixed(2)}s" x="${(i * w + 3).toFixed(1)}" y="${(215 - height).toFixed(1)}" width="${(w - 6).toFixed(1)}" height="${height.toFixed(1)}" rx="4" fill="${color}" opacity="0.85"/>`;
  }
  out += '<path d="M0 120 Q 50 80 100 120 T 200 120 T 300 120 T 400 120" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/>';
  return out;
}

/** An SVG illustration generated from the project's id and type. */
export function makeArt(project) {
  const r = seeded(project.id || project.title || 'project');
  const gid = `art-bg-${++artCount}`;
  const shapes = project.type === 'wasm' ? circlesArt(r)
    : project.type === 'unity' ? cubesArt(r)
    : barsArt(r);
  return `<svg class="art" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><radialGradient id="${gid}" cx="50%" cy="35%" r="80%">
      <stop offset="0" stop-color="#3a2011"/><stop offset="1" stop-color="#120b07"/>
    </radialGradient></defs>
    <rect width="400" height="250" fill="url(#${gid})"/>${shapes}</svg>`;
}

/** Project image if one is set, generated art otherwise. */
export function projectVisual(project) {
  const src = safeUrl(project.thumbnail);
  return src
    ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`
    : makeArt(project);
}

export function initNav() {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  : null;

export function observeReveals(root = document) {
  root.querySelectorAll('.reveal:not(.in)').forEach(el => {
    if (reducedMotion || !revealObserver) el.classList.add('in');
    else revealObserver.observe(el);
  });
}
