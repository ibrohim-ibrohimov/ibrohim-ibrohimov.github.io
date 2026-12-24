# statevector.org

Personal site: essays, reading notes, study paths, films.

Hugo + GitHub Pages. No external requests: fonts, mathematics and the Bloch
sphere are all served from this repository. Every page except the home page
ships zero JavaScript; maths is typeset at build time.

---

## Setup, once

**1. Install Hugo (extended — the plain build cannot typeset maths).**

```bash
# macOS
brew install hugo
# Linux
sudo snap install hugo
# or grab the _extended_ binary from github.com/gohugoio/hugo/releases
hugo version     # must say "extended"
```

Optionally `brew install just` (or `cargo install just`) for the shortcuts below.

**2. Push this to GitHub**, into your existing `ibrohim-ibrohimov.github.io`
repository (keep it — GitHub will redirect the old URL automatically).

```bash
git init && git add -A && git commit -m "new site"
git remote add origin git@github.com:ibrohim-ibrohimov/ibrohim-ibrohimov.github.io.git
git push -u origin main
```

**3. Repo → Settings → Pages → Build and deployment → Source: GitHub Actions.**

**4. Same page, Custom domain: `statevector.org`.** Do this *before* touching
DNS. Then add these records at Squarespace:

| Type  | Host | Value |
|-------|------|-------|
| A     | @    | 185.199.108.153 |
| A     | @    | 185.199.109.153 |
| A     | @    | 185.199.110.153 |
| A     | @    | 185.199.111.153 |
| AAAA  | @    | 2606:50c0:8000::153 |
| AAAA  | @    | 2606:50c0:8001::153 |
| AAAA  | @    | 2606:50c0:8002::153 |
| AAAA  | @    | 2606:50c0:8003::153 |
| CNAME | www  | ibrohim-ibrohimov.github.io |

Delete any default apex record Squarespace created. Tick **Enforce HTTPS** once
the certificate appears (up to 24 hours). These records do not touch your MX
records, so mail on the domain is unaffected.

**5. Fill in your handles** in `hugo.yaml` under `params.social`.

---

## Writing

```bash
just preview                       # localhost:1313, drafts visible, live reload
just writing why-hilbert-spaces    # new piece
just book preskill-notes           # new book note
just path quantum-information      # new study path
just publish "add essay on cloning"
```

Without `just`: `hugo server -D`, `hugo new content writings/name.md`,
then commit and push. Pushing to `main` deploys automatically; the build takes
under a minute.

Drafts (`draft: true` in the front matter) stay invisible until you remove the
line. Leave things half-finished for as long as you like.

---

## Mathematics

Inline `\(...\)`, display `\[...\]` or `$$...$$`. Rendered at build time, so the
reader downloads no JavaScript and sees no flash of raw LaTeX.

```markdown
The state \(\ket{\psi}\) evolves under \(U\), giving

\[ \tr_B \ketbra{\Phi^+}{\Phi^+} = \tfrac{1}{2}\id. \]
```

Macros available everywhere: `\ket \bra \braket \ketbra \expect \tr \id \C \R
\Hil \norm \abs`. Add more in `layouts/_markup/render-passthrough.html` — one
line each, no other changes needed.

Display equations sit in a horizontally scrollable container, so a wide
`align` block will not break the layout on a phone.

---

## Adding things

**A podcast episode** — one block in `data/podcasts.yaml`. Episodes group under
their `show:` automatically, newest first.

**A film** — two lines in `data/films.yaml`. No page, no front matter. If you
later write properly about one, add `essay: /your-essay-slug` to its entry and
the title becomes a link.

**A book** — `just book <slug>`, then set `status:` to `reading`, `finished` or
`abandoned`. The books index groups by status automatically.

**A study path** — `just path <slug>`. Use the `path`/`step` shortcodes; the
numbering is generated, so inserting a step in the middle renumbers everything.

**Currently reading** on the home page — `data/reading.yaml`.

**An image** — drop it in `static/images/` and reference it as
`![alt text](/images/thing.png "Caption goes here")`. Supplying a title turns it
into a captioned figure.

---

## Layout of the repository

```
content/          your writing, one Markdown file per page
data/             films.yaml, reading.yaml — rows, not pages
layouts/          templates; _markup/render-passthrough.html holds the macros
assets/css/       main.css — all styling, tokens at the top
static/fonts/     Literata (variable, self-hosted)
static/katex/     maths stylesheet and fonts (self-hosted)
archetypes/       templates for new files
```

## Design tokens

At the top of `assets/css/main.css`. Palette follows Quanta Magazine — white page,
near-black text, one strong accent — with the accent in blue and an automatic
dark variant that follows the reader's system setting. Merriweather for text
(as Quanta uses), Playfair Display for headlines, Inter for navigation.
Measure is 74 characters, fluid from 16px on a phone to 18px on a desktop.
Changing `--measure` or any colour is a one-line edit; nothing else references
raw values.

---

## The Bloch sphere on the home page

`static/js/bloch.js` — about 300 lines, no dependencies, no three.js. It draws
to a 2D canvas using a hand-written orthographic projection, so it loads
instantly and works on any browser.

Drag to rotate, scroll or pinch to zoom, arrow keys when the canvas has focus.
The six gate buttons apply the corresponding unitary to the current state and
recompute θ and φ from the resulting amplitudes; the sliders set them directly.

To change which gates appear, edit the buttons in `layouts/home.html` and add
the matrix to the `GATES` object in `bloch.js`. Colours come from the
`--bloch-*` custom properties in `main.css`, so the sphere follows the site's
light and dark themes automatically.
