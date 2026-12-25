"""Clavis Othello as Othello's plugin (platforms/othello/clavis_othello.py): its page, its bridge, its links, its end.
python3 -I tests/t_othello.py   (no network: only this computer is asked)"""
import json, os, re, secrets, socket, subprocess, sys, tempfile, time, urllib.error, urllib.request
sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)
OPEN = urllib.request.build_opener(urllib.request.ProxyHandler({})).open
def ask(url, data=None, **h):
    try:
        with OPEN(urllib.request.Request(url, data=None if data is None else json.dumps(data).encode(), headers=h), timeout=15) as r:
            return r.status, r.read(), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read(), dict(e.headers)
with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
key, folder = secrets.token_urlsafe(24), tempfile.mkdtemp(prefix="clavis-othello-")
cmd = [sys.executable, "-I", os.path.join(ROOT, "platforms", "othello", "clavis_othello.py"), "--plugin", "--folder", folder, "--port"]
env = {**os.environ, "CLAVIS_OTHELLO_KEY": key}
p = subprocess.Popen(cmd + [str(port)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, env=env)
try:
    ready = p.stdout.readline().decode()
    base = "http://127.0.0.1:%d" % port
    ok(ready.startswith("ready ") and base in ready and key not in ready, "it says where it is, and never its key")
    code, body, head = ask(base + "/")
    page = body.decode("utf-8")
    ok(code == 200 and "<title>Clavis Othello</title>" in page and "no-store" in head.get("Cache-Control", ""), "the page is Clavis's, under this app's name")
    ok("frame-ancestors http://127.0.0.1:*" in head.get("Content-Security-Policy", "") and key not in page, "only this computer may frame it, and the service's key is not in it")
    names = re.search(r'\["save_file".*?\]', page).group(0)
    ok("browse" not in json.loads(names) and "open_url" not in json.loads(names), "inside Othello the page cannot open another window or browser: " + names)
    ok(ask(base + "/", Host="evil.example")[0] == 403, "a request under another name is refused")
    K = {"X-Clavis-Key": key, "Content-Type": "application/json"}
    st = json.loads(ask(base + "/v1/status", **K)[1])
    ok(st["service"] == "5" and "open" in st["abilities"] and st["browse"] is False, "its status: " + ", ".join(st["abilities"]))
    ok(ask(base + "/v1/status", **{"X-Clavis-Key": "wrong"})[0] == 403, "a wrong key is refused")
    code, body, _h = ask(base + "/v1/open", {"url": "https://paper.example/a?x=1"}, **K)
    ok(code == 200 and json.loads(body)["url"] == "https://paper.example/a?x=1", "a link is checked and given back to open")
    bad = ["file:///etc/passwd", "javascript:alert(1)", "http://127.0.0.1:%d/v1/status" % port, "https://user:pw@paper.example/", "data:text/html,x"]
    ok(all(ask(base + "/v1/open", {"url": u}, **K)[0] in (400, 422) for u in bad), "a file, a script, this computer and an address with a password are refused")
    code, body, _h = ask(base + "/v1/social/platforms", {}, **K)
    ok(code == 200 and [x["id"] for x in json.loads(body)["platforms"] if x["ready"]] == ["x", "tiktok", "youtube"], "Othello Social's three connectors are there")
    ok(json.loads(ask(base + "/v1/social/search", {"platform": "x", "words": "harbour storm"}, **K)[1])["url"].startswith("https://x.com/search?q=harbour%20storm"), "a search is an address of the platform's own")
    got = json.loads(ask(base + "/v1/social/post", {"url": "https://twitter.com/a/status/7?s=1", "title": "a on X / X", "selected": "words"}, **K)[1])
    ok((got["number"], got["url"], got["author"]) == ("7", "https://x.com/a/status/7", "@a"), "a post comes back in the common form")
    code, body, _h = ask(base + "/v1/social/post", {"url": "https://x.com/a"}, **K)
    ok(code == 422 and json.loads(body)["not_a_post"] is True and "one post" in json.loads(body)["refused"], "what is not a post is refused, with the reason")
    ok(ask(base + "/v1/social/platforms", {}, **{**K, "X-Clavis-Key": "wrong"})[0] == 403 and ask(base + "/v1/social/other", {}, **K)[0] == 404, "without the key, or for anything else, there is no answer")
    pk = re.search(r'"([\w-]{43})"', page).group(1)
    B = {"X-Page-Key": pk, "Origin": base, "Content-Type": "application/json"}
    ok(json.loads(ask(base + "/bridge/app_info", [], **B)[1])["value"]["where"] == "tab", "the page's own calls work with the page's key")
    ok(ask(base + "/bridge/app_info", [], **{**B, "Origin": "https://evil.example"})[0] == 403, "another site cannot make them")
    ok(ask(base + "/bridge/open_url", ["https://a.example"], **B)[0] == 400, "a call that is not offered is refused")
    ok(json.loads(ask(base + "/bridge/web_get", ["https://evil.example/x"], **B)[1])["value"].get("error") == "not allowed", "the page can ask only the search services Clavis allows")
    q = subprocess.run(cmd + [str(port)], stdin=subprocess.DEVNULL, capture_output=True, env=env, timeout=60)
    ok(q.returncode == 3, "a second copy asked for the same address says so and ends (code %s)" % q.returncode)
    p.stdin.close()
    t = time.time(); p.wait(timeout=10)
    ok(time.time() - t < 5, "when Othello ends, it ends too")
finally:
    if p.poll() is None:
        p.kill()
print(passed, "passed,", failed, "failed"); sys.exit(1 if failed else 0)
