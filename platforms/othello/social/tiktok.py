# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""TikTok. A video's address holds its author and its number: tiktok.com/@name/video/number."""
import re

NAME, HOME = "TikTok", "https://www.tiktok.com/"
HOSTS = ("tiktok.com",)
SIGN_IN = ("accounts.google.com", "appleid.apple.com")
AWAY = ("/link/",)                       # TikTok's own way out to another website
ENDINGS = (" | TikTok",)


def search(words):
    return "https://www.tiktok.com/search?q=%s" % words


def post(u):
    parts = [p for p in u.path.split("/") if p]
    if len(parts) >= 3 and re.fullmatch(r"@[\w.\-]{1,30}", parts[0]) and parts[1] in ("video", "photo") and re.fullmatch(r"\d{5,25}", parts[2]):
        return {"number": parts[2], "author": parts[0], "url": "https://www.tiktok.com/%s/%s/%s" % tuple(parts[:3])}
    if (u.hostname or "").lower().split(".")[0] in ("vm", "vt") or parts[:1] == ["t"]:
        return "This is a short TikTok link, which does not say which video it is. Open it here first, then press Save to Othello."
    return "This is not one TikTok video. Open the video itself, then press Save to Othello."


def embed_address(url):
    return "https://www.tiktok.com/oembed?url=" + url


def embed(d):
    who = re.search(r"/(@[\w.\-]{1,30})/?$", str(d.get("author_url") or ""))
    return {"title": " ".join(str(d.get("title") or "").split())[:500] or None, "author": who.group(1) if who else None}
