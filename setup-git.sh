#!/usr/bin/env bash
# One-time setup: connect this folder to GitHub so you can publish.
# Safe to run more than once — it checks before changing anything.
#
#   bash setup-git.sh
#
set -u

REPO="https://github.com/ibrohim-ibrohimov/ibrohim-ibrohimov.github.io.git"
NAME="Ibrohim Ibrohimov"
MAIL="ibrohim.statevector@gmail.com"

cd "$(dirname "$0")" || exit 1
say()  { printf '\n\033[1m%s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
die()  { printf '\n\033[31m✗ %s\033[0m\n\n' "$*"; exit 1; }

# --- 0. sanity -------------------------------------------------------------
[ -f hugo.yaml ] || die "This doesn't look like the site folder (no hugo.yaml here)."
command -v git >/dev/null || die "git is not installed. Run: sudo apt install git"
ok "Site folder found: $(pwd)"

# --- 1. repository ---------------------------------------------------------
say "Connecting to GitHub"
if [ -d .git ]; then
  ok "Already a git repository — leaving it alone"
else
  git init -q -b main || die "git init failed"
  ok "Created the repository"
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO"
  ok "Updated the 'origin' remote"
else
  git remote add origin "$REPO"
  ok "Added the 'origin' remote"
fi

# --- 2. identity (local only, won't touch your global git config) ----------
git config user.name  >/dev/null 2>&1 || git config user.name  "$NAME"
git config user.email >/dev/null 2>&1 || git config user.email "$MAIL"
ok "Commit identity: $(git config user.name) <$(git config user.email)>"

# --- 3. adopt the history already on GitHub, WITHOUT touching your files ---
say "Fetching what's already published"
git fetch -q origin main || die "Could not reach GitHub. Check your internet connection."
ok "Fetched origin/main"

git reset -q origin/main || die "Could not adopt the remote history."
git branch -M main 2>/dev/null
git branch --set-upstream-to=origin/main main >/dev/null 2>&1
ok "Local 'main' now tracks origin/main — your files were not modified"

# --- 4. credentials --------------------------------------------------------
say "Checking how you'll authenticate"
if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    ok "GitHub CLI is signed in — pushing will just work"
  else
    warn "GitHub CLI is installed but not signed in."
    warn "Run:  gh auth login     (choose GitHub.com → HTTPS → browser)"
  fi
else
  git config credential.helper store
  warn "GitHub CLI not installed. Easiest fix:"
  warn "    sudo snap install gh && gh auth login"
  warn "Otherwise your first 'git push' will ask for a username and a"
  warn "Personal Access Token (not your password). It'll be saved after that."
fi

# --- 5. report -------------------------------------------------------------
say "Result"
DIRTY="$(git status --porcelain)"
if [ -z "$DIRTY" ]; then
  ok "Your folder matches what's published. Nothing to commit."
else
  warn "These local files differ from what's published:"
  printf '%s\n' "$DIRTY" | sed 's/^/      /'
  echo
  warn "Decide per file: 'git add' keeps YOUR version, 'git checkout --'"
  warn "takes the PUBLISHED one. If unsure, 'git diff <file>' shows both."

  # Known case: the justfile couldn't be written to this machine remotely,
  # so the published copy is the newer, corrected one.
  if ! git diff --quiet -- justfile 2>/dev/null; then
    echo
    warn "Your local 'justfile' is the OUTDATED copy (it still points at"
    warn "content/books and content/resources, folders you renamed)."
    warn "Take the corrected published version with:"
    warn "    git checkout -- justfile"
  fi
fi

cat <<'EOF'

  Setup is done. From now on, to publish:

      git add -A
      git commit -m "add a film"
      git push

  Or, if you have `just` installed:   just publish "add a film"
  To preview locally before publishing:   hugo server -D

EOF
