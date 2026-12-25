"""Clavis's local service (platforms/desktop/service.py) and the research window's Save panel (app.py CaptureBridge).
python3 -I tests/t_service.py   (no network: pages, robots.txt and the receiving app are stood in for)"""
import json, os, re, sys, threading, types, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "platforms", "desktop"))
import service  # noqa: E402

passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

PAGE = """<!DOCTYPE html><html lang="en-GB"><head><title>Storm floods harbour | Gazette</title>
<meta property="og:site_name" content="Harbour Gazette"><meta property="article:published_time" content="2026-12-20T08:00:00Z">
<link rel="canonical" href="/news/storm-floods-harbour">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"NewsArticle","headline":"Storm floods Portsmouth harbour",
"datePublished":"2026-12-20T08:00:00Z","author":[{"@type":"Person","name":"Jo Reporter"}],"publisher":{"@type":"Organization","name":"Harbour Gazette"}}</script>
</head><body><header><nav><a href="/">Home</a> <a href="/sport">Sport</a></nav></header>
<div class="cookie-banner"><p>We use cookies to improve this site and you can choose which ones we use here today.</p></div>
<main><article><h1>Storm floods Portsmouth harbour</h1>
<p>The storm flooded Portsmouth harbour on Friday morning, the city council said in a statement published at 7am.</p>
<p>About 300 homes were affected, according to the <a href="https://www.portsmouth.gov.uk/statement">council's statement</a>, and two shelters opened.</p>
<blockquote>"We have never seen water this high," said the harbour master, who asked residents to stay away from the quay.</blockquote>
<p>The Environment Agency issued a severe flood warning for the area, its <a href="https://flood-warning-information.service.gov.uk/">warning service</a> shows.</p>
<div class="related-links"><p>Read more: ten things to know about storms and why they keep on happening every winter.</p></div>
</article></main><aside><p>Most read: a very long list of unrelated stories that should not be counted as the article.</p></aside>
<footer><p>Copyright Harbour Gazette. All rights reserved. Contact us. Terms and conditions apply.</p></footer></body></html>"""

r = service.extract(PAGE, "https://gazette.example/news/storm")
ok(r["title"] == "Storm floods Portsmouth harbour", "the headline comes from the article's own description")
ok(r["published"] == "2026-12-20T08:00:00Z" and r["authors"] == ["Jo Reporter"] and r["site"] == "Harbour Gazette", "date, author and site are read")
ok(r["canonical"] == "https://gazette.example/news/storm-floods-harbour", "the canonical address is made whole")
ok("300 homes" in r["text"] and "harbour master" in r["text"] and r["text"].startswith("## Storm floods"), "the article's own paragraphs and quote are kept")
ok("cookies" not in r["text"] and "Most read" not in r["text"] and "Copyright" not in r["text"] and "ten things" not in r["text"],
   "cookie banners, side lists, related links and footers are left out")
outside = [l["url"] for l in r["links"] if l["outside"]]
ok(outside == ["https://www.portsmouth.gov.uk/statement", "https://flood-warning-information.service.gov.uk/"], "the sources it cites are listed")
ok(r["language"] == "en-GB" and r["note"] is None, "the language is read and the page has enough text")
thin = service.extract("<html><head><title>Subscribe</title></head><body><p>Subscribe to read.</p></body></html>", "https://x.example/a")
ok(thin["note"] and "subscription" in thin["note"], "a page with almost no text says why")

try:
    service.check_address("http://127.0.0.1:8080/admin"); ok(False, "this computer is refused")
except service.Refused:
    ok(True, "this computer is refused")
for bad in ("file:///etc/passwd", "https://user:pw@example.org/", "ftp://example.org/x"):
    try:
        service.check_address(bad); ok(False, "refused: " + bad)
    except service.Refused:
        ok(True, "refused: " + bad)

# robots.txt is honoured (the site is stood in for)
class Resp:
    def __init__(s, body, ctype="text/html; charset=utf-8", url=None, status=200):
        s.body, s.status, s._url = body.encode(), status, url
        s.headers = types.SimpleNamespace(get=lambda k, d=None: ctype if k == "Content-Type" else d, get_content_charset=lambda: "utf-8")
    def geturl(s): return s._url
    def read(s, n): return s.body[:n]
    def __enter__(s): return s
    def __exit__(s, *a): return False
asked = []
def fake_open(url, accept, limit):
    asked.append(url)
    if url.endswith("/robots.txt"):
        r = Resp("User-agent: *\nDisallow: /private/\n", "text/plain"); return r, r.body
    r = Resp(PAGE, url=url); return r, r.body
service._open = fake_open
real_check = service.check_address
service.check_address = lambda url: urllib.parse.urlsplit(url)
service.SAME_SITE_GAP = 0
import urllib.parse  # noqa: E402
got = service.read_page("https://gazette.example/news/storm")
ok(got["robots"] == "allowed" and got["status"] == 200 and "300 homes" in got["text"], "an allowed page is read")
try:
    service.read_page("https://gazette.example/private/notes"); ok(False, "a page robots.txt closes is refused")
except service.Refused as e:
    ok("robots.txt" in str(e), "a page robots.txt closes is refused")
ok(sum(1 for u in asked if u.endswith("robots.txt")) == 1, "robots.txt is asked once per site and remembered")
def pdf_open(url, accept, limit):
    if url.endswith("/robots.txt"):
        r = Resp("", "text/plain"); return r, r.body
    r = Resp("%PDF-1.4", "application/pdf", url=url); return r, r.body
service._open = pdf_open
try:
    service.read_page("https://files.example/report.pdf"); ok(False, "a file that is not a web page is refused")
except service.Refused as e:
    ok("not a web page" in str(e), "a file that is not a web page is refused")

# a redirect to this computer is refused before it is followed
service.check_address = real_check
try:
    service._CheckedRedirects().redirect_request(None, None, 302, "Found", {}, "http://127.0.0.1:8080/admin")
    ok(False, "a redirect to this computer is refused before it is followed")
except service.Refused:
    ok(True, "a redirect to this computer is refused before it is followed")

# the server: the key, the address and the Origin
opened = []
info = service.start(None, agent="Clavis/test", browse=lambda url, cap: opened.append((url, cap)) or True, port=0)
plain = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(path, body=None, key=info["key"], extra=None):
    req = urllib.request.Request(info["url"] + path, data=None if body is None else json.dumps(body).encode(),
                                 headers={"X-Clavis-Key": key, **(extra or {})}, method="GET" if body is None else "POST")
    try:
        with plain.open(req, timeout=10) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")
ok(call("/v1/status")[0] == 200 and call("/v1/status")[1]["abilities"] == ["search", "news", "read", "browse", "open"], "the status answers with the key")
ok(call("/v1/status", key="wrong")[0] == 403, "a wrong key is refused")
ok(call("/v1/status", extra={"Origin": "https://evil.example"})[0] == 403, "a web page (it sends an Origin) is refused")
ok(call("/v1/read", {"url": "http://127.0.0.1/"})[0] in (200, 422), "reading answers")
code, body = call("/v1/browse", {"url": "https://x.com/search?q=flood", "capture": {"to": "https://evil.example/", "key": "k"}})
ok(code == 422 and not opened, "saved posts may only go to an app on this computer")
code, body = call("/v1/browse", {"url": "https://x.com/search?q=flood", "capture": {"to": "http://127.0.0.1:9/cap", "key": "k", "label": "Storm"}})
ok(code == 200 and opened[-1][0] == "https://x.com/search?q=flood", "a research window is asked for")
service.stop()

# the research window's Save panel: the secret word, and the post reaching the app
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "146" if m.group(1) == "PASS" else "clavis" if m.group(1) == "FILE" else "Clavis", src)
app = types.ModuleType("clavisapp"); app.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), app.__dict__)
got = []
class Receiver(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        got.append((self.headers.get("X-App-Key"), json.loads(self.rfile.read(int(self.headers["Content-Length"])))))
        self.send_response(200); self.send_header("Content-Length", "0"); self.end_headers()
rx = ThreadingHTTPServer(("127.0.0.1", 0), Receiver); threading.Thread(target=rx.serve_forever, daemon=True).start()
bridge = app.CaptureBridge({"to": "http://127.0.0.1:%d/capture" % rx.server_address[1], "key": "app-key", "label": "Storm"}, "secret-word")
ok(bridge.capture({"url": "https://x.com/a/status/1"}, "guess") == {"ok": False, "error": "not allowed"} and not got,
   "a page script without the secret word cannot send anything")
res = bridge.capture({"url": "https://x.com/a/status/1", "title": "Post", "selected": "Water at the quay", "note": "eyewitness"}, "secret-word")
ok(res == {"ok": True} and got[0][0] == "app-key" and got[0][1]["selected"] == "Water at the quay" and got[0][1]["by"] == "a person, in Clavis",
   "what the person selected, with their note, reaches the app")
ok(set(got[0][1]) == {"url", "title", "selected", "note", "label", "by", "saved_at"}, "nothing else from the page is sent")
ok('attachShadow({mode: "closed"})' in app.CAPTURE_JS and "__NONCE__" in app.CAPTURE_JS, "the panel is closed to the page's scripts")
rx.shutdown()
print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
