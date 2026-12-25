# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""YouTube. A video's address holds its number, but not its author. The free embed address, or the person, gives that."""
import re
import urllib.parse

NAME, HOME = "YouTube", "https://www.youtube.com/"
HOSTS = ("youtube.com", "youtu.be")
SIGN_IN = ("accounts.google.com", "accounts.youtube.com")
AWAY = ("/redirect",)                    # YouTube's own way out to another website
ENDINGS = (" - YouTube",)
NUMBER = r"[A-Za-z0-9_\-]{11}"


def search(words):
    return "https://www.youtube.com/results?search_query=%s" % words


def post(u):
    parts = [p for p in u.path.split("/") if p]
    asked = urllib.parse.parse_qs(u.query)
    number = None
    if (u.hostname or "").lower() == "youtu.be":
        number = parts[0] if parts else None
    elif parts[:1] == ["watch"]:
        number = (asked.get("v") or [None])[0]
    elif len(parts) >= 2 and parts[0] in ("shorts", "live", "embed", "v"):
        number = parts[1]
    if not number or not re.fullmatch(NUMBER, number):
        return "This is not one YouTube video. Open the video itself, then press Save to Othello."
    out = {"number": number, "author": None, "url": "https://www.youtube.com/watch?v=" + number}
    comment = (asked.get("lc") or [""])[0]
    if re.fullmatch(r"[\w.\-]{10,80}", comment):         # a link to one comment under the video
        out.update(part=comment, url=out["url"] + "&lc=" + comment)
    return out


def embed_address(url):
    return "https://www.youtube.com/oembed?format=json&url=" + url


def embed(d):
    return {"title": " ".join(str(d.get("title") or "").split())[:500] or None,
            "author": " ".join(str(d.get("author_name") or "").split())[:80] or None}
