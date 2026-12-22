"""Clavis's news search for Othello (platforms/desktop/service.py news, search_gdelt, search_sitemaps, _get).
python3 -I tests/t_news.py   (no network: GDELT, the outlets, their robots.txt and sitemaps are stood in for)"""
import gzip, json, os, sys, threading, types, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.dont_write_bytecode = True
os.environ["no_proxy"] = os.environ["NO_PROXY"] = "127.0.0.1,localhost"
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "platforms", "desktop"))
import service  # noqa: E402

passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

now = datetime.now(timezone.utc)
day = lambda n: (now + timedelta(days=n)).strftime("%Y-%m-%d")
stamp = lambda n: (now + timedelta(days=n)).strftime("%Y-%m-%dT%H:%M:%SZ")
gstamp = lambda n: (now + timedelta(days=n)).strftime("%Y%m%dT%H%M%SZ")

# ---------------------------------------------------------------- the stand-in web
NEWS_MAP = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
<url><loc>https://news.example/world/iran-strike-three-killed</loc><news:news><news:publication><news:name>News</news:name>
<news:language>en</news:language></news:publication><news:publication_date>{stamp(-1)}</news:publication_date>
<news:title>US strike kills three Iranians, officials say</news:title></news:news></url>
<url><loc>https://news.example/world/old-iran-strike</loc><news:news><news:publication_date>{stamp(-30)}</news:publication_date>
<news:title>Iran strike kills three in earlier attack</news:title></news:news></url>
<url><loc>https://news.example/sport/cup-final</loc><news:news><news:publication_date>{stamp(-1)}</news:publication_date>
<news:title>Cup final ends in a draw</news:title></news:news></url>
</urlset>"""
CHILD_NEW = f"""<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
 xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"><url><loc>https://index.example/a/strike-iranians-killed?utm_source=x</loc>
<news:news><news:publication_date>{stamp(0)}</news:publication_date><news:title>Three Iranians killed in US strike</news:title></news:news></url></urlset>"""
INDEX = f"""<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<sitemap><loc>https://index.example/news-old.xml</loc><lastmod>{stamp(-400)}</lastmod></sitemap>
<sitemap><loc>https://index.example/news-new.xml.gz</loc><lastmod>{stamp(0)}</lastmod></sitemap></sitemapindex>"""
BOMB = """<?xml version="1.0"?><!DOCTYPE lolz [<!ENTITY lol "lol"><!ENTITY lol2 "&lol;&lol;&lol;&lol;">]>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>&lol2;</loc></url></urlset>"""
ROBOTS = {
    "news.example": "User-agent: *\nDisallow: /private/\nSitemap: https://news.example/sitemap-news.xml\nSitemap: https://news.example/sitemap.xml\n",
    "index.example": "User-agent: *\nAllow: /\nSitemap: https://index.example/news-index.xml\n",
    "plain.example": "User-agent: *\nAllow: /\nSitemap: https://plain.example/sitemap.xml\n",
    "html.example": "User-agent: *\nSitemap: https://html.example/news-sitemap.xml\n",
    "bomb.example": "User-agent: *\nSitemap: https://bomb.example/news.xml\n",
    "sneaky.example": "User-agent: *\nSitemap: http://127.0.0.1:8080/news-admin.xml\n",
    "closed.example": "User-agent: *\nDisallow: /news\nSitemap: https://closed.example/news.xml\n",
    "zip.example": "User-agent: *\nSitemap: https://zip.example/news.xml.gz\n",
}
FILES = {
    "https://news.example/sitemap-news.xml": NEWS_MAP.encode(),
    "https://index.example/news-index.xml": INDEX.encode(),
    "https://index.example/news-new.xml.gz": gzip.compress(CHILD_NEW.encode()),
    "https://index.example/news-old.xml": b"<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'/>",
    "https://html.example/news-sitemap.xml": b"<!DOCTYPE html><html><body>Please accept cookies</body></html>",
    "https://bomb.example/news.xml": BOMB.encode(),
    "https://closed.example/news.xml": NEWS_MAP.encode(),
    "https://zip.example/news.xml.gz": gzip.compress(b"<urlset>" + b" " * 40_000_000 + b"</urlset>"),
}
GDELT = {"articles": [
    {"url": "https://www.bbc.co.uk/news/world-1", "title": "US strike kills three Iranians", "domain": "bbc.co.uk", "seendate": gstamp(-1), "language": "English"},
    {"url": "https://wire.example/story/iran-strike?utm_source=gdelt", "title": "Iran says three killed in US strike", "domain": "wire.example", "seendate": gstamp(-1), "language": "English"},
    {"url": "https://wire.example/story/iran-strike", "title": "Iran says three killed in US strike", "domain": "wire.example", "seendate": gstamp(-1), "language": "English"},
    {"url": "https://news.example/world/iran-strike-three-killed", "title": "US strike kills three Iranians, officials say", "domain": "news.example", "seendate": gstamp(-1)},
    {"url": "https://local.example/n/1", "title": "", "domain": "local.example"},
]}
WIKI_DAY = now + timedelta(days=-1)
WIKI_TITLE = f"Portal:Current_events/{WIKI_DAY.year}_{WIKI_DAY.strftime('%B')}_{WIKI_DAY.day}"
WIKITEXT = """{{Current events header|year=2026}}
*[[2026 Iran–United States strikes]]
**United States strike near the Iraqi border
***A [[United States]] strike kills three [[Iran]]ian nationals near the border, officials say. [https://wire2.example/iran-three-killed (Wire Two)] [https://paper.example/world/strike (''The Paper'')]
*[[Sport]]
**A cup final ends in a draw. [https://sport.example/final (Sport Daily)]
"""
wiki = {"status": None}
asked, gdelt_params, gdelt_answer = [], [], {"body": json.dumps(GDELT).encode()}

class Resp:
    def __init__(s, body, ctype="text/plain", url=None):
        s.body, s.status, s._url = body, 200, url
        s.headers = types.SimpleNamespace(get=lambda k, d=None: ctype if k == "Content-Type" else d, get_content_charset=lambda: "utf-8")
    def geturl(s): return s._url

def fake_open(url, accept, limit):          # robots.txt goes through _open
    asked.append(url)
    host = urllib.parse.urlsplit(url).hostname
    if url.endswith("/robots.txt") and host in ROBOTS:
        r = Resp(ROBOTS[host].encode()); return r, r.body
    raise urllib.error.HTTPError(url, 404, "Not Found", {}, None)

def fake_get(url, accept, headers=None, limit=3_000_000):   # searches and sitemaps go through _get
    asked.append(url)
    if url.startswith("https://api.gdeltproject.org/"):
        gdelt_params.append(dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query)))
        return gdelt_answer["body"]
    if url.startswith("https://en.wikipedia.org/w/api.php?"):
        if wiki["status"]:
            raise urllib.error.HTTPError(url, wiki["status"], "Too Many Requests", {}, None)
        p = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query))
        assert p["action"] == "parse" and p["prop"] == "wikitext" and p["format"] == "json" and p["formatversion"] == "2", p
        if p["page"] == WIKI_TITLE:
            return json.dumps({"parse": {"title": WIKI_TITLE.replace("_", " "), "pageid": 1, "wikitext": WIKITEXT}}).encode()
        return json.dumps({"error": {"code": "missingtitle", "info": "The page you specified doesn't exist."}}).encode()
    if url in FILES:
        return FILES[url]
    raise urllib.error.HTTPError(url, 404, "Not Found", {}, None)

def fake_check(url):
    u = urllib.parse.urlsplit(url)
    if u.scheme not in ("http", "https") or u.hostname in ("127.0.0.1", "localhost"):
        raise service.Refused("addresses on this computer or the local network are not read")
    return u

real_get, real_check = service._get, service.check_address
service._open, service._get, service.check_address = fake_open, fake_get, fake_check
service.SAME_SITE_GAP, service.HOST_GAP = 0, {}

# ---------------------------------------------------------------- dates and the honest name
ok(service._when("2026-12-21") == datetime(2026, 12, 21, tzinfo=timezone.utc), "a bare day starts at midnight")
ok(service._when("2026-12-21", end_of_day=True) == datetime(2026, 12, 21, 23, 59, 59, tzinfo=timezone.utc), "a bare end day runs to the end of that day")
ok(service._when("2026-12-21T13:27:25Z") == datetime(2026, 12, 21, 13, 27, 25, tzinfo=timezone.utc), "a time with Z is read as UTC")
ok(service._when("2026-12-21T15:27:25+02:00") == datetime(2026, 12, 21, 13, 27, 25, tzinfo=timezone.utc), "a time with an offset becomes UTC")
ok(service._when("soon") is None and service._when("") is None, "a date that is not a date is left out")
ua = service.user_agent()
ok("https://github.com/DevGroup2313/Clavis-Othello" in ua and "@" not in ua, "Clavis names itself with a contact address (a web page, never an e-mail)")

# ---------------------------------------------------------------- GDELT
res = service.search_gdelt("US strike Iran", 20, day(-2), day(0), "english")
p = gdelt_params[-1]
ok(p["mode"] == "artlist" and p["format"] == "json" and p["maxrecords"] == "20", "GDELT is asked for a list of articles as JSON")
ok(p["query"] == "US strike Iran sourcelang:english", "the language is asked for with GDELT's sourcelang:")
ok(p["startdatetime"] == (now - timedelta(days=2)).strftime("%Y%m%d") + "000000", "the window starts at the start of the first day")
ok(p["enddatetime"] <= datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S"), "the window never ends in the future")
ok(res[1]["date"] and res[1]["date"].endswith("Z") and res[1]["date_is"] == "first seen by GDELT", "GDELT's date is said to be when GDELT first saw it")
service.search_gdelt("US strike Iran", 900)
ok(gdelt_params[-1]["maxrecords"] == "250" and "startdatetime" not in gdelt_params[-1], "at most 250 records; no window means GDELT's own")
try:
    service.search_gdelt("old news", 10, "2025-01-01", "2025-02-01"); ok(False, "a window older than three months is refused")
except service.SearchProblem as e:
    ok("three months" in str(e), "a window older than three months is refused, and says why")
service.search_gdelt("x y", 10, (now - timedelta(days=400)).strftime("%Y-%m-%d"), day(0))
ok(gdelt_params[-1]["startdatetime"] >= (now - timedelta(days=90)).strftime("%Y%m%d"), "a window reaching past three months is narrowed")
gdelt_answer["body"] = b"Your search contained a keyword that was too short.\n"
try:
    service.search_gdelt("US", 10); ok(False, "GDELT's sentence instead of JSON is reported")
except service.SearchProblem as e:
    ok("too short" in str(e), "GDELT's sentence instead of JSON is reported as it is")
gdelt_answer["body"] = json.dumps(GDELT).encode()

# ---------------------------------------------------------------- outlets' own news sitemaps
found, probs = service.search_sitemaps("US strike kills three Iranians", ["news.example", "index.example", "plain.example",
                                        "html.example", "bomb.example", "sneaky.example", "closed.example", "zip.example"], 10, day(-3), day(0))
urls = [r["url"] for r in found]
ok("https://news.example/world/iran-strike-three-killed" in urls, "a matching headline in an outlet's news sitemap is found")
ok("https://news.example/sport/cup-final" not in urls, "a headline about something else is left out")
ok("https://news.example/world/old-iran-strike" not in urls, "a matching headline from outside the window is left out")
ok(any(u.startswith("https://index.example/a/strike-iranians-killed") for u in urls), "a sitemap index leads to its newest news sitemap, even gzipped")
ok("https://index.example/news-old.xml" not in asked, "older sitemaps in an index are not read")
ok(probs.get("plain.example") == "no news sitemap is listed in its robots.txt", "an outlet without a news sitemap is reported, and no address is guessed")
ok("https://plain.example/sitemap.xml" not in asked, "an ordinary sitemap is not read")
ok("web page" in probs.get("html.example", ""), "a cookie page instead of a sitemap is reported (the old feed error, here explained)")
ok("not a plain sitemap" in probs.get("bomb.example", ""), "a sitemap carrying a DTD (entity tricks) is refused unread")
ok("local network" in probs.get("sneaky.example", "") and not any("127.0.0.1" in u for u in asked), "a sitemap address on this computer is never followed")
ok("too large" in probs.get("zip.example", ""), "a small gzip that unpacks to a huge file is stopped part way")
ok("https://closed.example/news.xml" not in asked and not any("closed.example" in u for u in urls), "a sitemap that robots.txt closes is not read")
item = next(r for r in found if r["site"] == "news.example")
ok(item["date_is"] == "published, by the outlet's news sitemap" and item["source"] == "news sitemap", "each find says where its date comes from")

# ---------------------------------------------------------------- Wikipedia's Current events pages
ok(service._wiki_plain("A [[United States]] strike kills three [[Iran]]ian nationals [https://x.example/a (Wire)]")
   == "A United States strike kills three Iranian nationals", "Wikipedia's markup becomes plain words")
asked.clear()
wk = service.search_wiki_current_events("US strike kills three Iranians", day(-3), day(0), 10)
days_asked = [u for u in asked if "wikipedia.org" in u]
ok(len(days_asked) == 4, "one Current events page is asked for each day of the window")
ok([r["url"] for r in wk] == ["https://wire2.example/iran-three-killed", "https://paper.example/world/strike"],
   "an item that matches gives the outlets it names; an item about something else gives none")
ok(wk[1]["outlet"] == "The Paper" and wk[0]["date"] == WIKI_DAY.strftime("%Y-%m-%d") and wk[0]["listed_at"].endswith(urllib.parse.quote(WIKI_TITLE)),
   "each find keeps the outlet's name, the day and the Wikipedia page that lists it")
asked.clear()
service.search_wiki_current_events("three Iranians killed", day(-3), day(0), 10)
ok(not [u for u in asked if "wikipedia.org" in u], "a day already asked for is not asked for again within 15 minutes")
service._wiki_days.clear()
asked.clear()
service.search_wiki_current_events("x y z", day(-30), day(0), 10)
ok(len([u for u in asked if "wikipedia.org" in u]) == 7, "at most seven days are asked for")
ok(service.search_wiki_current_events("x", None, None, 10) == [], "without a window, Wikipedia's pages are not asked for")

# ---------------------------------------------------------------- news(): all together
asked.clear()
service._wiki_days.clear()
got = service.news("US strike kills three Iranians", ["news.example", "index.example"], day(-3), day(0), "english", 10,
                   exclude=["www.bbc.co.uk"])
sites = [r["site"] for r in got["results"]]
ok("bbc.co.uk" not in sites, "outlets already in the event are left out")
ok(sites.count("wire.example") == 1, "the same article twice (once with tracking words) is kept once")
ok(sites.count("news.example") == 1, "an article found by GDELT and by the sitemap is kept once")
ok("index.example" in sites, "the sitemap adds an article GDELT did not have")
ok(all(r["title"] for r in got["results"]), "a result without a headline is left out")
ok({"wire2.example", "paper.example"} <= set(sites), "Wikipedia's Current events adds the outlets it names")
ok(got["searched"] == ["gdelt", "wikipedia current events", "sitemap news.example", "sitemap index.example"] and got["problems"] == {},
   "the answer says what was searched")
wiki["status"] = 429
service._wiki_days.clear()
got = service.news("US strike kills three Iranians", ["news.example"], day(-3), day(0))
ok(got["problems"].get("wikipedia current events", "").startswith("HTTP 429") and got["results"], "when Wikipedia is busy, it is said, and the others still answer")
wiki["status"] = None
try:
    service.news("   "); ok(False, "an empty search is refused")
except service.Refused:
    ok(True, "an empty search is refused")
gdelt_answer["body"] = b"Please limit requests to one every 5 seconds"
got = service.news("US strike kills three Iranians", ["news.example"], day(-3), day(0))
ok("limit requests" in got["problems"].get("gdelt", "") and got["results"], "when GDELT refuses, the sitemaps still answer and the refusal is shown")
gdelt_answer["body"] = json.dumps(GDELT).encode()

# ---------------------------------------------------------------- the polite GET: waits out 429 once, as the indexes ask
service._get, service.check_address = real_get, real_check
class E:
    def __init__(s, h): s.headers = h
ok(service._retry_after(E({"Retry-After": "12"})) == 12.0, "Retry-After is honoured")
ok(service._retry_after(E({})) == 6.0 and service._retry_after(E({"Retry-After": "Wed, 21 Oct"})) == 6.0, "without a usable Retry-After, at least five seconds")
ok(service._retry_after(E({"Retry-After": "1"})) == 5.0 and service._retry_after(E({"Retry-After": "999"})) == 30.0, "the wait stays between 5 and 30 seconds")
hits = []
class Busy(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        hits.append(self.headers.get("User-Agent"))
        if self.path == "/once" and len([h for h in hits]) == 1 or self.path == "/always":
            self.send_response(429); self.send_header("Retry-After", "7"); self.send_header("Content-Length", "0"); self.end_headers(); return
        body = b'{"ok": true}'
        self.send_response(200); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
srv = ThreadingHTTPServer(("127.0.0.1", 0), Busy); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = "http://127.0.0.1:%d" % srv.server_address[1]
waits = []
service._retry_after = lambda e: waits.append(e.headers.get("Retry-After")) or 0.01
ok(service._get_json(base + "/once") == {"ok": True} and len(hits) == 2 and waits == ["7"], "a 429 is waited out once, then asked again")
ok(hits[0].startswith(service.STATE["agent"]), "every request carries Clavis's honest name")
try:
    service._get(base + "/always", "application/json"); ok(False, "a second 429 is given up on")
except urllib.error.HTTPError as e:
    ok(e.code == 429 and len(hits) == 4, "a second 429 is given up on (no hammering)")
srv.shutdown()

# ---------------------------------------------------------------- the endpoint
service._get, service.check_address = fake_get, fake_check
info = service.start(None, agent="Clavis/test", port=0)
plain = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(path, body=None):
    req = urllib.request.Request(info["url"] + path, data=None if body is None else json.dumps(body).encode(),
                                 headers={"X-Clavis-Key": info["key"]}, method="GET" if body is None else "POST")
    try:
        with plain.open(req, timeout=20) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")
code, st = call("/v1/status")
ok(code == 200 and "news" in st["abilities"] and int(st["service"]) >= 2, "the status lists the news search (service 2 or later)")
code, body = call("/v1/news", {"q": "US strike kills three Iranians", "from": day(-3), "to": day(0), "sites": ["news.example"],
                               "exclude": ["bbc.co.uk"], "max": 5})
ok(code == 200 and body["results"] and all(r["site"] != "bbc.co.uk" for r in body["results"]), "POST /v1/news answers")
ok(call("/v1/news", {"q": ""})[0] == 422, "an empty news search is refused")
service.stop()
print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
