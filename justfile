# statevector.org — everything you need, three commands

# Live preview with drafts, opens on http://localhost:1313
preview:
    hugo server -D --navigateToChanged

# Start a piece:  just writing decoherence-is-not-mysterious
writing name:
    hugo new content writings/{{name}}.md
    @echo "→ content/writings/{{name}}.md"

# Start a book note:  just book preskill-notes
book name:
    hugo new content books/{{name}}.md
    @echo "→ content/books/{{name}}.md"

# Start a resource list:  just resource quantum-information
resource name:
    hugo new content resources/{{name}}.md
    @echo "→ content/resources/{{name}}.md"

# Publish everything committed
publish message="new writing":
    git add -A
    git commit -m "{{message}}"
    git push

# Production build into ./public
build:
    hugo --gc --minify

# Remove build output and caches
clean:
    rm -rf public resources .hugo_build.lock
