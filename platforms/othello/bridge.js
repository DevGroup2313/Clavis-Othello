/* CLAVIS OTHELLO · THE PAGE'S BRIDGE. Clavis's page asks its desktop app for a few things (open a page, save a file, ask
   Brave Search or a SearXNG). In Clavis's own apps that is window.pywebview.api. Here the page is served by Clavis
   Othello's own program, so the same calls go to it over this computer's own address, with a key only this page holds.
   Where the page is shown decides what "open" means:
     "tab"     inside Othello, in its Clavis tab: a page opens in the same view, and nothing opens another browser;
     "frame"   Othello running in a web browser: the address is handed to Othello, which shows it its own way;
     "window"  Clavis Othello opened on its own: a page opens in its own browser window, as in Clavis. */
(function () {
  "use strict";
  var KEY = "__PAGE_KEY__", WHERE = window.parent !== window ? "frame" : "__WHERE__", NAMES = __NAMES__;
  function ask(name, args) {
    return fetch("/bridge/" + name, { method: "POST", headers: { "Content-Type": "application/json", "X-Page-Key": KEY }, body: JSON.stringify(args) })
      .then(function (r) { return r.json(); }).then(function (d) { if (d && d.error) throw new Error(d.error); return d && d.value; });
  }
  function open(url) {
    url = String(url || "");
    if (!/^https?:\/\//i.test(url)) return Promise.resolve(false);
    if (WHERE === "frame") { window.parent.postMessage({ othello: "open-link", url: url }, "*"); return Promise.resolve(true); }
    if (WHERE === "tab") { location.assign(url); return Promise.resolve(true); }
    return ask("browse", [url, document.documentElement.lang || "en"]);
  }
  var api = { browse: open, open_url: WHERE === "window" ? function (u) { return ask("open_url", [u]); } : open };
  NAMES.forEach(function (n) { if (!api[n]) api[n] = function () { return ask(n, [].slice.call(arguments)); }; });
  function offer() {
    if (!window.pywebview) window.pywebview = {};
    if (!window.pywebview.api) window.pywebview.api = {};
    for (var k in api) window.pywebview.api[k] = api[k];
  }
  offer();
  window.addEventListener("pywebviewready", offer, true);  /* pywebview lays its own object over ours when it is there */
  window.ClavisOthello = { where: WHERE };
  if (WHERE !== "window") window.open = function (u) { open(new URL(String(u || ""), location.href).href); return null; };
})();
