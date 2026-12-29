#!/usr/bin/env python3
"""THE APP IN THE IPHONE'S ENGINE. Every browser on an iPhone or iPad (Chrome too) is WebKit; the test suite is Chromium. Twice in one day
(25 Dec 2026) that hid a fault: every stage game blank, and headings shrunk to 13px. This opens the app in WebKitGTK, walks the games and the
main screens, and takes a real picture of the WINDOW (never WebKit's own snapshot: that one flattens the layers and shows a clipped game whole).

  once a machine:  apt-get install -y --no-install-recommends gir1.2-webkit2-4.1 python3-gi-cairo xvfb ffmpeg
  then:            python3 -m http.server 8099 &           (in spellbound-app/)
                   xvfb-run -a -s '-screen 0 900x1200x24' dbus-run-session -- /usr/bin/python3 tools/webkit-shot.py http://127.0.0.1:8099/ <new folder> [440x763] [only,these,screens]
  (use the system python that has `gi`, e.g. /usr/bin/python3.12). About a minute and a half for all of it; look at the pictures.

What it is not: Safari itself (no touch, no address bar, no sound). A screen that is wrong here is wrong on a phone; one that is right here still
wants a look on a real one. A screen counts as BLANK when its middle holds fewer than 40 colours, and the tool then exits 1; a cut page over a
painted, moving world (the swipe cards were one) has colours enough to pass, so the pictures are for looking at."""
import os, subprocess, sys
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, GLib, WebKit2

url, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
W, H = (int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '440x763').split('x'))
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
SEED = """localStorage.setItem('sb_saas_v2',JSON.stringify({theme:'aurora',mode:'dusk',activeIdx:0,children:[{name:'Ada',age:9,ageBand:'8-10',avatar:'bizzy',theme:'aurora',coins:50,xp:400,
  lists:{default:{xp:300}},activeList:'default',missed:[],unlockedThemes:['spellbound','aurora']}]}));location.reload();'ok'"""
card = lambda k: "app.playCard('%s')" % k
nav = lambda n, more='': more + "set({nav:'%s',screen:'app'})" % n
START = "[...document.querySelectorAll('.arc-menu button,.arc-play button')].find(b=>/^start$/i.test(b.innerText.trim())).click()"
MODE = "document.querySelector('[data-act=\"hubMode\"]').click()"
world = lambda w, mode, tab: "active().unlockedThemes=THEMES.map((t)=>t.id);active().theme='%s';state.theme='%s';state.mode='%s';" % (w, w, mode) + nav('simple', "state.sTab='%s';" % tab)   # its moving ground, on the five tabs
SCREENS = [  # name, what opens it, ms until it is drawn; '-' reloads the page (an arcade game leaves its overlay behind)
    ('mockbee', nav('mockbee'), 4500), ('mockbee-stage', 'app.mbStart()', 2500), ('analogy-bee', 'app.mbQuit();' + card('mockAnalogy'), 3500), ('gym', card('gym'), 3500), ('gym-round', MODE, 3000),
    ('lore', card('lore'), 3500), ('lore-round', MODE, 2500), ('daily-bee', card('dailyBee'), 12000),
    ('analogy-atlas', nav('analogy'), 3500), ('swipe', nav('swipe'), 6000), ('today', 'app.openToday()', 3000), ('lists', 'app.openMyLists()', 3000), ('shop', 'app.openShop()', 3500), ('study', nav('vocab'), 3000), ('atlas', nav('trail'), 3500),
    ('tab-today', nav('simple', "state.sTab='today';"), 2000), ('tab-learn', nav('simple', "state.sTab='learn';"), 2000), ('tab-review', nav('simple', "state.sTab='review';"), 2000),
    ('tab-explore', nav('simple', "state.sTab='explore';"), 2000), ('tab-me', nav('simple', "state.sTab='me';"), 2000),
    *[('world-' + w, world(w, m, t), 4800) for w, m, t in (('race', 'light', 'today'), ('dino', 'light', 'today'), ('aurora', 'dusk', 'learn'), ('anime', 'light', 'today'), ('science', 'light', 'review'), ('avatar', 'light', 'explore'), ('godly', 'light', 'today'), ('spellbound', 'light', 'me'))],
    ('my-page', nav('progress'), 3000), ('medals', 'app.openMedals()', 2500), ('help', 'app.openHelp()', 2500), ('avatar-card', "app.openShop('avatars');setTimeout(()=>app.showAvCard('bumble'),900)", 3000),
    ('settings', "document.querySelectorAll('.avc-ov').forEach((e)=>e.remove());app.openSettings()", 2500), ('-', '', 4000),
    ('race', card('beeGrandPrix'), 3500), ('race-round', START, 7000), ('-', '', 4000), ('blaster', card('typeBlaster'), 3500), ('blaster-round', START, 4500), ('-', '', 4000),
    ('honeycomb', card('honeycombRun'), 4000), ('honeycomb-round', START, 4500)]
view = WebKit2.WebView.new_with_context(WebKit2.WebContext.new_ephemeral())
view.get_settings().set_property('hardware-acceleration-policy', WebKit2.HardwareAccelerationPolicy.ALWAYS)
win = Gtk.Window(type=Gtk.WindowType.POPUP); win.move(0, 0); win.set_default_size(W, H); view.set_size_request(W, H); win.add(view); win.show_all()
queue, blank = [s for s in SCREENS if not only or s[0] in only or s[0] == '-' or s[0] + '-round' in only or s[0] + '-stage' in only], []

def look(name):
    p = os.path.join(out, name + '.png'); grab = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'x11grab', '-draw_mouse', '0', '-video_size', '%dx%d' % (W, H), '-i', os.environ['DISPLAY'] + '+0,0', '-frames:v', '1']
    raw = subprocess.run(grab + ['-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout; subprocess.run(grab + [p])
    mid = raw[W * 3 * (H // 5):W * 3 * (H * 4 // 5)]; n = len({mid[i:i + 3] for i in range(0, len(mid) - 2, 3 * 7)})
    print('%-7s %-16s %d colours in the middle' % ('BLANK' if n < 40 else 'ok', name, n), flush=True)
    if n < 40: blank.append(name)

def step():
    if not queue: Gtk.main_quit(); return False
    name, js, ms = queue.pop(0)
    js = 'location.reload()' if name == '-' else "state.theme='aurora';state.mode='dusk';state.screen='app';" + js
    def ran(v, r):
        try: v.evaluate_javascript_finish(r)
        except Exception as e: print('        ' + name + ': ' + str(e)[:160], flush=True)
    view.evaluate_javascript(js + ";'x'", -1, None, None, None, ran)
    GLib.timeout_add(ms, lambda: (name != '-' and look(name), step(), False)[2]); return False

started = []
def loaded(v, e):
    if e == WebKit2.LoadEvent.FINISHED and not started:
        started.append(1); view.evaluate_javascript(SEED, -1, None, None, None, None); GLib.timeout_add(5000, step)
view.connect('load-changed', loaded); view.load_uri(url); Gtk.main()
print('blank: ' + ', '.join(blank) if blank else 'every screen drew'); sys.exit(1 if blank else 0)
