#!/usr/bin/env bash
# deploy-prod.sh — publish the current build to PRODUCTION
#
#   Run from spellbound-app/ :   ./deploy-prod.sh
#
#   →  https://www.bizzingbee.com/
#
# This is the live site children use. Read deploy-internal.sh first: everything
# there applies here, and the only differences are the target and the CNAME rule,
# which is INVERTED between the two and is the one thing that must never break.
#
#   internal   github.io project page  →  must carry NO CNAME at all
#   production www.bizzingbee.com      →  must carry EXACTLY that CNAME
#
# Both deploys write the whole tree, so getting this backwards is not a cosmetic
# error: a production deploy that loses its CNAME silently unsets the custom domain
# and the site falls back to github.io with nothing anywhere reporting it. That has
# happened. The guard below refuses to push unless the file says the production
# domain, and it refuses just as hard if the file is missing.
#
# WHY THE CNAME IS NOT COPIED FROM SOURCE
#   It is excluded from the copy and inherited from the branch, because the branch
#   is the authority: GitHub itself writes that file when the custom domain is set
#   in Settings. Copying a source copy over it would let a stale checkout quietly
#   change the live domain.
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$SRC/.." && pwd)"
WT="${PRD_DIR:-/tmp/claude-0/-home-user/bf547e18-a309-543c-9718-24ecd59c6810/scratchpad/prod-deploy}"
DOMAIN="www.bizzingbee.com"

say(){ printf '\n\033[1m%s\033[0m\n' "$*"; }
die(){ printf '\n\033[31mABORT: %s\033[0m\n' "$*" >&2; exit 1; }

# ---------- 0. the build must be syntactically sound ----------
say "0. Syntax check"
for f in app3.js saga2.js voice-review.js voice-words.js voice-cdn.js \
         supabase-sync.js supabase-auth.js boot-lazy.js family-shell.js store.js \
         mockbee.js gym.js lore.js games-daily.js etym-src.js kid-safe.js trail.js; do
  [ -f "$SRC/$f" ] || continue
  node -c "$SRC/$f" >/dev/null || die "$f does not parse"
  echo "   ok  $f"
done

# ---------- 0a. THE WHOLE SUITE, GREEN, FOR THIS EXACT TREE (P0.18, 10 Oct 2026) ----------
# "deploy.sh refuses to publish on any red." The full suite takes ~100 minutes, so the deploy does not
# run it (that is the owner's 4 Oct call, and the fast data gate below still runs). What it does is
# refuse to publish a tree that has never been SEEN to pass: tests/lib/run.cjs writes
# tests/build/last-full.json every time it runs the whole suite, naming the git tree it tested, and
# tests/lib/full-record.cjs reads it. Missing, red, unstable, or for another tree -> no deploy.
# A dirty spellbound-app is refused outright, with no override: the deploy commit says "Built from
# <commit>", and uncommitted files would make that a lie.
# EMERGENCIES ONLY: DEPLOY_ACCEPT_RED=1 publishes past a missing or red record. It says so in red,
# appends the reason to tests/build/deploy-overrides.log, and writes it into the deploy commit itself,
# so the override is on the record wherever anyone looks. DEPLOY_GATE_ONLY=1 stops after this step
# ("would a deploy be allowed?") without copying or pushing anything.
say "0a. Full-suite record (the whole suite, green, on this tree)"
cd "$SRC"
DIRTY="$(git status --porcelain --untracked-files=all -- .)"   # (no `| head` here: under pipefail its SIGPIPE would end the script silently)
[ -z "$DIRTY" ] || die "spellbound-app has uncommitted changes — commit exactly what the full suite tested, then deploy:
$(printf '%s\n' "$DIRTY" | sed -n 1,8p)"
PREFIX="$(git rev-parse --show-prefix)"; PREFIX="${PREFIX%/}"
TREE="$(git rev-parse "HEAD:$PREFIX")" || die "could not read the tree of HEAD:$PREFIX"
OVERRIDE_NOTE=""
if WHY="$(node "$SRC/tests/lib/full-record.cjs" "$TREE")"; then
  echo "   green: the whole suite passed on tree ${TREE:0:12} ($(git rev-parse --short HEAD))"
else
  [ -n "$WHY" ] || die "tests/lib/full-record.cjs failed to answer"
  if [ "${DEPLOY_ACCEPT_RED:-}" = "1" ]; then
    printf '\n\033[41;97;1m%s\033[0m\n' "  DEPLOY_ACCEPT_RED=1 — PUBLISHING WITHOUT A GREEN FULL-SUITE RUN FOR THIS TREE  "
    printf '\033[31;1m   %s\033[0m\n' "$WHY"
    printf '\033[31m   %s\033[0m\n' "This is for emergencies only. It is logged in tests/build/deploy-overrides.log and in the deploy commit."
    mkdir -p "$SRC/tests/build"
    printf '%s\t%s\t%s\t%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "production" "$(git rev-parse --short HEAD)" "${TREE:0:12}" "$WHY" >> "$SRC/tests/build/deploy-overrides.log"
    OVERRIDE_NOTE="DEPLOYED WITH DEPLOY_ACCEPT_RED=1 — no green full-suite run for this tree: $WHY"
  else
    die "$WHY
   Nothing was copied or pushed. (Emergency only: DEPLOY_ACCEPT_RED=1 publishes anyway, loudly and on the record.)"
  fi
fi
if [ "${DEPLOY_GATE_ONLY:-}" = "1" ]; then say "Gate only (DEPLOY_GATE_ONLY=1): a deploy of this tree would go ahead. Nothing was copied or pushed."; exit 0; fi

# ---------- 0b. THE DATA GATE (owner, 4 Oct 2026: "fast data-only gate") ----------
# On 3 Oct the owner removed the full test gate ("all changes will only pass through this chat");
# on 4 Oct, asked again after the v4 audit, chose a fast DATA gate instead. Every node test runs —
# the word data, the slur / Nazi / struck-word lists, trivia and library counts, the feed corpus,
# the data lints — about 30 seconds, and a failure ends the deploy here. The browser tests stay
# with the session that makes a change. A new node test joins this gate automatically.
say "0b. Data gate (node tests)"
cd "$SRC"
node tests/lib/run.cjs --node-only || die "the DATA GATE failed — read tests/build/logs/. Nothing was copied or pushed."
# the minifier (3b) needs esbuild
if [ ! -d node_modules/esbuild ]; then
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund >/dev/null || die "npm ci failed — the minifier cannot run, so nothing is deployed"
fi

# ---------- 1. the stamp ----------
say "1. Asset stamp"
STAMP="$(grep -o 'SB_ASSET_V="?v=[0-9a-z]*"' "$SRC/index.html" | head -1 | sed 's/.*?v=//;s/"//')"
[ -n "$STAMP" ] || die "could not read SB_ASSET_V from index.html"
echo "   stamp: $STAMP"
DISTINCT="$(grep -oE '\?v=[0-9a-z]+' "$SRC/index.html" | sort -u | wc -l)"
[ "$DISTINCT" -eq 1 ] || die "index.html carries $DISTINCT different ?v= stamps; expected 1"

# ---------- 2. a worktree on the live branch ----------
# Production lives in THIS repo, so a worktree beats a second clone: no 193MB copy
# and no chance of pushing from a stale one. Reset to what origin actually has —
# GitHub writes CNAME onto this branch from the Settings page, so the remote can be
# ahead of anything local in exactly the file that matters most.
say "2. Worktree on gh-pages"
cd "$REPO"
git fetch origin gh-pages
# Resolve the SHA HERE and carry it. FETCH_HEAD does not resolve inside a linked
# worktree — it lives in the main repo — so a `reset --hard FETCH_HEAD` run in the
# worktree dies with "ambiguous argument". Pinning the sha also means every step
# below is provably against the same commit even if something else fetches midway.
LIVE="$(git rev-parse FETCH_HEAD)"
git worktree add -f "$WT" "$LIVE" >/dev/null 2>&1 || true
[ -d "$WT/.git" ] || [ -f "$WT/.git" ] || die "could not make a worktree at $WT"
cd "$WT"
git reset --hard -q "$LIVE"
git clean -qfd
git switch -q -C prod-deploy
PREV="$(grep -o 'SB_ASSET_V="?v=[0-9a-z]*"' index.html 2>/dev/null | head -1 | sed 's/.*?v=//;s/"//' || true)"
echo "   live now: $(git rev-parse --short "$LIVE")  stamp ${PREV:-none}"
[ "$STAMP" != "$PREV" ] || echo "   NOTE: stamp unchanged from what is live ($PREV)"

# ---------- 3. copy the build ----------
# Identical exclusions to deploy-internal.sh — see the reasoning there. books/ is
# excluded and NOT deleted: the live branch keeps 24 small pages there for old links to the
# printed volumes. The chapter files are copied by name below.
say "3. Copy build"
tar -C "$SRC" \
    --exclude=./.git --exclude=./CNAME \
    --exclude=./voice/w --exclude=./voice/pipeline \
    --exclude=./books --exclude=./backend.html --exclude=./analogy-review \
    --exclude='./*.sh' --exclude='./*.py' --exclude='./*.log' \
    --exclude=./tests --exclude=./tools --exclude=./qa --exclude=./pipeline \
    --exclude=./node_modules --exclude=./design-pack \
    --exclude=./package.json --exclude=./package-lock.json --exclude=./fixbee-notes \
    --exclude=./eponyms --exclude=./trivia-all.json \
    --exclude='./voice/tq*.mp3' --exclude=./voice/rebuild-queue.json \
    --exclude=./CLAUDE.md --exclude=./AUDIT_BRIEF.md \
    --exclude=./TESTING-PROTOCOL.md --exclude='./TESTING-FINDINGS-*.md' \
    --exclude=./READ-ME-FIRST.md --exclude=./DESIGN-SYSTEM-HANDOVER.md \
    --exclude=./UX-FEEDBACK-LOG.md --exclude=./TRAIL-CURRICULUM.md \
    --exclude=./_cut.txt --exclude=./words-full.js --exclude=./words-hard.js \
    -cf - . | tar -C "$WT" -xf -

rm -rf "$WT"/CLAUDE.md "$WT"/AUDIT_BRIEF.md "$WT"/TESTING-PROTOCOL.md \
       "$WT"/TESTING-FINDINGS-*.md "$WT"/READ-ME-FIRST.md \
       "$WT"/DESIGN-SYSTEM-HANDOVER.md "$WT"/UX-FEEDBACK-LOG.md \
       "$WT"/TRAIL-CURRICULUM.md "$WT"/_cut.txt "$WT"/supabase-schema.sql \
       "$WT"/pipeline "$WT"/eponyms "$WT"/trivia-all.json \
       "$WT"/champions-pack.py "$WT"/drops.log \
       "$WT"/voice/rebuild-queue.json
# THE 130k LIBRARY SHIPS AS ITS CHUNKS (road to 4.5, P1.12): words-full.js (45 MB) and words-hard.js are the
# SOURCE that tools/library-chunks.cjs cuts into words-full/, and nothing on the site fetches either any more
# (library.js reads the chunks). Excluded above, and any copy an earlier deploy left on the branch goes here —
# shipping both would put the library on the site twice.
rm -f "$WT"/words-full.js "$WT"/words-hard.js
rm -f "$WT"/voice/tq*.mp3

# TREES THE SOURCE OWNS WHOLE ARE MIRRORED, NOT MERGED (road to 4.5, P1.12/P1.14). The copy above extracts over the
# live branch and never deletes, so a file the source REPLACED would stay on the site for good: the 111 JPEG plates that
# became WebP (24.5 MB), a library chunk renamed by a re-cut. app-art/, words-full/ and reader-art/ are written only
# by the source (tools/art/webp.py, tools/library-chunks.cjs, tools/art/reader-art.py), so whatever the source no longer has is removed from the deploy tree.
# Step 6 still counts both trees against the source, so the mirror cannot quietly drop what the source does have.
MIRRORED=0
for d in app-art words-full reader-art; do
  [ -d "$WT/$d" ] || continue
  while IFS= read -r -d '' f; do
    rel="${f#"$WT/$d/"}"
    if [ ! -e "$SRC/$d/$rel" ]; then rm -f "$f"; MIRRORED=$((MIRRORED+1)); fi
  done < <(find "$WT/$d" -type f -print0)
done
echo "   app-art/, words-full/ and reader-art/ mirror the source ($MIRRORED stale file(s) removed)"
echo "   files: $(find "$WT" -type f -not -path '*/.git/*' | wc -l)"

# THE BOOKS FOLDER, BY NAME (24 Dec 2026). The copy above leaves books/ out, so for months nothing in it reached the site: the
# three chapter files the in-app reader loads stayed as old as the day they were first put there. They ship from the source
# now. The printed volumes are not public; an old link to one goes to the front page.
mkdir -p "$WT/books"
for f in eponym-chapters ultra-chapters poem-chapters; do cp "$SRC/books/$f.js" "$WT/books/$f.js"; done
for f in "$WT"/books/*.html; do
  [ -e "$f" ] || continue
  printf '%s\n' '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Bizzing Bee</title><meta http-equiv="refresh" content="0; url=../"></head><body><p><a href="../">Open Bizzing Bee</a></p></body></html>' > "$f"
done
if grep -lE 'Bizzing Bee Library Vol|bizzing-bee-books' "$WT"/books/*.html 2>/dev/null; then die "a printed volume, or a link to one, is in the deploy tree"; fi

# ---------- 3b. minify the COPY (never the source) ----------
# FIX-BEE N2. The app stays no-build: the source is what a developer edits and opens from
# file://. Only this copy is minified (esbuild, whitespace + syntax + local names; top-level
# names survive because these are classic scripts). app3.js alone goes 382KB -> ~282KB on
# the wire — the difference between meeting the family's 400KB JavaScript budget and not.
say "3b. Minify the copy"
node "$SRC/tools/minify.cjs" "$WT" || die "minifying the deploy copy failed"

# ---------- 3c. tests/ and tools/ never ship ----------
# tools/ is the build scripts and their ledgers (9.5 MB); no page asks for a file in it (tests/asset-budget.cjs)
rm -rf "$WT/tests" "$WT/tools"
[ ! -e "$WT/tests" ] && [ ! -e "$WT/tools" ] || die "tests/ or tools/ is still in the deploy tree"

# ---------- 3d. nothing but the app, and what is in each file ----------
# tools/site-tree.cjs holds the one rule for what is on the site: a page that left the app leaves the site with it, and review
# notes and ledgers never get there. files.json (every file's fingerprint) lets a phone keep what a release did not change.
# After minifying, because the fingerprint is of what is served; before the checks below, which read the finished tree.
say "3d. Only the app's files"
node "$SRC/tools/site-tree.cjs" tidy "$SRC" "$WT" || die "the deploy tree is not the app's files"
node "$SRC/tools/site-tree.cjs" list "$WT" "$STAMP" || die "could not write files.json"

# ---------- 4. THE CNAME GUARD ----------
say "4. CNAME"
[ -e "$WT/CNAME" ] || die "CNAME is MISSING — pushing this would unset the custom domain and drop the site to github.io with no error anywhere"
GOT="$(head -1 "$WT/CNAME")"
[ "$GOT" = "$DOMAIN" ] || die "CNAME says '$GOT', expected '$DOMAIN'"
echo "   $GOT"
[ -f "$WT/.nojekyll" ] || die ".nojekyll missing — Pages would skip every underscore path"
echo "   .nojekyll present"

# ---------- 5. stamp match ----------
say "5. Stamp match"
diff -q "$SRC/index.html" "$WT/index.html" >/dev/null \
  && echo "   STAMP-MATCH OK" || die "index.html differs between source and deploy tree"

# ---------- 6. every asset the document asks for must exist ----------
say "6. Asset references"
MISS=0
while read -r r; do
  [ -z "$r" ] && continue
  case "$r" in http*|//*|data:*|\#*) continue;; esac
  [ -e "$WT/$r" ] || { echo "   MISSING: $r"; MISS=$((MISS+1)); }
done < <(cat "$WT/index.html" "$WT/boot-lazy.js" 2>/dev/null \
         | grep -oE "['\"][A-Za-z0-9._/-]+\.(js|css|json|html|woff2?|png|jpg|webp|svg|mp3)" \
         | tr -d "'\"" | sort -u)
[ "$MISS" -eq 0 ] || die "$MISS referenced asset(s) missing from the deploy tree"
echo "   all referenced assets present"
# the books redirect stubs must survive — they are the only copy, and old links land there
STUBS="$(ls "$WT"/books/*.html 2>/dev/null | wc -l)"
[ "$STUBS" -ge 20 ] || die "only $STUBS book redirect stubs on the branch, expected 24 — the copy has eaten them"
echo "   $STUBS book redirect stubs intact"
# ART TREES SHIP WHOLE. The check above greps index.html and boot-lazy.js for literal
# paths, and `app-art/spines/<slug>.png` is BUILT in app3.js from a table, so it saw
# nothing when a stray `--exclude=./app-art/spines` dropped all 23 book spines out of
# the copy. They went on being referenced with loading="eager" and no onerror, so the
# Library's shelf shipped 23 broken images and nothing anywhere reported it. Count the
# trees instead of grepping for the names. words-full/ is counted for the same reason: library.js builds
# `words-full/<chunk>.js` from the index at run time, so no literal path names any chunk (P1.12).
for d in app-art avatars words-full reader-art; do
  [ -d "$SRC/$d" ] || continue
  A="$(find "$SRC/$d" -type f | wc -l)"; B="$(find "$WT/$d" -type f 2>/dev/null | wc -l)"
  [ "$B" -ge "$A" ] || die "$d: $B files in the deploy tree, $A in the source — the copy dropped $((A-B))"
  echo "   $d ships whole ($B files)"
done

# ---------- 7. size budget ----------
say "7. Size"
MB="$(du -sm --exclude=.git "$WT" | cut -f1)"
echo "   ${MB}MB"
[ "$MB" -lt 250 ] || die "site is ${MB}MB — over the ~250MB budget where Pages deploys start timing out silently"

# ---------- 8. ship ----------
say "8. Push"
cd "$WT"
git add -A
if git diff --cached --quiet; then echo "   nothing to deploy"; exit 0; fi
git -c user.email=noreply@anthropic.com -c user.name=Claude \
    commit -q -m "Deploy ($STAMP)

Built from Bizzing-Bee $(cd "$SRC" && git rev-parse --short HEAD) on $(cd "$SRC" && git rev-parse --abbrev-ref HEAD).${OVERRIDE_NOTE:+

$OVERRIDE_NOTE}"
for i in 1 2 3 4; do
  git push origin HEAD:gh-pages && break
  echo "   push failed, retrying in $((2**i))s"; sleep $((2**i))
done

say "Done → https://$DOMAIN/"
echo "CHECK THE PAGES RUN'S CONCLUSION before believing it shipped — a deploy that"
echo "times out reports success everywhere and goes on serving the old commit."
