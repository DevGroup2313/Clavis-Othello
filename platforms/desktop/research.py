# CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED (see README.md).
"""Clavis's research window, for apps that build Clavis in (Othello).

A person browses a page themselves, for instance their own X or TikTok, signed in with their own account. The window
carries Clavis's bar (back, forward, the address) and one small panel, "Save to <app>". Nothing is taken from the
page unless the person presses Save, and then only the address, the title, the words the person selected and their
note. The page's own scripts cannot send anything: the panel's one call is checked against a secret word they never
see, and the panel sits in a closed shadow root.

The two scripts below are the same as in Clavis's own app (platforms/desktop/app.py); tests/t_research.py fails if
they ever differ. Standard library only, plus pywebview, which the calling app passes in.
"""
import json
import secrets
import time
import urllib.request

BAR_JS = r"""
(function () {
  if (window.__clavisBar) { try { window.__clavisBar.paint(); } catch (e) {} return; }
  var LANG = "__CLAVIS_LANG__";
  var WORDS = {
    en: { back: "Back", fwd: "Forward", reload: "Reload", addr: "This page’s address: type another, or words to search, and press Enter",
          copy: "Copy link", copied: "Link copied", out: "Open in your browser", fold: "Fold Clavis’s bar", open: "Clavis’s bar" },
    fr: { back: "Retour", fwd: "Avancer", reload: "Actualiser", addr: "L’adresse de cette page : tapez-en une autre, ou des mots à chercher, puis Entrée",
          copy: "Copier le lien", copied: "Lien copié", out: "Ouvrir dans votre navigateur", fold: "Replier la barre de Clavis", open: "La barre de Clavis" },
    ht: { back: "Retou", fwd: "Avanse", reload: "Rechaje", addr: "Adrès paj sa a: tape yon lòt, oswa mo pou chèche, epi peze Antre",
          copy: "Kopye lyen an", copied: "Lyen an kopye", out: "Louvri l nan navigatè w", fold: "Pliye ba Clavis la", open: "Ba Clavis la" }
  };
  var W = WORDS[LANG] || WORDS.en;
  var NS = "http://www.w3.org/2000/svg";
  var D = document, host = D.createElement("div"), root, bar, addr, folded = false;
  try { folded = sessionStorage.getItem("clavis-bar-folded") === "1"; } catch (e) {}
  function night() { try { return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { return false; } }
  function colours() {
    return night()
      ? { face: "rgba(31,24,37,0.96)", edge: "rgba(212,189,226,0.24)", ink: "#d4bde2", ink2: "#b9a6c6", hover: "rgba(212,189,226,0.14)",
          well: "rgba(255,255,255,0.07)", seal: "#d4bde2", sealInk: "#1f1825",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 6px rgba(0,0,0,0.45), 0 12px 28px rgba(0,0,0,0.5)" }
      : { face: "rgba(251,250,245,0.97)", edge: "rgba(97,56,106,0.18)", ink: "#61386a", ink2: "#7d6684", hover: "rgba(97,56,106,0.10)",
          well: "rgba(97,56,106,0.06)", seal: "#61386a", sealInk: "#fbfaf5",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 6px rgba(74,44,62,0.14), 0 12px 28px rgba(74,44,62,0.2)" };
  }
  function css(el, o) { for (var k in o) { try { el.style[k] = o[k]; } catch (e) {} } return el; }
  function icon(d, size) {
    var s = D.createElementNS(NS, "svg"), p = D.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(size || 18)); s.setAttribute("height", String(size || 18));
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.9");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); s.appendChild(p); return s;
  }
  var C = colours();
  function key(d, label, fn) {
    var b = D.createElement("button");
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    css(b, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "34px", height: "34px", margin: "0", padding: "0",
             border: "0", borderRadius: "999px", background: "transparent", color: C.ink, cursor: "pointer", flex: "none",
             transition: "background-color .15s ease, transform .15s ease" });
    b.appendChild(icon(d));
    b.addEventListener("mouseenter", function () { b.style.background = C.hover; });
    b.addEventListener("mouseleave", function () { b.style.background = "transparent"; b.style.transform = "none"; });
    b.addEventListener("mousedown", function () { b.style.transform = "translateY(1px)"; });
    b.addEventListener("mouseup", function () { b.style.transform = "none"; });
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); fn(b); });
    return b;
  }
  function shortAddress() {
    var h = location.hostname.replace(/^www\./, "");
    return h || location.href;
  }
  function go(v) {
    v = String(v || "").trim(); if (!v) return;
    if (/^https?:\/\//i.test(v)) { location.assign(v); return; }
    if (!/\s/.test(v) && /^[^\s\/]+\.[a-z]{2,}(\/|$|:|\?)/i.test(v)) { location.assign("https://" + v); return; }
    location.assign("https://duckduckgo.com/?q=" + encodeURIComponent(v));
  }
  function copy(b) {
    var u = location.href, done = function () { flash(b, W.copied); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(done, function () { old(); }); return; } } catch (e) {}
    old();
    function old() { try { var t = D.createElement("textarea"); t.value = u; css(t, { position: "fixed", opacity: "0", left: "-9999px" });
      root.appendChild(t); t.select(); D.execCommand("copy"); t.remove(); done(); } catch (e) {} }
  }
  function flash(b, text) {
    if (!addr) return; var was = addr.textContent; addr.textContent = text; addr.style.color = C.ink;
    setTimeout(function () { if (addr && addr.textContent === text) addr.textContent = was; }, 1400);
  }
  function edit() {
    var f = D.createElement("input");
    f.type = "text"; f.value = location.href; f.setAttribute("aria-label", W.addr); f.spellcheck = false;
    css(f, { width: "100%", boxSizing: "border-box", height: "30px", padding: "0 12px", border: "1px solid " + C.edge, borderRadius: "999px",
             background: C.well, color: C.ink, font: "500 13px -apple-system, 'Segoe UI', system-ui, sans-serif", outline: "none" });
    addr.textContent = ""; addr.appendChild(f); f.focus(); f.select();
    f.addEventListener("keydown", function (e) {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); go(f.value); }
      else if (e.key === "Escape") { e.preventDefault(); paint(); }
    });
    f.addEventListener("blur", function () { setTimeout(paint, 120); });
  }
  function paint() {
    C = colours();
    if (!root) return;
    while (root.firstChild) root.removeChild(root.firstChild);
    bar = D.createElement("div");
    bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", W.open);
    css(bar, { display: "flex", alignItems: "center", gap: "2px", padding: "4px", borderRadius: "999px", background: C.face,
               border: "1px solid " + C.edge, boxShadow: C.shadow, color: C.ink, boxSizing: "border-box",
               font: "500 13px/1 -apple-system, 'Segoe UI', system-ui, sans-serif", backdropFilter: "saturate(160%) blur(12px)",
               webkitBackdropFilter: "saturate(160%) blur(12px)", maxWidth: "min(720px, calc(100vw - 24px))" });
    var seal = D.createElement("button");
    seal.type = "button"; seal.title = folded ? W.open : W.fold; seal.setAttribute("aria-label", seal.title);
    seal.setAttribute("aria-expanded", folded ? "false" : "true");
    css(seal, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "30px", height: "30px", margin: "0 2px",
                padding: "0", border: "0", borderRadius: "999px", background: C.seal, color: C.sealInk, cursor: "pointer", flex: "none",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.25)" });
    seal.appendChild(icon("M12 3.2a8.8 8.8 0 1 0 0 17.6a8.8 8.8 0 1 0 0-17.6zM12 7.4a4.6 4.6 0 1 0 0 9.2a4.6 4.6 0 1 0 0-9.2zM12 1.6v3.2M12 19.2v3.2M1.6 12h3.2M19.2 12h3.2", 17));
    seal.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); folded = !folded;
      try { sessionStorage.setItem("clavis-bar-folded", folded ? "1" : "0"); } catch (x) {} paint(); });
    bar.appendChild(seal);
    if (!folded) {
      bar.appendChild(key("M14.5 5.5 8 12l6.5 6.5", W.back, function () { history.back(); }));
      bar.appendChild(key("M9.5 5.5 16 12l-6.5 6.5", W.fwd, function () { history.forward(); }));
      bar.appendChild(key("M19.2 12a7.2 7.2 0 1 1-2.1-5.1M19.4 4.6v4.2h-4.2", W.reload, function () { location.reload(); }));
      addr = D.createElement("div");
      addr.setAttribute("role", "button"); addr.tabIndex = 0; addr.title = W.addr; addr.textContent = shortAddress();
      css(addr, { flex: "1 1 auto", minWidth: "120px", maxWidth: "360px", height: "30px", lineHeight: "30px", padding: "0 14px", margin: "0 4px",
                  borderRadius: "999px", background: C.well, color: C.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  cursor: "text", boxSizing: "border-box", textAlign: "center" });
      addr.addEventListener("click", function (e) { e.stopPropagation(); if (!addr.querySelector("input")) edit(); });
      addr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); edit(); } });
      bar.appendChild(addr);
      bar.appendChild(key("M10 14a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1M14 10a4.5 4.5 0 0 0-6.4 0L5 12.6a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1", W.copy, copy));
      bar.appendChild(key("M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10", W.out,
                          function () { window.open(location.href, "_blank", "noopener"); }));
    } else { addr = null; }
    root.appendChild(bar);
  }
  host.id = "clavis-browser-bar";
  css(host, { position: "fixed", left: "50%", bottom: "14px", transform: "translateX(-50%)", zIndex: "2147483647", margin: "0", padding: "0",
              border: "0", background: "transparent", display: "block", width: "auto", height: "auto", pointerEvents: "auto" });
  root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  paint();
  (D.documentElement || D.body).appendChild(host);
  /* a link that asks for a new window opens here, so a page never sends you out of Clavis */
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var t = (a.getAttribute("target") || "").toLowerCase();
    if (!t || t === "_self" || t === "_parent" || t === "_top" || a.hasAttribute("download")) return;
    var u = a.href || "";
    if (!/^https?:\/\//i.test(u)) return;
    e.preventDefault(); location.assign(u);
  }, true);
  D.addEventListener("keydown", function (e) {
    var mod = e.metaKey || e.ctrlKey, k = (e.key || "").toLowerCase();
    if ((mod && k === "[") || (e.altKey && k === "arrowleft")) { e.preventDefault(); history.back(); }
    else if ((mod && k === "]") || (e.altKey && k === "arrowright")) { e.preventDefault(); history.forward(); }
    else if (mod && k === "l") { e.preventDefault(); if (folded) { folded = false; paint(); } if (addr) edit(); }
    else if (mod && k === "r") { e.preventDefault(); location.reload(); }
  }, true);
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint); } catch (e) {}
  window.__clavisBar = { paint: paint, host: host };
})();
"""


CAPTURE_JS = r"""
(function () {
  if (window.__clavisCapture) return;
  var NONCE = "__NONCE__", LABEL = "__LABEL__", APP = "__APP__";
  var host = document.createElement("div");
  host.style.setProperty("position", "fixed"); host.style.setProperty("right", "14px"); host.style.setProperty("bottom", "14px");
  host.style.setProperty("z-index", "2147483647");
  var root = host.attachShadow({mode: "closed"});
  function el(tag, css, text) { var e = document.createElement(tag); for (var k in css) e.style.setProperty(k, css[k]); if (text) e.textContent = text; return e; }
  var box = el("div", {"background": "#1f2a38", "color": "#f7f4ed", "font": "13px -apple-system, Segoe UI, sans-serif", "padding": "10px 12px",
    "border-radius": "10px", "box-shadow": "0 6px 24px rgba(0,0,0,.35)", "width": "260px"});
  var title = el("div", {"font-weight": "600", "margin-bottom": "4px"}, "Save to " + APP);
  var label = el("div", {"opacity": ".75", "font-size": "12px", "margin-bottom": "6px"}, LABEL);
  var hint = el("div", {"opacity": ".75", "font-size": "11.5px", "margin-bottom": "6px"}, "Select the words you want to keep (a caption, a comment), then press Save. Only what you choose is sent.");
  var note = el("textarea", {"width": "100%", "box-sizing": "border-box", "height": "48px", "border-radius": "6px", "border": "0", "padding": "4px", "font": "12px sans-serif"});
  note.placeholder = "Your note (optional)";
  var save = el("button", {"margin-top": "6px", "background": "#f7f4ed", "color": "#1f2a38", "border": "0", "border-radius": "6px",
    "padding": "5px 10px", "font-weight": "600", "cursor": "pointer"}, "Save this post");
  var state = el("div", {"font-size": "12px", "margin-top": "5px", "min-height": "1em"});
  var keep = "";
  document.addEventListener("selectionchange", function () { var t = String(window.getSelection() || ""); if (t.trim()) keep = t; });
  save.addEventListener("click", function () {
    var api = window.pywebview && window.pywebview.api;
    if (!api || !api.capture) { state.textContent = "Not ready yet: try again in a moment."; return; }
    state.textContent = "Saving…";
    api.capture({url: location.href, title: document.title, selected: keep.slice(0, 8000), note: note.value.slice(0, 2000)}, NONCE)
      .then(function (r) { state.textContent = r && r.ok ? "Saved to " + APP + "." : "Not saved: " + ((r && r.error) || "no answer"); if (r && r.ok) { note.value = ""; keep = ""; } })
      .catch(function (e) { state.textContent = "Not saved: " + e; });
  });
  box.appendChild(title); box.appendChild(label); box.appendChild(hint); box.appendChild(note); box.appendChild(save); box.appendChild(state);
  root.appendChild(box);
  (document.documentElement || document.body).appendChild(host);
  window.__clavisCapture = true;
})();
"""


def clean_app_name(name) -> str:
    return "".join(c for c in str(name or "Othello") if c.isalnum() or c in " -")[:40] or "Othello"


def capture_script(nonce: str, app: str, label: str) -> str:
    label = " ".join(str(label or "").split())[:120].replace("\\", " ").replace('"', "'")
    return CAPTURE_JS.replace("__NONCE__", nonce).replace("__APP__", clean_app_name(app)).replace("__LABEL__", label)


class CaptureBridge:
    """The research window's only link to the app: one call, used by the Save panel, checked against a secret word
    that the page's own scripts never see. The post goes only to an address on this computer, never through a proxy."""

    def __init__(self, cfg: dict, nonce: str, by: str = "a person, in Clavis", log=None):
        self._cfg = cfg
        self._nonce = nonce
        self._by = by
        self._log = log or (lambda msg: None)

    def capture(self, item, nonce):
        if not isinstance(item, dict) or not secrets.compare_digest(str(nonce or ""), self._nonce):
            return {"ok": False, "error": "not allowed"}
        to = str(self._cfg.get("to") or "")
        if not to.startswith("http://127.0.0.1:"):
            return {"ok": False, "error": "posts may only go to an app on this computer"}
        data = {"url": str(item.get("url") or "")[:4000], "title": str(item.get("title") or "")[:500],
                "selected": str(item.get("selected") or "")[:8000], "note": str(item.get("note") or "")[:2000],
                "label": str(self._cfg.get("label") or "")[:200], "by": self._by,
                "saved_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
        req = urllib.request.Request(to, data=json.dumps(data).encode("utf-8"), method="POST",
                                     headers={"Content-Type": "application/json", "X-App-Key": str(self._cfg.get("key") or "")})
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # this computer only, never a proxy
            with opener.open(req, timeout=15) as r:
                return {"ok": 200 <= r.status < 300}
        except Exception as e:
            self._log("capture: the app did not take the post: %s" % e)
            return {"ok": False, "error": "the app did not answer"}


def open_research_window(webview, url: str, capture: dict, *, title: str = "Clavis", lang: str = "en", by: str = "a person, in Clavis",
                         log=None, previous=None, size=(1100, 820), min_size=(380, 560), background="#f7f4ed"):
    """Open `url` in a new window with Clavis's bar and the Save panel. `webview` is the pywebview module of the calling
    app (its event loop must be running). Returns (window, bridge), or (None, None) if the address is not a web page or
    the window could not be made. An earlier research window (`previous`) is closed first, so only one is open."""
    log = log or (lambda msg: None)
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")) or len(url) > 8192 or not isinstance(capture, dict):
        return None, None
    nonce = secrets.token_urlsafe(24)
    app = clean_app_name(capture.get("app"))
    js = capture_script(nonce, app, capture.get("label"))
    if previous is not None:
        try:
            previous.destroy()
        except Exception:
            pass
    bridge = CaptureBridge(capture, nonce, by=by, log=log)
    try:
        w = webview.create_window("%s · research for %s" % (title, app), url, js_api=bridge, width=size[0], height=size[1],
                                  min_size=min_size, background_color=background, text_select=True)
    except Exception as e:
        log("research window: it could not be made: %s" % e)
        return None, None

    def loaded():
        for code in (BAR_JS.replace("__CLAVIS_LANG__", lang if lang in ("en", "fr", "ht") else "en"), js):
            try:
                w.evaluate_js(code)
            except Exception:
                log("research window: a panel was not drawn on this page")

    try:
        w.events.loaded += loaded
    except Exception:
        log("research window: its events could not be followed")
    return w, bridge
