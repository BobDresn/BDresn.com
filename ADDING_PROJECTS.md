# Adding a project to the portfolio

Every project card comes from **`projects.json`**. You never need to edit the HTML.
Cards are sorted by `date`, newest first, and the newest one is shown as the big "Latest" card.

## 1. Add an entry to `projects.json`

```json
{
  "id": "my-new-game",
  "title": "My New Game",
  "date": "2027-01-15",
  "type": "unity",
  "status": "live",
  "tagline": "One short line shown on the card.",
  "description": "A paragraph shown on the project's page.",
  "tech": ["Unity", "C#", "WebGL"],
  "controls": ["WASD: move", "Space: jump"],
  "playUrl": "https://bobdresn.github.io/My-New-Game/",
  "repoUrl": "https://github.com/BobDresn/My-New-Game",
  "thumbnail": "assets/thumbs/my-new-game.png",
  "aspect": "16/9"
}
```

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Lowercase, dashes, unique. Used in the URL: `play.html?p=my-new-game` |
| `title` | yes | |
| `type` | yes | `wasm`, `unity` or `web`. Sets the filter button and the generated card art |
| `status` | yes | `live` (playable) or `coming-soon` |
| `date` | no | `YYYY-MM-DD`. Projects without a date are listed last and show "In progress" |
| `tagline` | no | One line on the card |
| `description` | no | Paragraph on the play page |
| `tech` | no | List of tags |
| `controls` | no | List shown in a "Controls" box on the play page |
| `playUrl` | for `live` | The page that runs the project. It's embedded in a frame |
| `repoUrl` | no | Adds a "Source code" button |
| `thumbnail` | no | Image for the card. Without one, the card gets generated orange art |
| `aspect` | no | Shape of the game frame, such as `16/9` or `4/3`. Default `16/9` |

Commit and push. The site redeploys automatically, usually within a minute.

## 2. Host the project itself (its own repo)

Each playable project lives in its own GitHub repo with Pages turned on, at
`https://bobdresn.github.io/<repo-name>/`. That keeps this portfolio repo small.

1. Copy the matching workflow from `templates/` into the project repo as `.github/workflows/pages.yml`.
2. In that repo on GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Push. Once the workflow finishes, put the URL into `playUrl`.

### Rust / Bevy → WebAssembly (`templates/bevy-wasm-pages.yml`)

- Set `CRATE_NAME` in the workflow to the `name` in your `Cargo.toml` (Circle Game: `Game`).
- Make the game fill the frame. In your `WindowPlugin`, set
  `primary_window: Some(Window { fit_canvas_to_parent: true, ..default() })`.
- `rand` needs a browser source of randomness. Build it locally first:
  ```bash
  rustup target add wasm32-unknown-unknown
  RUSTFLAGS='--cfg getrandom_backend="wasm_js"' cargo build --release --target wasm32-unknown-unknown
  ```
  If it fails with a `getrandom` error, add this to `Cargo.toml` (match the `getrandom` version in `Cargo.lock`):
  ```toml
  [target.'cfg(target_arch = "wasm32")'.dependencies]
  getrandom = { version = "0.3", features = ["wasm_js"] }
  ```
- Browsers don't support threads here, so keep the game single-threaded. That's the default on the web for Bevy.

### Unity → WebGL (`templates/unity-webgl-pages.yml`)

- **Player Settings → Publishing Settings:** either set **Compression Format: Disabled**, or keep Brotli/Gzip **and turn on Decompression Fallback**.
  GitHub Pages can't send the `Content-Encoding` header that compressed Unity builds otherwise need, so without this the game won't load.
- Build to a folder named `WebGLBuild` in the repo root, commit it, and push.
- GitHub rejects any single file over 100 MB. If a `.data` file is too large, compress textures and audio, or track it with Git LFS (the workflow already checks out LFS files).
- Avoid Unity's multithreading option. GitHub Pages can't send the headers it needs.

## Previewing locally

`projects.json` is loaded with `fetch`, so opening `index.html` straight from disk won't work. Run a local server instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Tests for the sorting and filtering logic: `node --test "tests/*.test.mjs"`.
