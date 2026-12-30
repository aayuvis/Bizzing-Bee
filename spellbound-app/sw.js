/* sw.js — Bizzing Bee works offline after its first visit (FIX-BEE N1, family standard §11).

   ONE KEY: THE ?v= STAMP. index.html registers this file as `sw.js?v=<stamp>`, the same
   stamp every asset URL carries, so the deploy that bumps the stamp (one sed over
   index.html) also installs a new worker, which opens a new cache, takes over from the old one
   what has not changed, and drops the rest. There is no second version number to forget.

   FIVE RULES
   · Pages (navigations) are NETWORK-FIRST. index.html is deliberately no-store so a device
     never runs an old build; online it always gets the newest document, and the cached
     copy is only the offline fallback.
   · Same-origin assets are CACHE-FIRST within the stamp's cache. Scripts and styles carry
     ?v= and are immutable under it; art, fonts and data are cached as they are fetched and
     looked at again with the next stamp.
   · AN UNCHANGED FILE IS NEVER SENT TWICE (25 Dec 2026). One new stamp gives every file a new address, so a release that
     changed one line cost a phone all 11.9 MB again. The deploy writes files.json: the fingerprint (SHA-256) of what is in
     each file. An address that is not in its own stamp's cache is looked for in the other stamps' caches, and the copy found
     there is the answer if, and only if, ITS OWN BYTES have the fingerprint the new release gives that file. So a changed file, a
     damaged copy, a file with no fingerprint or a missing list is simply fetched, as before. The outgoing worker does the
     same for the new page it is handed (coreOf: a file is kept under the stamp in its address, not the worker's). When the page
     hands over its list the new worker carries across the rest of what has not changed, and only then drops the old caches.
     Guard: tests/release-cost.cjs.
   · Audio is cached AS HEARD, never ahead. The 128k word clips stream from
     raw.githubusercontent (voice-cdn.js) and are not precached — a clip the child has heard
     is kept (in its own cache, which survives a stamp change because the clip URL carries
     SB_VOICE_VER) and a clip they have not heard falls back to device speech offline, which
     is what the app already does for a missing clip.
   · THE CACHE IS A CONVENIENCE, NEVER A CONDITION (24 Dec 2026, "Images not loading"). Every read and write of
     it goes through look() and keep(), which cannot fail and cannot hang: a cache that will not open, answer or
     write (a full device, private browsing, storage dropped mid-visit) means the plain network request, as if there
     were no worker. A network request that fails, or a server's 5xx, gets one more try. A picture the page asks for
     again (?again=n, index.html) is fetched past every cache and replaces the copy kept under its own name.
     Guard: tests/pictures-arrive.cjs.

   WARM-UP. The first visit is not controlled by the worker (it installs after the page has
   loaded), so the page posts the list of what it already fetched and the worker copies those
   into the cache — mostly out of the HTTP cache, so it costs little or nothing on the wire.

   LAZY FILES ARE CACHED AS THEY ARRIVE (road to 4.5, P1). The library's lettered chunks (words-full/, P1.12), the
   scripts that left the boot list (P1.13: the voice tester's lists, trivia, the Advanced Pack — boot-lazy's idle
   queue fetches the Advanced Pack and the trivia stickers after the first tap, so they are offline too) and the
   WebP plates (P1.14) are same-origin GETs like any other: asset() keeps each the first time it is fetched. There
   is no list here to keep in step — the warm-up hands over whatever the first visit fetched.

   What it never does: talk to any host the page does not already talk to, or touch anything
   that is not a GET. It holds no information about the child — only the app's own files. */
'use strict';
var STAMP = new URL(self.location.href).searchParams.get('v') || 'dev';
var CORE = 'bee-core-' + STAMP;
var VOICE = 'bee-voice';
var VOICE_MAX = 1500;                         // ~20MB of word clips at the most
var VOICE_HOST = 'raw.githubusercontent.com';
var LOOK = 2500;                              // how long a look in the cache may take before the network is asked instead

/* Nothing is precached at install: the page hands over what it already has (below), so a
   first visit never downloads the app twice. */
/* …and it asks to take over more than once (30 Dec 2026). Asked while the old worker was just finishing something, Chromium can miss the moment: the new one was
   installed, the old one had nothing left to do, and nothing moved for as long as the page stayed open (4 of 18 on a busy machine; none of 18 asked again). */
self.addEventListener('install', function (e) { e.waitUntil(self.skipWaiting());
  [1000, 3000, 8000].forEach(function (t) { setTimeout(function () { self.skipWaiting(); }, t); }); });

/* every stamp's cache but one, newest first */
function others(core) {
  return caches.keys().then(function (keys) { return keys.filter(function (k) { return k.indexOf('bee-core-') === 0 && k !== core; }).sort().reverse(); });
}
/* no fetch is answered until this is done, so it does not carry anything: it drops only what is older than the last two */
self.addEventListener('activate', function (e) {
  e.waitUntil(others(CORE).then(function (keys) { return Promise.all(keys.slice(2).map(function (k) { return caches.delete(k); })); })
    .catch(function () {}).then(function () { return self.clients.claim(); }));
});

function later(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
/* the stored copy, or nothing: never an error */
function look(name, key) {
  return Promise.resolve().then(function () { return caches.open(name); }).then(function (c) { return c.match(key); }).catch(function () {});
}
/* …and never a wait without an end. A cache that has been silent once is given a quarter of a second after that. */
function soon(p) {
  var in_ = false; p.then(function () { in_ = true; });
  return Promise.race([p, later(LOOK).then(function () { if (!in_) LOOK = 250; })]);
}
/* store a copy of a whole, same-origin (or cors) answer; whatever goes wrong here stays here */
function keep(name, key, res, then) {
  var copy; try { copy = res.clone(); } catch (e) { return; }
  Promise.resolve().then(function () { return caches.open(name); }).then(function (c) {
    return Promise.resolve(c.put(key, copy)).then(function () { if (then) then(c); });
  }).catch(function () {});
}
/* the network, with one more try */
function net(req, opts) {
  function go() { return fetch(req, opts); }
  return go().then(function (res) { return res.status < 500 ? res : later(400).then(go).catch(function () { return res; }); },
    function () { return later(400).then(go); });
}

/* the cache an address belongs in: its own stamp's */
function coreOf(url) { var v = url.searchParams.get('v'); return /^\d{8}[a-z]*$/.test(v || '') ? 'bee-core-' + v : CORE; }
/* what is in each file of a release ({path: fingerprint}), or null */
var LIST = {}, HOME = new URL('./', self.location.href).href;
function list(core) {
  var v = core.slice(9), at = HOME + 'files.json?v=' + v;
  function read(res) { return !res || res.status !== 200 ? null : res.text().then(function (t) { var j = JSON.parse(t); return j && j.v === v && j.f ? { f: j.f, t: t } : null; }); }
  return LIST[v] || (LIST[v] = look(core, at).then(read).catch(function () {}).then(function (got) {
    return got || fetch(at, { credentials: 'same-origin' }).then(read).then(function (g) {      // another release's list is no list, and is not kept
      if (g) keep(core, at, new Response(g.t, { headers: { 'Content-Type': 'application/json' } })); return g; });
  }).then(function (g) { return g ? g.f : null; }).catch(function () { return null; }));
}
function print(res) {
  return res.clone().arrayBuffer().then(function (b) { return self.crypto.subtle.digest('SHA-256', b); }).then(function (d) {
    return Array.prototype.map.call(new Uint8Array(d, 0, 5), function (n) { return (n < 16 ? '0' : '') + n.toString(16); }).join(''); });
}
function nameOf(url) { try { var p = decodeURIComponent(url.origin + url.pathname); return p.indexOf(HOME) === 0 ? p.slice(HOME.length) : ''; } catch (e) { return ''; } }
/* another release's copy of this file, if the contents are the same; or nothing: never an error, and never a long wait */
function kin(url, core) {
  if (LOOK < 1000) return Promise.resolve();          // this device's cache has gone silent: ask the network
  var bare = url.origin + url.pathname, asked = others(core).then(function (names) {
    return !names.length ? null : list(core).then(function (f) {
      var want = f && f[nameOf(url)]; if (!want) return;
      return names.reduce(function (p, n) {
        return [url.href, bare + '?v=' + n.slice(9), bare].reduce(function (q, at) {
          return q.then(function (hit) { return hit || look(n, at).then(function (r) { return r && print(r).then(function (h) { return h === want ? r : null; }); }); }); }, p);
      }, Promise.resolve());
    });
  }).catch(function () {});
  return Promise.race([asked, later(4000)]);
}
/* the new worker, once the page is up: everything else that has not changed comes across, then the old caches go */
function carry() {
  return others(CORE).then(function (names) {
    names = names.filter(function (n) { return n < CORE; }); if (!names.length) return;      // a newer release's cache is not this one's to drop
    return Promise.all([list(CORE), caches.open(CORE)]).then(function (a) {
      var f = a[0], mine = a[1];
      return !f ? null : names.reduce(function (p, n) {
        return p.then(function () { return caches.open(n); }).then(function (old) { return old.keys().then(function (reqs) {
          var i = 0;
          function next() {
            if (i >= reqs.length) return;
            var req = reqs[i++], url = new URL(req.url), want = f[nameOf(url)], to = url.origin + url.pathname + (url.searchParams.has('v') ? '?v=' + STAMP : '');
            return (want ? mine.match(to) : Promise.resolve(true)).then(function (have) {
              return have || old.match(req).then(function (r) { return r && print(r).then(function (h) { return h === want ? mine.put(to, r) : null; }); });
            }).catch(function () {}).then(next);
          }
          return Promise.all([next(), next(), next(), next()]);
        }); });
      }, Promise.resolve());
    }).then(function () { return Promise.all(names.map(function (n) { return caches.delete(n); })); });
  }).catch(function () {});
}

function isAudio(req, url) {
  return req.destination === 'audio' || /\.(mp3|wav|ogg|m4a)$/i.test(url.pathname);
}
function isVoiceHost(url) { return url.hostname === VOICE_HOST && /\/voice\//.test(url.pathname); }
function pageKey(url) { var u = new URL(url); u.search = ''; u.hash = ''; return u.href; }

/* A media element asks for `Range: bytes=0-` and a 206 cannot be stored, so audio is
   fetched whole (no Range), stored, and the whole clip is answered — a word clip is a few
   kilobytes and is never seeked. Cross-origin clips are fetched in cors mode
   (raw.githubusercontent sends Access-Control-Allow-Origin: *), so the stored copy is a
   real response, not an opaque one that browsers pad to megabytes of quota. */
/* THE PIECE IT ASKED FOR (25 Dec 2026). An iPhone's player asks for `bytes=0-1` first and plays nothing if the whole clip comes back. */
function piece(req, res) {
  var m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); if (!m || !(m[1] + m[2]) || !res || res.status !== 200) return res;
  return res.arrayBuffer().then(function (b) {
    var n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - m[2]), z = m[1] && m[2] ? Math.min(n - 1, +m[2]) : n - 1;
    if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(a, z + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + a + '-' + z + '/' + n, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
  });
}
/* `again`: the page could not play the copy it got, so ask past every kept one and replace it (app3's voicePlay) */
function audio(req, url, cacheName) {
  var again = url.searchParams.has('again'); if (again) url.searchParams.delete('again');
  var key = url.href, kept = again ? Promise.resolve() : look(cacheName, key);
  return soon(kept).then(function (hit) {
    if (hit) return hit;
    var cross = url.origin !== self.location.origin;
    return fetch(key, { mode: cross ? 'cors' : 'same-origin', credentials: 'omit', cache: again ? 'reload' : 'default' }).then(function (res) {
      if (res && res.status === 200) keep(cacheName, key, res, cacheName === VOICE ? trim : null);
      return res;
    }, function () { return fetch(req); }).catch(function (err) { return kept.then(function (hit) { if (hit) return hit; throw err; }); });
  }).then(function (res) { return piece(req, res); });
}
function trim(c) {
  return c.keys().then(function (keys) {
    var over = keys.length - VOICE_MAX;
    for (var i = 0; i < over; i++) c.delete(keys[i]);
  });
}

function page(req) {
  return fetch(req).then(function (res) {
    if (res && res.status === 200 && res.type === 'basic') keep(CORE, pageKey(req.url), res);
    return res;
  }, function () {
    return caches.open(CORE).then(function (c) {
      return c.match(pageKey(req.url)).then(function (hit) {
        return hit || c.match(new URL('./', self.location.href).href) || c.match(new URL('index.html', self.location.href).href);
      }).then(function (hit) { return hit || caches.match(pageKey(req.url)); }).then(function (hit) { return hit || Response.error(); });
    });
  });
}

function asset(req, url) {
  var again = url.searchParams.has('again'), key = req, opts;
  if (again) { url.searchParams.delete('again'); key = url.href; opts = { cache: 'reload', credentials: 'same-origin' }; }
  var core = coreOf(url), kept = look(core, key);
  return (again ? Promise.resolve() : soon(kept)).then(function (hit) {
    return hit || (again ? null : kin(url, core).then(function (old) { if (old) keep(core, key, old); return old; }));
  }).then(function (hit) {
    if (hit) return hit;
    return net(key, opts).then(function (res) {
      if (res.status === 200 && res.type === 'basic') keep(core, key, res);
      return res;
    }, function (err) {                       // no network: a slow cache, or the copy the page asked past, is still an answer
      return Promise.race([kept, later(10000)]).then(function (hit) { if (hit) return hit; throw err; });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (req.mode === 'navigate') { e.respondWith(page(req)); return; }
  if (url.origin === self.location.origin) {
    if (/\/sw\.js$/.test(url.pathname)) return;
    if (isAudio(req, url)) { e.respondWith(audio(req, url, CORE)); return; }
    e.respondWith(asset(req, url));
    return;
  }
  if (isVoiceHost(url) && isAudio(req, url)) { e.respondWith(audio(req, url, VOICE)); return; }
  /* anything else: not ours to cache, and the browser handles it exactly as before */
});

/* The page's warm-up list: what it fetched before this worker was in charge. Same-origin
   only, GET only, and nothing already cached is fetched again. */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  /* audio is left out: a media element's own fetch is not in the HTTP cache in a form a
     second fetch can reuse, so warming it downloads every clip twice. It is cached the
     next time it is played, as all audio is. */
  var urls = d.urls.filter(function (u) {
    try { var x = new URL(u, self.location.href); return x.origin === self.location.origin && !x.searchParams.has('again') && !/\/sw\.js$/.test(x.pathname) && !/\.(mp3|wav|ogg|m4a)$/i.test(x.pathname); } catch (err) { return false; }
  }).slice(0, 400);
  var job = caches.open(CORE).then(function (c) {
    return Promise.all(urls.map(function (u) {
      var x = new URL(u, self.location.href); x.hash = '';
      var doc = x.pathname === new URL('./', self.location.href).pathname || /\/index\.html$/.test(x.pathname);
      var key = doc ? pageKey(x.href) : x.href;
      if (!doc && coreOf(x) !== CORE) return;
      return c.match(key).then(function (hit) {
        return hit || (doc ? null : kin(x, CORE).then(function (old) { return old && c.put(key, old).then(function () { return true; }); }));
      }).then(function (hit) {
        if (hit) return;
        return fetch(x.href, { credentials: 'same-origin' }).then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') return c.put(key, res);
        }).catch(function () {});
      });
    }));
  }).catch(function () {}).then(carry);
  if (e.waitUntil) e.waitUntil(job);
});
