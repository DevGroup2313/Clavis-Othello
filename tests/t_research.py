"""Clavis's research window for apps that build Clavis in (platforms/desktop/research.py).
python3 -I tests/t_research.py   (no window: pywebview and the receiving app are stood in for)"""
import json, os, re, sys, threading, types
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.dont_write_bytecode = True
os.environ["no_proxy"] = os.environ["NO_PROXY"] = "127.0.0.1,localhost"
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "platforms", "desktop"))
import research  # noqa: E402

passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

# the scripts are Clavis's own, word for word
app_src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
for name in ("BAR_JS", "CAPTURE_JS"):
    m = re.search(r'^' + name + r' = r"""\n(.*?)\n"""\n', app_src, re.S | re.M)
    ok(m and m.group(1) == getattr(research, name).strip("\n"), name + " is the same as in Clavis's own app")
ok("@@" not in open(research.__file__, encoding="utf-8").read(), "the module needs no filling in (no @@ marks)")
ok("All rights reserved" in open(research.__file__, encoding="utf-8").read(), "the module keeps Clavis's copyright notice")

# the Save panel's script
js = research.capture_script("n0nce", "Oth<ello>", 'Storm "flood" \\ test')
ok('var NONCE = "n0nce", LABEL = "Storm \'flood\'   test", APP = "Othello";' in js, "the app name and label cannot break out of the script")
ok('attachShadow({mode: "closed"})' in js, "the panel is closed to the page's scripts")

# the bridge: the secret word, this computer only, nothing else from the page
got = []
class Receiver(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        got.append((self.headers.get("X-App-Key"), json.loads(self.rfile.read(int(self.headers["Content-Length"])))))
        self.send_response(200); self.send_header("Content-Length", "0"); self.end_headers()
rx = ThreadingHTTPServer(("127.0.0.1", 0), Receiver); threading.Thread(target=rx.serve_forever, daemon=True).start()
to = "http://127.0.0.1:%d/capture" % rx.server_address[1]
b = research.CaptureBridge({"to": to, "key": "app-key", "label": "Storm"}, "secret", by="a person, in Othello's research window")
ok(b.capture({"url": "https://x.com/a/status/1"}, "guess") == {"ok": False, "error": "not allowed"} and not got, "without the secret word nothing is sent")
res = b.capture({"url": "https://x.com/a/status/1", "title": "Post", "selected": "Water at the quay", "note": "eyewitness", "cookie": "x"}, "secret")
ok(res == {"ok": True} and got[0][0] == "app-key" and got[0][1]["selected"] == "Water at the quay", "what the person selected reaches the app")
ok(set(got[0][1]) == {"url", "title", "selected", "note", "label", "by", "saved_at"} and got[0][1]["by"] == "a person, in Othello's research window",
   "nothing else from the page is sent, and the post says who saved it")
far = research.CaptureBridge({"to": "https://evil.example/cap", "key": "k"}, "secret")
ok(far.capture({"url": "https://x.com/"}, "secret")["ok"] is False, "posts never go to another computer")
rx.shutdown()

# the window, with pywebview stood in for
class Events:
    def __init__(s): s.loaded = Hook()
class Hook:
    def __init__(s): s.fns = []
    def __iadd__(s, fn): s.fns.append(fn); return s
class Win:
    def __init__(s, title, url, **kw): s.title, s.url, s.kw, s.ran, s.gone, s.events = title, url, kw, [], False, Events()
    def evaluate_js(s, code): s.ran.append(code)
    def destroy(s): s.gone = True
made = []
fake = types.SimpleNamespace(create_window=lambda title, url, **kw: made.append(Win(title, url, **kw)) or made[-1])
w, br = research.open_research_window(fake, "https://x.com/search?q=flood", {"to": to, "key": "k", "app": "Othello", "label": "Storm"},
                                      title="Othello", by="a person, in Othello")
ok(w is made[0] and w.title == "Othello · research for Othello" and w.kw["js_api"] is br, "the window opens with the bridge as its only link")
w.events.loaded.fns[0]()
ok(len(w.ran) == 2 and "__clavisBar" in w.ran[0] and br._nonce in w.ran[1], "Clavis's bar and the Save panel are drawn when the page loads")
w2, _ = research.open_research_window(fake, "https://www.tiktok.com/search?q=flood", {"to": to, "key": "k"}, previous=w)
ok(w.gone and w2 is made[1], "only one research window is open at a time")
ok(research.open_research_window(fake, "file:///etc/passwd", {"to": to}) == (None, None), "only web pages are opened")
ok(research.open_research_window(fake, "https://x.com/", None) == (None, None), "a window without a Save panel is not opened here")
print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
