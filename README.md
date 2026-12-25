# statevector.org

Hugo site, deployed to GitHub Pages on every push to `main`.
Live at <https://statevector.org>.

---

## First time on a new machine

```bash
bash setup-git.sh
```

Connects the folder to GitHub without touching your files, and tells you how to
authenticate. Safe to run twice.

You also need Hugo **extended** (the plain build can't typeset the maths):

```bash
curl -sSL -o hugo.deb https://github.com/gohugoio/hugo/releases/download/v0.166.0/hugo_extended_0.166.0_linux-amd64.deb
sudo dpkg -i hugo.deb
hugo version        # must say "extended"
```

---

## Where everything lives

| What | Edit this | Shows up at |
|---|---|---|
| Films | `data/films.yaml` | `/films/` |
| Readings | `data/readings.yaml` | `/readings/` |
| Media Library | `data/media-library.yaml` | `/media-library/` |
| Essays | `content/writings/<slug>.md` | `/<slug>/` |
| A section's intro line | `content/<section>/_index.md` | top of that page |
| Navigation, social links | `hugo.yaml` | header and footer |
| Styling | `assets/css/main.css` | everywhere |
| Bloch sphere | `static/js/bloch.js` | home page |

Three of the four sections are **just a YAML list** — no new file, no command.

---

## Adding a film

Append to `data/films.yaml`:

```yaml
- title: "Dune: Part Two"
  director: "Denis Villeneuve"
  year: 2024
  seen: "2026-12"
  note: "Paul's turn lands harder than the first film earned."
```

`seen` controls the order (newest first), so where you put the block in the file
doesn't matter. Use `"2026"` if you don't recall the month. `year` takes a range
for series: `year: 2015-2019`. Leave `note: ""` if you have nothing to add.
Optional `essay: /some-slug/` makes the title a link.

## Adding a reading

Append to `data/readings.yaml`. These appear **in the order written**, so put
new ones wherever you want them to sit.

```yaml
- title: "Quantum Computing Since Democritus"
  author: "Scott Aaronson"
  kind: "book"          # rendered as #book
  year: 2013
  url: ""               # optional — makes the title clickable
  note: "Markdown and $maths$ both work here."
```

## Adding a media-library entry

Append to `data/media-library.yaml`. Paste the YouTube link and the cover image
is pulled from the video id automatically — no image to download.

## Writing an essay

```bash
just writing measurement-is-not-magic
```

Creates `content/writings/measurement-is-not-magic.md` with the front matter
filled in. Delete `draft: true` when it's ready to be seen.

Maths: `\(inline\)` and `\[display\]`. Typeset at build time, so no JavaScript
reaches the reader. Macros available everywhere: `\ket \bra \braket \ketbra
\expect \tr \id \C \R \Hil \norm \abs` — add more in
`layouts/_markup/render-passthrough.html`.

Images: drop in `static/images/`, then `![alt](/images/thing.png "Caption")`.

---

## Publishing

```bash
hugo server -D        # optional preview at localhost:1313
just publish "add Dune"
```

Or without `just`:

```bash
git add -A && git commit -m "add Dune" && git push
```

GitHub Actions rebuilds and deploys in about 40 seconds. Watch it under the
repo's **Actions** tab. Anything still marked `draft: true` stays invisible.

## If something breaks

Read the terminal — Hugo names the file and line. Usually one of: YAML indented
with tabs instead of two spaces, a missing quote, or an unclosed shortcode.

```bash
git status --short          # what have I changed?
git diff                    # exactly what changed
git checkout -- path/file   # undo changes to one file
```

Nothing is ever lost once committed.

---

## Notes

- `.gitignore` paths are anchored with a leading `/` on purpose. Without it,
  `public/` would also match `content/public/` and silently drop real content.
- `static/js/bloch.js` is served at a fixed URL, so browsers may hold a cached
  copy for up to 10 minutes after you change it. Hard-reload with Ctrl+Shift+R
  while testing.
- GitHub Pages sets `cache-control: max-age=600` on everything and sends no
  HSTS header. Neither is configurable there.
