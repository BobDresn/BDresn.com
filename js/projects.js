// Pure project-data helpers shared by the home page and the play page.

export const TYPE_LABELS = { wasm: 'WebAssembly', unity: 'Unity', web: 'Web' };

/** Newest first; projects with the same date are ordered by title. Undated go last. */
export function sortProjects(list) {
  return [...list].sort((a, b) => {
    const byDate = (b.date || '').localeCompare(a.date || '');
    return byDate || (a.title || '').localeCompare(b.title || '');
  });
}

export function filterProjects(list, type) {
  return type === 'all' ? [...list] : list.filter(p => p.type === type);
}

export function findProject(list, id) {
  if (!id) return null;
  return list.find(p => p.id === id) || null;
}

export async function loadProjects(url = 'projects.json') {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return sortProjects(await res.json());
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
