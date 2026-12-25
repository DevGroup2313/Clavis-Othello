"""Clavis's local service: lets another app on this computer (Othello) search and read pages through Clavis.

No AI is used here: searching asks the same open indexes as Clavis's page, and reading fetches one page,
takes out its main text, its details and the links it cites, and hands them over. Nothing read is kept.

It listens on 127.0.0.1 only and answers only requests that carry the key written in service.json in
Clavis's own folder (readable by this computer's user alone). It honours each site's robots.txt, waits
between requests to the same site, refuses addresses on the local network, and names itself honestly.

    POST /v1/search {"q": "...", "sources": ["gdelt", "wikipedia", "hn", "marginalia"], "max": 10}
    POST /v1/news   {"q": "...", "from": "2026-12-20", "to": "2026-12-23", "sites": ["bbc.co.uk"], "exclude": [...],
                     "language": "english", "max": 20}
                    other outlets' reports of one event: GDELT's news index (one request every 5 seconds, as GDELT
                    asks), Wikipedia's daily Current events pages (each item names the outlets that reported it),
                    and each named outlet's own news sitemap, the list a site publishes in its robots.txt for
                    search engines. Only headlines, links and dates come back; pages are read one by one with
                    /v1/read, which honours robots.txt.
    POST /v1/read   {"url": "https://..."}
    POST /v1/browse {"url": "https://...", "capture": {"to": "http://127.0.0.1:PORT/...", "key": "...", "label": "..."}}
    POST /v1/open   {"url": "https://..."}
                    a link another app wants opened here. The answer is the address to show: checked to be a web page,
                    not on this computer or its network, and without its tracking marks.
    GET  /v1/status
"""

from __future__ import annotations

import contextlib
import gzip
import hashlib
import html as htmllib
import io
import ipaddress
import json
import math
import os
import re
import secrets
import socket
import sqlite3
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 42072                 # beside Clavis's own address (42071)
MAX_PAGE = 5_000_000         # bytes read from one page at most
MAX_TEXT = 200_000           # characters of main text handed over at most
SAME_SITE_GAP = 2.0          # seconds between two requests to the same site
HOST_GAP = {"api.gdeltproject.org": 5.5,    # GDELT asks for "one request every 5 seconds"
            "data.gdeltproject.org": 3.0}   # its 15-minute files: one download at a time, a little apart
MAX_SITEMAP = 10_000_000     # bytes of one sitemap at most
TIMEOUT = 20
VERSION = "5"                # 2: /v1/news; 3: GDELT's 15-minute files; 4: other languages, "gdelt files" in /v1/search;
                             # 5: /v1/open (an app hands over a link to open), and a key the calling app may choose
STATE: dict = {"browse": None, "agent": "Clavis", "server": None, "key": None, "gdelt_files": None}
_last_hit: dict[str, float] = {}
_robots: dict[str, tuple[float, urllib.robotparser.RobotFileParser | None]] = {}
_wiki_days: dict[str, tuple[float, str]] = {}   # Current events pages already asked for (15 minutes), so several
                                                 # searches about one event ask Wikipedia for each day once
_lock = threading.Lock()


class Refused(Exception):
    """The request is not allowed (robots.txt, a local address, a page that is not a web page)."""


class SearchProblem(Exception):
    """A search index answered, but not with results (for example GDELT's "keyword too short")."""


# ------------------------------------------------------------------ fetching politely

def user_agent() -> str:
    # contact details in the name, as Wikimedia's API rules ask of every program
    return f"{STATE['agent']} (https://github.com/DevGroup2313/Clavis-Othello; reads pages for a person)"


def _ssl_context():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


def check_address(url: str) -> urllib.parse.SplitResult:
    """Only public http(s) addresses: never this computer or the local network."""
    u = urllib.parse.urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname or u.username or u.password or len(url) > 8192:
        raise Refused("only public http or https addresses can be read")
    try:
        infos = socket.getaddrinfo(u.hostname, u.port or (443 if u.scheme == "https" else 80), proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        raise Refused(f"the address {u.hostname} could not be found")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise Refused("addresses on this computer or the local network are not read")
    return u


def _wait_turn(host: str) -> None:
    gap = HOST_GAP.get(host, SAME_SITE_GAP)
    with _lock:
        wait = _last_hit.get(host, 0) + gap - time.time()
        _last_hit[host] = max(time.time(), _last_hit.get(host, 0) + gap)
    if wait > 0:
        time.sleep(wait)


class _CheckedRedirects(urllib.request.HTTPRedirectHandler):
    """Each redirect is checked before it is followed, so a page cannot send Clavis to this computer or the local network."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_address(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _open(url: str, accept: str, limit: int):
    req = urllib.request.Request(url, headers={"User-Agent": user_agent(), "Accept": accept,
                                               "Accept-Language": "en;q=0.9, *;q=0.5"})
    opener = urllib.request.build_opener(_CheckedRedirects(), urllib.request.HTTPSHandler(context=_ssl_context()))
    with opener.open(req, timeout=TIMEOUT) as r:
        data = r.read(limit + 1)
        return r, data


def robots_allow(url: str) -> bool:
    parser = robots_parser(url)
    if parser is None:
        return True
    return parser.can_fetch("Clavis", url)


def robots_parser(url: str):
    """The site's robots.txt, read once an hour (None when the site could not be reached)."""
    u = urllib.parse.urlsplit(url)
    root = f"{u.scheme}://{u.netloc}"
    now = time.time()
    cached = _robots.get(root)
    if cached is None or now - cached[0] > 3600:
        parser = urllib.robotparser.RobotFileParser()
        try:
            _wait_turn(u.netloc)
            r, data = _open(root + "/robots.txt", "text/plain", 500_000)
            parser.parse(data.decode("utf-8", "replace").splitlines())
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                parser.disallow_all = True   # the site refuses robots.txt itself: treat as "keep out"
            else:
                parser.allow_all = True      # no robots.txt: everything may be read
        except Exception:
            parser = None                    # unreachable: decided below
        _robots[root] = (now, parser)
        cached = _robots[root]
    return cached[1]


# ------------------------------------------------------------------ reading one page (no AI)

SKIP_TAGS = {"script", "style", "noscript", "svg", "nav", "header", "footer", "aside", "form", "button", "select",
             "iframe", "template", "dialog"}
NOISE = re.compile(r"(^|[\s_-])(nav|menu|footer|header|sidebar|cookie|consent|subscribe|newsletter|related|promo|advert|"
                   r"banner|share|social|comment|breadcrumb|popup|modal|paywall|signup|outbrain|taboola)([\s_-]|$)", re.I)
BLOCKS = {"p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "figcaption"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class PageReader(HTMLParser):
    def __init__(self, base: str):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.meta: dict = {}
        self.ld: list[str] = []
        self.title = ""
        self.blocks: list[dict] = []
        self._stack: list[tuple[str, bool]] = []   # (tag, is noise)
        self._in_title = False
        self._in_ld = False
        self._ld_buf: list[str] = []
        self._block: dict | None = None
        self._article = 0
        self._link: dict | None = None
        self.lang = ""

    def _hidden(self) -> bool:
        return any(noise for _t, noise in self._stack)

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")[:12]
        if tag == "meta":
            key = (a.get("property") or a.get("name") or a.get("itemprop") or "").lower()
            if key and a.get("content"):
                self.meta.setdefault(key, a["content"].strip())
            return
        if tag == "link" and a.get("rel", "").lower() == "canonical" and a.get("href"):
            self.meta.setdefault("canonical", urllib.parse.urljoin(self.base, a["href"]))
            return
        if tag == "title":
            self._in_title = True
        if tag == "script" and "ld+json" in a.get("type", "").lower():
            self._in_ld, self._ld_buf = True, []
        if tag in VOID:
            return
        noise = tag in SKIP_TAGS or bool(NOISE.search(a.get("class", "") + " " + a.get("id", ""))) or \
            a.get("role", "") in ("navigation", "banner", "contentinfo", "complementary") or "hidden" in a or \
            a.get("aria-hidden") == "true"
        if tag in ("article", "main") and not noise:
            self._article += 1
        self._stack.append((tag, noise))
        if tag in BLOCKS and not self._hidden() and self._block is None:
            self._block = {"tag": tag, "text": [], "links": [], "in_article": self._article > 0}
        if tag == "a" and self._block is not None and a.get("href"):
            href = urllib.parse.urljoin(self.base, a["href"])
            if href.startswith(("http://", "https://")):
                self._link = {"url": href.split("#")[0], "text": []}

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.ld.append("".join(self._ld_buf))
        if tag == "a" and self._link is not None and self._block is not None:
            text = " ".join("".join(self._link["text"]).split())
            if text:
                self._block["links"].append({"url": self._link["url"], "text": text[:200]})
            self._link = None
        if self._block is not None and tag == self._block["tag"]:
            text = " ".join("".join(self._block["text"]).split())
            if text:
                self.blocks.append({**self._block, "text": text})
            self._block = None
        for i in range(len(self._stack) - 1, -1, -1):  # close up to the matching tag (pages are often untidy)
            if self._stack[i][0] == tag:
                if tag in ("article", "main") and not self._stack[i][1]:
                    self._article = max(0, self._article - 1)
                del self._stack[i:]
                break

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_ld:
            self._ld_buf.append(data)
            return
        if self._block is not None and not self._hidden():
            self._block["text"].append(data)
            if self._link is not None:
                self._link["text"].append(data)


def _ld_article(chunks: list[str]) -> dict:
    """The news article described in the page's JSON-LD (headline, dates, authors, publisher), if any."""
    def walk(node):
        if isinstance(node, list):
            for n in node:
                yield from walk(n)
        elif isinstance(node, dict):
            yield node
            for key in ("@graph", "mainEntity", "itemListElement"):
                if key in node:
                    yield from walk(node[key])
    for chunk in chunks:
        try:
            data = json.loads(chunk.strip())
        except ValueError:
            continue
        for node in walk(data):
            kind = node.get("@type")
            kinds = kind if isinstance(kind, list) else [kind]
            if any(str(k).endswith(("NewsArticle", "Article", "BlogPosting", "Report")) for k in kinds if k):
                authors = node.get("author") or []
                authors = authors if isinstance(authors, list) else [authors]
                names = [a.get("name") if isinstance(a, dict) else str(a) for a in authors]
                pub = node.get("publisher") or {}
                return {"headline": node.get("headline"), "published": node.get("datePublished"),
                        "modified": node.get("dateModified"), "authors": [n for n in names if n][:10],
                        "publisher": pub.get("name") if isinstance(pub, dict) else None}
    return {}


def extract(html: str, url: str) -> dict:
    reader = PageReader(url)
    try:
        reader.feed(html)
        reader.close()
    except Exception:
        pass   # an untidy page still gives what was read so far
    blocks = reader.blocks
    inside = [b for b in blocks if b["in_article"]]
    chosen = inside if sum(len(b["text"]) for b in inside) >= 500 else \
        [b for b in blocks if len(b["text"]) >= 60 or b["tag"] in ("h1", "h2", "h3")]
    lines, total = [], 0
    for b in chosen:
        line = ("## " + b["text"]) if b["tag"] in ("h1", "h2", "h3") else ("> " + b["text"]) if b["tag"] == "blockquote" else b["text"]
        if total + len(line) > MAX_TEXT:
            break
        lines.append(line)
        total += len(line) + 2
    host = urllib.parse.urlsplit(url).hostname or ""
    site = host[4:] if host.startswith("www.") else host
    links, seen = [], set()
    for b in chosen:
        for link in b["links"]:
            if link["url"] in seen:
                continue
            seen.add(link["url"])
            lh = urllib.parse.urlsplit(link["url"]).hostname or ""
            links.append({**link, "outside": not (lh == host or lh.endswith("." + site))})
    ld = _ld_article(reader.ld)
    m = reader.meta
    text = "\n\n".join(lines)
    out = {
        "url": url, "canonical": m.get("canonical"), "site": m.get("og:site_name") or ld.get("publisher") or site,
        "title": (ld.get("headline") or m.get("og:title") or reader.title or "").strip()[:500],
        "description": (m.get("og:description") or m.get("description") or "")[:1000],
        "published": ld.get("published") or m.get("article:published_time") or m.get("datepublished") or m.get("date"),
        "modified": ld.get("modified") or m.get("article:modified_time"),
        "authors": ld.get("authors") or ([m["author"]] if m.get("author") else []),
        "language": reader.lang or m.get("og:locale", ""), "text": text, "characters": len(text),
        "links": links[:200], "note": None,
    }
    if len(text) < 400:
        out["note"] = ("Little text was found: the page may need a subscription, a consent click, or builds its "
                       "text with scripts. Only the page's details could be read.")
    return out


def read_page(url: str) -> dict:
    u = check_address(url)
    if not robots_allow(url):
        raise Refused(f"{u.hostname} asks robots not to read this page (robots.txt), so Clavis does not")
    _wait_turn(u.netloc)
    try:
        r, data = _open(url, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5", MAX_PAGE)
    except urllib.error.HTTPError as e:
        return {"url": url, "status": e.code, "error": f"the site answered HTTP {e.code}"}
    final = r.geturl()
    if final != url:
        check_address(final)
        if not robots_allow(final):
            raise Refused("the page moved to an address that robots.txt keeps closed")
    ctype = (r.headers.get("Content-Type") or "").lower()
    if "html" not in ctype and "xml" not in ctype:
        raise Refused(f"this is not a web page ({ctype or 'unknown type'}); Clavis reads web pages only")
    if len(data) > MAX_PAGE:
        data = data[:MAX_PAGE]
    charset = r.headers.get_content_charset() or "utf-8"
    try:
        html = data.decode(charset, "replace")
    except LookupError:
        html = data.decode("utf-8", "replace")
    out = extract(html, final)
    out.update(status=int(r.status), fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), robots="allowed")
    return out


# ------------------------------------------------------------------ searching (the same open indexes as the page)

def _retry_after(e: urllib.error.HTTPError) -> float:
    try:
        return min(30.0, max(5.0, float(e.headers.get("Retry-After") or 6)))
    except (TypeError, ValueError):
        return 6.0   # no usable Retry-After: wait at least five seconds, as Wikimedia asks


def _get(url: str, accept: str, headers: dict | None = None, limit: int = 3_000_000) -> bytes:
    """One polite GET: the site's turn is awaited, every redirect is checked, and a "too many requests" (429) or
    "busy" (503) answer is waited out once, for as long as the site asks (5 to 30 seconds), before one more try."""
    u = urllib.parse.urlsplit(url)
    for attempt in (1, 2):
        _wait_turn(u.netloc)
        req = urllib.request.Request(url, headers={"User-Agent": user_agent(), "Accept": accept, **(headers or {})})
        opener = urllib.request.build_opener(_CheckedRedirects(), urllib.request.HTTPSHandler(context=_ssl_context()))
        try:
            with opener.open(req, timeout=TIMEOUT) as r:
                return r.read(limit + 1)
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt == 1:
                time.sleep(_retry_after(e))
                continue
            raise
    raise SearchProblem("no answer")


def _get_json(url: str, headers: dict | None = None) -> dict:
    raw = _get(url, "application/json", headers).decode("utf-8", "replace").strip()
    try:
        return json.loads(raw or "{}")
    except ValueError:
        # GDELT answers a query it cannot run with a sentence, not JSON ("The specified phrase is too short")
        raise SearchProblem(" ".join(re.sub(r"<[^>]+>", " ", raw).split())[:200] or "the index sent no results")


def _strip(html: str) -> str:
    return " ".join(re.sub(r"<[^>]+>", " ", html or "").split())


def _when(value, end_of_day: bool = False) -> datetime | None:
    """A date or time from Othello ("2026-12-21", "2026-12-21T13:27:25Z") or a sitemap, as UTC. A bare day used as
    the end of a window means the end of that day."""
    if not value:
        return None
    text = str(value).strip().replace("Z", "+00:00")
    if re.fullmatch(r"\d{4}-\d\d-\d\d", text):
        try:
            d = datetime.strptime(text, "%Y-%m-%d").replace(tzinfo=timezone.utc)
        except ValueError:
            return None
        return d + timedelta(days=1, seconds=-1) if end_of_day else d
    for attempt in (text, text[:19]):
        try:
            d = datetime.fromisoformat(attempt)
            return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)
        except ValueError:
            continue
    return None


def search_gdelt(q: str, n: int, start=None, end=None, language: str | None = None, sort: str = "hybridrel") -> list[dict]:
    """GDELT's news index (the DOC 2.0 API). It covers the last three months; a window outside them is narrowed."""
    query = q + (f" sourcelang:{re.sub(r'[^a-z]', '', str(language).lower())}" if language else "")
    params = {"query": query, "mode": "artlist", "format": "json", "sort": sort, "maxrecords": max(1, min(int(n), 250))}
    now = datetime.now(timezone.utc)
    s, e = _when(start), _when(end, end_of_day=True)
    if s or e:
        s = max(s or now - timedelta(days=89), now - timedelta(days=89))
        e = min(e or now, now)
        if e <= s:
            raise SearchProblem("the time window is empty or more than three months ago (GDELT keeps three months)")
        params["startdatetime"] = s.strftime("%Y%m%d%H%M%S")
        params["enddatetime"] = e.strftime("%Y%m%d%H%M%S")
    d = _get_json("https://api.gdeltproject.org/api/v2/doc/doc?" + urllib.parse.urlencode(params))
    out = []
    for a in d.get("articles") or []:
        seen = a.get("seendate") or ""
        m = re.match(r"(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z", seen)
        out.append({"source": "gdelt", "title": a.get("title"), "url": a.get("url"), "site": a.get("domain"),
                    "date": f"{m[1]}-{m[2]}-{m[3]}T{m[4]}:{m[5]}:{m[6]}Z" if m else None, "date_is": "first seen by GDELT",
                    "language": a.get("language"), "country": a.get("sourcecountry")})
    return out


def search_wikipedia(q: str, n: int, lang: str = "en") -> list[dict]:
    d = _get_json(f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": min(n, 20)}))
    return [{"source": "wikipedia", "title": r["title"], "snippet": _strip(r.get("snippet", "")),
             "url": f"https://{lang}.wikipedia.org/wiki/" + urllib.parse.quote(r["title"].replace(" ", "_")),
             "date": r.get("timestamp"), "date_is": "last edited"} for r in (d.get("query") or {}).get("search", [])]


def search_hn(q: str, n: int) -> list[dict]:
    d = _get_json("https://hn.algolia.com/api/v1/search?" + urllib.parse.urlencode({"query": q, "tags": "story",
                                                                                   "hitsPerPage": min(n, 30)}))
    return [{"source": "hn", "title": h.get("title"), "url": h.get("url") or f"https://news.ycombinator.com/item?id={h['objectID']}",
             "date": h.get("created_at"), "discussion": f"https://news.ycombinator.com/item?id={h['objectID']}"}
            for h in d.get("hits") or [] if h.get("title")]


def search_marginalia(q: str, n: int, key: str = "public") -> list[dict]:
    d = _get_json("https://api2.marginalia-search.com/search?" + urllib.parse.urlencode({"query": q, "count": min(n, 20), "dc": 2}),
                  headers={"API-Key": key or "public"})
    return [{"source": "marginalia", "title": r.get("title"), "url": r.get("url"), "snippet": r.get("description")}
            for r in d.get("results") or []]


def search_gdelt_files(q: str, n: int) -> list[dict]:
    """GDELT's 15-minute files kept on this computer (only when the app keeps them, as Othello does)."""
    files = STATE.get("gdelt_files")
    if files is None:
        raise SearchProblem("GDELT's files are not kept by this app")
    return files.search(q, None, None, n)


SOURCES = {"gdelt": search_gdelt, "wikipedia": search_wikipedia, "hn": search_hn, "marginalia": search_marginalia,
           "gdelt_files": search_gdelt_files}

# ------------------------------------------------------------------ news: other outlets' reports of one event

NEWS_NS = "{http://www.google.com/schemas/sitemap-news/0.9}"
STOP = set("the a an and or of to in on at for with from by as is are was were be been after before over under into "
           "about says say said new news live latest update video watch how why what who when com www".split())


def _words(text: str) -> set[str]:
    """The words that matter in a headline, lower case, a plural's last s dropped ("Iranians" meets "Iranian")."""
    out = set()
    for w in re.findall(r"[^\W\d_]{3,}|\d{2,}", str(text or "").lower()):
        if w in STOP:
            continue
        if len(w) > 4 and w.endswith("s") and not w.endswith(("ss", "us", "is")):
            w = w[:-1]
        out.add(w)
    return out


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def _is_news_map(url: str) -> bool:
    return "news" in urllib.parse.urlsplit(url).path.lower()


def _sitemap_entries(url: str, depth: int = 0, since: datetime | None = None) -> list[dict]:
    """The entries of one sitemap: an index leads to at most three of its newest news sitemaps (none last changed
    before the window opened)."""
    check_address(url)            # a robots.txt could name an address on this computer: never followed
    if not robots_allow(url):
        return []
    data = _get(url, "application/xml, text/xml;q=0.9, */*;q=0.5", limit=MAX_SITEMAP)
    if len(data) > MAX_SITEMAP:
        raise SearchProblem("the news sitemap is too large to read")
    if data[:2] == b"\x1f\x8b":
        with gzip.GzipFile(fileobj=io.BytesIO(data)) as g:   # read in a bounded way: a small file can unpack to gigabytes
            data = g.read(MAX_SITEMAP * 3 + 1)
        if len(data) > MAX_SITEMAP * 3:
            raise SearchProblem("the news sitemap is too large to read")
    head = data[:4096].lower()
    if b"<html" in head or b"<!doctype html" in head:
        raise SearchProblem("the sitemap address sent a web page, not a sitemap")
    if b"<!doctype" in head or b"<!entity" in head:
        raise SearchProblem("the sitemap is not a plain sitemap")   # a sitemap never needs a DTD; none is expanded
    root = ET.fromstring(data)
    if _local(root.tag) == "sitemapindex":
        if depth >= 1:
            return []
        kids = []
        for sm in root:
            loc = next((c.text for c in sm if _local(c.tag) == "loc"), None)
            mod = next((c.text for c in sm if _local(c.tag) == "lastmod"), None)
            if loc:
                kids.append((_when(mod) or datetime.min.replace(tzinfo=timezone.utc), loc.strip()))
        news = [k for k in kids if _is_news_map(k[1])] or kids
        if since:
            news = [k for k in news if k[0] == datetime.min.replace(tzinfo=timezone.utc) or k[0] >= since - timedelta(days=2)]
        out = []
        for _, loc in sorted(news, reverse=True)[:3]:
            out += _sitemap_entries(loc, depth + 1, since)
        return out
    out = []
    for item in root:
        if _local(item.tag) != "url":
            continue
        loc = next((c.text for c in item if _local(c.tag) == "loc"), None)
        title = date = None
        for c in item.iter():
            name = _local(c.tag)
            if name == "title" and c.tag.startswith(NEWS_NS):
                title = (c.text or "").strip()
            elif name == "publication_date":
                date = (c.text or "").strip()
            elif name == "lastmod" and not date:
                date = (c.text or "").strip()
        if loc:
            out.append({"url": loc.strip(), "title": title, "date": date})
    return out


def search_sitemaps(q: str, sites: list[str], n: int, start=None, end=None) -> tuple[list[dict], dict]:
    """Each outlet's own news sitemap (the address its robots.txt gives search engines): the headlines that share most
    of the query's words. Only outlets that publish one in robots.txt are searched; no address is guessed."""
    want = _words(q)
    need = max(1, math.ceil(len(want) * 0.6))
    s, e = _when(start), _when(end, end_of_day=True)
    results, problems = [], {}
    for site in list(dict.fromkeys(sites or []))[:12]:
        u = urllib.parse.urlsplit(site if "//" in site else "https://" + site)
        host = (u.hostname or "").lower()
        if not host or u.scheme not in ("http", "https"):
            continue
        root = f"{u.scheme}://{u.netloc}"
        try:
            check_address(root)
            parser = robots_parser(root + "/")
            maps = [m for m in (parser.site_maps() or []) if _is_news_map(m)][:3] if parser else []
        except Refused as err:
            problems[host] = str(err)
            continue
        if not maps:
            problems[host] = "no news sitemap is listed in its robots.txt"
            continue
        entries, trouble = [], None
        for m in maps:
            try:
                entries += _sitemap_entries(m, since=s)
            except (Refused, SearchProblem) as err:
                trouble = str(err)
            except urllib.error.HTTPError as err:
                trouble = f"HTTP {err.code}"
            except (ET.ParseError, OSError, ValueError, EOFError) as err:
                trouble = f"the news sitemap could not be read ({str(err)[:80]})"
        if trouble and not entries:
            problems[host] = trouble
            continue
        for x in entries:
            if not x.get("title") or len(want & _words(x["title"])) < need:
                continue
            d = _when(x.get("date"))
            if d and ((s and d < s - timedelta(hours=12)) or (e and d > e + timedelta(hours=12))):
                continue
            results.append({"source": "news sitemap", "title": x["title"], "url": x["url"], "site": host,
                            "date": d.strftime("%Y-%m-%dT%H:%M:%SZ") if d else None,
                            "date_is": "published, by the outlet's news sitemap"})
    return results[: n * 3], problems


def _wiki_plain(text: str) -> str:
    """Wikitext to plain words: [[Page|shown]] -> shown, [[Page]] -> Page, ''italic'' -> italic, links and templates out."""
    text = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", text)
    text = re.sub(r"\[https?://\S+(?:\s+([^\]]*))?\]", "", text)
    text = re.sub(r"\{\{[^}]*\}\}|<ref[^>]*>.*?</ref>|<[^>]+>", "", text)
    return " ".join(text.replace("\'\'\'", "").replace("\'\'", "").split())


def search_wiki_current_events(q: str, start, end, n: int, lang: str = "en") -> list[dict]:
    """Wikipedia's "Current events" pages, one a day (Portal:Current_events/2026_December_21): each item there names
    the outlets that reported it, as [https://... (Reuters)]. An item that shares most of the event's words gives
    those outlets' reports. At most seven days are asked for, one after another, with Clavis's honest name."""
    s, e = _when(start), _when(end, end_of_day=True)
    if not (s and e):
        return []
    e = min(e, datetime.now(timezone.utc))
    want = _words(q)
    need = max(1, math.ceil(len(want) * 0.5))
    days, d = [], s.date()
    while d <= e.date() and len(days) < 7:
        days.append(d)
        d += timedelta(days=1)
    out = []
    for d in days:
        title = f"Portal:Current_events/{d.year}_{d.strftime('%B')}_{d.day}"
        cached = _wiki_days.get(lang + ":" + title)
        if cached and time.time() - cached[0] < 900:
            wikitext = cached[1]
        else:
            data = _get_json(f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
                {"action": "parse", "page": title, "prop": "wikitext", "format": "json", "formatversion": 2, "redirects": 1}))
            wikitext = ((data.get("parse") or {}).get("wikitext")) or ""
            if isinstance(wikitext, dict):       # the older answer shape: {"*": "..."}
                wikitext = wikitext.get("*") or ""
            _wiki_days[lang + ":" + title] = (time.time(), wikitext)
        page = f"https://{lang}.wikipedia.org/wiki/" + urllib.parse.quote(title)
        parents: list[str] = []
        for line in wikitext.splitlines():
            m = re.match(r"^(\*+)\s*(.*)$", line)
            if not m:
                continue
            depth, body = len(m[1]), m[2]
            parents = parents[: depth - 1] + [""] * max(0, depth - 1 - len(parents))
            links = re.findall(r"\[(https?://[^\s\]]+)\s+\(([^)\]]*)\)\]", body)
            plain = _wiki_plain(body)
            if links and len(want & _words(" ".join(parents + [plain]))) >= need:
                for url, outlet in links:
                    host = (urllib.parse.urlsplit(url).hostname or "").lower().removeprefix("www.")
                    out.append({"source": "wikipedia current events", "title": plain[:300], "url": url, "site": host,
                                "outlet": outlet.replace("\'\'", "").strip(), "date": d.isoformat(),
                                "date_is": "the day Wikipedia's Current events lists it", "listed_at": page})
            parents.append(plain)
    return out[: n * 2]


def _same_article(url: str) -> str:
    u = urllib.parse.urlsplit(url)
    keep = [(k, v) for k, v in urllib.parse.parse_qsl(u.query) if not re.match(r"(utm_|at_|cmp|ito|ns_)", k)]
    return (u.hostname or "").removeprefix("www.") + u.path.rstrip("/") + ("?" + urllib.parse.urlencode(keep) if keep else "")


def _site_in(host: str, sites: set[str]) -> bool:
    host = (host or "").lower().removeprefix("www.")
    return any(host == s or host.endswith("." + s) for s in sites)


# ------------------------------------------------------------------ GDELT's 15-minute files (Othello turns this on)
# GDELT publishes, every 15 minutes, a file of the articles it saw (its Global Knowledge Graph): about a thousand rows,
# each with the article's address, the outlet, the time and the page's title. Its terms allow "unlimited and
# unrestricted use" with "a citation to the GDELT Project and a link" (gdeltproject.org/about.html), so every result
# carries that credit. Clavis keeps only the address, outlet, time and title of each article, for a few days, in a
# small file of its own, and searches it with no request to anyone. This needs no search service, so it works even
# where GDELT's search answers "too many requests" to a shared address.

GDELT_FILES = "https://data.gdeltproject.org/gdeltv2/"
GDELT_CREDIT = "The GDELT Project, https://www.gdeltproject.org/"
GDELT_MAX_ZIP = 40_000_000       # one 15-minute file is about 4 MB packed
GDELT_MAX_TEXT = 250_000_000     # and about 15 MB unpacked: anything far larger is refused


def _stamp(d: datetime) -> str:
    return d.strftime("%Y%m%d%H%M%S")


def _from_stamp(s: str) -> datetime:
    return datetime.strptime(s, "%Y%m%d%H%M%S").replace(tzinfo=timezone.utc)


LANG_NAMES = {"eng": "English", "spa": "Spanish", "rus": "Russian", "por": "Portuguese", "tur": "Turkish", "zho": "Chinese",
              "ell": "Greek", "deu": "German", "ara": "Arabic", "ita": "Italian", "fra": "French", "srp": "Serbian",
              "kor": "Korean", "jpn": "Japanese", "ind": "Indonesian", "pol": "Polish", "ukr": "Ukrainian", "nld": "Dutch",
              "fas": "Persian", "heb": "Hebrew", "hin": "Hindi", "ron": "Romanian", "ces": "Czech", "hun": "Hungarian",
              "swe": "Swedish", "vie": "Vietnamese", "tha": "Thai", "urd": "Urdu", "ben": "Bengali", "bul": "Bulgarian",
              "hrv": "Croatian", "slk": "Slovak", "fin": "Finnish", "dan": "Danish", "nor": "Norwegian", "msa": "Malay",
              "kat": "Georgian", "bos": "Bosnian", "sqi": "Albanian", "mkd": "Macedonian", "slv": "Slovenian",
              "lit": "Lithuanian", "lav": "Latvian", "est": "Estonian", "aze": "Azerbaijani", "kaz": "Kazakh",
              "uzb": "Uzbek", "hye": "Armenian", "bel": "Belarusian", "tam": "Tamil", "tel": "Telugu", "mar": "Marathi",
              "guj": "Gujarati", "pan": "Punjabi", "mal": "Malayalam", "kan": "Kannada", "sin": "Sinhala", "nep": "Nepali",
              "swa": "Swahili", "afr": "Afrikaans", "cat": "Catalan", "eus": "Basque", "glg": "Galician",
              "isl": "Icelandic", "mlt": "Maltese", "tgl": "Tagalog", "khm": "Khmer", "lao": "Lao", "mya": "Burmese",
              "mon": "Mongolian", "pus": "Pashto", "som": "Somali", "amh": "Amharic", "hau": "Hausa", "yor": "Yoruba"}
GDELT_KINDS = {"english": ("lastupdate.txt", ".gkg.csv.zip", ""),
               "translated": ("lastupdate-translation.txt", ".translation.gkg.csv.zip", ".translation")}


def _gkg_names(cols: list[str]) -> str:
    """The people, organisations and places GDELT found in an article, in English even when the article is not."""
    names = [x for x in cols[11].split(";") if x] + [x for x in cols[13].split(";") if x]
    names += [x.split("#")[1] for x in cols[9].split(";") if x.count("#") >= 2]
    return " ".join(sorted(_words(" ".join(names))))[:2000]


def parse_gkg(data: bytes) -> list[tuple]:
    """(address, outlet, title, time, title words, language, name words) for each article with a title in one packed
    GKG file. English files and GDELT's translated files have the same columns; a translated article's title stays in
    its own language, and its language is in the TranslationInfo column (srclc:spa)."""
    try:
        z = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile:
        raise SearchProblem("the GDELT file is not a zip file")
    with z:
        members = [i for i in z.infolist() if not i.is_dir()]
        if len(members) != 1 or members[0].file_size > GDELT_MAX_TEXT:
            raise SearchProblem("the GDELT file is not the expected single table")
        out, total = [], 0
        with z.open(members[0]) as fh:
            for raw in io.TextIOWrapper(fh, encoding="utf-8", errors="replace", newline="\n"):
                total += len(raw)
                if total > GDELT_MAX_TEXT:          # the zip may say one size and hold another
                    raise SearchProblem("the GDELT file unpacks to far more than expected")
                cols = raw.rstrip("\r\n").split("\t")
                if len(cols) < 27 or not re.fullmatch(r"\d{14}", cols[1]):
                    continue
                url = cols[4].strip()
                if not url.startswith(("https://", "http://")) or len(url) > 2000:
                    continue
                m = re.search(r"<PAGE_TITLE>(.*?)</PAGE_TITLE>", cols[26])
                title = " ".join(htmllib.unescape(m.group(1)).split())[:300] if m else ""
                if not title:
                    continue
                site = (cols[3].strip().lower() or urllib.parse.urlsplit(url).hostname or "").removeprefix("www.")
                lang = re.search(r"srclc:([a-z]{3})", cols[25])
                out.append((url, site[:200], title, _from_stamp(cols[1]).strftime("%Y-%m-%dT%H:%M:%SZ"),
                            " ".join(sorted(_words(title))), lang.group(1) if lang else "eng", _gkg_names(cols)))
        return out


class GdeltFiles:
    """A local index of GDELT's 15-minute files (English, and with languages="all" also GDELT's translated files of
    news in other languages): kept up to date while the app is open, back-filled at first, files older than
    `keep_days` removed."""

    def __init__(self, folder: str, keep_days: float = 4, backfill_hours: float = 12, languages: str = "english"):
        os.makedirs(folder, exist_ok=True)
        self.path = os.path.join(folder, "gdelt-index.sqlite3")
        self.keep_days, self.backfill_hours = keep_days, backfill_hours
        self.kinds = ["english", "translated"] if languages == "all" else ["english"]
        self.stopping = threading.Event()
        self.last_error: str | None = None
        self._lock = threading.Lock()
        with self._db() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS files (stamp TEXT PRIMARY KEY, status TEXT NOT NULL, rows INTEGER, at TEXT);
                CREATE TABLE IF NOT EXISTS articles (url TEXT PRIMARY KEY, site TEXT, title TEXT, seen TEXT, words TEXT);
                CREATE INDEX IF NOT EXISTS articles_seen ON articles (seen);""")
            have = {r[1] for r in db.execute("PRAGMA table_info(articles)")}
            for col in ("language", "names"):       # an index made by service 3 gains the columns of service 4
                if col not in have:
                    db.execute(f"ALTER TABLE articles ADD COLUMN {col} TEXT")

    @contextlib.contextmanager
    def _db(self):
        """A connection that commits when the block ends well and is always closed."""
        db = sqlite3.connect(self.path, timeout=30)
        db.row_factory = sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    # -- what GDELT has published
    def latest(self, kind: str = "english") -> tuple[str, int | None, str | None]:
        """The newest GKG file of one kind, from GDELT's list of new files: (stamp, size, md5)."""
        listing, suffix, _ = GDELT_KINDS[kind]
        text = _get(GDELT_FILES + listing, "text/plain", limit=10_000).decode("utf-8", "replace")
        for line in text.splitlines():
            parts = line.split()
            if len(parts) == 3 and parts[2].endswith(suffix):
                stamp = parts[2].rsplit("/", 1)[-1][:14]
                if re.fullmatch(r"\d{14}", stamp):
                    return stamp, int(parts[0]) if parts[0].isdigit() else None, parts[1].lower()
        raise SearchProblem("GDELT's list of new files did not name a GKG file")

    def fetch(self, stamp: str, size: int | None = None, md5: str | None = None, kind: str = "english") -> int:
        """Download one file, check it, keep its titles. Returns the number of articles kept."""
        _, suffix, tag = GDELT_KINDS[kind]
        try:
            data = _get(f"{GDELT_FILES}{stamp}{suffix}", "application/zip", limit=GDELT_MAX_ZIP)
        except urllib.error.HTTPError as e:
            if e.code == 404:                      # not published yet (GDELT's list runs ahead), or a skipped quarter
                self._mark(stamp + tag, "missing", 0)
                return 0
            raise
        if len(data) > GDELT_MAX_ZIP:
            raise SearchProblem("the GDELT file is larger than expected")
        if md5 and hashlib.md5(data).hexdigest() != md5:
            raise SearchProblem("the GDELT file does not match the checksum GDELT published")
        rows = parse_gkg(data)
        with self._lock, self._db() as db:
            db.executemany("INSERT OR IGNORE INTO articles (url, site, title, seen, words, language, names) "
                           "VALUES (?, ?, ?, ?, ?, ?, ?)", rows)
        self._mark(stamp + tag, "done", len(rows))
        return len(rows)

    def _mark(self, key: str, status: str, rows: int) -> None:
        with self._lock, self._db() as db:
            db.execute("INSERT OR REPLACE INTO files (stamp, status, rows, at) VALUES (?, ?, ?, ?)",
                       (key, status, rows, _stamp(datetime.now(timezone.utc))))

    def _have(self, key: str) -> bool:
        with self._db() as db:
            r = db.execute("SELECT status, at FROM files WHERE stamp = ?", (key,)).fetchone()
        if not r:
            return False
        if r["status"] == "missing":   # asked again 20 minutes later: GDELT's files often appear after its list
            return datetime.now(timezone.utc) - _from_stamp(r["at"]) < timedelta(minutes=20)
        return True

    def step(self, limit: int = 1000) -> int:
        """One round for each kind: the newest file, then back-filling, newest first. Returns files downloaded."""
        done = 0
        for kind in self.kinds:
            tag = GDELT_KINDS[kind][2]
            stamp, size, md5 = self.latest(kind)
            newest = _from_stamp(stamp)
            if not self._have(stamp + tag):
                self.fetch(stamp, size, md5, kind)
                done += 1
            t = newest - timedelta(minutes=15)
            oldest = newest - timedelta(hours=self.backfill_hours)
            while t > oldest and done < limit and not self.stopping.is_set():
                st = _stamp(t)
                if not self._have(st + tag):
                    self.fetch(st, kind=kind)
                    done += 1
                t -= timedelta(minutes=15)
        self.prune()
        return done

    def prune(self) -> None:
        cut = datetime.now(timezone.utc) - timedelta(days=self.keep_days)
        with self._lock, self._db() as db:
            db.execute("DELETE FROM articles WHERE seen < ?", (cut.strftime("%Y-%m-%dT%H:%M:%SZ"),))
            db.execute("DELETE FROM files WHERE stamp < ?", (_stamp(cut),))

    def run(self) -> None:
        """Keep up while the app is open: a round every 15 minutes; after a problem, a pause of 5 minutes."""
        while not self.stopping.is_set():
            try:
                self.step()
                self.last_error = None
                wait = 900 - (time.time() % 900) + 120     # just after GDELT's next file is due
            except Exception as e:
                self.last_error = str(e)[:200]
                wait = 300
            self.stopping.wait(wait)

    def coverage(self) -> tuple[str | None, str | None, int]:
        with self._db() as db:
            r = db.execute("SELECT MIN(seen) AS a, MAX(seen) AS b, COUNT(*) AS n FROM articles").fetchone()
        return r["a"], r["b"], r["n"]

    def status(self) -> dict:
        a, b, n = self.coverage()
        with self._db() as db:
            files = db.execute("SELECT COUNT(*) FROM files WHERE status = 'done'").fetchone()[0]
            outlets = db.execute("SELECT COUNT(DISTINCT site) FROM articles").fetchone()[0]
            langs = db.execute("SELECT COUNT(DISTINCT COALESCE(language, 'eng')) FROM articles").fetchone()[0]
        return {"articles": n, "outlets": outlets, "languages": langs, "files": files, "from": a, "to": b,
                "kinds": self.kinds, "last_problem": self.last_error, "credit": GDELT_CREDIT}

    def search(self, q: str, start=None, end=None, n: int = 20) -> list[dict]:
        """Articles whose English title shares most of the search's words; for articles in other languages, whose
        title together with the names GDELT found in them (in English) shares at least two and most of them."""
        want = _words(q)
        if not want:
            return []
        need = max(1, math.ceil(len(want) * 0.6))
        need_other = max(2, math.ceil(len(want) * 0.5))
        now = datetime.now(timezone.utc)
        s = _when(start) or now - timedelta(days=self.keep_days)
        e = _when(end, end_of_day=True) or now
        found, others, count, total_other = [], [], {w: 0 for w in want}, 0
        with self._db() as db:
            for r in db.execute("SELECT url, site, title, seen, words, language, names FROM articles WHERE seen >= ? AND seen <= ?",
                                (s.strftime("%Y-%m-%dT%H:%M:%SZ"), e.strftime("%Y-%m-%dT%H:%M:%SZ"))):
                lang = r["language"] or "eng"
                if lang == "eng":
                    shared = len(want & set(r["words"].split()))
                    if shared >= need:
                        found.append((shared, r["seen"], r))
                else:
                    total_other += 1
                    both = want & (set(r["words"].split()) | set((r["names"] or "").split()))
                    for w in both:
                        count[w] += 1
                    if len(both) >= need_other:
                        others.append((both, r))
        # in other languages, names such as "Russia" or "United States" appear in thousands of articles: a find must
        # share at least one name that is uncommon in these days (in no more than 3 in 100 of them), or every word
        uncommon = {w for w in want if count[w] <= max(3, 0.03 * total_other)}
        for both, r in others:
            if both & uncommon or both == want:
                found.append((len(both) - 0.5, r["seen"], r))   # after an English title sharing as many words
        found.sort(key=lambda x: (-x[0], x[1]))
        # the same headline on many sites is usually one agency's story printed again: each distinct headline comes
        # first, its copies after, and each find says how many other outlets carried the same headline
        copies: dict[str, int] = {}
        for _, _, r in found:
            copies[r["title"].lower()] = copies.get(r["title"].lower(), 0) + 1
        firsts, rest, seen_titles = [], [], set()
        for item in found:
            key = item[2]["title"].lower()
            (rest if key in seen_titles else firsts).append(item)
            seen_titles.add(key)
        out = []
        for _, _, r in (firsts + rest)[: n * 2]:
            lang = r["language"] or "eng"
            item = {"source": "gdelt files", "title": r["title"], "url": r["url"], "site": r["site"], "date": r["seen"],
                    "date_is": "first seen by GDELT", "same_headline_elsewhere": copies[r["title"].lower()] - 1,
                    "language": LANG_NAMES.get(lang, lang), "credit": GDELT_CREDIT}
            if lang != "eng":
                item["matched_on"] = ("the names GDELT found in the article (people, places, organisations), "
                                      f"because its headline is in {LANG_NAMES.get(lang, lang)}")
            out.append(item)
        return out

    def stop(self) -> None:
        self.stopping.set()


def news(q: str, sites: list[str] | None = None, start=None, end=None, language: str | None = None, n: int = 20,
         exclude: list[str] | None = None) -> dict:
    """Other outlets' reports of one event: GDELT's 15-minute files (when kept), GDELT's search, Wikipedia's Current
    events pages for the window's days, then each named outlet's news sitemap."""
    q = " ".join(str(q or "").split())[:300]
    if not q:
        raise Refused("nothing to search for")
    n = max(1, min(int(n or 20), 100))
    results, problems = [], {}
    files = STATE.get("gdelt_files")
    if files is not None:
        try:
            results += files.search(q, start, end, n)
            a, b, count = files.coverage()
            s, e = _when(start), _when(end, end_of_day=True)
            if not count:
                problems["gdelt files"] = "still being downloaded: none kept yet"
            elif s and a and s < _when(a) - timedelta(minutes=20):
                problems["gdelt files"] = f"kept from {a[:16].replace('T', ' ')} UTC only; earlier days were not searched in them"
        except Exception as e:
            problems["gdelt files"] = str(e)[:200]
    try:
        for r in search_gdelt(q, n * 2, start, end, language):
            r["date_is"] = "first seen by GDELT"
            results.append(r)
    except urllib.error.HTTPError as e:
        problems["gdelt"] = f"HTTP {e.code}" + (" (busy: try again in a minute)" if e.code == 429 else "")
    except Exception as e:
        problems["gdelt"] = str(e)[:200]
    if start and end:
        try:
            results += search_wiki_current_events(q, start, end, n)
        except urllib.error.HTTPError as e:
            problems["wikipedia current events"] = f"HTTP {e.code}" + (" (busy: try again in a minute)" if e.code == 429 else "")
        except Exception as e:
            problems["wikipedia current events"] = str(e)[:200]
    if sites:
        found, probs = search_sitemaps(q, sites, n, start, end)
        results += found
        problems.update({f"sitemap {k}": v for k, v in probs.items()})
    leave = {str(x).lower().removeprefix("www.") for x in (exclude or []) if x}
    seen, out = set(), []
    for r in results:
        if not r.get("url") or not r.get("title"):
            continue
        key = _same_article(r["url"])
        host = urllib.parse.urlsplit(r["url"]).hostname or ""
        if key in seen or _site_in(host, leave):
            continue
        seen.add(key)
        r["site"] = (r.get("site") or host).lower().removeprefix("www.")
        out.append(r)
    return {"query": q, "results": out[: n * 2], "problems": problems,
            "window": {"from": start, "to": end},
            "searched": (["gdelt files"] if files is not None else []) + ["gdelt"]
                        + (["wikipedia current events"] if start and end else []) + [f"sitemap {s}" for s in (sites or [])[:12]],
            "credit": GDELT_CREDIT if any(str(r.get("source", "")).startswith("gdelt") for r in out) else None}


def search(q: str, sources: list[str] | None = None, n: int = 10) -> dict:
    q = " ".join(str(q or "").split())[:500]
    if not q:
        raise Refused("nothing to search for")
    results, problems = [], {}
    for name in sources or ((["gdelt_files"] if STATE.get("gdelt_files") is not None else []) + ["gdelt", "wikipedia", "hn"]):
        fn = SOURCES.get(name)
        if fn is None:
            problems[name] = "unknown source"
            continue
        try:
            results += fn(q, n)
        except urllib.error.HTTPError as e:
            problems[name] = f"HTTP {e.code}" + (" (busy: try again later)" if e.code == 429 else "")
        except SearchProblem as e:
            problems[name] = str(e)
        except Exception as e:
            problems[name] = str(e)[:200]
    return {"query": q, "results": results, "problems": problems}


# ------------------------------------------------------------------ the local server

class Handler(BaseHTTPRequestHandler):
    server_version = "ClavisService/" + VERSION

    def log_message(self, *args):
        pass

    def _send(self, code: int, data: dict) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _allowed(self) -> bool:
        host = (self.headers.get("Host") or "").split(":")[0]
        if host not in ("127.0.0.1", "localhost"):          # a web page cannot reach us by another name
            return False
        if self.headers.get("Origin"):                       # web pages are refused; apps send no Origin
            return False
        given = self.headers.get("X-Clavis-Key") or ""
        return bool(STATE["key"]) and secrets.compare_digest(given, STATE["key"])

    def do_GET(self):
        if not self._allowed():
            return self._send(403, {"error": "not allowed"})
        if self.path == "/v1/status":
            files = STATE.get("gdelt_files")
            return self._send(200, {"name": "Clavis", "service": VERSION, "abilities": ["search", "news", "read", "browse", "open"],
                                    "gdelt_files": files.status() if files is not None else None,
                                    "sources": sorted(SOURCES), "browse": STATE["browse"] is not None})
        self._send(404, {"error": "not found"})

    def do_POST(self):
        if not self._allowed():
            return self._send(403, {"error": "not allowed"})
        try:
            length = min(int(self.headers.get("Content-Length") or 0), 100_000)
            body = json.loads(self.rfile.read(length) or b"{}")
        except ValueError:
            return self._send(400, {"error": "the request is not JSON"})
        try:
            if self.path == "/v1/search":
                return self._send(200, search(body.get("q"), body.get("sources"), int(body.get("max") or 10)))
            if self.path == "/v1/news":
                return self._send(200, news(body.get("q"), body.get("sites"), body.get("from"), body.get("to"),
                                            body.get("language"), int(body.get("max") or 20), body.get("exclude")))
            if self.path == "/v1/read":
                return self._send(200, read_page(str(body.get("url") or "")))
            if self.path == "/v1/open":
                return self._send(200, open_link(body.get("url")))
            if self.path == "/v1/browse":
                if STATE["browse"] is None:
                    return self._send(409, {"error": "Clavis's window is not open, so it cannot browse"})
                capture = body.get("capture")
                if capture is not None:
                    to = urllib.parse.urlsplit(str(capture.get("to") or ""))
                    if to.scheme != "http" or to.hostname != "127.0.0.1":
                        raise Refused("saved posts may only go to an app on this computer")
                ok = STATE["browse"](str(body.get("url") or ""), capture)
                return self._send(200 if ok else 400, {"opened": bool(ok)})
        except Refused as e:
            return self._send(422, {"refused": str(e)})
        except Exception as e:
            return self._send(502, {"error": str(e)[:300]})
        self._send(404, {"error": "not found"})


TRACKING = re.compile(r"^(utm_\w+|gclid|fbclid|dclid|gbraid|wbraid|msclkid|mc_cid|mc_eid|igshid|yclid|_hsenc|_hsmi|vero_id)$", re.I)


def open_link(url: str) -> dict:
    """The address to show for a link another app hands over: a public web page only, its tracking marks taken off.
    Nothing is fetched here: the browser view opens the page itself, as for any link a person presses."""
    url = str(url or "").strip()
    parts = urllib.parse.urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname or len(url) > 8192:
        raise Refused("only web pages can be opened")
    if parts.username or parts.password:
        raise Refused("an address with a name or password in it is not opened")
    host = parts.hostname.lower().rstrip(".")
    local = host == "localhost" or host.endswith((".localhost", ".local", ".internal", ".lan", ".home.arpa"))
    try:
        local = local or not ipaddress.ip_address(host).is_global
    except ValueError:
        pass
    if local:
        raise Refused("addresses on this computer or its network are not opened")
    kept = [(k, v) for k, v in urllib.parse.parse_qsl(parts.query, keep_blank_values=True) if not TRACKING.match(k)]
    query = parts.query if len(kept) == len(urllib.parse.parse_qsl(parts.query, keep_blank_values=True)) else urllib.parse.urlencode(kept)
    return {"url": urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path, query, parts.fragment)), "site": host.removeprefix("www.")}


def start(folder: str | None, agent: str = "Clavis", browse=None, port: int = PORT, gdelt_files: dict | None = None,
          key: str | None = None) -> dict | None:
    """Start the service in the background and write service.json (address and key) for apps on this computer.
    With gdelt_files ({"keep_days": 4, "backfill_hours": 12, "languages": "all"}) and a folder, GDELT's 15-minute files are kept up to
    date in the background (Othello turns this on; Clavis's own app does not)."""
    STATE.update(agent=agent, browse=browse, key=key or secrets.token_urlsafe(32))
    if gdelt_files is not None and folder:
        files = GdeltFiles(os.path.join(folder, "gdelt"), **gdelt_files)
        STATE["gdelt_files"] = files
        threading.Thread(target=files.run, name="clavis-gdelt-files", daemon=True).start()
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)   # the usual address is taken: any free one
    STATE["server"] = server
    threading.Thread(target=server.serve_forever, name="clavis-service", daemon=True).start()
    info = {"url": f"http://127.0.0.1:{server.server_address[1]}", "key": STATE["key"], "service": VERSION,
            "pid": os.getpid()}
    if folder:
        path = os.path.join(folder, "service.json")
        try:
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w") as fh:
                json.dump(info, fh)
            info["file"] = path
        except OSError:
            pass
    return info


def stop() -> None:
    files = STATE.get("gdelt_files")
    if files is not None:
        files.stop()
        STATE["gdelt_files"] = None
    server = STATE.get("server")
    if server:
        server.shutdown()
        STATE["server"] = None
