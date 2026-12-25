# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""X (formerly Twitter). A post's address holds its author and its number: x.com/name/status/number."""
import html
import re

NAME, HOME = "X", "https://x.com/"
HOSTS = ("x.com", "twitter.com")
SIGN_IN = ("accounts.google.com", "appleid.apple.com")
ENDINGS = (" / X", " / Twitter")
MONTHS = {m: i for i, m in enumerate(("January February March April May June July August September October November "
                                      "December").split(), 1)}


def search(words):
    return "https://x.com/search?q=%s&f=live" % words


def post(u):
    parts = [p for p in u.path.split("/") if p]
    for i, p in enumerate(parts[:-1]):
        if p in ("status", "statuses") and re.fullmatch(r"\d{1,20}", parts[i + 1]):
            name = parts[i - 1] if i == 1 and re.fullmatch(r"\w{1,20}", parts[0]) and parts[0] != "i" else None
            number = parts[i + 1]
            return {"number": number, "author": "@" + name if name else None,
                    "url": "https://x.com/%s/status/%s" % (name, number) if name else "https://x.com/i/web/status/%s" % number}
    return "This is not one post on X. Press the post's time to open it, then press Save to Othello."


def embed_address(url):
    return "https://publish.x.com/oembed?omit_script=1&dnt=true&lang=en&url=" + url


def embed(d):
    """The answer is a small piece of HTML: the post's words in a paragraph, then its author and its date."""
    code = str(d.get("html") or "")
    p = re.search(r"<p([^>]*)>(.*?)</p>", code, re.S)
    out = {}
    if p:
        words = re.sub(r"<br\s*/?>", "\n", p.group(2))
        out["words"] = html.unescape(re.sub(r"<[^>]+>", "", words)).strip()
        lang = re.search(r'lang="([a-z]{2,3})"', p.group(1))
        if lang and lang.group(1) not in ("und", "zxx", "qme", "qst", "qht", "qam", "qct"):      # X's own marks for "no language"
            out["language"] = lang.group(1)
    when = re.search(r">(\w+) (\d{1,2}), (\d{4})</a>\s*</blockquote>", code)
    if when and when.group(1) in MONTHS:
        out["posted_at"] = "%s-%02d-%02d" % (when.group(3), MONTHS[when.group(1)], int(when.group(2)))
    who = re.search(r"//(?:x|twitter)\.com/(\w{1,20})/?$", str(d.get("author_url") or ""))
    if who:
        out["author"] = "@" + who.group(1)
    return out
