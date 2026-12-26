# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""Clavis Othello: Clavis as an app of its own, which also connects to Othello as a plugin.

    clavis_othello.py                       opened on its own: Clavis's page in its own window, with its own browser
    clavis_othello.py --plugin --folder F   started by Othello: no window; Othello shows the page in its Clavis tab

It is always a program of its own. Othello only talks to it over this computer's own address (127.0.0.1), with a key,
and never waits long for an answer, so if this program stops or hangs, Othello carries on and says so.

What it does: everything Clavis's page does (its search, its library, its rooms), and what Othello's pipeline asks:
the news search across outlets with GDELT's 15-minute files, reading a page (robots.txt honoured), checking a link
before it is opened, research windows with a "Save to Othello" panel, and Othello Social's connectors (social/), which
name a platform's own search page and put one saved post in a common form. No AI is used in any of it.

It is made of Clavis's own parts, unchanged: clavis.html (the page), platforms/desktop/app.py (the browser window, the
Save dialog, Brave Search and SearXNG), service.py and research.py. Only its name, data folder and address differ, so
it never touches the data of a Clavis installed beside it. Standard library only, plus pywebview for its own window.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import secrets
import sys
import threading
import time
import types
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))          # Clavis-Othello's folder, or its copy inside a packaged app
if getattr(sys, "frozen", False) and getattr(sys, "_MEIPASS", None):
    ROOT = os.path.join(sys._MEIPASS, "clavis-othello")
    HERE = os.path.join(ROOT, "platforms", "othello")
DESKTOP = os.path.join(ROOT, "platforms", "desktop")
NAME = "Clavis Othello"
APP_PORT = 42081            # opened on its own (Clavis's own apps use 42071 and 42072)
PLUGIN_PORT = 42082         # inside Othello: a fixed address, so the page finds its library again at the next opening
PAGE_CALLS = ("save_file", "web_get", "system_dark", "app_info", "reports")


def load(name: str, path: str):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def build_number() -> str:
    try:
        with open(os.path.join(ROOT, "app.json"), encoding="utf-8") as f:
            return str(json.load(f)["pass"])
    except (OSError, ValueError, KeyError):
        return "0"


def desktop_app():
    """Clavis's own desktop program (platforms/desktop/app.py) under this app's name: the same code, its own folder."""
    words = {"NAME": NAME, "NAME_UPPER": "CLAVIS_OTHELLO", "FILE": "clavis_othello", "DATA": NAME, "PORT": str(APP_PORT),
             "PASS": build_number(), "BG": "#fbfaf5"}
    path = os.path.join(DESKTOP, "app.py")
    with open(path, encoding="utf-8") as f:
        text = re.sub(r"@@([A-Z_]+)@@", lambda m: words[m.group(1)], f.read())
    mod = types.ModuleType("clavis_othello_desktop")
    mod.__file__ = path
    exec(compile(text, path, "exec"), mod.__dict__)
    return mod


class Page:
    """What the page may ask of this program, by name (PAGE_CALLS); anything else is refused."""

    def __init__(self, app, service, where: str, folder: str):
        self.app, self.service, self.where, self.folder = app, service, where, folder
        self.key = secrets.token_urlsafe(32)
        self.window = None
        self.social, self.social_problem = None, ""       # Othello Social's connectors (platforms/othello/social)
        self._html = None

    def names(self) -> tuple:
        return PAGE_CALLS + (("browse", "open_url", "read_clipboard", "write_clipboard") if self.where == "window" else ("save_post",))

    def html(self) -> bytes:
        if self._html is None:
            with open(os.path.join(ROOT, "clavis.html"), encoding="utf-8") as f:
                page = f.read()
            with open(os.path.join(HERE, "bridge.js"), encoding="utf-8") as f:
                js = f.read()
            js = (js.replace("__PAGE_KEY__", self.key).replace("__WHERE__", self.where)
                  .replace("__NAMES__", json.dumps(list(self.names()))))
            page = page.replace("<title>Clavis</title>", "<title>%s</title>" % NAME, 1)
            head = re.search(r"<head[^>]*>", page)
            self._html = (page[:head.end()] + "<script>" + js + "</script>" + page[head.end():]).encode("utf-8")
        return self._html

    def call(self, name: str, args: list):
        if name not in self.names() or not isinstance(args, list) or len(args) > 4:
            raise PermissionError("not offered here")
        return getattr(self, "do_" + name)(*args)

    # ---- the calls themselves are Clavis's own functions
    def do_save_file(self, name, mime, data_b64):
        if self.where == "window":
            return self.app.save_bytes(self.window, name, mime, data_b64)
        return save_in_downloads(self.app, name, data_b64)   # inside Othello there is no window here to ask in

    def do_web_get(self, url, headers=None):
        return self.app.web_get(url, headers if isinstance(headers, dict) else {})

    def do_system_dark(self):
        return self.app.system_dark()

    def do_app_info(self):
        return {"app": NAME, "build": build_number(), "shell": "desktop", "platform": sys.platform, "where": self.where}

    def do_reports(self, q, n=20, when=None):
        """The news search Othello's first stage uses, for the page's News tab."""
        days = {"d": 1, "w": 7, "m": 30}.get(str(when or ""))
        start = time.strftime("%Y-%m-%d", time.gmtime(time.time() - days * 86400)) if days else None
        end = time.strftime("%Y-%m-%d", time.gmtime()) if days else None
        files = self.service.STATE.get("gdelt_files")
        if files is None:
            return {"results": [], "note": "GDELT's 15-minute files are off"}
        got = files.search(" ".join(str(q or "").split())[:300], start, end, max(1, min(int(n or 20), 50)))
        return {"results": got, "note": None if files.coverage()[2] else "still being downloaded"}

    def do_save_post(self, post):
        """A result kept, with one press, in Othello's Saved posts window. Only its address, title, source and date go."""
        post = post if isinstance(post, dict) else {}
        got = ask_othello("save", {k: str(post.get(k) or "")[:2000] for k in ("url", "title", "source", "date")})
        if got is None:
            raise ValueError("Othello did not answer, so this was not saved.")
        return got

    def do_browse(self, url, lang="en"):
        return self.app.browse(url, lang)

    def do_open_url(self, url):
        return self.app.open_url(url)

    def do_read_clipboard(self):
        return self.app.read_clipboard()

    def do_write_clipboard(self, text):
        return self.app.write_clipboard(text)


def save_in_downloads(app, name, data_b64):
    import base64
    try:
        raw = base64.b64decode(data_b64 or "")
    except ValueError:
        return False
    safe = "".join(c for c in str(name or "download") if c.isalnum() or c in " ._-()[]").strip(" .") or "download"
    home = os.path.expanduser("~")
    folder = os.path.join(home, "Downloads") if os.path.isdir(os.path.join(home, "Downloads")) else home
    stem, ext = os.path.splitext(safe)
    for i in range(1000):
        target = os.path.join(folder, safe if not i else "%s (%d)%s" % (stem, i, ext))
        try:
            with open(target, "xb") as f:      # never over a file that is already there
                f.write(raw)
            return target
        except FileExistsError:
            continue
        except OSError:
            app.log_problem("save_in_downloads: write failed")
            return False
    return False


def handler(service, page: Page):
    """Clavis's local service (/v1/..., for apps that hold its key) and, beside it, the page and the page's bridge."""
    static = {"/sw.js": ("sw.js", "text/javascript"), "/icons/seal-32.png": ("icons/seal-32.png", "image/png"),
              "/icons/seal-192.png": ("icons/seal-192.png", "image/png")}

    Service = service.Handler            # Clavis's own handler, before this one takes its place

    class Handler(Service):
        timeout = 60                     # a connection left idle is let go

        def handle(self):
            try:
                super().handle()
            except (ConnectionError, TimeoutError):   # the page was closed before its answer came
                pass

        def _here(self) -> bool:
            return (self.headers.get("Host") or "") in ("127.0.0.1:%d" % self.server.server_address[1],
                                                        "localhost:%d" % self.server.server_address[1])

        def _bytes(self, code: int, kind: str, raw: bytes) -> None:
            self.send_response(code)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            # only Othello, on this computer, may show the page in a frame; other sites cannot
            self.send_header("Content-Security-Policy", "frame-ancestors http://127.0.0.1:*")
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self):
            path = urllib.parse.urlsplit(self.path).path
            if path.startswith("/v1/"):
                return Service.do_GET(self)
            if not self._here():
                return self._send(403, {"error": "not allowed"})
            if path in ("/", "/clavis.html"):
                return self._bytes(200, "text/html; charset=utf-8", page.html())
            if path in static:
                rel, kind = static[path]
                try:
                    with open(os.path.join(ROOT, *rel.split("/")), "rb") as f:
                        return self._bytes(200, kind, f.read())
                except OSError:
                    pass
            self._send(404, {"error": "not found"})

        def do_POST(self):
            if self.path == "/v1/window" and page.where == "tab":     # Othello's own window has opened, or closed
                if not self._allowed():
                    return self._send(403, {"error": "not allowed"})
                try:
                    is_open = bool(json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 1000)) or b"{}").get("open"))
                except (ValueError, AttributeError):
                    return self._send(400, {"error": "the request is not JSON"})
                service.STATE["browse"] = ask_othello_to_browse if is_open and os.environ.get("CLAVIS_OTHELLO_WINDOW") else None
                return self._send(200, {"browse": service.STATE["browse"] is not None})
            if self.path.startswith("/v1/social/"):
                return self._social(self.path[len("/v1/social/"):])
            if not self.path.startswith("/bridge/"):
                return Service.do_POST(self)
            origin = "http://" + (self.headers.get("Host") or "")
            if (not self._here() or self.headers.get("Origin") != origin
                    or not secrets.compare_digest(self.headers.get("X-Page-Key") or "", page.key)):
                return self._send(403, {"error": "not allowed"})
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length > 80_000_000:
                    return self._send(413, {"error": "too large"})
                value = page.call(self.path[len("/bridge/"):], json.loads(self.rfile.read(length) or b"[]"))
                return self._send(200, {"value": value})
            except (PermissionError, TypeError, ValueError) as e:
                return self._send(400, {"error": str(e)[:200]})
            except Exception as e:
                return self._send(502, {"error": str(e)[:200]})

        def _social(self, what: str):
            """Othello Social's three questions. What a connector refuses is said in words (422), like Clavis's own refusals."""
            if not self._allowed():
                return self._send(403, {"error": "not allowed"})
            if page.social is None:
                return self._send(502, {"error": "Othello Social could not be loaded (%s)." % page.social_problem})
            try:
                body = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 100_000)) or b"{}")
                if not isinstance(body, dict):
                    raise ValueError
            except ValueError:
                return self._send(400, {"error": "the request is not JSON"})
            try:
                return self._send(200, page.social.answer(what, body, service.STATE["agent"], service._ssl_context()))
            except KeyError:
                return self._send(404, {"error": "not found"})
            except ValueError as e:                # NotAPost is one of these
                return self._send(422, {"refused": str(e), "not_a_post": isinstance(e, page.social.NotAPost)})
            except Exception as e:
                return self._send(502, {"error": "This connector failed (%s)." % type(e).__name__})

    return Handler


def ask_othello(what: str, body: dict) -> dict | None:
    """Asks Othello for one of the two things it offers the plugin: "browse" and "save". The address and key come from
    Othello, in the environment, and only an address on this computer is ever used. None: there was no answer."""
    to, key = os.environ.get("CLAVIS_OTHELLO_WINDOW") or "", os.environ.get("CLAVIS_OTHELLO_WINDOW_KEY") or ""
    if not to.startswith("http://127.0.0.1:"):
        return None
    req = urllib.request.Request(to.rsplit("/", 1)[0] + "/" + what, data=json.dumps(body).encode("utf-8"), method="POST",
                                 headers={"Content-Type": "application/json", "X-Plugin-Key": key})
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=15) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            raise ValueError(str(json.loads(e.read()).get("error") or "Othello refused.")) from None
        except (AttributeError, json.JSONDecodeError):
            return None
    except (OSError, ValueError):
        return None


def ask_othello_to_browse(url: str, capture: dict | None) -> bool:
    """A research window belongs to Othello's own window system, so the plugin asks Othello to open it."""
    try:
        return bool((ask_othello("browse", {"url": url, "capture": capture}) or {}).get("opened"))
    except ValueError:
        return False


def windows_input():
    """A windowed program on Windows may find no input opened by Python, though Othello gave it a pipe: open that one."""
    try:
        import ctypes
        import msvcrt
        get = ctypes.windll.kernel32.GetStdHandle
        get.restype = ctypes.c_void_p
        handle = get(ctypes.c_ulong(0xFFFFFFF6))
        if not handle or handle == ctypes.c_void_p(-1).value:
            return None
        return open(msvcrt.open_osfhandle(handle, os.O_RDONLY), "rb")
    except (ImportError, AttributeError, OSError, ValueError):
        return None


def end_with_othello() -> None:
    """Othello holds this program's input open. When Othello ends, however it ends, the input closes and so does this."""
    pipe = sys.stdin.buffer if sys.stdin is not None else windows_input()
    if pipe is None:                     # nothing to watch: Othello ends this program itself when it closes
        while True:
            time.sleep(3600)
    try:
        while pipe.read(4096):
            pass
    except (OSError, ValueError):
        pass
    os._exit(0)


def start(where: str, folder: str, port: int, gdelt: dict | None, key: str | None = None):
    app = desktop_app()
    app.skip_server_name_lookup()
    if folder:
        os.makedirs(folder, mode=0o700, exist_ok=True)
    service = load("clavis_othello_service", os.path.join(DESKTOP, "service.py"))
    page = Page(app, service, where, folder)
    try:
        page.social = load("clavis_othello_social", os.path.join(HERE, "social", "__init__.py"))
    except Exception as e:                 # Othello Social may fail as a whole; Clavis goes on without it
        page.social, page.social_problem = None, "%s: %s" % (type(e).__name__, str(e)[:200])
    service.Handler = handler(service, page)
    info = service.start(folder, agent="ClavisOthello/" + build_number(), port=port, gdelt_files=gdelt, key=key, browse=None)
    return app, service, page, info


def run_plugin(folder: str, port: int, gdelt: dict | None) -> int:
    key = os.environ.pop("CLAVIS_OTHELLO_KEY", None)
    _app, _service, _page, info = start("tab", folder, port, gdelt, key)
    if not info or (port and not info["url"].endswith(":%d" % port)):
        return 3                         # Othello expects it at this address; another program has it
    if sys.stdout is not None:
        print("ready " + json.dumps({"url": info["url"], "file": info.get("file")}), flush=True)
    end_with_othello()
    return 0


def run_window(gdelt: dict | None, check: str | None = None) -> int:
    app = desktop_app()
    store = app.storage_dir()
    folder = os.path.dirname(store) if store else None
    if not check and not app.testing() and app.another_copy_is_open():
        return 0
    if not check:                        # as Clavis's own app opens: a run that did not finish means safer graphics
        try:
            app.prepare_windows_graphics(app.begin_session())
        except Exception:
            app.log_problem("graphics: could not be chosen; full graphics", sys.exc_info())
    app, service, page, info = start("window", folder, APP_PORT, gdelt)
    import webview
    research = load("clavis_othello_research", os.path.join(DESKTOP, "research.py"))
    opened = {}

    def browse(url, capture=None):
        if not isinstance(capture, dict):
            return bool(app.browse(url))
        w, _bridge = research.open_research_window(webview, url, capture, title=NAME, by="a person, in " + NAME,
                                                   log=app.log_problem, previous=opened.get("w"))
        opened["w"] = w
        return w is not None

    service.STATE["browse"] = browse
    width, height = app.last_window_size()
    try:
        webview.settings["ALLOW_DOWNLOADS"] = True
    except (AttributeError, TypeError):
        pass
    window = page.window = webview.create_window(NAME, info["url"] + "/", width=width, height=height,
                                                 min_size=(app.MIN_WIDTH, app.MIN_HEIGHT), background_color=app.BACKGROUND, text_select=True)
    app.remember_window_size(window)
    if check:
        threading.Thread(target=_check, args=(window, check), daemon=True).start()
    webview.start(private_mode=False, storage_path=store) if store else webview.start(private_mode=False)
    if not check:
        app.end_session()
    service.stop()
    app.end_now(0)                       # nothing left waiting may keep the app open
    return 0


def _check(window, report: str) -> None:
    """For the build machines: does the app's own window open, with Clavis's page ready in it?"""
    out, end = {"ok": False}, time.time() + 90
    while time.time() < end and not out["ok"]:
        time.sleep(1)
        try:
            out["title"] = window.evaluate_js("document.title")
            out["bridge"] = window.evaluate_js("!!(window.pywebview&&window.pywebview.api&&window.pywebview.api.web_get)")
            out["ok"] = bool(window.evaluate_js("window.__cvReady === true")) and bool(out["bridge"])
        except Exception as e:
            out["error"] = str(e)[:200]
    with open(report, "w", encoding="utf-8") as f:
        json.dump(out, f)
    os._exit(0 if out["ok"] else 1)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="clavis-othello")
    ap.add_argument("--plugin", action="store_true", help="run inside Othello, without a window")
    ap.add_argument("--folder", help="where the plugin keeps its files (Othello gives it)")
    ap.add_argument("--port", type=int, default=PLUGIN_PORT)
    ap.add_argument("--gdelt", default="", help="GDELT's 15-minute files, as JSON; empty for none")
    ap.add_argument("--check-window", metavar="REPORT", help="open the window once, write a report, and stop")
    a = ap.parse_args(argv)
    gdelt = json.loads(a.gdelt) if a.gdelt else None
    if a.plugin:
        if not a.folder:
            ap.error("--plugin needs --folder")
        return run_plugin(a.folder, a.port, gdelt)
    if gdelt is None and not a.check_window:
        gdelt = {"keep_days": 4, "backfill_hours": 12.0, "languages": "all"}
    return run_window(gdelt, a.check_window)


if __name__ == "__main__":
    sys.exit(main())
