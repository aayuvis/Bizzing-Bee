#!/usr/bin/env bash
# deploy-internal.sh — publish the current build to the INTERNAL site
#
#   Run from spellbound-app/ :   ./deploy-internal.sh
#
#   →  https://aayuvis.github.io/bizzing-bee-staging/
#
# THIS IS THE REVIEW TARGET. Production is live again.
#   www.bizzingbee.com was taken offline on 6 Sep 2026 at the owner's request and
#   RESTORED on 10 Sep; the gh-pages branch carries `CNAME=www.bizzingbee.com`
#   again, and the take-down build is still preserved on
#   `gh-pages-holdback-20260906`. So this script is no longer the only way out —
#   it is where work goes to be LOOKED at before the owner says to publish it.
#   Shipping to production is `./deploy-prod.sh`, and it is the owner's call:
#   never infer it from "the change is finished".
#
# WHY A SECOND REPO AND NOT A FOLDER
#   GitHub Pages serves ONE site per repository, so this needs its own repo. It is
#   deliberately the same platform as production: this project has already been
#   bitten by a Pages-specific silent failure (at 555MB the deploy job hit the
#   ten-minute timeout, push and build both reported success, and the site quietly
#   served the old commit for hours). Another host would never reproduce that.
#
# THE ONE THING THAT MUST NEVER BREAK — AND IT IS NOW INVERTED
#   This site is served from github.io, so it must carry NO CNAME AT ALL.
#   Two failure modes, and the guard below refuses both:
#     • a CNAME of www.bizzingbee.com here would silently STEAL the live domain
#       the moment production is restored (both deploys replace the branch);
#     • a CNAME of anything else — staging.bizzing.app, say — points this site at
#       a hostname with no DNS, and the github.io URL stops resolving to it.
#   The previous version of this script wrote staging.bizzing.app and would have
#   broken the internal link on its first run. No CNAME is the correct answer.
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
STG="${STG_DIR:-/home/user/bizzing-bee-staging}"
REMOTE="https://github.com/aayuvis/bizzing-bee-staging.git"
URL="https://aayuvis.github.io/bizzing-bee-staging/"
PROD_DOMAIN="www.bizzingbee.com"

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
    printf '%s\t%s\t%s\t%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "internal" "$(git rev-parse --short HEAD)" "${TREE:0:12}" "$WHY" >> "$SRC/tests/build/deploy-overrides.log"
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

# ---------- 1. the stamp must have moved ----------
# index.html is served no-store while every asset it points at caches forever on
# its ?v= stamp. Ship without bumping it and devices keep running the old JS.
say "1. Asset stamp"
STAMP="$(grep -o 'SB_ASSET_V="?v=[0-9a-z]*"' "$SRC/index.html" | head -1 | sed 's/.*?v=//;s/"//')"
[ -n "$STAMP" ] || die "could not read SB_ASSET_V from index.html"
echo "   stamp: $STAMP"
if [ -f "$STG/index.html" ]; then
  OLD="$(grep -o 'SB_ASSET_V="?v=[0-9a-z]*"' "$STG/index.html" | head -1 | sed 's/.*?v=//;s/"//' || true)"
  [ "$STAMP" != "$OLD" ] || echo "   NOTE: stamp unchanged from the last deploy ($OLD)"
fi
# Every ?v= in the document must agree — a partial sed leaves assets on two
# stamps and half the app keeps serving the build it already had.
DISTINCT="$(grep -oE '\?v=[0-9a-z]+' "$SRC/index.html" | sort -u | wc -l)"
[ "$DISTINCT" -eq 1 ] || die "index.html carries $DISTINCT different ?v= stamps; expected 1"

# ---------- 2. sync the working tree ----------
say "2. Sync $STG"
[ -d "$STG/.git" ] || die "no clone at $STG — run: git clone $REMOTE $STG"
cd "$STG"
git remote set-url origin "$REMOTE"
# Reset to FETCH_HEAD, not origin/gh-pages: a clone taken while the repo was
# still empty has no remote-tracking ref, so `origin/gh-pages` raises "unknown
# revision" and the || branch swallows it as "first deploy" — the tree is then
# NOT reset, and a deploy silently builds on whatever was lying around locally.
# FETCH_HEAD is always written by a successful fetch.
if git fetch origin gh-pages 2>/dev/null; then
  git reset --hard -q FETCH_HEAD
  echo "   reset to $(git rev-parse --short FETCH_HEAD)"
else
  echo "   (empty remote — first deploy)"
fi
git checkout -q -B gh-pages

# ---------- 3. copy the build ----------
# EXCLUDED, and each for a reason that has already cost something:
#   voice/w      128k word clips / 1.4GB — streamed from raw.githubusercontent by
#                voice-cdn.js. NOTE: voice/c*, voice/a* and voice/ann ARE bundled
#                and served same-origin; excluding all of voice/ (as the old
#                script did) silently kills 903 narration clips.
#   books        the site keeps 24 small pages here for old links to the printed
#                volumes, which are not public. The chapter files the reader
#                loads are copied by name below.
#   backend.html the operator console. NEVER DEPLOYED, anywhere.
#   *.sh, tests, qa, voice/pipeline, *.md   tooling and internal notes.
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
    -cf - . | tar -C "$STG" -xf -

# Excluding a file from the copy does not remove one the branch already has, and
# every one of these was readable on the live site until this script existed —
# CLAUDE.md alone is 116KB of internal playbook on a public URL. Enforce it each
# deploy rather than trusting a one-off cleanup. ADVANCED-CONCEPTS.md and
# LICENSES-THIRD-PARTY.md stay: the app and privacy.html actually reference them.
rm -rf "$STG"/CLAUDE.md "$STG"/AUDIT_BRIEF.md "$STG"/TESTING-PROTOCOL.md \
       "$STG"/TESTING-FINDINGS-*.md "$STG"/READ-ME-FIRST.md \
       "$STG"/DESIGN-SYSTEM-HANDOVER.md "$STG"/UX-FEEDBACK-LOG.md \
       "$STG"/TRAIL-CURRICULUM.md "$STG"/_cut.txt "$STG"/supabase-schema.sql \
       "$STG"/pipeline "$STG"/eponyms "$STG"/trivia-all.json \
       "$STG"/champions-pack.py "$STG"/drops.log \
       "$STG"/voice/rebuild-queue.json
# THE 130k LIBRARY SHIPS AS ITS CHUNKS (road to 4.5, P1.12): words-full.js (45 MB) and words-hard.js are the
# SOURCE that tools/library-chunks.cjs cuts into words-full/, and nothing on the site fetches either any more
# (library.js reads the chunks). Excluded above, and any copy an earlier deploy left on the branch goes here —
# shipping both would put the library on the site twice.
rm -f "$STG"/words-full.js "$STG"/words-hard.js
# voice/tq*.mp3: trivia narration. NOT in voice-cdn.js's LOCAL set, so on any
# hosted build every one of them is rewritten to the raw CDN and the bundled
# copy is never requested. Production never shipped them; 135 files of dead
# weight that a source-copy deploy pulls in unless told not to.
rm -f "$STG"/voice/tq*.mp3

# TREES THE SOURCE OWNS WHOLE ARE MIRRORED, NOT MERGED (road to 4.5, P1.12/P1.14). The copy above extracts over the
# live branch and never deletes, so a file the source REPLACED would stay on the site for good: the 111 JPEG plates that
# became WebP (24.5 MB), a library chunk renamed by a re-cut. app-art/, words-full/ and reader-art/ are written only
# by the source (tools/art/webp.py, tools/library-chunks.cjs, tools/art/reader-art.py), so whatever the source no longer has is removed from the deploy tree.
# Step 6 still counts both trees against the source, so the mirror cannot quietly drop what the source does have.
MIRRORED=0
for d in app-art words-full reader-art; do
  [ -d "$STG/$d" ] || continue
  while IFS= read -r -d '' f; do
    rel="${f#"$STG/$d/"}"
    if [ ! -e "$SRC/$d/$rel" ]; then rm -f "$f"; MIRRORED=$((MIRRORED+1)); fi
  done < <(find "$STG/$d" -type f -print0)
done
echo "   app-art/, words-full/ and reader-art/ mirror the source ($MIRRORED stale file(s) removed)"

echo "   files: $(find "$STG" -type f -not -path '*/.git/*' | wc -l)"

# THE BOOKS FOLDER, BY NAME (24 Dec 2026). The copy above leaves books/ out, so for months nothing in it reached the site: the
# three chapter files the in-app reader loads stayed as old as the day they were first put there. They ship from the source
# now. The printed volumes are not public; an old link to one goes to the front page.
mkdir -p "$STG/books"
for f in eponym-chapters ultra-chapters poem-chapters; do cp "$SRC/books/$f.js" "$STG/books/$f.js"; done
for f in "$STG"/books/*.html; do
  [ -e "$f" ] || continue
  printf '%s\n' '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Bizzing Bee</title><meta http-equiv="refresh" content="0; url=../"></head><body><p><a href="../">Open Bizzing Bee</a></p></body></html>' > "$f"
done
if grep -lE 'Bizzing Bee Library Vol|bizzing-bee-books' "$STG"/books/*.html 2>/dev/null; then die "a printed volume, or a link to one, is in the deploy tree"; fi

# ---------- 3b. minify the COPY (never the source) ----------
# FIX-BEE N2. The app stays no-build: the source is what a developer edits and opens from
# file://. Only this copy is minified (esbuild, whitespace + syntax + local names; top-level
# names survive because these are classic scripts). app3.js alone goes 382KB -> ~282KB on
# the wire — the difference between meeting the family's 400KB JavaScript budget and not.
say "3b. Minify the copy"
node "$SRC/tools/minify.cjs" "$STG" || die "minifying the deploy copy failed"

# ---------- 3c. tests/ and tools/ never ship ----------
# tools/ is the build scripts and their ledgers (9.5 MB); no page asks for a file in it (tests/asset-budget.cjs)
rm -rf "$STG/tests" "$STG/tools"
[ ! -e "$STG/tests" ] && [ ! -e "$STG/tools" ] || die "tests/ or tools/ is still in the deploy tree"

# ---------- 3d. nothing but the app, and what is in each file ----------
# tools/site-tree.cjs holds the one rule for what is on the site: a page that left the app leaves the site with it, and review
# notes and ledgers never get there. files.json (every file's fingerprint) lets a phone keep what a release did not change.
# After minifying, because the fingerprint is of what is served; before the checks below, which read the finished tree.
say "3d. Only the app's files"
node "$SRC/tools/site-tree.cjs" tidy "$SRC" "$STG" || die "the deploy tree is not the app's files"
node "$SRC/tools/site-tree.cjs" list "$STG" "$STAMP" || die "could not write files.json"

# ---------- 4. the CNAME guard (inverted for this target) ----------
say "4. CNAME"
if [ -e "$STG/CNAME" ]; then
  GOT="$(cat "$STG/CNAME")"
  [ "$GOT" != "$PROD_DOMAIN" ] || die "CNAME is PRODUCTION — this push would steal the live domain"
  die "a CNAME appeared ('$GOT') — this site is served from github.io and must have none"
fi
echo "   none — correct; $URL is a github.io project page"

# ---------- 5. stamp match ----------
# The copied index.html must differ from the source by nothing at all. Bumping a
# stamp only on the deploy side leaves the branch behind and the next deploy
# reverts it; this catches that class of drift.
say "5. Stamp match"
diff -q "$SRC/index.html" "$STG/index.html" >/dev/null \
  && echo "   STAMP-MATCH OK" || die "index.html differs between source and deploy tree"

# ---------- 6. every asset the document asks for must exist ----------
# This is the check that would have caught the Sep 2026 partial deploy, where
# index.html declared a new stamp over three files nobody had copied. Cheap, and
# it fails loudly instead of degrading quietly.
say "6. Asset references"
MISS=0
while read -r r; do
  [ -z "$r" ] && continue
  case "$r" in http*|//*|data:*|\#*) continue;; esac
  [ -e "$STG/$r" ] || { echo "   MISSING: $r"; MISS=$((MISS+1)); }
done < <(cat "$STG/index.html" "$STG/boot-lazy.js" 2>/dev/null \
         | grep -oE "['\"][A-Za-z0-9._/-]+\.(js|css|json|html|woff2?|png|jpg|webp|svg|mp3)" \
         | tr -d "'\"" | sort -u)
[ "$MISS" -eq 0 ] || die "$MISS referenced asset(s) missing from the deploy tree"
echo "   all referenced assets present"
# ART TREES SHIP WHOLE. The check above greps index.html and boot-lazy.js for literal
# paths, and `app-art/spines/<slug>.png` is BUILT in app3.js from a table, so it saw
# nothing when a stray `--exclude=./app-art/spines` dropped all 23 book spines out of
# the copy. They went on being referenced with loading="eager" and no onerror, so the
# Library's shelf shipped 23 broken images and nothing anywhere reported it. Count the
# trees instead of grepping for the names. words-full/ is counted for the same reason: library.js builds
# `words-full/<chunk>.js` from the index at run time, so no literal path names any chunk (P1.12).
for d in app-art avatars words-full reader-art; do
  [ -d "$SRC/$d" ] || continue
  A="$(find "$SRC/$d" -type f | wc -l)"; B="$(find "$STG/$d" -type f 2>/dev/null | wc -l)"
  [ "$B" -ge "$A" ] || die "$d: $B files in the deploy tree, $A in the source — the copy dropped $((A-B))"
  echo "   $d ships whole ($B files)"
done

# ---------- 7. size budget ----------
# GitHub's Pages job aborts at a ten-minute deploy timeout and the site then keeps
# serving the last good commit, with success reported everywhere. It happened at
# 555MB. Stay well under.
say "7. Size"
MB="$(du -sm --exclude=.git "$STG" | cut -f1)"
echo "   ${MB}MB"
[ "$MB" -lt 250 ] || die "site is ${MB}MB — over the ~250MB budget where Pages deploys start timing out silently"

# ---------- 8. ship ----------
say "8. Push"
cd "$STG"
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

say "Done → $URL"
echo "Check the Pages run's CONCLUSION before believing it shipped —"
echo "a timed-out deploy reports success everywhere and serves the old commit."
