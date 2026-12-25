# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""Othello Social's connectors (platforms/othello/social): addresses, posts in one form, and no paid or keyed address.
python3 -I tests/t_social.py   (no network: the embed answers below stand in for the platforms')"""
import ast, importlib.util, io, os, re, sys, urllib.error, urllib.request
sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDER = os.path.join(ROOT, "platforms", "othello", "social")
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)
def load():
    spec = importlib.util.spec_from_file_location("social", os.path.join(FOLDER, "__init__.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
S = load()

# ---- one post, however its address is written
SAME = {
    ("x", "20", "https://x.com/jack/status/20", "@jack"): ["https://x.com/jack/status/20", "https://twitter.com/jack/status/20?s=20&t=abc",
        "https://mobile.twitter.com/jack/status/20", "http://www.x.com/jack/statuses/20/photo/1", "https://x.com/jack/status/20#m"],
    ("x", "20", "https://x.com/i/web/status/20", None): ["https://x.com/i/web/status/20", "https://twitter.com/i/status/20"],
    ("tiktok", "6718335390845095173", "https://www.tiktok.com/@scout2015/video/6718335390845095173", "@scout2015"): [
        "https://www.tiktok.com/@scout2015/video/6718335390845095173?is_from_webapp=1&sender_device=pc", "https://m.tiktok.com/@scout2015/video/6718335390845095173"],
    ("youtube", "jNQXAC9IVRw", "https://www.youtube.com/watch?v=jNQXAC9IVRw", None): ["https://www.youtube.com/watch?v=jNQXAC9IVRw&t=12s&list=PL1",
        "https://youtu.be/jNQXAC9IVRw?si=xyz", "https://www.youtube.com/shorts/jNQXAC9IVRw", "https://m.youtube.com/watch?app=desktop&v=jNQXAC9IVRw",
        "https://www.youtube.com/live/jNQXAC9IVRw?feature=share"],
}
wrong = [(u, p) for (plat, n, clean, who), us in SAME.items() for u in us for p in [S.post(u)]
         if (p["platform"], p["number"], p["url"], p["author"]) != (plat, n, clean, who)]
ok(not wrong, "every way to write a post's address gives one number and one clean address " + str(wrong[:2]))
def refused(u):
    try:
        S.post(u); return ""
    except S.NotAPost as e:
        return str(e)
NOT = ["https://x.com/jack", "https://x.com/search?q=flood", "https://x.com/jack/status/", "https://x.com/home", "https://www.tiktok.com/@scout2015",
       "https://www.tiktok.com/foryou", "https://www.youtube.com/", "https://www.youtube.com/@jawed", "https://www.youtube.com/watch?v=short",
       "https://www.youtube.com/results?search_query=flood", "https://paper.example/x.com/jack/status/20", "https://x.com.evil.example/jack/status/20",
       "https://notx.com/jack/status/20", "javascript:alert(1)", "", "https://[bad"]
ok(all(refused(u) for u in NOT), "a profile, a search, a front page or another site is not a post, and the reason is said")
ok("short TikTok link" in refused("https://vm.tiktok.com/ZMabc/") and "short TikTok link" in refused("https://www.tiktok.com/t/ZTabc/"),
   "a short TikTok link says what to do, and nothing is asked of TikTok to follow it")
c = S.post("https://www.youtube.com/watch?v=jNQXAC9IVRw&lc=UgxAbCdEfGh123456", "Me at the zoo - YouTube", "Great")
ok(c["part"] == "UgxAbCdEfGh123456" and c["words_are"] == "comment" and c["number"] == "jNQXAC9IVRw", "a link to one YouTube comment is that comment, not the video's words")

# ---- the form every platform shares
p = S.post("https://x.com/jack/status/20", '(3) jack on X: "just setting up my twttr" / X', "  setting up  ")
ok(set(p) == {"platform", "number", "part", "url", "author", "title", "selected", "language", "posted_at", "words_are", "embed", "learned"}
   and p["title"] == 'jack on X: "just setting up my twttr"' and p["learned"] == {"number": "address", "author": "address", "title": "page", "selected": "person"}
   and p["words_are"] is None and p["embed"] == "not asked", "one form, with how each fact was learned; nothing is asked unless asked for")
asked = []
def says(answer):
    def fetch(platform, url):
        asked.append((platform, url))
        if isinstance(answer, Exception): raise answer
        return answer
    return fetch
X = {"author_url": "https://x.com/jack", "html": '<blockquote class="twitter-tweet"><p lang="en" dir="ltr">just setting<br>up my &quot;twttr&quot; <a href="https://t.co/a">t.co/a</a></p>&mdash; jack (@jack) <a href="https://x.com/jack/status/20">March 21, 2006</a></blockquote>\n'}
p = S.post("https://x.com/i/web/status/20", "X", "", says(X))
ok(p["selected"] == 'just setting\nup my "twttr" t.co/a' and p["posted_at"] == "2006-03-21" and p["language"] == "en" and p["author"] == "@jack"
   and p["learned"]["selected"] == "embed" and p["words_are"] == "post", "X's embed gives the words, the date, the language and the author")
p = S.post("https://x.com/jack/status/20", "", "setting up my “twttr”", says(X))
ok(p["words_are"] == "post" and p["learned"]["selected"] == "person" and p["selected"] == "setting up my “twttr”", "words selected from the post itself are known to be its author's")
ok(S.post("https://x.com/jack/status/20", "", "I disagree", says(X))["words_are"] is None, "words that are not in the post are not credited to its author")
V = "https://www.tiktok.com/@a/video/6718335390845095173"
ok([S.post(V, t)["title"] for t in ("Log in | TikTok", "TikTok", "Security Check", "Log in to the harbour | TikTok")] == ["", "", "", "Log in to the harbour"]
   and "title" not in S.post(V, "Log in | TikTok")["learned"]
   and S.post("https://youtu.be/jNQXAC9IVRw", " - YouTube")["title"] == "", "a page that only asks for a sign-in gives no title")
p = S.post("https://youtu.be/jNQXAC9IVRw", "(1) Something - YouTube", "", says({"title": "Me at the zoo", "author_name": "jawed", "author_url": "https://www.youtube.com/@jawed"}))
ok((p["author"], p["title"], p["learned"]["author"]) == ("jawed", "Me at the zoo", "embed"), "YouTube's embed gives the author and the title")
p = S.post("https://www.tiktok.com/@a/video/6718335390845095173", "Dog | TikTok", "", says({"version": "1.0"}))
ok(p["author"] == "@a" and p["title"] == "Dog" and p["embed"] == "answered", "an embed answer without facts changes nothing")
for e, word in ((urllib.error.HTTPError("u", 404, "", {}, io.BytesIO()), "private"), (urllib.error.HTTPError("u", 429, "", {}, io.BytesIO()), "fewer"),
                (TimeoutError(), "did not answer"), (ValueError(), "could not be read")):
    n = len(asked); p = S.post("https://x.com/jack/status/20", "", "", says(e))
    ok(p["author"] == "@jack" and word in p["embed"] and len(asked) == n + 1, "an embed that fails (%s) is asked once, said, and the post is kept" % type(e).__name__)
ok(next(x for x in S.platforms()["platforms"] if x["id"] == "x")["problem"], "the last problem is told with the connector")

# ---- search pages are the platforms' own
for k in S.NAMES:
    u = S.search(k, "  storm & “flood” in Port‑au‑Prince ")["url"]
    ok(S.platform_of(u) == k and u.startswith("https://") and " " not in u and "&%" not in u and "%26" in u, "search on %s opens its own page: %s" % (k, u[:60]))

# ---- no paid or keyed address, ever
code = {f: open(os.path.join(FOLDER, f), encoding="utf-8").read() for f in sorted(os.listdir(FOLDER)) if f.endswith(".py")}
ALLOWED = {"publish.x.com", "x.com", "www.tiktok.com", "www.youtube.com"}
hosts = {h.lower() for t in code.values() for h in re.findall(r"https?://([\w.\-]+)", t)}
ok(hosts <= ALLOWED, "the connectors name no address but the platforms' own pages and free embeds: " + ", ".join(sorted(hosts)))
PAID = ("api.x.com", "api.twitter.com", "googleapis.com", "open.tiktokapis.com", "open-api.tiktok.com", "graph.facebook.com", "rapidapi", "apify")
KEYED = re.compile(r"api[_-]?key|client_secret|client_id|bearer|authorization|access_token|consumer_key", re.I)
ok(not any(w in t for t in code.values() for w in PAID) and not any(KEYED.search(t) for t in code.values()), "no paid service and no key of any kind")
asked.clear()
for us in SAME.values():
    S.post(us[0], "", "", says({}))
ok({u.split("/")[2] for _p, u in asked} == set(S.EMBED_HOSTS.values()) and all("key" not in u.split("?")[1].split("url=")[0] for _p, u in asked), "only the three free embed addresses are asked, without a key")
sent = []
class NoNetwork(urllib.request.HTTPSHandler):
    def https_open(self, req): sent.append(req.host); raise OSError("no network in this test")
real = urllib.request.build_opener
urllib.request.build_opener = lambda *a: real(*[x for x in a if not isinstance(x, urllib.request.HTTPSHandler)], urllib.request.ProxyHandler({}), NoNetwork())
for bad in ("https://api.x.com/2/tweets?ids=20", "https://www.googleapis.com/youtube/v3/videos?id=a", "http://publish.x.com/oembed", "https://publish.x.com@evil.example/", "https://publish.x.com:444/"):
    try:
        S.ask_embed("x", bad, "t"); ok(False, "asked " + bad)
    except ValueError: pass
ok(sent == [], "a paid, keyed or changed address is refused before anything is sent")
try: S.ask_embed("x", "https://publish.x.com/oembed?url=a", "t")
except OSError: pass
ok(sent == ["publish.x.com"], "the free address is asked, once")
S._NoOtherAddress().redirect_request() is None or ok(False, "a redirect was followed")
imports = {(n.names[0].name if isinstance(n, ast.Import) else n.module).split(".")[0] for t in code.values() for n in ast.walk(ast.parse(t)) if isinstance(n, (ast.Import, ast.ImportFrom))}
ok(imports <= set(sys.stdlib_module_names), "standard library only: " + ", ".join(sorted(imports)))

# ---- one faulty connector
real_names, S2 = None, load()
S2.NAMES = ("x", "gone", "youtube"); S2.CONNECTORS, S2.FAULTY = S2._load()
ok([x["ready"] for x in S2.platforms()["platforms"]] == [True, False, True] and S2.post("https://x.com/jack/status/20")["number"] == "20", "a faulty connector says so and the others go on")
try: S2.search("gone", "a"); ok(False, "searched with a faulty connector")
except ValueError as e: ok("faulty" in str(e), "asked to search, the faulty one says it cannot")
print(passed, "passed,", failed, "failed"); sys.exit(1 if failed else 0)
