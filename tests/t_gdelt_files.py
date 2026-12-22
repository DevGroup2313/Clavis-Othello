"""GDELT's 15-minute files, kept by Clavis for Othello (platforms/desktop/service.py GdeltFiles, parse_gkg, news).
python3 -I tests/t_gdelt_files.py   (no network: GDELT's file list and files are stood in for)"""
import hashlib, io, json, os, shutil, sys, tempfile, urllib.error, urllib.request, zipfile
from datetime import datetime, timedelta, timezone
sys.dont_write_bytecode = True
os.environ["no_proxy"] = os.environ["NO_PROXY"] = "127.0.0.1,localhost"
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "platforms", "desktop"))
import service  # noqa: E402

passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

now = datetime.now(timezone.utc).replace(second=0, microsecond=0)
quarter = now - timedelta(minutes=now.minute % 15)
stamp = lambda d: d.strftime("%Y%m%d%H%M%S")

def row(d, site, url, title, lang=None, persons="", orgs="", places=""):
    cols = [""] * 27
    cols[0], cols[1], cols[2], cols[3], cols[4] = "x-1", stamp(d), "1", site, url
    cols[11], cols[13] = persons, orgs
    cols[9] = ";".join(f"1#{p}#XX#XX#0#0#XX" for p in places.split(";") if p)
    cols[25] = f"srclc:{lang};eng:GT-{lang.upper()} 1.0" if lang else ""
    cols[26] = f"<PAGE_LINKS></PAGE_LINKS><PAGE_TITLE>{title}</PAGE_TITLE>" if title is not None else "<PAGE_LINKS></PAGE_LINKS>"
    return "\t".join(cols)

def gkg_zip(lines, name="x.gkg.csv"):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(name, "\n".join(lines) + "\n")
    return buf.getvalue()

T0, T1, T2 = quarter, quarter - timedelta(minutes=15), quarter - timedelta(minutes=30)
FILES = {
    stamp(T0): gkg_zip([row(T0, "wire.example", "https://wire.example/world/strike-iran", "US strike kills three Iranians, officials say"),
                        row(T0, "paper.example", "https://paper.example/sport/final", "Cup final ends in a draw"),
                        row(T0, "notitle.example", "https://notitle.example/a", None),
                        row(T0, "ftp.example", "ftp://ftp.example/file", "Strike kills three Iranians"),
                        "short\trow"]),
    stamp(T1): gkg_zip([row(T1, "times.example", "https://times.example/a?x=1", "Three Iranians killed in US strike &amp; more"),
                        row(T1, "wire.example", "https://wire.example/world/strike-iran", "US strike kills three Iranians, officials say")]),
    # T2 is "missing": GDELT sometimes skips a quarter hour
}
asked = []
latest = {"stamp": stamp(T0)}
def fake_get(url, accept, headers=None, limit=3_000_000):
    asked.append(url)
    if url.endswith("/lastupdate.txt"):
        data = FILES[latest["stamp"]]
        return (f"100 aaa {service.GDELT_FILES}{latest['stamp']}.export.CSV.zip\n"
                f"{len(data)} {hashlib.md5(data).hexdigest()} {service.GDELT_FILES}{latest['stamp']}.gkg.csv.zip\n").encode()
    name = url.rsplit("/", 1)[-1].split(".", 1)[0]
    if url.endswith(".gkg.csv.zip") and name in FILES:
        return FILES[name]
    raise urllib.error.HTTPError(url, 404, "Not Found", {}, None)
service._get = fake_get
service.SAME_SITE_GAP, service.HOST_GAP = 0, {}

# ---------------------------------------------------------------- reading one file
rows = service.parse_gkg(FILES[stamp(T0)])
ok([r[0] for r in rows] == ["https://wire.example/world/strike-iran", "https://paper.example/sport/final"],
   "articles with a web address and a title are kept; rows without a title, other addresses and broken rows are left out")
ok(rows[0][1] == "wire.example" and rows[0][3] == T0.strftime("%Y-%m-%dT%H:%M:%SZ"), "the outlet and GDELT's time are kept")
ok(service.parse_gkg(FILES[stamp(T1)])[0][2] == "Three Iranians killed in US strike & more", "titles are unescaped (&amp; becomes &)")
ok(len(rows[0]) == 7 and rows[0][5] == "eng", "only the address, outlet, title, time, words, language and names are kept: no article text")
for bad, why in ((b"not a zip", "not a zip file"), (gkg_zip(["a"], name="one.csv")[:-30], "not a zip file")):
    try:
        service.parse_gkg(bad); ok(False, "a broken file is refused: " + why)
    except service.SearchProblem as e:
        ok(why in str(e), "a broken file is refused: " + why)
two = io.BytesIO()
with zipfile.ZipFile(two, "w") as z:
    z.writestr("a.csv", "x"); z.writestr("b.csv", "y")
try:
    service.parse_gkg(two.getvalue()); ok(False, "a zip with more than one table is refused")
except service.SearchProblem:
    ok(True, "a zip with more than one table is refused")
big = io.BytesIO()
with zipfile.ZipFile(big, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("big.csv", ("a\t" * 10 + "\n") * 15_000_000)
old_max = service.GDELT_MAX_TEXT
service.GDELT_MAX_TEXT = 50_000_000
try:
    service.parse_gkg(big.getvalue()); ok(False, "a file that unpacks to far more than expected is refused")
except service.SearchProblem as e:
    ok("expected" in str(e), "a small file that unpacks to far more than expected is refused")
service.GDELT_MAX_TEXT = old_max

# ---------------------------------------------------------------- the index
folder = tempfile.mkdtemp()
try:
    files = service.GdeltFiles(os.path.join(folder, "gdelt"), keep_days=4, backfill_hours=1)
    ok(files.latest() == (stamp(T0), len(FILES[stamp(T0)]), hashlib.md5(FILES[stamp(T0)]).hexdigest()), "GDELT's list of new files is read")
    asked.clear()
    got = files.step()
    gkg_asked = [u.rsplit("/", 1)[-1] for u in asked if u.endswith(".gkg.csv.zip")]
    ok(gkg_asked == [f"{stamp(T0)}.gkg.csv.zip", f"{stamp(T1)}.gkg.csv.zip", f"{stamp(T2)}.gkg.csv.zip",
                     f"{stamp(T2 - timedelta(minutes=15))}.gkg.csv.zip"] and got == 4,
       "the newest file first, then back-filling one hour, newest first, one file at a time")
    st = files.status()
    ok(st["articles"] == 3 and st["files"] == 2 and st["credit"].startswith("The GDELT Project"), "the same article in two files is kept once; GDELT is credited")
    asked.clear()
    files.step()
    ok(not [u for u in asked if u.endswith(".gkg.csv.zip")], "files already kept, or just found missing, are not asked for again")
    hits = files.search("US strike kills three Iranians", None, None, 10)
    ok([h["url"] for h in hits] == ["https://wire.example/world/strike-iran", "https://times.example/a?x=1"],
       "a search finds the matching titles, best match first; the cup final is left out")
    ok(hits[0]["source"] == "gdelt files" and hits[0]["date_is"] == "first seen by GDELT" and hits[0]["credit"] == service.GDELT_CREDIT,
       "each find says where it came from and credits GDELT")
    ok(files.search("strike Iranians", (now + timedelta(days=2)).strftime("%Y-%m-%d"), None, 10) == [], "the time window is honoured")
    ok(files.search("strike final", None, None, 10) == [], "a two-word search needs both words (one shared word is not enough)")
    with files._db() as db:
        db.executemany("INSERT INTO articles (url, site, title, seen, words) VALUES (?, ?, ?, ?, ?)", [
            (f"https://local{i}.example/a", f"local{i}.example", "US strike kills three Iranians, officials say",
             now.strftime("%Y-%m-%dT%H:%M:%SZ"), " ".join(sorted(service._words("US strike kills three Iranians, officials say")))) for i in range(3)])
    hits = files.search("US strike kills three Iranians", None, None, 10)
    ok([h["site"] for h in hits[:2]] == ["wire.example", "times.example"] and hits[0]["same_headline_elsewhere"] == 3
       and hits[1]["same_headline_elsewhere"] == 0, "each distinct headline comes first, copies after, and the copies are counted")
    # a file that does not match GDELT's checksum is refused and nothing from it is kept
    FILES[stamp(T0 + timedelta(minutes=15))] = gkg_zip([row(T0, "bad.example", "https://bad.example/x", "Strike kills three Iranians")])
    latest["stamp"] = stamp(T0 + timedelta(minutes=15))
    real = FILES[latest["stamp"]]
    def wrong_md5(url, accept, headers=None, limit=3_000_000):
        if url.endswith("/lastupdate.txt"):
            return f"{len(real)} {'0' * 32} {service.GDELT_FILES}{latest['stamp']}.gkg.csv.zip\n".encode()
        return fake_get(url, accept, headers, limit)
    service._get = wrong_md5
    try:
        files.step(); ok(False, "a file that does not match GDELT's checksum is refused")
    except service.SearchProblem as e:
        ok("checksum" in str(e) and not files.search("bad example strike", None, None, 5), "a file that does not match GDELT's checksum is refused, and nothing from it is kept")
    service._get = fake_get
    latest["stamp"] = stamp(T0)
    # old articles are removed after keep_days
    with files._db() as db:
        db.execute("INSERT INTO articles (url, site, title, seen, words) VALUES ('https://old.example/a', 'old.example', 'Old strike story', '2020-01-01T00:00:00Z', 'old story strike')")
    files.prune()
    ok(files.coverage()[0] > "2021", "articles older than the days kept are removed")

    # ---------------------------------------------------------------- news in other languages (GDELT's translated files)
    TR = {stamp(T0): gkg_zip([
        row(T0, "diario.example", "https://diario.example/mundo/ataque", "Ataque de EE.UU. mata a tres iraníes", lang="spa",
            persons="", orgs="united states military", places="Iran;Iraq;Washington, District of Columbia, United States"),
        row(T0, "zeitung.example", "https://zeitung.example/sport/finale", "Pokalfinale endet unentschieden", lang="deu",
            places="Berlin, Berlin, Germany"),
        row(T0, "gazeta.example", "https://gazeta.example/a", "Удар США: погибли трое иранцев", lang="rus",
            orgs="", places="Iran")])}
    trn_asked = []
    def get_all(url, accept, headers=None, limit=3_000_000):
        if url.endswith("/lastupdate-translation.txt"):
            d = TR[stamp(T0)]
            return f"{len(d)} {hashlib.md5(d).hexdigest()} {service.GDELT_FILES}{stamp(T0)}.translation.gkg.csv.zip\n".encode()
        if url.endswith(".translation.gkg.csv.zip"):
            trn_asked.append(url)
            name = url.rsplit("/", 1)[-1][:14]
            if name in TR:
                return TR[name]
            raise urllib.error.HTTPError(url, 404, "Not Found", {}, None)
        return fake_get(url, accept, headers, limit)
    service._get = get_all
    tr_rows = service.parse_gkg(TR[stamp(T0)])
    ok(tr_rows[0][5] == "spa" and "iran" in tr_rows[0][6].split() and "military" in tr_rows[0][6].split(),
       "a translated article keeps its language and the English names GDELT found in it")
    allf = service.GdeltFiles(os.path.join(folder, "gdelt-all"), keep_days=4, backfill_hours=0.25, languages="all")
    allf.step()
    ok(allf.kinds == ["english", "translated"] and any(u.endswith(f"{stamp(T0)}.translation.gkg.csv.zip") for u in trn_asked),
       "with languages='all', GDELT's translated files are kept as well")
    hits = allf.search("US military strike Iran Iraq", None, None, 10)
    sites = [h["site"] for h in hits]
    ok("diario.example" in sites and "zeitung.example" not in sites, "an article in Spanish is found by the names GDELT lists in English")
    ok("gazeta.example" not in sites, "one shared name is not enough for an article in another language")
    with allf._db() as db:      # 60 other-language articles that all name Iran and Iraq, about other things
        db.executemany("INSERT INTO articles (url, site, title, seen, words, language, names) VALUES (?, ?, ?, ?, ?, 'tur', 'iran iraq')",
                       [(f"https://tr{i}.example/a", f"tr{i}.example", f"Haber {i}", T0.strftime("%Y-%m-%dT%H:%M:%SZ"), "haber") for i in range(60)])
    common = [h["site"] for h in allf.search("Iran Iraq border", None, None, 50)]
    ok(not any(x.startswith("tr") and x.endswith(".example") and x[2:-8].isdigit() for x in common),
       "names found in many articles of these days (Iran, Iraq) are not enough on their own")
    ok("diario.example" in [h["site"] for h in allf.search("US military strike Iran Iraq", None, None, 50)],
       "a find that also shares an uncommon name (military) is still found")
    sp = next(h for h in hits if h["site"] == "diario.example")
    ok(sp["language"] == "Spanish" and "headline is in Spanish" in sp["matched_on"] and sp["title"].startswith("Ataque"),
       "each such find says its language, that it matched on names, and keeps its own headline")
    st = allf.status()
    ok(st["languages"] >= 2 and st["outlets"] >= 4 and st["kinds"] == ["english", "translated"], "the status counts outlets and languages")
    service._get = fake_get
    ok(service._words("Iranians killed") == {"iranian", "killed"} and service._words("status boss") == {"status", "boss"},
       "a plural's last s is dropped on both sides, so 'Iranians' meets 'Iranian'")

    # ---------------------------------------------------------------- news() searches the files first
    service.STATE["gdelt_files"] = files
    service.search_gdelt = lambda *a, **k: (_ for _ in ()).throw(urllib.error.HTTPError("u", 429, "busy", {}, None))
    service.search_wiki_current_events = lambda *a, **k: []
    res = service.news("US strike kills three Iranians", None, (now - timedelta(days=1)).strftime("%Y-%m-%d"), now.strftime("%Y-%m-%d"), exclude=["times.example"])
    urls = [r["url"] for r in res["results"]]
    ok(urls[0] == "https://wire.example/world/strike-iran" and "https://times.example/a?x=1" not in urls and len(urls) == 4,
       "when GDELT's search is busy, its files still answer; outlets already in the event are left out")
    ok(res["searched"][0] == "gdelt files" and res["credit"] == service.GDELT_CREDIT, "the answer says the files were searched and credits GDELT")
    ok(res["problems"].get("gdelt") == "HTTP 429 (busy: try again in a minute)", "the busy search is still reported")
    ok("earlier days were not searched" in res["problems"].get("gdelt files", ""), "when the window starts before the files kept, the answer says so")

    # ---------------------------------------------------------------- the service turns it on only when asked
    service.STATE["gdelt_files"] = None
    info = service.start(folder, agent="Clavis/test", port=0)
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req = urllib.request.Request(info["url"] + "/v1/status", headers={"X-Clavis-Key": info["key"]})
    st = json.loads(opener.open(req, timeout=10).read())
    ok(st["gdelt_files"] is None and int(st["service"]) >= 4, "Clavis's own app keeps no GDELT files")
    req2 = urllib.request.Request(info["url"] + "/v1/search", data=json.dumps({"q": "strike", "sources": ["gdelt_files"]}).encode(),
                                  headers={"X-Clavis-Key": info["key"]}, method="POST")
    ok("not kept" in json.loads(opener.open(req2, timeout=10).read())["problems"].get("gdelt_files", ""),
       "searching the files where they are not kept says so")
    service.stop()
    info = service.start(folder, agent="Clavis/test", port=0, gdelt_files={"keep_days": 4, "backfill_hours": 0.5})
    req = urllib.request.Request(info["url"] + "/v1/status", headers={"X-Clavis-Key": info["key"]})
    for _ in range(50):
        st = json.loads(opener.open(req, timeout=10).read())
        if st["gdelt_files"] and st["gdelt_files"]["articles"]:
            break
        __import__("time").sleep(0.1)
    ok(st["gdelt_files"]["articles"] >= 3 and st["gdelt_files"]["credit"], "with gdelt_files, the files are kept in the background and shown in the status")
    req2 = urllib.request.Request(info["url"] + "/v1/search", data=json.dumps({"q": "US strike kills three Iranians"}).encode(),
                                  headers={"X-Clavis-Key": info["key"]}, method="POST")
    res2 = json.loads(opener.open(req2, timeout=60).read())
    ok(any(r["source"] == "gdelt files" for r in res2["results"]), "Clavis's general search asks the kept files first")
    service.stop()
    ok(service.STATE["gdelt_files"] is None, "stopping the service stops the downloads")
finally:
    shutil.rmtree(folder, ignore_errors=True)
print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
