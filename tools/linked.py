#!/usr/bin/env python3
"""Renews the list of the most linked sites in src/linked.js from The Majestic Million (CC BY 3.0). About 1.5 MB is read."""
import csv
import datetime
import io
import pathlib
import re
import urllib.request

WHERE = "https://downloads.majestic.com/majestic_million.csv"
HERE = pathlib.Path(__file__).resolve().parent.parent / "src" / "linked.js"

req = urllib.request.Request(WHERE, headers={"User-Agent": "ClavisOthello (list of linked sites)", "Range": "bytes=0-1600000"})
with urllib.request.urlopen(req, timeout=60) as r:
    text = r.read(1_600_001).decode("utf-8", "replace")
names = [row[2] for row in list(csv.reader(io.StringIO(text)))[1:20001] if len(row) > 3 and re.fullmatch(r"[a-z0-9.-]+", row[2])]
if len(names) < 19000 or names[0] != "google.com" and "google.com" not in names[:10]:
    raise SystemExit("the list does not look right; nothing was changed")
js = HERE.read_text(encoding="utf-8")
js = re.sub(r'LIST="[^"]*"', lambda m: 'LIST="' + " ".join(names) + '"', js, count=1)
js = re.sub(r"Taken on [0-9]+ \w+\s+\d{4}", lambda m: "Taken on " + datetime.date.today().strftime("%d %B %Y").lstrip("0"), js, count=1)
HERE.write_text(js, encoding="utf-8")
print(len(names), "sites")
