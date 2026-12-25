# statevector.org
#
# Most updates are one edit to a YAML file in data/ — no command needed:
#   data/films.yaml          the Films table      (sorted by `seen`, newest first)
#   data/readings.yaml       the Readings list    (shown in the order written)
#   data/media-library.yaml  the Media Library    (newest first)
#
# Then:  just publish "what changed"

# Show every recipe
default:
    @just --list --unsorted

# Live preview with drafts at http://localhost:1313
preview:
    hugo server -D --navigateToChanged

# Start a new piece of writing:  just writing why-hilbert-spaces
writing name:
    hugo new content writings/{{name}}.md
    @echo "→ content/writings/{{name}}.md   (remove 'draft: true' when ready)"

# Start a full page for a reading:  just reading preskill-notes
# Note: the Readings *index* comes from data/readings.yaml — this makes a
# separate deep page, which you then link with that entry's `url:`.
reading name:
    hugo new content readings/{{name}}.md
    @echo "→ content/readings/{{name}}.md   (remove 'draft: true' when ready)"

# Commit everything and publish.  Live in ~40 seconds.
publish message="update":
    git add -A
    git commit -m "{{message}}"
    git push

# What have I changed since the last publish?
status:
    @git status --short || true

# Production build into ./public (the deploy does this for you)
build:
    hugo --gc --minify

# Remove build output and caches
clean:
    rm -rf public resources .hugo_build.lock
