# BDresn.com Portfolio — Design

Size: small project (short design).

## Intent
Replace the ExplainQuest journal entirely with a working portfolio that hosts playable projects
(Rust/WebAssembly, Unity WebGL, plain web). Orange theme, polished CSS, transitions per project.
Adding a project must be easy, and the newest project always shows first.

## Goals / non-goals / anti-goals
- Goals: project cards from one data file, sorted newest first; a play page that embeds each build;
  orange visual identity with tasteful motion; works on GitHub Pages free hosting.
- Non-goals (this change): building/deploying the Circle_Game wasm build or the Unity game
  (they deploy from their own repos — templates + guide provided here); a blog.
- Anti-goals: editing HTML to add a project; game builds committed into this repo; heavy tooling
  (no Node/Ruby build step); motion that ignores `prefers-reduced-motion`.

## Approaches
- **A (picked): single page + `projects.json`; each game hosted on its own repo's Pages,
  embedded via a shared `play.html?p=<id>`.** Keeps this repo tiny, scales to large Unity builds.
- B: copy all builds into this repo — rejected, history bloat and 100 MB file / 1 GB site limits.
- C: static site generator (Hugo/Astro) — rejected, extra tooling for a list of cards.

## Design
Files:
- `index.html` — hero (name, intro, GitHub link), filter chips (All / WebAssembly / Unity / Web),
  project grid, about/skills, footer.
- `play.html` — reads `?p=id`, shows title, description, tech, repo link, and an iframe of `playUrl`
  with loading state + fullscreen button; "coming soon" panel when `status` isn't `live`.
- `projects.json` — the only file to edit when adding a project.
- `css/style.css`, `js/main.js`, `js/play.js`, `.nojekyll`.
- `.github/workflows/pages.yml` — static Pages deploy (replaces the Jekyll workflow).
- `templates/` — drop-in deploy workflows for a Bevy/wasm repo and a Unity WebGL repo.
- `ADDING_PROJECTS.md` — how to add an entry and deploy a game repo (incl. Unity Decompression Fallback).

`projects.json` entry:
```json
{ "id": "circle-game", "title": "Circle Game", "date": "2026-12-03",
  "type": "wasm", "status": "live",
  "tagline": "...", "description": "...", "tech": ["Rust", "Bevy", "WebAssembly"],
  "playUrl": "https://bobdresn.github.io/Circle_Game/", "repoUrl": "https://github.com/BobDresn/Circle_Game",
  "thumbnail": "optional/path.png", "aspect": "16/9" }
```
Sorted by `date` descending; the newest card is featured (wider, "Latest" badge).

Initial entries: Circle Game (live once its repo deploys), Music Player (coming soon placeholder —
repo TBD), Unity game (coming soon placeholder).

## Calls made by Claude (correct any)
- Look: warm near-black background with vivid orange→amber gradients, cream text; system font stack
  (no external font requests).
- Motion: staggered fade/slide-in on scroll, card hover lift + orange glow + cursor-follow light,
  animated filter transitions, cross-page view transition into the play page; all disabled under
  reduced motion.
- Cards without a thumbnail get a generated orange pattern so the grid never looks empty.
- Workflow drops the hard-coded `www.BDresn.com` URL (CNAME was deleted); custom domain left to you.
