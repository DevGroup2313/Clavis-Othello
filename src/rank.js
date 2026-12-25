/* CLAVIS OTHELLO · ORDER BY RELEVANCE. The free indexes each answer in their own order, by their own lights; read one after
   another they put an old forum beside the page you wanted. Here every answer is read again against the words asked, and
   the list is made anew. No model and no guess: only counts anyone can check.
     - which of your words an answer holds, the uncommon ones counting most (measured in the answers themselves), and more
       in its title than in its summary; a title that is about your words and little else before one that mentions them;
     - your words standing together, in your order;
     - the site itself, when what you asked is its name (its address, its initials, or the official site Wikidata records);
     - how many other sites link to its site (linked.js, from The Majestic Million), counted less where anyone may post;
     - the place each index gave it, and how many indexes agree;
     - Clavis's own reading of the source (a government, a university, a scholarly publisher a little more);
     - for a search about news, how recent it is.
   Then no site holds more than two of ten places, unless it is the site you named. */
(function (root) {
"use strict";
var LV = root.LV = root.LV || {}, R = LV.rank = {};
function fold(s) { return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); }
var SMALL = {}; ("a an the and or of to in on at by for with from as is are was were be how do does what who where when why which i my me you your it its " +
  "le la les un une des du de et ou en au aux dans pour par sur avec est sont que qui quoi comment").split(" ").forEach(function (w) { SMALL[w] = 1; });
/* one form for a word's plain endings, so "stains" finds "stain" and "programming" finds "program" */
function stem(w) {
  if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && /[^su]s$/.test(w)) w = w.slice(0, -1);
  if (w.length > 5 && /ing$/.test(w)) { w = w.slice(0, -3); if (/([^aeiouls])\1$/.test(w)) w = w.slice(0, -1); }
  else if (w.length > 4 && /ed$/.test(w)) { w = w.slice(0, -2); if (/([^aeiouls])\1$/.test(w)) w = w.slice(0, -1); }
  return w.length > 4 && /e$/.test(w) ? w.slice(0, -1) : w;
}
function tokens(s) { return fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(stem); }
function address(u) {
  try { var x = new URL(u), h = x.hostname.toLowerCase().replace(/^(www|m|en|mobile)\./, ""), p = h.split("."),
      two = p.length > 2 && /^(co|com|org|gov|ac|net|edu|gob|gouv|or|go)$/.test(p[p.length - 2]) && p[p.length - 1].length === 2;
    var site = p.slice(two ? -3 : -2).join("."), name = p[p.length - (two ? 3 : 2)] || p[0];
    var path = decodeURIComponent(x.pathname).replace(/\/(index|home|default)?(\.\w{2,5})?\/?$/i, "");
    return { host: h, site: site, name: name, front: h === site || p.length <= 3 ? !path || /^\/[a-z]{2}(-[a-z]{2})?$/i.test(path) || /^\/(news|home|portal)$/i.test(path) : false, path: path, sub: h !== site }; }
  catch (e) { return { host: "", site: "", name: "", front: false, path: "", sub: false }; }
}
R.stem = stem; R.address = address;
var KIND = /^(news|newspaper|magazine|official|website|site|homepage|org|online|company|organisation|organization|journal)$/,   // says what the thing is, not its name
    POSTS = /^(blogspot|wordpress|tumblr|medium|github|gitlab|youtube|facebook|twitter|x|instagram|tiktok|linkedin|pinterest|reddit|slideshare|scribd|quora|weebly|wixsite|archive|issuu|flickr|soundcloud|bsky|wikipedia|wikimedia|yahoo|google|microsoft|apple|amazon)\./;
R.small = function (w) { return !!SMALL[w]; };
R.named = function (raw) { var core = raw.filter(function (w) { return !SMALL[w]; }), bare = core.filter(function (w) { return !KIND.test(w); }); return bare.length ? bare : core; };

R.newsy = function (q) { return /\b(news|latest|today|breaking|this week|yesterday|live|update|updates|actualites?|20[2-9]\d)\b/.test(fold(q)); };

/* lists: [{src, items:[{title,url,snippet,date,vet,official}]}]; gives back one list, best first, each with .score and .why */
R.merge = function (lists, query, opt) {
  opt = opt || {};
  var all = tokens(query), raw = fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  var words = all.filter(function (w, i) { return !SMALL[raw[i]]; }); if (!words.length) words = all.slice();
  words = words.filter(function (w, i) { return words.indexOf(w) === i; });
  var by = {}, out = [];
  lists.forEach(function (L) { (L.items || []).forEach(function (x, i) {
    var k = (LV.cleanUrl ? LV.cleanUrl(x.url) || x.url : x.url).replace(/^https?:\/\/(www\.)?/, "").replace(/[#].*$/, "").replace(/\/$/, "").toLowerCase() || x.id;
    if (opt.seen && opt.seen[k]) return;
    var had = by[k];
    if (had) { had._rr += 1 / (3 + i); had._n++; if (x.official) had.official = x.official;
      if (!had.thumb && x.thumb) had.thumb = x.thumb; if ((x.snippet || "").length > (had.snippet || "").length) had.snippet = x.snippet; return; }
    x.key = k; x._rr = 1 / (3 + i); x._n = 1; by[k] = x; out.push(x); }); });
  if (!out.length) return out;
  /* how common each word is among these answers: a word in nearly all of them tells little apart */
  var df = {}, N = out.length;
  out.forEach(function (x) { x._a = address(x.url); x._t = tokens(x.title); x._s = tokens(x.snippet); x._p = tokens(x._a.host + " " + x._a.path);
    var has = {}; x._t.concat(x._s, x._p).forEach(function (w) { has[w] = 1; }); words.forEach(function (w) { if (has[w]) df[w] = (df[w] || 0) + 1; }); });
  var idf = {}, sum = 0; words.forEach(function (w) { idf[w] = Math.log(1 + (N + 1) / ((df[w] || 0) + .5)) + .3; sum += idf[w]; });
  var joined = raw.join(""), core = raw.filter(function (w) { return !SMALL[w]; }), bareJ = R.named(raw).join(""), coreJ = core.join(""),
      first = raw.map(function (w) { return w.charAt(0); }).join(""), firstCore = core.map(function (w) { return w.charAt(0); }).join("");
  var newsy = R.newsy(query), now = opt.now || Date.now();
  function part(list) { var g = 0; words.forEach(function (w) { if (list.indexOf(w) >= 0) g += idf[w]; }); return g / sum; }
  function together(list) { if (words.length < 2) return 0; var n = 0; for (var i = 0; i + 1 < words.length; i++) for (var j = 0; j + 1 < list.length; j++)
    if (list[j] === words[i] && (list[j + 1] === words[i + 1] || list[j + 2] === words[i + 1])) { n++; break; } return n / (words.length - 1); }
  out.forEach(function (x) {
    var a = x._a, t = part(x._t), s = part(x._s), p = part(x._p), any = part(x._t.concat(x._s, x._p)), why = [];
    var about = x._t.length ? t * Math.min(1, (words.length + 1) / (x._t.length + 1)) : 0;
    var sc = 2.6 * t + 1.1 * s + .7 * p + 1.3 * about + .8 * together(x._t) + .3 * together(x._s);
    if (any > .999) sc += .7; else if (any < .5) sc -= 1.2 * (1 - any);
    /* the site whose name was asked: its own name, or its initials when several words were asked */
    var nm = a.name.replace(/[^a-z0-9]/g, ""), named = 0;
    if (nm && (nm === joined || nm === coreJ || nm === bareJ || nm === "the" + bareJ)) named = 1;
    else if (raw.length > 1 && nm.length > 1 && (nm === first || nm === firstCore)) named = .8;
    if (x.official) named = x.official === "part" ? .55 : 1.2;     /* "part": the official site of the thing the search begins with */
    var ln = LV.linked ? LV.linked(a.site) : 0;
    if (named) { sc += named * (a.front ? 3.4 : .9) * (x.official || !LV.linked ? 1 : .6 + .6 * ln);     /* of two sites with one name, the one others know */ why.push(x.official ? "official" : "name"); }
    else if (core.length > 1 && nm.length > 2 && core.some(function (w) { return w === nm; })) { sc += .6; why.push("name"); }
    sc += 1.6 * Math.min(1, x._rr / .5) + .35 * (x._n - 1);
    if (ln) sc += 1.9 * ln * (POSTS.test(a.site) ? .35 : 1) * Math.min(1, any + .15);
    var tr = x.vet && x.vet.trust; sc += tr === "high" ? .4 : tr === "medium" ? .2 : 0;
    if (x.src === "wikipedia" && fold(x.title).replace(/[^\p{L}\p{N}]+/gu, " ").trim() === raw.join(" ")) sc += 1.4;
    if (newsy && x.date) { var d = (now - Date.parse(x.date)) / 864e5; if (d >= -1) sc += .9 * Math.exp(-Math.max(0, d) / 14); }
    x.ad = tr === "ad"; x._any = any; x.named = named > 0; x.why = why; x.score = sc; });
  out.sort(function (a, b) { return (a.ad ? 1 : 0) - (b.ad ? 1 : 0) || b.score - a.score; });
  /* room for other sites: a third answer from one site waits until the next ten */
  var room = opt.room || 10, done = [], left = out;
  while (left.length) { var n = {}, later = [], put = 0;
    left.forEach(function (x) { var k = x._a.site, most = x.named ? 3 : 2; if (put < room && (n[k] || 0) < most) { n[k] = (n[k] || 0) + 1; done.push(x); put++; } else later.push(x); });
    if (later.length === left.length) { done = done.concat(later); break; } left = later; }
  done.forEach(function (x) { ["_a", "_t", "_s", "_p", "_rr", "_n", "_any"].forEach(function (k) { delete x[k]; }); });
  return done;
};
if (typeof module !== "undefined" && module.exports) module.exports = R;
})(typeof window !== "undefined" ? window : globalThis);
