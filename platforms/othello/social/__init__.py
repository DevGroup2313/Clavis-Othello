# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""Othello Social: one small connector for each platform (x.py, tiktok.py, youtube.py).

A connector never searches a platform and never signs in to one. The person does both, on the platform's own page.
A connector does three things:

    search(words)     the address of the platform's own search page for these words
    post(address)     whether an address is one post, and if so its number, its clean address and its author
    embed(answer)     what the platform's free embed address said about one post (no key, no charge)

Three questions reach this folder, and no answer ever holds search results:

    /v1/social/platforms  {}                                  the connectors, their addresses and any problem
    /v1/social/search     {"platform", "words"}               the address of the platform's own search page
    /v1/social/post       {"url", "title", "selected", "ask"} one post in the same form for every platform, or why not

With "ask" true, a post's embed address is asked once, when the person saves the post: never again, and never in turn.
Each connector is loaded by itself, so a faulty one says so and the others go on. Standard library only.
"""
import importlib.util
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = ("x", "tiktok", "youtube")
# The only addresses this folder may ever contact: each platform's free embed address. None needs a key.
EMBED_HOSTS = {"x": "publish.x.com", "tiktok": "www.tiktok.com", "youtube": "www.youtube.com"}
LIMIT = 200_000


class NotAPost(ValueError):
    """The address is not one post. The words say what to do instead."""


def _load() -> tuple:
    good, bad = {}, {}
    for name in NAMES:
        try:
            spec = importlib.util.spec_from_file_location("clavis_othello_social_" + name, os.path.join(HERE, name + ".py"))
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            for part in ("NAME", "HOME", "HOSTS", "SIGN_IN", "search", "post", "embed_address", "embed"):
                getattr(mod, part)
            good[name] = mod
        except Exception as e:             # one faulty connector may not stop the others
            bad[name] = "%s: %s" % (type(e).__name__, str(e)[:200])
    return good, bad


CONNECTORS, FAULTY = _load()
PROBLEMS = {}                              # platform: the last thing that went wrong, told by platforms()


def host_of(url: str) -> str:
    try:
        return (urllib.parse.urlsplit(str(url or "").strip()).hostname or "").lower()
    except ValueError:
        return ""


def within(host: str, names) -> bool:
    return any(host == n or host.endswith("." + n) for n in names)


def platform_of(url: str):
    return next((k for k, c in CONNECTORS.items() if within(host_of(url), c.HOSTS)), None)


def platforms() -> dict:
    out = []
    for k in NAMES:
        c = CONNECTORS.get(k)
        if c is None:
            out.append({"id": k, "ready": False, "problem": "This connector is faulty (%s)." % FAULTY.get(k)})
        else:
            out.append({"id": k, "name": c.NAME, "ready": True, "home": c.HOME, "hosts": list(c.HOSTS), "sign_in": list(c.SIGN_IN),
                        "away": list(getattr(c, "AWAY", ())), "problem": PROBLEMS.get(k)})
    return {"platforms": out}


def _connector(platform):
    c = CONNECTORS.get(str(platform or ""))
    if c is None:
        raise ValueError("This connector is faulty, so this platform cannot be used now. A post can still be added by hand."
                         if platform in FAULTY else "There is no connector for that platform.")
    return c


def search(platform, words) -> dict:
    words = " ".join(str(words or "").split())[:200]
    if not words:
        raise ValueError("Give search words.")
    c = _connector(platform)
    return {"platform": platform, "url": c.search(urllib.parse.quote(words)), "words": words}


NO_TITLE = {"log in", "login", "sign in", "sign up", "log in or sign up", "just a moment", "security check", "page not found"}


def clean_title(title: str, endings=()) -> str:
    """The page's own title without a count of notices in front, or the platform's name behind."""
    t = re.sub(r"^\(\d+\+?\)\s+", "", " ".join(str(title or "").split()))
    for e in endings:
        if t.endswith(e):
            t = t[:-len(e)].strip()
    # a page that asks for a sign-in, or shows its own name only, says nothing of the post
    if t.lower().rstrip(".!") in NO_TITLE or t.strip(" |-/").lower() in {e.strip(" |-/").lower() for e in endings}:
        return ""
    return t[:500]


def same_words(a: str, b: str) -> bool:
    """Are the selected words part of the post's own words? Letters and digits only, so quotes and spaces do not matter."""
    plain = lambda s: "".join(ch for ch in str(s or "").lower() if ch.isalnum())
    return bool(plain(a)) and plain(a) in plain(b)


class _NoOtherAddress(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def ask_embed(platform: str, url: str, agent: str, context=None, timeout: float = 6.0) -> dict:
    """One question to the platform's free embed address. It is never asked twice, and no other address is ever used."""
    u = urllib.parse.urlsplit(url)
    if u.scheme != "https" or u.netloc != EMBED_HOSTS.get(platform):
        raise ValueError("that is not the platform's free embed address")
    req = urllib.request.Request(url, headers={"User-Agent": agent, "Accept": "application/json"})
    opener = urllib.request.build_opener(_NoOtherAddress(), urllib.request.HTTPSHandler(context=context))
    with opener.open(req, timeout=timeout) as r:
        got = json.loads(r.read(LIMIT) or b"{}")
    if not isinstance(got, dict):
        raise ValueError("the answer was not in the expected form")
    return got


def _why(e: Exception) -> str:
    if isinstance(e, urllib.error.HTTPError):
        if e.code in (401, 403, 404, 410):
            return "The platform's embed address gives nothing for this post. It may be private, removed or not open to embedding."
        if e.code == 429:
            return "The platform's embed address asked for fewer questions. Othello does not ask again."
        return "The platform's embed address answered with an error (HTTP %d)." % e.code
    if isinstance(e, (OSError, TimeoutError)):
        return "The platform's embed address did not answer."
    return "The platform's embed address gave an answer that could not be read."


def post(url, title="", selected="", fetch=None) -> dict:
    """One post in the form every platform shares. `author` is the author of the post itself. `words_are` says whose the
    selected words are: "post" (that author's), "comment" (someone else's) or None (only the person can say). `learned` says how each fact was learned: from the post's address,
    from the page's title, from the person, or from the platform's free embed address."""
    url = str(url or "").strip()
    platform = platform_of(url)
    if platform is None:
        raise NotAPost("This address belongs to no platform that has a connector.")
    c = CONNECTORS[platform]
    found = c.post(urllib.parse.urlsplit(url))
    if isinstance(found, str):
        raise NotAPost(found)
    out = {"platform": platform, "number": found["number"], "part": found.get("part") or "", "url": found["url"],
           "author": found.get("author"), "title": clean_title(title, getattr(c, "ENDINGS", ())), "selected": str(selected or "").strip()[:8000],
           "language": None, "posted_at": None, "words_are": None, "embed": "not asked", "learned": {"number": "address"}}
    learned = out["learned"]
    for k, how in (("author", "address"), ("title", "page"), ("selected", "person")):
        if out[k]:
            learned[k] = how
    if fetch is not None:
        try:
            told = c.embed(fetch(platform, c.embed_address(urllib.parse.quote(out["url"], safe=""))))
            out["embed"] = "answered"
            PROBLEMS.pop(platform, None)
            for k in ("author", "title", "posted_at", "language"):
                # the address is surer than the embed for the author; the embed is surer than the page's tab for the title
                if told.get(k) and not (k == "author" and out["author"]):
                    out[k], learned[k] = told[k], "embed"
            if told.get("words"):
                if not out["selected"]:
                    out["selected"], learned["selected"], out["words_are"] = told["words"][:8000], "embed", "post"
                elif same_words(out["selected"], told["words"]):
                    out["words_are"] = "post"
        except Exception as e:
            out["embed"] = PROBLEMS[platform] = _why(e)
    if out["part"]:
        out["words_are"] = "comment"       # the address is one comment's: its author is not the author of the post above it
    elif not out["selected"]:
        out["words_are"] = "post"          # nothing was selected, so there are no words to credit to someone else
    return out


def answer(what: str, body: dict, agent: str, context=None) -> dict:
    if what == "platforms":
        return platforms()
    if what == "search":
        return search(body.get("platform"), body.get("words"))
    if what == "post":
        fetch = (lambda p, u: ask_embed(p, u, agent, context)) if body.get("ask") else None
        return post(body.get("url"), body.get("title"), body.get("selected"), fetch)
    raise KeyError(what)
