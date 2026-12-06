# BDresn.com Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the ExplainQuest journal with a data-driven, orange-themed portfolio that embeds playable builds.

**Architecture:** Static HTML/CSS/ES modules. `projects.json` is the single source of project data; `js/projects.js` holds pure load/sort/filter/lookup logic (unit tested with `node --test`); `js/main.js` renders the home grid, `js/play.js` renders the play page. Games are hosted from their own repos' Pages and embedded by iframe.

**Tech Stack:** HTML, CSS (custom properties, view transitions), vanilla ES modules, Node's built-in test runner, GitHub Actions Pages deploy.

**Spec:** `docs/superpowers/specs/2026-12-05-portfolio-design.md`

## Global Constraints
- No build step, no npm dependencies, no external font/CDN requests.
- All motion disabled under `prefers-reduced-motion: reduce`.
- Adding a project = editing `projects.json` only.
- Sort: `date` descending (ISO `YYYY-MM-DD`); newest is featured.
- `type` ∈ `wasm | unity | web`; `status` ∈ `live | coming-soon`.

## Review Focus
- Unknown `?p=` id or missing `p` → play page shows a "not found" panel with link home, not a blank page.
- `projects.json` fails to load (e.g. opened via `file://`) → visible error message in the grid.
- Entry missing optional fields (`thumbnail`, `playUrl`, `repoUrl`, `tech`) → card still renders; no "undefined" text.
- Two projects with the same date → stable order (title A→Z tiebreak).
- Filter with zero matches → empty-state message.

---

### Task 1: Project data + pure logic
**Files:** Create `projects.json`, `js/projects.js`, `tests/projects.test.mjs`
**Interfaces (Produces):**
- `sortProjects(list: Project[]) -> Project[]` (new array, date desc, title asc tiebreak)
- `filterProjects(list, type: 'all'|'wasm'|'unity'|'web') -> Project[]`
- `findProject(list, id: string|null) -> Project|null`
- `loadProjects(url = 'projects.json') -> Promise<Project[]>` (sorted)
- `TYPE_LABELS = { wasm: 'WebAssembly', unity: 'Unity', web: 'Web' }`
- [ ] Tests: sort order incl. tie; filter 'all' returns all, 'unity' returns only unity; findProject unknown → null, null id → null; input array not mutated.
- [ ] Run `node --test tests/` → FAIL, implement, → PASS.
- [ ] `projects.json`: Circle Game (wasm, live, 2026-12-03), Music Player (web, coming-soon), Unity game (unity, coming-soon).

### Task 2: Home page
**Files:** Replace `index.html`; create `css/style.css`, `js/main.js`
**Consumes:** Task 1 interfaces.
- [ ] Hero, filter chips (`data-filter`), `#grid`, about, footer.
- [ ] `renderCard(project, index)` → `<a class="card">` linking `play.html?p=id`; featured first card; generated pattern when no thumbnail; omit missing fields.
- [ ] Scroll reveal (IntersectionObserver, staggered), pointer-follow glow, filter animation, empty state, load-error state.
- [ ] Verify in browser preview: cards ordered newest first, filters work, no console errors.

### Task 3: Play page
**Files:** Create `play.html`, `js/play.js`
- [ ] Reads `?p`; live → iframe (`allow="fullscreen; autoplay; gamepad"`), loading overlay, fullscreen button; coming-soon → panel; unknown → not-found panel.
- [ ] Cross-document view transition (`@view-transition { navigation: auto }`) with shared `view-transition-name` on card title/visual.
- [ ] Verify all three states in browser.

### Task 4: Deploy + docs
**Files:** Delete `.github/workflows/jekyll-gh-pages.yml`; create `.github/workflows/pages.yml`, `.nojekyll`, `templates/bevy-wasm-pages.yml`, `templates/unity-webgl-pages.yml`, `ADDING_PROJECTS.md`; remove tracked `.DS_Store`, add `.gitignore`.
- [ ] Static deploy uploads repo root minus `docs/`, `tests/`, `templates/`.
- [ ] Validate YAML parses (`python3 -c "import yaml..."`).
