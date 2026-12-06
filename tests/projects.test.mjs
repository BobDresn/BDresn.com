import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortProjects, filterProjects, findProject, TYPE_LABELS } from '../js/projects.js';

const sample = [
  { id: 'a', title: 'Alpha', date: '2026-01-10', type: 'wasm' },
  { id: 'c', title: 'Charlie', date: '2026-06-01', type: 'unity' },
  { id: 'b', title: 'Bravo', date: '2026-06-01', type: 'web' },
];

test('sortProjects orders newest first, title A-Z on ties', () => {
  assert.deepEqual(sortProjects(sample).map(p => p.id), ['b', 'c', 'a']);
});

test('sortProjects does not mutate its input', () => {
  const copy = structuredClone(sample);
  sortProjects(sample);
  assert.deepEqual(sample, copy);
});

test('sortProjects puts entries without a date last', () => {
  const list = [{ id: 'x', title: 'X' }, ...sample];
  assert.equal(sortProjects(list).at(-1).id, 'x');
});

test('filterProjects "all" returns everything', () => {
  assert.equal(filterProjects(sample, 'all').length, 3);
});

test('filterProjects by type returns only that type', () => {
  assert.deepEqual(filterProjects(sample, 'unity').map(p => p.id), ['c']);
});

test('findProject returns the match or null', () => {
  assert.equal(findProject(sample, 'b').title, 'Bravo');
  assert.equal(findProject(sample, 'nope'), null);
  assert.equal(findProject(sample, null), null);
});

test('TYPE_LABELS covers every type', () => {
  assert.deepEqual(TYPE_LABELS, { wasm: 'WebAssembly', unity: 'Unity', web: 'Web' });
});
