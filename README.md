CLAVIS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse engineering or commercial use
without the author's written permission. The parts carried inside under their own licences (WordNet, SCOWL,
citeproc-js, the CSL styles, PDF.js and the fonts) keep them: see `vendor/` and `fonts/`.

# Clavis: the Offline Project's search engine

> **This repository, Clavis-Othello,** is the Clavis that Othello (DevGroup2313/Othello) builds in as its browser: all of
> Clavis-Mac with its history, plus a news search that finds other outlets' reports of one event (`POST /v1/news`:
> GDELT's 15-minute files in English and in other languages, kept on the computer (credited to The GDELT Project, https://www.gdeltproject.org/), GDELT's search with a time window, Wikipedia's daily Current events pages, and each outlet's own news sitemap as listed
> in its robots.txt) and the research window as a
> module Othello imports (`platforms/desktop/research.py`). See HANDOFF.md, "Clavis-Othello".
>
> Since 25 December 2026 it is an app of its own as well, **Clavis Othello** (`platforms/othello/clavis_othello.py`). Othello
> starts it as a separate program and shows it in its Clavis tab; it also opens by itself, with its own window. Its web
> search orders results by relevance (`src/rank.js`) and needs no key; a Brave Search key is optional. The popularity of
> sites comes from The Majestic Million (https://majestic.com/reports/majestic-million), CC BY 3.0, and official sites from
> Wikidata (CC0). See HANDOFF.md, "Clavis Othello, the app".
>
> It also holds Othello Social's connectors for X, TikTok and YouTube (`platforms/othello/social`). They give a platform's
> own search address and turn a post's link into one form. When asked, they read the platform's public embed address once
> for a saved post. They need no key, and they do not read search results.
>
> Inside Othello a result has a "Save post" key, and Othello's Saved posts window has its page here (`platforms/othello/saved`).
> That window and the sticky notes are moved and sized by the same code, `src/floating.js`, taken out of `src/schedae.js`
> without changing what a note does. `tools/build.py` copies it, and the note's look, for the window.

A search engine in the family of Carpe Diem, The Forge, Ingenium and Inkwell, with no AI anywhere in it. Its seal is a
gold key whose bow holds the family's four-pointed star, on an ivory face in a slim onyx bezel (onyx and gold by
night), drawn in layers that stand at their own depths and move. Its keys are real keys standing on their own edge, as Inkwell's are,
and no scroll bar is ever drawn anywhere in it.

- **Everyday**: the open web (Marginalia, an independent non-commercial index), Wikipedia with Wikidata's facts,
  pictures (Openverse, Wikimedia Commons), books (Open Library), places (OpenStreetMap), news (GDELT, Hacker News),
  questions and answers (Stack Exchange), code (GitHub), a dictionary (WordNet on the device, Wiktionary online) and
  the Internet Archive. "Search elsewhere" opens Google with its "Web" results only and DuckDuckGo without AI.
- **Scholarly**: OpenAlex, Crossref, Europe PMC, PubMed, DOAJ and Semantic Scholar, joined into one record per work,
  retractions left out, every work vetted in Ingenium's words ("Preprint: not peer-reviewed", "peer review confirmed
  (journal listed in DOAJ)"), filters (years, kind, free to read, peer-reviewed journals), who cites it, what it cites,
  related works, author pages, and citations in Inkwell's styles by the same engine (APA, MLA, Chicago, Harvard, IEEE,
  Nature, MHRA, OSCOLA) with BibTeX, RIS and CSL-JSON for Fontes and Inkwell.
- **Offline**: Keep any result; a Wikipedia article is kept whole, pictures included, and reads here with no
  connection. Your own files (text, Markdown, web pages, PDF, BibTeX, RIS) join the library. "Take a topic offline"
  keeps the first Wikipedia articles on a subject. With no connection, the same search comes back from the answers kept,
  and anything else is found in the library by a full-text index on the device (BM25). Sums, conversions, dates, the
  dictionary and spelling are worked out on the device.
- **In three languages**: English, French and Haitian Creole, chosen in the bar, the menu or Display. Every line is
  translated, the thoughts panel and the quiet screen included, dates are written in Kreyòl (samdi 21 novanm 2026), and a
  test walks every room in French and in Kreyòl and fails on any English left behind.
- **For an AuDHD mind**: ten results to a page with numbered pages (never an endless scroll); the question you came
  with kept in view, with "Found it"; the family's side column, exactly as Carpe Diem has it (🔔 notifications and
  reminders, 🌿 Ingenium's quiet screen, 💭 the thoughts panel with "Search it later", 🌙 day or night, ⏳ the Clepsydra,
  🗒️ Schedae); the Clepsydra is Carpe Diem's focus clock (sprints, short and long breaks, a chime, Custodia's break guard)
  and counts a search's minutes with a gentle time check that offers to put the rest aside; Day, Dusk and Night; text
  size, roomy spacing, Atkinson Hyperlegible letters, a reading ruler, calm results, Motion at Full, Calm or Still;
  Display laid out in rooms with a tip under every choice and a box that finds any setting.
- **The family's tools, built in**: Schedae, Carpe Diem's sticky notes (six papers by day and by night, a note floats
  over every page until unpinned, and its words go to the library); Fontes, the family's well of sources, in a room of
  its own dressed in Clavis's colours ("Add to Fontes" in Cite); the family's right-press edit menu on every field and on
  chosen text (Copy and Paste reach the device's clipboard through each app, so words move freely to and from every
  other program); and Clavis's own lists in place of the system's popups.

## Where each app lives

| Device | Repository | What to download from its Releases page |
| --- | --- | --- |
| Mac (Intel and Apple silicon) | DevGroup2313/Clavis-Mac (this one) | `Clavis-Mac.zip`: unzip, drag Clavis to Applications. Uninstall: drag it to the Bin. |
| Windows | DevGroup2313/Clavis-Window | `Clavis-104-Windows-Setup.exe` (the number is the build): installs for you alone, no administrator password; uninstall in Settings, Apps. `Clavis-Windows.zip` runs without installing. |
| Fire tablet, Android | DevGroup2313/Clavis-IOS-Android | `clavis.apk`: open it on the tablet and allow the install. Uninstall: hold its icon, Uninstall. |
| iPhone, iPad | DevGroup2313/Clavis-IOS-Android | `Clavis.ipa`: install with Sideloadly, as the family's apps are. Uninstall: hold its icon, Remove App. |
| Any browser | DevGroup2313/Offline-project-forest, `clavis/` | the website's copy; installs from the browser and opens with no connection. |

Every app keeps its library on the device it runs on (on a Mac in `~/Library/Application Support/Clavis`, on Windows in
`%LOCALAPPDATA%\Clavis`), and the desktop apps serve the page only to their own machine, at 127.0.0.1 port 42071.

## How it is made

- `src/` holds the sources. `python3 -I tools/build.py` writes `clavis.html` (the whole app in one file: its fonts,
  dictionary, word list, citation engine and styles, PDF reader and seal are inside it), `sw.js` and `icons/`.
- The page names its build number in its head, `<meta name="version">` (from `app.json`'s `pass`, since build 105), where
  Ingenium's Fabrica and its app library read an app's number, so Fabrica's test sees each build move forward. Since build 106 it
  names no file it does not carry: its web manifest and home-screen icon are linked when it is served from the web, where those
  files are, so a copy of the page alone passes Fabrica's test of the files it names; and a window that cannot keep storage refuses
  the question of keeping the library without an error.
- Since build 107 the Mac and Windows apps end when their window closes. Before, the page server answered each connection on
  a thread that was not a background thread; the web view can leave a connection open and silent, and after the window
  closed the app waited on that thread for ever, so it stayed in the Dock with the spinning wheel until it was forced to quit.
  Now those threads never hold the app open, a silent connection is let go after 30 seconds, and once its window is closed
  the app ends itself after a one second pause (so the web view finishes writing the library), whatever else is still
  waiting. `platforms/desktop/app.py` holds it; each Mac and Windows build closes the app's window as the close button does
  and checks that the app ends, beside the same app without the fix, which hangs.
- Build 108 (approved on her previews, 22 November 2026): the bar wears the same layered seal as Home, the long slim key, never the
  bold mark; every seal is the family's silent fidget button (it lifts, sinks, knocks and plays a flourish on each press, as
  Ingenium's seal key, with no sound); the seals are smaller (bar 1.75rem, Home 5rem, the welcome card 5.5rem, About 5rem); the bar's
  keys stand together at the right in Clavis's own capsule, a fold key first that slides them away and back (remembered,
  `clavis_topbar`); the spark that crossed the onyx keys and the shine that swept the seal are gone (nothing glows at rest); keys
  lift 2 px under the pointer and Home's cards lean to it; the welcome card is never squeezed on a short window; Home's rosette no
  longer makes the page scroll sideways (on a phone, or a window under 1180 px).
- Build 109 (approved on her previews, 22 November 2026): every key is a real key, as Inkwell's door keys are, a capsule standing on a
  solid edge of its own colour (gilt by day, onyx with a faint gilt rim by night); under the pointer it rises on that edge, which grows
  with it, so it never leaves its base and nothing brightens; pressed, it goes all the way down. The day paper is Ivory, with Pearl and
  Parchment (the tan worn before) in Display, Look, Paper (`data-paper`). Home is Clavis's own: no great seal and no great name over the
  search, but the date in Latin capitals, one question, and the search set into a drawer front with two index tabs (Everyday and
  Scholarly), as a library's card catalogue was its search engine, with the catalogue's cards below it. About is the family's short card
  (its maker, its place in the Offline Project, three facts, the sources and credits folded away). The seal in the bar brings the
  welcome door back after its flourish, from any page. The Mac and Windows apps open at the size their window was last closed at
  (`window.json` beside the library; `platforms/desktop/app.py`), and each Mac and Windows build resizes the real window, closes it,
  opens it again and checks it opens at that size. `tests/t_smoke.js` checks Home, the keys' edge, the paper, About and the door.
- Build 110 (her choices and words, 22 November 2026): Clavis's logo is the astrolabe ("I choose the astrolabe 3D design for the logo of
  the Clavis app"), the scholar's instrument for finding one's way, drawn as an object and not a plate: hung from its ring by a pierced
  Gothic throne, the hours in Roman numerals on its gold limb, an engraved plate, an openwork rete, and the slim gold key laid across as
  its rule. Under the pointer it sways a little on its ring; pressed, it swings, the rete turns a quarter, and the key settles on the
  present hour. The catalogue cabinet (onyx lacquer and brass, nine drawers A to Z, the middle one labelled CLAVIS) is kept as the second
  choice ("kept as backup for the logo"), in Display, Look, Logo. `src/seal_options.js` draws both; `node tools/logo_art.js` lays the
  astrolabe flat at 1024 and 128 pixels by day and by night (`art/logo/`), from which `tools/build.py` makes the browser tab's icon, the
  home-screen icon and the web app's icons (on Clavis's Ivory where a square is filled) and `tools/make_apps.py` the Mac, Windows, Fire
  tablet and iPhone icons. The Fontes key is a Clavis key carrying the Fontes fountain in Fontes's teal ("keep the generic design of the
  Fontes buttons ... but still add the Fontes app symbol"). The search card on Home rises on its edge under the pointer as the keys do
  ("I also want the search area card to be animated on hover as well to match the buttons"), and the results page's search box too. The
  header is laid out as Inkwell's: the logo larger, the name beside it and centred on it, and under the name the date in Latin capitals
  and the version ("I want it to look proper like Inkwell's and Ingenium's headers").
- Build 111 (approved on her previews, 22 November 2026): Home's catalogue cards keep their look (the ivory index card, its gilt tab and
  red ruled line) and stand in a real stack of three; under the pointer the card rises and leans and the two behind fan out; pressed, it
  settles. Their keys are entries on the card's own ruled lines, as a catalogue card's "see also" lines are, in the serif with a small gilt
  pointer; a line lifts a little under the pointer and presses into the card (her words: "with the buttons worked into the folders in the
  design", and of gold plates tried first, "gaudy and overdone"). The drawer's index tabs and the results page's tabs stand on an edge of
  their own and rise under the pointer. The Fontes key in Schedae carries Fontes's fountain. The website's copy (`Offline-project-forest/
  clavis/`) is written again, with the astrolabe's icons and the web app's manifest.
- `python3 -I tools/seal_art.py` draws the seal from `tools/clavis_seal.py`: its four layers (the plate with its name
  and date, the rays, the gold key, the star in its bow) for the page, the whole seal at 1024 px for the app icons, and
  the mark (the seal without its lettering, its key drawn bold) at 128 px for the bar, the browser tab and the smallest
  app icons.
- `python3 -I tools/make_apps.py` (after build.py) writes every app from `app.json` and the family's recipes in
  `platforms/`: `Mac project/` here, `Windows project/` in Clavis-Window, `Fire tablet project/` and `iphone-ipad/` in
  Clavis-IOS-Android, each repository's `.github/workflows/`, and the website's copy. The three repositories sit side
  by side in one folder (`clavis`, `clavis-window`, `clavis-ios-android`, next to `Offline-project-forest`).
- `src/side.js` (the reminders and the Clepsydra), `src/schedae.js` (Schedae), `src/edit.js` (the right-press menu and
  the clipboard bridge to the apps), `src/dropdown.js` (Clavis's own lists) and `src/fontes.js` (Fontes, carried whole
  in `vendor/fontes.html`) hold the family's tools. `tools/seal_concepts.py` draws the seal options offered in build 104.
- `shared/` holds the thoughts panel and the quiet screen exactly as Ingenium's `source/build/thoughts/` has them;
  `src/panels_lang.js` shows their English lines in French and Kreyòl without changing them.
- The words: the English is written at each call site with its French beside it; the Kreyòl is in `src/i18n/ht.js`
  and the shared panels' words in `src/i18n/panels.js`, both keyed by the English line. `python3 -I tools/i18n.py`
  lists every line Clavis can show (and any without its Kreyòl), and writes `i18n/review.html`, every line in the three
  languages side by side, with a column for a native speaker's corrections. `tools/ht_merge.py` adds a batch of Kreyòl.

## Its test

`python3 -m http.server 8151` in this folder, then `node tests/t_smoke.js http://127.0.0.1:8151/clavis.html OUT_DIR`
walks every room in Chromium, with every outside answer given by `tests/mock.js` (recorded from the real services in
`tests/fixtures/`), so a test sends nothing anywhere. It also opens the page from disk, as a double-click does.

`node tests/t_lang.js http://127.0.0.1:8151/clavis.html OUT_DIR` is the language harvest: in French and in Kreyòl it walks
every room, gathers every line on the screen and every field's label, and fails on any English left behind, on any line
asked for in Kreyòl without its Kreyòl, and if the shared panels do not return to English when English is chosen again.
