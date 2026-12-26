"""Builds Clavis's page from its sources, as the family's pages are built: one file that carries everything it needs.

    python3 -I tools/build.py           (run from the Clavis repository) writes clavis.html, sw.js and icons/

It writes into the page, in order: the fonts (woff2, as data), Clavis's styles, the shared thoughts panel and quiet
screen (carried whole, from Ingenium's build/thoughts), the two dresses of the seal, and the scripts. The keeper's
cache name carries the page's fingerprint, so a new build always replaces the old keep.
"""
import base64
import gzip
import hashlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "src")
FONTS = os.path.join(HERE, "fonts")
SHARED = os.path.join(HERE, "shared")
VENDOR = os.path.join(HERE, "vendor")
CARRIED = ["wordnet-lex.txt", "scowl-words.txt", "citeproc.js", "pdf.min.js", "pdf.worker.min.js", "csl.json", "fontes.html", "airports/airports.json",
           # build 130: the Desk's four apps, whole (Ingenium's source/build/apps), Carpe Diem's preparation and dress of them, the family's
           # sanitiser and Ingenium's dialogs for their frames
           "apps/tabula.html", "apps/abacus.html", "apps/slides.html", "apps/scriba.html", "apps/cd_prep.js", "apps/cd_inject.json", "apps/dark.json",
           "apps/safe_html.js", "apps/dialog_shim.js",
           # build 131: every sentence Clavis says, in its three languages, for the Author Studio's Find words (made at each build from
           # tools/i18n.py's own harvest, so it is never a build behind)
           "words.json",
           # build 132: Carpe Diem's pass 1047 for Fontes (a saved source can be corrected), laid into Fontes as it opens
           "fontes_edit_1047.js"]

SCRIPTS = ["i18n/ht.js", "i18n/panels.js", "core.js", "answers.js", "weather.js", "web.js", "scholar.js", "offline.js", "linked.js", "rank.js", "search.js", "ui.js", "ui2.js", "status.js", "travel.js", "interpres.js", "facts.js", "seal3d.js", "seal_options.js", "support.js", "side.js", "emoji_pics.js", "floating.js", "schedae.js", "edit.js", "tips.js", "dropdown.js", "fontes_core.js", "fontes.js", "desk.js", "studio.js", "panels_lang.js", "edition_app.js", "app.js"]
FACES = [  # family, file, weight, style
    ("Clavis Cormorant", "cormorant-500.woff2", 500, "normal"),
    ("Clavis Cormorant", "cormorant-500i.woff2", 500, "italic"),
    ("Clavis Cormorant", "cormorant-600.woff2", 600, "normal"),
    ("Clavis Cormorant", "cormorant-700.woff2", 700, "normal"),
    ("Clavis Cinzel", "cinzel-600.woff2", 600, "normal"),
    ("Clavis Inter", "inter.woff2", "400 700", "normal"),
    ("Clavis Atkinson", "ah-400.woff2", 400, "normal"),
    ("Clavis Atkinson", "ah-400i.woff2", 400, "italic"),
    ("Clavis Atkinson", "ah-700.woff2", 700, "normal"),
]


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def fonts_css():
    out = []
    for fam, fn, w, st in FACES:
        b = base64.b64encode(open(os.path.join(FONTS, fn), "rb").read()).decode()
        out.append(f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}")
    return "\n".join(out)


def words_json():
    """Every sentence Clavis says (tools/i18n.py's harvest of src), as [English, French, Kreyòl, where], for the Author Studio."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("clavis_i18n", os.path.join(HERE, "tools", "i18n.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    lines, ht = mod.catalogue(), mod.dictionary("ht.js")
    out = []
    for e in sorted(lines.values(), key=lambda e: e["en"].lower()):
        if e["kind"] not in ("line", "table"):
            continue
        out.append([e["en"], e.get("fr") or "", e.get("ht") or ht.get(e["en"], ""), ", ".join(mod.PLACE.get(w, w) for w in e["where"])])
    return json.dumps(out, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def carried():
    """The vendor files the page carries inside it, each gzipped and written as base64 in a script element the browser
    never runs (type text/plain). core.js (LV.res) unpacks one the first time it is needed."""
    out = []
    for name in CARRIED:
        if name == "words.json":
            data = words_json()
        elif name == "csl.json":
            d = os.path.join(VENDOR, "csl")
            data = json.dumps({f: read(os.path.join(d, f)) for f in sorted(os.listdir(d)) if f.endswith((".csl", ".xml"))}, ensure_ascii=False).encode("utf-8")
        else:
            data = open(os.path.join(VENDOR, name), "rb").read()
        b = base64.b64encode(gzip.compress(data, 9, mtime=0)).decode()
        out.append(f'<script type="text/plain" id="lvres-{re.sub("[^a-z0-9]", "-", name)}">{b}</script>')
    return "\n".join(out)


def no_close(js):
    """A script written into the page may not hold the words that end a script element."""
    return js.replace("</script", "<\\/script")


def icons():
    """The icons the website and the installed web app use: the mark (the seal without its lettering) for the tab, where
    letters would be too small to read, and the whole seal at 1024 pixels for the rest, on nothing for the bookmarks and
    an installed app that keeps its icon's shape, and on a white square where a device fills a square."""
    from PIL import Image
    out = os.path.join(HERE, "icons")
    os.makedirs(out, exist_ok=True)
    # build 110: Clavis's logo is the astrolabe (her choice, 22 November 2026), drawn by tools/logo_art.js from the app's own layers
    day = Image.open(os.path.join(HERE, "art", "logo", "1024", "astrolabe-day.png")).convert("RGBA")
    night = Image.open(os.path.join(HERE, "art", "logo", "1024", "astrolabe-night.png")).convert("RGBA")
    mark_day = Image.open(os.path.join(HERE, "art", "logo", "128", "astrolabe-day.png")).convert("RGBA")
    mark_night = Image.open(os.path.join(HERE, "art", "logo", "128", "astrolabe-night.png")).convert("RGBA")
    for name, im, px in (("seal-32.png", mark_day, 32), ("seal-night-32.png", mark_night, 32), ("seal-192.png", day, 192), ("seal-night-192.png", night, 192), ("seal-512.png", day, 512)):
        im.resize((px, px), Image.LANCZOS).save(os.path.join(out, name))
    # build 112: where a device fills a square itself (an iPhone's or iPad's home screen from Safari, a Mac's Dock from Safari, an
    # Android home screen), the astrolabe's dial and key fill it on their own gold, as the iPhone app's icon (tools/make_apps.py
    # ios_icon, Ingenium's way): no ivory plate round the logo. Her words (26 November 2026): "when I add it to my homescreen from
    # Safari from my iphone it shows the correct Clavis logo, the same for saving it to my dock on any of my macs".
    sys.path.insert(0, os.path.join(HERE, "tools"))
    from make_apps import ios_icon
    tile = ios_icon(day.convert("RGBA").resize((1024, 1024), Image.LANCZOS))
    for name, px in (("seal-maskable-512.png", 512), ("apple-touch-icon.png", 180)):
        tile.resize((px, px), Image.LANCZOS).convert("RGB").save(os.path.join(out, name))


def rules_of(css, wanted):
    """The rules of a style sheet whose selectors hold one of the wanted words, with the @media and @keyframes they stand in."""
    out, i, css = [], 0, re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    while True:
        j = css.find("{", i)
        if j < 0:
            return "\n".join(out)
        head, depth, k = css[i:j].strip(), 1, j + 1
        while depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        body, i = css[j + 1:k - 1], k
        if head.startswith("@media"):
            inner = rules_of(body, wanted)
            if inner:
                out.append(head + "{" + inner + "}")
        elif head.startswith("@keyframes"):
            if any(w in head for w in wanted):
                out.append(head + "{" + body + "}")
        elif not head.startswith("@"):
            keep = [s.strip() for s in re.split(r",(?![^(]*\))", head) if any(w in s for w in wanted)]
            if keep:
                out.append(",".join(keep) + "{" + body.strip() + "}")


def saved_window(css):
    """Othello's Saved posts window wears the sticky note's own look and moves by the same code: both are copied from here."""
    to = os.path.join(HERE, "platforms", "othello", "saved")
    with open(os.path.join(to, "note.css"), "w", encoding="utf-8") as f:
        f.write("/* Written by tools/build.py from src/clavis.css: the sticky note's own rules. Do not change it here. */\n"
                + rules_of(css, (".sticky-note", ".cd-sn-edge", "cdSn")) + "\n")
    with open(os.path.join(to, "floating.js"), "w", encoding="utf-8") as f:
        f.write("/* Copied by tools/build.py from src/floating.js. Do not change it here. */\n" + read(os.path.join(SRC, "floating.js")) + "\n")


def build(edition=None):
    """The full Clavis (edition None): writes clavis.html, sw.js and icons/. An edition (tools/editions.py): a dict with its key, its store's
    prefix, its keep's name, its names in three languages and, for a committee, its copy, who it is lent to and until when; returns the
    edition's page and its keeper, and writes nothing of the full Clavis's."""
    css = read(os.path.join(SRC, "clavis.css"))
    if edition is None:
        saved_window(css)
    thoughts = read(os.path.join(SHARED, "thought_cloud.html"))
    quiet = read(os.path.join(SHARED, "quiet_screen.html"))
    scripts = "\n".join(f"/* ---- {n} ---- */\n" + read(os.path.join(SRC, n)) for n in SCRIPTS)
    lock = read(os.path.join(SRC, "lock.js"))  # build 124: runs before everything; the app waits for it
    # the build number the app shows (About) is the one in app.json, never a number left in the source
    build_no = str(json.load(open(os.path.join(HERE, "app.json"), encoding="utf-8"))["pass"])
    scripts = re.sub(r'BUILD:"\d+"', f'BUILD:"{build_no}"', scripts, count=1)
    # build 105: the page also names its build number in its head (<meta name="version">), where Ingenium's Fabrica and its app
    # library read an app's number, so Fabrica's test says "build 105" and sees each build move forward. Her words (22 November
    # 2026): "I want you to add the build number to Clavis so that there are no issues with Fabrica's tests."
    icons()
    art = os.path.join(HERE, "art", "seal")
    def uri(path, mime):
        return "data:%s;base64,%s" % (mime, base64.b64encode(open(path, "rb").read()).decode())
    sys.path.insert(0, os.path.join(HERE, "tools"))
    import clavis_seal
    seal = {"layers": list(clavis_seal.LAYERS)}
    for dress in ("day", "night"):
        seal[dress] = {part: uri(os.path.join(art, f"{part}-{dress}.webp"), "image/webp") for part in clavis_seal.LAYERS}
        seal[dress]["small"] = uri(os.path.join(art, "128", f"seal-{dress}.webp"), "image/webp")
    icon_day = uri(os.path.join(HERE, "icons", "seal-32.png"), "image/png")
    icon_night = uri(os.path.join(HERE, "icons", "seal-night-32.png"), "image/png")
    seal["iconDay"], seal["iconNight"] = icon_day, icon_night
    seals = "window.LV_SEALS=" + json.dumps(seal) + ";"
    # build 112: the loading page, first in the body, with the astrolabe by day and by night (src/boot.html, Ingenium's R151 in Clavis's colours)
    logo128 = os.path.join(HERE, "art", "logo", "128")
    boot = open(os.path.join(HERE, "src", "boot.html"), encoding="utf-8").read().strip("\n")
    boot = boot.replace("CV_BOOT_LOGO_DAY", uri(os.path.join(logo128, "astrolabe-day.png"), "image/png")).replace("CV_BOOT_LOGO_NIGHT", uri(os.path.join(logo128, "astrolabe-night.png"), "image/png"))
    # build 112: the side column's pictures for Windows 10, as Ingenium's (vendor/emoji, Microsoft's Fluent flat emoji, MIT licence)
    emo_dir = os.path.join(HERE, "vendor", "emoji")
    emo = {"\U0001F514": "bell_flat.svg", "\U0001F33F": "herb_flat.svg", "\U0001F4AD": "thought_balloon_flat.svg", "\U0001F319": "crescent_moon_flat.svg",
           "\u2600": "sun_flat.svg", "\u23F3": "hourglass_not_done_flat.svg", "\u231B": "hourglass_not_done_flat.svg", "\U0001F5D2": "spiral_notepad_flat.svg"}
    seals += "window.CV_EMOJI=" + json.dumps({k: uri(os.path.join(emo_dir, v), "image/svg+xml") for k, v in emo.items()}) + ";"
    # build 124: when the settings are sealed (a profile on this device), the page dresses itself from the plain look the lock keeps
    early = r"""(function(){try{var ls=localStorage,raw=ls.getItem("clavis_settings")||"{}",s={};try{s=JSON.parse(/^CV1/.test(raw)?(ls.getItem("clavis_look")||"{}"):raw)||{};}catch(e){s={};}
var r=document.documentElement,d=s.dressHold?"auto":(s.dress||"auto");if(d==="dusk")d="auto";
if(d==="auto"){var sd=ls.getItem("clavis_sysdark");d=sd==="1"||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"night":"day";}r.setAttribute("data-dress",d);
["depth","text","gap","font","motion"].forEach(function(k){if(s[k])r.setAttribute("data-"+k,s[k]);});
r.setAttribute("data-bar",s.bar==="full"?"full":"simple");r.setAttribute("data-paper",s.paper==="pearl"?"pearl":"ivory");r.setAttribute("data-tint-day",s.tintDay||"wisteria");r.setAttribute("data-tint-night",s.tintNight||"aubergine");if(s.lang)r.lang=s.lang;}catch(e){}})();"""
    # build 106: the page names no file it does not carry. Its web manifest and its home-screen icon live beside it only on the website
    # (and in the apps' own folders), so their links are added when the page is served from the web (http or https), where those
    # files are, and not written into the page: a copy of the page alone (Ingenium's app library, Fabrica) names nothing that is not
    # there, and Fabrica's test of it finds every file it names. Chromium finds a manifest linked this way as it finds one written in.
    webinstall = r"""(function(){try{if(/^https?:$/.test(location.protocol)){var h=document.head;[["manifest","manifest.webmanifest"],["apple-touch-icon","icons/apple-touch-icon.png"]].forEach(function(x){var l=document.createElement("link");l.rel=x[0];l.href=x[1];h.appendChild(l);});}}catch(e){}})();"""
    # build 128: an edition stores under its own names before anything else runs (src/edition.js), and names itself in its title and head
    ed_head, title, ed_meta = "", "Clavis", ""
    if edition:
        ed = {k: edition.get(k) for k in ("key", "prefix", "cache", "name", "copy", "who", "until")}
        ed["build"] = build_no
        ed_head = '<script id="cv-edition">window.CV_EDITION=' + json.dumps(ed, ensure_ascii=False) + ";\n" + no_close(read(os.path.join(SRC, "edition.js"))) + "</script>\n"
        title = "Clavis \u00b7 " + edition["name"]["en"]
        ed_meta = '<meta name="edition" content="' + edition["name"]["en"] + '">\n<meta name="robots" content="' + edition.get("robots", "noai, noimageai") + '">\n<meta name="tdm-reservation" content="1">\n'
    page = f"""<!doctype html>
<!-- CLAVIS | Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED. No copying, adaptation,
     redistribution, reverse engineering or commercial use without the author's written permission. The parts carried
     inside under their own licences (WordNet, SCOWL, citeproc-js, the CSL styles, PDF.js and the fonts) keep them; see
     the vendor and fonts folders. Build {{BUILD}}. -->
<html lang="en" data-dress="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="version" content="{build_no}">
{ed_meta}{ed_head}
<meta name="description" content="Clavis, the Offline Project's search engine: the open web and the scholarly record online, everything you keep offline. No AI, no adverts, no tracking.">
<meta name="theme-color" content="#f5f2ea">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<script>{webinstall}</script>
<link id="lv-icon" rel="icon" type="image/png" sizes="32x32" href="{icon_day}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Clavis">
<script>{early}</script>
<script id="cv-lock">{no_close(lock)}</script>
<style id="lv-fonts">{fonts_css()}</style>
<style id="lv-css">{css}</style>
</head>
<body>
{boot}
<a class="skip" href="#main">Skip to the page</a>
<header class="bar" id="bar"></header>
<main id="main" tabindex="-1"></main>
<div class="fabs" id="fabs" aria-label="Side buttons"></div>
<div id="lv-toast" class="toast" role="status" aria-live="polite"></div>
<noscript><p style="padding:2rem;font-family:Georgia,serif">Clavis needs JavaScript to run. Everything it does happens on this device.</p></noscript>
<script>window.__cvBoot&&__cvBoot.mark(1)</script>
{thoughts}
{quiet}
<script>window.__cvBoot&&__cvBoot.mark(2)</script>
<script>{seals}</script>
{carried()}
<script>window.__cvBoot&&__cvBoot.mark(3)</script>
<script type="text/plain" id="lv-js">
{no_close(scripts)}
</script>
<script>(function(){{if(window.__cvLock){{__cvLock.go();return;}}var n=document.getElementById("lv-js");if(n){{var s=document.createElement("script");s.textContent=n.textContent;n.parentNode.removeChild(n);document.body.appendChild(s);}}}})();</script>
</body>
</html>
"""
    fp = hashlib.sha256(page.encode("utf-8")).hexdigest()[:10]
    page = page.replace("{BUILD}", fp)
    sw = read(os.path.join(SRC, "sw.js")).replace("__BUILD__", fp).replace("__NAME__", edition["cache"] if edition else "clavis")
    if edition:
        return page, sw
    with open(os.path.join(HERE, "clavis.html"), "w", encoding="utf-8") as f:
        f.write(page)
    with open(os.path.join(HERE, "sw.js"), "w", encoding="utf-8") as f:
        f.write(sw)
    print(f"clavis.html {len(page.encode('utf-8')):,} bytes, build {fp}")


if __name__ == "__main__":
    build()
