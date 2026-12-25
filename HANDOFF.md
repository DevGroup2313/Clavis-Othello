# Clavis: handoff for the next session

Paste the block below into a new Claude Code session to carry on exactly where this one stopped. It is updated at
every shipped stage.

```text
Continue building Clavis, my search engine app for The Offline Project.

REPOSITORIES (clone all four side by side in one folder, as clavis (or Clavis-Mac), clavis-window, clavis-ios-android
  and Offline-project-forest: app.json's "targets" expect those folder names next to the Mac repository)
- DevGroup2313/Clavis-Mac: the app's sources (src/, tools/, tests/, art/, platforms/, app.json) and "Mac project/".
- DevGroup2313/Clavis-Window: "Windows project/" (written by Clavis-Mac's tools/make_apps.py; never edit it by hand).
- DevGroup2313/Clavis-IOS-Android: "Fire tablet project/" and "iphone-ipad/" (written by make_apps.py too).
- DevGroup2313/Offline-project-forest: the website; clavis/ is the web copy (written by make_apps.py, which skips it
  when that repository is not cloned beside the others).
- BRANCHES: builds 105 to 111 were made on branch claude/tender-fermat-3f415n; build 112 continues on
  claude/offline-search-engine-scholarly-32qvhe (fast-forwarded from 111, so it holds everything) in the three Clavis
  repositories, and in the website's repository (merged with tender-fermat's site). The live website is served from the
  website repository's default branch, claude/magical-darwin-ppq4pn, which does not carry clavis/ yet: publishing Clavis
  there waits on my word. Ship in verifiable stages: after each stage, commit, push, and give me a short release note
  plus an updated handoff prompt in the chat (and update HANDOFF.md here).
- Reference (clone read-only): DevGroup2313/Ingenium-Mac-Mini (source/build/thoughts = the shared thoughts panel and
  quiet screen; source/build/jewels = the family's cut-stone keys; source/offline_project/french = the family's French
  toolkit), DevGroup2313/Carpe-Diem-Gift (its French: tr(key, english) + UI_FR, fr_engine.js, the harvest test),
  DevGroup2313/Inkwell-Mac-Mini (web/Inkwell.html: the door and keys Clavis's now follow; fontes_v729.html: Fontes),
  DevGroup2313/Forge-Mac, DevGroup2313/The-forge-IOS, DevGroup2313/Lakay-Mac (app/Lakay.html: the family's right-press
  edit menu and Schedae, with their Kreyòl).

WHAT I WANT
- My own alternative to Google with no AI at all, in the same family as Carpe Diem, The Forge, Ingenium and Inkwell
  (design, graphics, AuDHD accessibility), working offline with online access for searches, with its own Scholarly
  mode, at the same level of quality as my other apps: sleek, refined, elegant, never bulky.
- Fully translated to French and Haitian Creole, done the way Carpe Diem's French was done and verified so nothing is
  left untranslated or wrong (native French speakers will use it).
- The family's animated, popped-out, 3D layered depth look. No green. The seal must be one harmonious design.
- A REAL app on every device (Mac, Windows, Fire tablet, iPhone/iPad): the Python wrap (pywebview) on computers, its
  icon on my devices, installed and uninstalled as an app.

STATE
- Stage 1 shipped: the working app, smoke test (tests/t_smoke.js, every outside answer mocked by tests/mock.js).
- Stage 2 shipped: six name/seal choices (kept in Offline-project-forest's history, lucerna/docs/concepts). I chose Clavis.
- Stage 2b shipped: the four app projects and their GitHub workflows.
- Stage 4 shipped: Clavis everywhere (build 101).
- Stage 4b shipped (this one, build 102): I said build 101's keys were big and bulky and its seal amateurish. Now:
  THE SEAL (I approved it, 21 November 2026: "the Key and the Star"): a slim polished onyx bezel, one gilt fillet, an
  ivory face (onyx by night), a fine double gold ring, CLAVIS in spaced Cinzel capitals with a crisp engraved edge,
  XIX · NOVEMBRIS · MMXXVI in small gold capitals, a gold star at either side, fine gold rays, and one gold key whose
  ring bow holds the family's four-pointed star (Ingenium's cut, two facets to a point) with a pearl. Drawn by
  tools/clavis_seal.py as four layers (plate, rays, key, star) that src/seal3d.js stacks in depth with the family's
  motion. The MARK is the seal without lettering, its key drawn bold with a fine onyx edge: the bar, the browser tab
  and the smallest app icons (Windows 16-64 px, Mac 32 and 64 px) use it. Three other seals were drawn for comparison
  and not chosen: the key through an open book, two crossed keys, the first concept redrawn.
  THE KEYS are Inkwell's: slim capsules raised on a thin lip of their own colour with a gilt hairline; the key that
  matters is onyx by day and gold by night; a choice among several sits in one inset track with the chosen one raised
  (the Everyday/Scholarly switch, Day/Dusk/Night, every Display choice); tabs are quiet words with the chosen one an
  onyx capsule; the search box is one capsule with a gilt ring while in use; the side buttons are bare glyphs, as
  Carpe Diem's and Ingenium's are. Keys never move under a reaching hand (the pointer only warms them); pressed, they
  seat into their lip. The cut stones are gone from Clavis (in the family they are only for app launchers).
  NO SCROLL BARS: my rule for every app. None is drawn anywhere in Clavis (the page, every panel, the shared thoughts
  panel, the Android and iPhone web views); everything still scrolls. The smoke test draws scroll bars as a real screen
  does and fails if Clavis shows one.
  Also: the welcome card fits a short window (under 760 px high); the last traces of the old green are gone (the night
  key's lip, the Dress tip in English and French); figures in Cormorant are lining (the version, the library count).
  Smoke test 78/78. Build 102 publishes from claude/festive-einstein-sjyhuk to each repository's Releases page
  (clavis-mac, clavis-windows, clavis-apk, clavis-ios).
- Stage 3 shipped (build 103): Clavis speaks English, French and Haitian Creole. The English is at each call site with
  its French beside it; the Kreyòl is one dictionary keyed by the English line (src/i18n/ht.js, 598 lines), the shared
  panels' words another (src/i18n/panels.js: the quiet screen in French and Kreyòl, the thoughts panel in Kreyòl, its
  French being its own), shown by src/panels_lang.js without changing the panels (Carpe Diem's fr_engine way). Kreyòl
  dates are written by Clavis (samdi 21 novanm 2026); counted words take no plural (5 rezilta); numbers as Haiti writes
  them (1 234,5). The language is chosen in the bar (a list: English, Français, Kreyòl), the menu and Display. In
  Kreyòl the encyclopaedia (Auto) opens in French, which holds far more; Kreyòl is a choice under Search. One glossary:
  Kenbe (Keep), Pita (Later), Li isit la (Read here), Akademik (Scholarly), Chak jou (Everyday), san koneksyon
  (offline), evalyasyon pa lòt espesyalis (peer review), Bwat la (the Inbox), Limyè (Dress), Labrin (Dusk).
  tools/i18n.py lists every line (677) and writes i18n/review.html, every line in the three languages for native
  speakers to check, with a column for corrections. tests/t_lang.js walks every room in French and Kreyòl and fails on any English
  left behind (all passed); the smoke test is 80/80 (its "with no connection" step timed out once in five runs: a wait
  in the test to harden, not a fault seen in the app).
- Stage 4c shipped (build 104), at my request ("full and absolute parity" with Carpe Diem and the family):
  THE SIDE COLUMN is Carpe Diem's, measured from Carpe Diem itself: bare glyphs with no circle, halo, filter or blur;
  48 px keys, 36 px glyphs, the lowest 52 px above the foot and 56 px apart, 44 px in from the right on a wide screen; on
  hover the glyph rises 2 px and grows by a twentieth (the button never moves); a red count on a key that holds
  something; the bell rings while reminders wait, the hourglass and the notepad turn now and then; the chevron above
  lays the keys away to the right, remembered. Order: 🔔 notifications and reminders, 🌿 quiet screen, 💭 thoughts, 🌙/☀️
  dress, ⏳ the Clepsydra, 🗒️ Schedae (src/support.js, src/side.js).
  🔔 lists what waits (searches for later, thoughts in the Inbox, a library a browser may clear, a library with no
  recent copy) with Done, Snooze 3d and Snooze 1w, and Desktop alerts. ⏳ is Carpe Diem's focus clock (Focus 25, Short 5,
  Long 15, four sessions, chime, auto-start, live countdown under the key) with Custodia's break guard (50 minutes), and
  the search's own minutes and time check.
  SCHEDAE is Carpe Diem's sticky notes (src/schedae.js), measured: the six papers (Foolscap, Primrose, Inkwell, Claret,
  Laurel, Vespers) flat by day with lit and shaded edges, and their night stock (graphite, olive bronze, midnight blue,
  burgundy, moss, plum) with the night ink #e8dcc0; tilt, lift, born and torn animations; the ⋯ menu (paper, minimise,
  unpin, notes list, To your library, copy, delete) and the notes list (search, pin, To your library, copy, delete).
  Kept on the device as a model of allowed marks (Lakay's way). Laurel is green: kept for parity with Carpe Diem
  despite Clavis's "no green" rule; say if it should go.
  THE RIGHT-PRESS MENU is the family's (src/edit.js, Lakay's and Ingenium's): Undo, Redo, Cut, Copy, Paste, Paste as
  plain text, Select all, Copy the whole field, Clear the field on any field; Copy and Select all on chosen text;
  nothing of Clavis's on the plain page; a long press on a tablet. Copy and Paste reach the device's clipboard through
  each app (read_clipboard and write_clipboard in the desktop app, clipboardRead and clipboardWrite on Android, the
  shellClipboard handler on iPhone and iPad) and the browser's clipboard on the website. It works inside Fontes too.
  CLAVIS'S OWN LISTS (src/dropdown.js): every select opens as Clavis's own menu (paper, gilt hairline, the chosen line in
  gold), never the system's blue popup; the select stays in the page, unseen, for the code and the tests.
  FONTES (src/fontes.js, vendor/fontes.html, carried whole from Inkwell) opens in a room over the search, dressed in
  Clavis's colours by day and by night, with Clavis's lists and right-press menu and no scroll bar; "Add to Fontes" in
  Cite puts a work into its well (fontes_sources). Fontes speaks English and French; in Kreyòl it opens in French.
  THE ENCYCLOPAEDIA in Kreyòl (my recommendation, taken): it opens in French (French Wikipedia holds far more articles;
  the size of each is approximate and changes), and the panel offers "Li l an kreyòl" when Wikipedia has the subject in
  Kreyòl (its language links).
  DEPTH: the seal's engraving (double ring, rays, stars) very faint behind the home page, turning slowly at Motion Full;
  the desk lit in the middle and deeper at the edges; the bar floats on frosted glass with a gilt hairline; the home
  cards carry the seal's inner gilt ring. The About page now shows the build from app.json (it had shown 100).
  Smoke test 105/105, language harvest all passed (it now walks the reminders, Schedae, a note's menu, the right-press
  menu and a list in French and Kreyòl).
- Builds 105 to 111 (22 November 2026, branch tender-fermat): the build number in the page's head for Fabrica; the Mac and Windows
  apps end when their window closes; one long slim key as the fidget button; real keys on their own gilt edge; the Ivory day paper;
  Clavis's own Home (a card catalogue's drawer with two index tabs, three catalogue cards); the family's short About; the bar's logo
  brings the welcome door back; the window opens at its last size; the astrolabe is Clavis's logo (the catalogue cabinet its second
  choice in Display, Look, Logo); the Fontes key with Fontes's fountain; the website's copy.
- Build 112 (26 November 2026, my requests of that day): Everyday/Scholarly only on the search (Home's drawer and the results page),
  not in the header; the Latin date only in the header; Home's folders in a working day's order (Pick up where you left off, On your
  desk, Kept on this device) with the recent searches written on the first folder's face; result-card labels wrap inside the card, in
  slate, bronze and graphite (no green, no red); the astrolabe sways on its ring and its rete turns at rest (Calm slower, Still still);
  Display's Auto follows the device in the browser and inside every app (the apps answer system_dark / CarpeNative.isNight; the Mac
  app allows dark mode in its Info.plist); the side keys wear Microsoft's flat Fluent emoji on Windows 10 (src/emoji_pics.js, as
  Ingenium's r182); Clavis's own pointer tips on every key (src/tips.js); Schedae's papers are Clavis's own (Vellum, Gilt, Lapis,
  Orchil, Pewter, Amethyst, each with a night paper); Ingenium's raised hover on notes, rows and entries; the loading page
  (src/boot.html, Ingenium's R151); the Windows app opens one copy at a time, uses safe graphics after a run that did not finish
  and from the first start on AMD Radeon, and says plainly when its address is held (Ingenium 6.4's way); on macOS 26 the Mac app
  gives itself and its Desktop shortcuts the round astrolabe as a custom icon (Ingenium R102); the iPhone and iPad icon and the
  website's home-screen and Dock icons are the astrolabe's gold dial and key filling the square ("I prefer the zoomed in second logo
  option for the Iphone builds, please push it everywhere"). Tests: t_smoke 135/135, t_lang all passed.
- Build 113 (26 November 2026): Display, Look offers a Day colour (Gilt, Lapis, Lavender, Wisteria: a pastel woven through the Ivory
  day, in the page's light, the header, the drawer and folder tabs, the "You came for" line, the plain labels and the results'
  titles, with gold and tan kept in the rules and glows) and a Night colour (Onyx, Midnight, Aubergine, with tan in the second ink and
  the hairlines). Previews of the real app in all seven: https://claude.ai/artifact/HTJ9fttzMkGYwTDMdffUmF. Defaults stay Gilt and
  Onyx until I choose. Also: Home's recent searches no longer appear twice; the results leave the side column its own lane.
- Builds 114 and 115: the desktop guards (one copy at a time, the unfinished-run mark, safe graphics, the address wait) were made to
  stand aside for GitHub's own tests, which kill copies they make hang on purpose; the address counts as held only when a copy answers.
- Build 116: the weather, as Google shows it (src/weather.js): "weather in Paris", "Tokyo forecast", "météo Lyon", "tan Pòtoprens", or
  "weather" alone; the place and its local time, the temperature with the sky, feels like, humidity, wind, rain, UV; the next 24 hours; the
  week with each day's range on a gilt bar; sunrise and sunset; °C/°F (the device's habit first); other places of the same name; places
  kept; the last forecasts kept for no connection. Open-Meteo (free, no key, credited). Tests: t_smoke 140/140, t_lang all passed.
- Build 117: Travel (src/travel.js, the room #/travel, in the Menu, on Home's desk, and offered above any trip search): the airport
  finder (OurAirports, public domain, 4,006 airports with a scheduled service, carried in the page; a town with none, such as Oxford,
  is offered its nearest airports); one press to compare every airline's fares on Google Flights, Skyscanner, Kayak, Momondo and ITA
  Matrix at the very trip; the airlines of both ends (and those that serve Haiti) to book directly; trains and coaches from the
  operators; when to book and when to fly from Google's published averages (domestic about 39 days ahead, international about 89, Monday
  to Wednesday about 13% cheaper than the weekend, a stop about 22% cheaper than nonstop, the booking day worth only about 1.3 to 1.4%),
  with their sources; her own fare diary for each route (no limit; each new fare judged low, typical or high by her records; the
  cheapest weekday, lead time and month by her own fares); the destination's weather. LIVE FARES wait on a data source: Amadeus closed
  its self-service APIs on 17 July 2026 (Enterprise contracts only); Kiwi's and Travelpayouts' search APIs ask for 50,000 users a month;
  Duffel's free mode is sandbox fares. Tests: t_smoke 150/150, t_lang all passed.
- CI after build 117: all four builds of 117 passed and are on the Releases pages (Mac, Windows, Fire tablet, iPhone and iPad).
  Build 116's Windows run failed once in "Open at the size it was closed at" (the app opened, and its test thread never logged its
  resize; the same test passed on 115 and 117). In the source since then, carried at the next build: platforms/desktop/app.py's
  test close has a watchdog that writes where every thread waits into the log the workflow prints, if it ever stalls again.
- Build 118 (27 November), my words: "The page still looks too tanned and needs to be made lighter, please remove the deep tan shade
  off the Clavis app on Day mode" and, of Travel, "it is too much all at once and makes the page too long. I don't want to keep
  scrolling". The lighter day (src/clavis.css, the build 118 sections): the keys, chips and cards stand on a light pearl edge that takes
  a breath of the Day colour (it was a deep tan, #cbb486); shadows and hairlines are a neutral grey (--fam 32,30,28, was brown); no
  tan glow at the foot of the page; Gilt is lighter and its results' titles are onyx; the line that keeps what you came for is a pale
  wash; the index card's top rule (a faded red, which read as peach) and the search's ring take the Day colour. Dusk and Night as
  they were. Travel on one screen (src/travel.js): the trip in two short lines, the timing at a glance in one line, then tabs, one
  at a time (Fares, Airlines, Trains, When to book, Fare diary, Weather); every comparison opens on Fares; the routes with a diary
  are offered before a trip; the diary shows its latest six fares with "Show all". The Colourways page
  (https://claude.ai/artifact/HTJ9fttzMkGYwTDMdffUmF) was re-photographed on 118, Travel included, its pictures built into the page.
  Tests: t_smoke 158/158 (the page fits 1440x900 with no scrolling; one panel at a time; no deep tan edge), t_lang all passed.
- Build 119 (27 November), my words: "You still have the tan shade all over the app, I told you to remove it."; "The logo has a weird
  animation on the introduction door, it has a weird blur on it and gradually layers on and it looks bad, please remove this animation
  and do it properly."; "I want the logo to have the same signature sway and animation of all of the apps from the Offline Project."
  - No tan by day: every surface is white or pearl (Ivory #fcfcfa with white paper; Pearl a cooler white); keys, tabs, folder tabs,
    the search well and the loading page too; Gilt has no wash at all (its gold only in fine lines, the seal, the date, small labels).
    Parchment, the tan paper, is retired from Display; a stored Parchment opens as Ivory. Shadows and hairlines are neutral grey.
  - The door: no spring-in for the seal (its 3D layers blurred while it grew), no rise-in for the card, and the loading page steps
    aside in one frame (it used to fade its own logo over the door's); the seal's layers are shown together, decoded first.
  - The family's signature sway (Ingenium r104 islSway, Carpe Diem cdb3lSway): a new idle layer (.s3-idle) turns every seal 18 degrees
    each way and 5 of tilt over 7 seconds, perspective four times its width; paused under the pointer; Calm halves it; Still stops it.
    The astrolabe plays the family's flourishes when pressed (as Ingenium's seal), then its rule settles on the hour.
  - Tests: t_smoke 163/163 (no tan surface; Parchment opens as Ivory; the door and seal stand at once; the test now waits for Home
    to finish drawing before it types), t_lang all passed. The Colourways page was re-photographed on 119.
- Build 120 (27 November), my words: "I want you to use the wisteria lane but I want the colours of the app to be adjusted further to
  best compliment the cooler shade of wisteria and really improve the look of the app." Wisteria is the Day colour (the default, and given
  once to every copy, flag clavis_wisteria120; another can still be chosen in Display, Look, where Wisteria now comes first). It is the
  blue-violet of the flower (t1 #f4f1fb, t2 #e5ddf4, t3 #9b86cf, ink #46357a), and the day is tuned to it: cool white paper (#fafafd),
  violet-grey shadows and hairlines (--fam 44,36,78), wisteria edges and lines on the keys, deep wisteria titles and links, the onyx keys
  with a breath of violet under their gold letters, wisteria light top left and periwinkle top right, the header's fine line wisteria
  with gold at its centre. Gold is the complement (seal, date, letters on onyx, small labels). Night unchanged (Onyx and gold).
  Tests: t_smoke 164/164, t_lang all passed. My choice of colours (request 1 below) is DONE: Day Wisteria, Night Onyx.
- Build 121 (27 November), my words of build 120: "This looks way too cool, I didn't ask you to change the shade of wisteria. Also, the
  dark gold font colour looks bad against that really cool background." Build 120's cool palette is undone: Wisteria keeps its own shade
  (t1 #f5ecf6, t2 #e8d6ea, t3 #b48cbb, ink #61386a, a light lilac with a breath of rose), the page is build 119's white, the shadows a
  neutral grey with a breath of mauve (--fam 36,30,38). Tuned to Wisteria: every dark gold letter by day (--gold-ink: the date, the
  small capitals, the A to Z plate, Keep, the card pointers, the airport codes, a middling source's label) is wisteria plum #6b4776; the
  keys stand on a soft wisteria edge #e2d8e3 with a fine wisteria line; the header's fine line, the focus ring and the links are
  wisteria. The seal stays gold, and so do the pale gold letters on the onyx keys. Night unchanged. NOTE FOR LATER: do not change the
  shade of the colour she chooses; tune the rest of the app to it. Tests: t_smoke 164/164, t_lang all passed.
- Build 122 (27 November), my words: "Clavis still looks too cool and not warm and bright, the Day mode display looks way off."; "I like
  the aubergine look for Night mode for Clavis, please make the change"; "I approve of the previews". The Wisteria day is warm and bright
  with no tan: a white page with a breath of rose (#fdf9fa), a bright light at the top with wisteria-rose at its corners, warm plum
  shadows and hairlines (--fam 74,44,62), rose-wisteria key edges (#eddae5), warmer reading greys, the former dark gold letters in a warm
  plum (#7a416f); Wisteria's own shade untouched. Night is Aubergine (its shade untouched), given once to every copy (flag
  clavis_aubergine122), first in Display; the loading page wears the night chosen. Tests: t_smoke 165/165, t_lang all passed.
- Build 123 (27 November), my words: "I don't like the thick chunky look of the search button and I really dislike the harsh gold colour
  on Night mode, it detracts from the aubergine colour, please fix it." The Search key is a slim capsule (2rem high, lighter letters, a
  1.5px edge, a soft shadow), day and night. On the Aubergine night the gold gives way to soft wisteria lilac (keys, small capitals and
  date, links, plate, Keep, header line, the seal's light, the shared panels' accents); the second ink and hairlines are lilac-grey. The
  seal stays gold (the logo); Onyx and Midnight keep their gold. Tests: t_smoke 165/165, t_lang all passed.
- (Done in build 124:) Ingenium's sign-in, encryption and recovery (request 3 below). Design, from Ingenium's r197 (studied in
  Offline-project-forest/apps/ingenium.html): a lock record in localStorage (v1; user; PBKDF2-SHA-256 calibrated 600k to 2M; a random
  256-bit data key wrapped by the password and by a ten-word recovery phrase from Ingenium's 512-word list; an AES-GCM check value; the
  phrase sealed under the data key; idle lock after 15 minutes); keys only in memory. For Clavis: the app's scripts are emitted inert and
  run by a loader after sign-in (or at once for a guest); private localStorage keys are served from memory after unlock and sealed on
  write; the IndexedDB stores are sealed record by record with hashed ids.
- Build 124 (27 November): Ingenium's sign-in, seal and recovery, in full parity (request 3 below, DONE). src/lock.js runs before the
  app (in the head); the app's own code is emitted inert (<script type="text/plain" id="lv-js">) and run by the lock after the sign-in,
  or at once for a guest (no profile on the device: unlocked, plain, as before). The lock record (clavis_lock) is Ingenium's r197 record:
  v1; user; PBKDF2-SHA-256 calibrated 600,000 to 2,000,000 rounds; a random 256-bit data key wrapped with AES-GCM by the password and by
  a ten-word recovery phrase (Ingenium's 512 words); a check value; the phrase sealed under the data key; idle lock 15 minutes. Keys are
  held only in memory. Every value under clavis_* and fontes_* (except clavis_lock, clavis_look, clavis_sysdark, the UI marks and the
  migration flags) is sealed as "CV1.iv.ct" with its name as additional data, sealed at once on write with Ingenium's own JavaScript
  AES-GCM; the keep (IndexedDB items, cache, history, later, meta) is sealed record by record ("CV1"/"CV1g" gzip) with HMAC-hashed ids.
  Fontes's frame is given the same store (parent.__cvLock.shim(window), injected at the top of its srcdoc). clavis_look keeps only the
  door's look and language, plain. The Online key opens Status (src/status.js): connection; guest or signed in (and since when);
  protection and how; Protect this copy with a sign-in, Lock now, Sign out, Lock after (5/15/30/60 minutes, never), Change the password,
  Show the recovery phrase, Turn protection off. Door views: sign in, forgot (phrase, then a new password), neither (start again, the
  sealed kept aside), can't here (no web cryptography). Tests: node tests/t_lock.js URL OUT (29/29: guest, protect, sealed on the device
  with hashed names, the door, a wrong password, the right one, Status, Lock now, the phrase, a new password, off), t_smoke 165/165,
  t_lang all passed.
- Build 125 (27 November), my words: "The wisteria coloured buttons look a bit flat on Night mode"; "I also want to be able to see the
  password when I type it. I want full and absolute parity with Ingenium's entire security system and sign-in and sign out pages."
  The Aubergine night's wisteria keys stand up (a visible wisteria edge #6a4d80, a pale-to-deep face, a bright upper rim, a soft lilac
  light under them). The door's pages are Ingenium's r197 pages, word for word where Clavis is the same: the sign-in (one refusal for a
  wrong name or password: "That user name and password do not open this copy. Nothing was changed."), Forgot your password? on the left
  of Sign in, the refusal above the fields (role alert), the forgotten password (the phrase, then Keep this password, then a note),
  neither, the missing lock (a sealed keep with no record: Refresh, or Start with nothing kept), protect this copy ("Not now"/"Next";
  the user name the sign-in asks for), the ten words in Ingenium's numbered grid, two of them asked back, Turning protection on (then
  a note, the door closes), the password asked before a change, the change, the phrase shown again, Turn protection off, and the reason
  after a lock (Locked. / Locked after time away. / Signed out. Sign in to open Clavis again.). Every password field has an eye to show
  and hide what is typed (beyond Ingenium, at her word). Status as Ingenium's card: Lock on its own after 5 minutes, 15 minutes, an hour,
  never, away; What is sealed, and what is not. Tests: t_lock 42/42, t_smoke 165/165, t_lang all passed.
- Build 126 (27 November), my words: "Clavis' logo still layers on on both the introduction door and the app's header ... also remove the
  blur on the logo"; "Clavis' auto theme mode is broken, it does not turn the app to night mode on auto when my laptop is on night mode";
  "reduce the light shadow keys from the lighter pink buttons"; "Everything is too squished together on the introduction door"; "There is a
  glitch or a bug when I hover over the buttons on the Folders"; "The Travel section and other latests additions have still not been added
  to the app ... make it look more elegant and organised"; "Why is the first search card on the 'Waiting for you' card start at the bottom?"
  - The logo: the astrolabe's four parts lie in one plane with no soft shadows and no motion of their own (they were four layers at four
    depths, the nearer ones drawn larger than painted, put up one by one on a laptop drawing without its graphics chip); the family sway and
    the pointer's tilt carry their own perspective (cvSwayM/H/B, four times the logo's size as before), because a perspective set on the
    button made the browser draw the turning logo at half sharpness. Measured: edge sharpness 1374 -> 2326 while swaying (3191 still).
  - The folders: they passed their 3D depth to their contents, so a folder went soft while it leaned under the pointer (sharpness 588 ->
    2077): they lean whole now (transform-style: flat). A folder that is only a list (Waiting for you, Pick up where you left off) writes
    it from the top of its ruled lines.
  - Auto: night when either the web view or the app says dark; the Mac app no longer answers (macOS's AppleInterfaceStyle can stay behind
    when the appearance is Auto and it overruled the web view, which follows the Mac's appearance as it changes), and an answer kept from
    an older build is let go; Windows is dark when its app mode or its own mode is dark. The door's dress keys offer Auto first, by name;
    the side column's day-or-night key holds only until the device next turns (or Clavis opens again), then Auto follows the device again.
    tests/t_auto.js 13/13.
  - The door has room: a wider card (620 px), more room inside its edge and calm space between its parts, scaled to the window's height so
    a 680-pixel laptop screen and an iPhone hold it whole.
  - The light under the pale wisteria keys by night is a third of build 125's; their edge and depth stay.
  - The bar: three groups with a fine line between them (the status; Library, Fontes, Travel, History; Display, Guide, About, the
    language); Travel is on the bar itself (when something waits for you, Home's middle folder shows that instead of the desk, and Travel
    had gone from sight); no stray glyph before Library.
  - The gold: I asked to keep the gold woven through the app in the right shade, chosen from live previews. The gold that was written into
    single rules (the keys' fine rim by night, the folders' rim, the search box's rim and ring, the time check's frame, a menu's chosen
    line, the right press's menu) now reads from a few variables (--n-rim, --n-rim2, --n-rim3, --q-rim, --q-rim-on, --q-ring, --i-ring,
    --act-a, --act-b, --act-press, --sep) that fall back to the gold of build 125, so the shade I choose is set once.
  - My laptop's Clavis: the Windows release shows only builds 101 and 111 ever downloaded, so the Windows app on my HP laptops is build 111
    (no Travel, the old day and night, the old door). Each new build must be downloaded and installed again.
  - The Windows app's size test (which stalled in builds 116, 122 and 123 with nothing in its log) now sets faulthandler's own watchdog
    (dump_traceback_later, a C thread that writes where every thread waits even when none can run), cancelled as the window closes.
  Tests: t_smoke 172/172, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 127 (27 November), my words: "I really liked this simplified look for Clavis' top bar instead of having so many buttons up there,
  please make the fix and add this display look as an option on the app and make it the default look." The simple bar (the logo, the date,
  the fold key, Online and the Menu) is the default, given once to every copy (flag clavis_bar126); Display, Look, Top bar: Simple or Every
  key. The Menu holds every room in the full bar's order, in two groups and the language: Rooms (Your library, Fontes, Travel, History),
  Clavis (Display and settings, Guided tour, About Clavis), Language; each a key the width of the sheet with its picture and one line.
  The tests switch to Every key before pressing the bar's keys; t_smoke has a step for the simple bar and its Menu (177/177).
- Build 128 (27 November), my words: "My gold for Clavis: Day: Champagne gold · Night: Champagne" (chosen on the live previews,
  https://claude.ai/artifact/ANatJDWn88mtSFnwV6Xi7V); "I want you to give the "Menu" page cards ... the signature 3D popped out lifted look
  upon hover ... it should be flat"; "Please make the raise upon hover look a signature default style inside of Clavis"; "The display and
  settings should be at the top of the top menu list".
  - The gold is the thread, never the letters: Champagne gold #be9c5c (190,156,92) on the Wisteria day, Champagne #e2cda0 (226,205,160) on
    the Aubergine night, in the bar's line, the folders' rule, ruled lines, › pointers and the edge that lifts under a row, the search
    box's rim and ring, the keys' fine rim by night, a menu's chosen line and the right press's menu, the A to Z plate's edge, the door's
    lines, the logo's light, the loading page's ring and bar, the quiet screen's circle (--gw and the variables of build 126). The
    lettering keeps its plum and lilac; the logo keeps its own gold; the other colours keep theirs.
  - (A raise on every surface was tried here and undone in build 129 at my word.)
  - The Menu: Display and settings first, then Rooms (Your library, Fontes, Travel, History), Clavis (Guided tour, About), Language.
  - The editions' parts in the app (src/edition_app.js: the mark, the terms, the sample shelf; LV.ED, LV.edAllows) are in the page and do
    nothing in the full Clavis; their build (tools/editions.py) comes next.
  - The Windows close test prints the app's log when it stalls (build 126's watchdog writes where every thread waits): build 126's
    Windows check stalled so, before any log was shown.
  Tests: t_smoke 181/181 (Champagne by day and by night; the Menu flat until hovered), t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 129 (27 November), my words: "No I don't want you to change anything else that is 3D inside of Clavis unless I explicitly tell you,
  put things back to how they were but give the search results the lifted animation upon hover." Build 128's raise on every surface is
  undone: cards, tiles, answer cards, panels, library entries, the history, Display's and Status's rows and Travel's links are as in build
  127. Only the search results lift (flat at rest on a fine edge, 2 px up over Ingenium's layered shadow under the pointer), and the
  Menu's rows as I asked in 128. RULE: change nothing else in Clavis's depth or 3D unless I explicitly ask.
- Build 130 (27 November), my words: "I want the Scriba and Tabula additions and the other app requests for clavis, why are you cherry
  picking??"; "Please remove the emojis next to Tabula's and the other apps headers and titles." THE DESK (src/desk.js):
  - Tabula, Abacus, Imago and Scriba, whole: the very files Ingenium carries (vendor/apps/*.html, from its source/build/apps), prepared as
    Carpe Diem prepares them (cd_prep.js, its ingCdPrep), dressed as Carpe Diem dresses them (cd_inject.json; dark.json by night), with
    the family's sanitiser first in each frame (safe_html.js: nothing from a file, the clipboard or a backup can run as Clavis) and
    Ingenium's own dialogs in place of the browser's grey boxes (dialog_shim.js, from Ingenium's modules/r216.js).
  - The Menu has an Apps group (Tabula, Abacus, Imago, Scriba), each with its one line; the names stand alone, with no emoji, in the
    Menu, on the Desk's pill and on the windows' bars.
  - They open as Carpe Diem opens them: full width, with the pill at the top (Clavis, then each open app and its ✕). The ↗ key above the
    side column floats the open app into a window that moves by its bar, sizes from every edge, folds into its tab on the pill, fills
    the screen and goes back to the Desk; an app's own "new window" opens a second document in a window of its own.
  - Their requests are answered (Carpe Diem's messages carpe-save, carpe-download, carpe-open, carpe-close, carpe-new-window): a file
    saved from an app goes out the way every file from Clavis goes (the save box on a Mac or PC, the tablet's, a download on the web);
    Fontes opens in its own room; Fontes's "Send to Tabula" hands the bibliography to Tabula (tabula_incoming), as in Carpe Diem.
  - Day and night follow Clavis. The apps keep their own work (Tabula's documents and autosave, Abacus's book, Imago's deck, Scriba's pad,
    the signatures, marks and letterheads), stored under Clavis's sign-in and an edition's own names and sealed with everything else
    (src/lock.js seals tabula_, abacus_, scriba_, carpe_ and cd_ too).
  - Scriba's 🎤 key and symbol stand on the side column (the family's side emoji keys) and open Scriba. The Mac, iPhone/iPad and Fire
    tablet apps may now ask for the microphone, in Scriba's words ("Scriba writes what you say. What it hears stays on this device."):
    NSMicrophoneUsageDescription in the Mac bundle and in iOS's Info.plist; RECORD_AUDIO on the tablet, granted to the app's own page
    only, once the tablet has agreed. Android's web view has no speech engine of its own, so on the Fire tablet Scriba writes with its
    own engine on the device, as it does in Carpe Diem: fetched once with a connection (about 22 MB, and a voice model of 64 MB for
    English or 78 MB for the other languages), then offline. Clavis's offline worker lets those fetches through untouched and never
    clears Scriba's keep.
  - The guided tour stands above the 💭 thoughts panel (its Next key was hidden under the panel, which now opens higher).
  Tests: t_desk 23/23 (new: each app whole, the pill, the window's keys, the hand-off to Tabula, a saved file, night), t_smoke 183/183,
  t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 131 (27 November), my words of 26 November: "I want an Author Studio with a troubleshooting page built into the Clavis app. I want
  full agency and Authorship over the Clavis app both inside of Ingenium and the Forge and in the Clavis app itself through the Author
  Studio". THE AUTHOR STUDIO (src/studio.js), built as Ingenium's (its r236, and Troubleshoot, its r329) and Carpe Diem's are:
  - Opened from the Menu (Author Studio, just before About, as in Ingenium's bar) and from Display and settings, Your data (Troubleshoot,
    Open the studio). Over the whole window, or docked at the right with Clavis live beside it (Show Clavis beside; the rooms then run
    across its top). Its top bar: All changes kept (the count, flashing on every save), Show Clavis beside, Export all, Import all, Reset
    all (pressed twice), Close (or Esc). Its rail: Troubleshoot (first, marked New), The Editor, Words, Names, Look, Change log; the chosen
    room pressed into the rail (Ingenium's rail at my word: no white acrylic keys); under the pointer only an icon tilts.
  - Troubleshoot: Check everything, 26 checks in four groups with an analogue gauge and a tally in words (Fine ✓, Look at this !, Wrong ✕,
    Not here –; Clavis's slate, gold and plum, no red or green): Clavis itself (this copy and its build, the page whole, script errors
    since it opened, the offline keep, the Desk's apps), your library (storage, the database, space and whether it may be cleared, the
    sign-in seal, every store reads back, the last saved copy), the connection and the sources (Wikipedia, DuckDuckGo, Crossref, OpenAlex,
    Semantic Scholar, Open Library and Open-Meteo, each asked once with the word astrolabe and nothing about me) and this device (day and
    night and Auto, the window, memory, motion, the microphone for Scriba, Clavis's letters, the app around Clavis). Each line unfolds to
    say why and what to do. What went wrong: the script errors Clavis keeps (src/core.js, LV.errs: the last fifty, sealed with the rest),
    newest first, with Copy and Clear. Say it in your own words, with the checks, the last ten errors and this device ticked: Save as a
    file or Copy all. Clavis sends nothing and asks no model.
  - Words: Edit words on the page (the studio docks; press any words in Clavis and a small editor opens beside them, the press doing
    nothing else; Here, that is the page, sheet, bar or door, or Everywhere); Find words (every sentence Clavis says, carried in the page
    as words.json, made at each build from tools/i18n.py's own harvest); Your words, with Rewrite and Restore. A rewrite is kept for the
    language it was made in, applied as Clavis starts and whenever a page draws the words again, and never inside what is mine or a
    source's: what I type, results, the reader's article, my library and history, notes, thoughts, the Desk's apps.
  - Names: the app's name (in the bar, the door, the Menu and the window's title; the installed app keeps its built name) and each room's.
  - Look: the gold thread by day and by night (as built: Champagne gold and Champagne), the headings' letters (Cormorant, Cinzel, Georgia,
    the device's serif) and the text's (Inter, Atkinson Hyperlegible, Georgia, the device's sans-serif). Palettes and depth stay in Display.
  - Change log: every change, newest first, each with Undo (an undo is logged and can be undone); Undo the last change.
  - Kept as clavis_author (sealed with the rest). An edition carries no studio (LV.edAllows("studio") is false in every edition).
  - tools/i18n.py now reads desk.js, studio.js, travel.js and status.js too: every line has its French and Kreyòl.
  Tests: t_studio 39/39 (new), t_smoke 183/183, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
  STILL TO DO for this request: authorship of Clavis inside Ingenium and the Forge (their own repositories).
- Build 132 (27 November), my words of 26 November: "I want Clavis' Fontes to have full parity with all of the other apps' Fontes and be just
  as efficient and capable and behave the same everywhere with no issues and no errors". FONTES IN FULL PARITY:
  - Compared, part by part: Clavis's Fontes is byte for byte Inkwell's newest (fontes_v729.html); Carpe Diem 1091's (inside Ingenium's
    builtin/cd.html.gz) is the same room with two things more, both its pass 1047; and inside Inkwell and Carpe Diem the room is lent the
    desk's engine (window.INK_FONTES), which Clavis had never lent it, so Clavis's Fontes formatted with its own simpler formatting.
  - Now Clavis lends it (src/fontes.js; src/fontes_core.js, Inkwell 7.36's fontes_core.js as Carpe Diem 1091 carries it, unchanged):
    references by citeproc-js in the official Citation Style Language styles, as Zotero makes them (APA 7, Harvard Cite Them Right,
    Chicago author-date and notes, OSCOLA with and without ibid, MLA 9, IEEE, Nature, MHRA), from the engine, styles and locales Clavis
    already carries for its own Cite, with ONE style for Cite and Fontes (clavis_style), so a reference reads the same in both; the
    import card (a DOI, an ISBN, or BibTeX, RIS or CSL-JSON, as Zotero exports them, pasted or from a file, with duplicates kept out);
    Export RIS and Export CSL-JSON beside Export BibTeX (for Zotero, EndNote, Mendeley), every file going out through the app.
  - Carpe Diem's pass 1047, laid into the room as it opens (vendor/fontes_edit_1047.js, unchanged but that Escape while editing stays in
    Fontes): each source has Edit; the form fills, the key reads Save changes, Cancel or Escape puts it back; the source keeps its place,
    its id and its imported record, kept in step. The DOI look-up and the import card ask Clavis first: with no connection, or Display set
    to stay offline, nothing is looked up and Fontes says so.
  Tests: t_fontes 17/17 (new), t_smoke 183/183, t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 133 (27 November), my words of 26 November: "I want full parity with Google and Google Scholar and beyond".
  GOOGLE SCHOLAR'S PARITY, PART ONE (what Clavis already had: year ranges, five orders, kind of work, free to read, peer-reviewed,
  retractions left out, records joined across six sources, authors, and on a paper's page every version, Cited by, What it cites, Related):
  - Scholar's operators: author:Shannon or author:"Claude Shannon", intitle:word or intitle:"a phrase", allintitle: (every word in the
    title) and source:Nature (the journal), beside "exact words", -leave-out and site:. Read once (src/scholar.js, S.ops; src/search.js);
    each source is asked in its own syntax (OpenAlex raw_author_name.search and title.search, the journal by its OpenAlex number; Crossref
    query.author and query.container-title; Europe PMC AUTH, TITLE, JOURNAL; PubMed [au], [ti], [journal]; DOAJ bibjson fields; Semantic
    Scholar, which has none, by its words), and every work is then checked against them (S.opsHold), so nothing loose comes through: an
    author no work has shows nothing; source:Science is not Neuroscience. Said under the filters, as Scholar says them.
  - Your university library, as Scholar's library links (Display, Search): University of Oxford gives every paper, in the results and on
    its page, "Find it @ Oxford", into SOLO (Primo, institution 44OXF_INST, view 44OXF_INST:SOLO, as SOLO's own configuration names it),
    to read through the University's subscriptions after one sign-in; Another library takes its OpenURL address (https only) and its name.
    Each key carries the work as an OpenURL 1.0 (DOI or PubMed number, title, journal, author, year, volume, issue, pages); nothing is
    sent until it is pressed.
  - tests/t_smoke.js reads the search result's lift once the spring has settled (it read -2.008 px mid-overshoot on a busy machine; the
    expectation stays exactly -2 px).
  Tests: t_scholar 22/22 (new), t_smoke 183/183, t_fontes 17/17, t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 134 (27 November), my words: "Why are there TWO auto buttons on the Introduction door and why does the original one still add the
  tan shading??? I told you that I wanted it GONE! I also want the black "auto" button removed as well. I want the original button to stay
  and for you to actually fix it"; "There is no way to go back from the Clavis Travel page ... there is no path back for any of the pages".
  - The door has its three keys again, as before build 126: Day ☀, the original ◖ and Night ☾. ◖ is Auto now (it follows the device:
    Wisteria by day, Aubergine by night), chosen by default; the "Auto" word key of build 126 is gone. Display's Dress is the same three.
  - Dusk (the tan dress ◖ used to give) is GONE from Clavis: no key offers it; a copy that kept it opens on Auto, from the first line the
    page draws (the build's early script, the loading page) to the settings (src/core.js). RULE: no tan, ever.
  - A way back from every page: each page but Home begins with ‹ Back (to where I was, inside Clavis; Home when there is nowhere before),
    Home, and where I am (src/ui.js, UI.crumbs, UI.back; LV.navDepth counts the steps inside Clavis); the Menu has Home, first of the
    rooms; in the Mac app the mouse's back button and Cmd+[ go back (Windows's web view does both by itself). The reader's own Back key is
    the row's now.
  - tests/t_smoke.js keeps the thought it types (Esc asks to keep it; Keep puts it away), so the thoughts panel no longer covers later steps.
  Tests: t_nav 13/13 (new), t_auto 15/15 (the door's three keys; a kept Dusk opens on Auto), t_smoke 184/184, t_scholar 22/22, t_fontes 17/17,
  t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed.
  NEXT (her words of the same message): the sticky notes (Schedae) in full and exact parity with Ingenium's, their colours made for
  Clavis's day and night, the note's menu flat at rest and raised on hover; the logo weighted and 3D, like the family's.
- Build 135 (28 November), my words (27 November): "The sticky notes menu panel looks disgusting ... I want full and exact parity with
  Ingenium and I want you to give the sticky notes colour swatches their own shades that is entirely customised to complement Clavis' actual
  colour palette on both Day and Night mode. Also, the side menu for the sticky notes have the popped out look at rest that I hate. I want it
  to also get Ingenium's signature 3D raised upon hover look"; then (28 November): "I approve of all of the sticky notes new colour swatches
  and the new menu panel look with the raised 3D popped out look", and of the notes list: "please redesign it and make it cohesive to the
  rest of the apps design and layout". SCHEDAE (src/schedae.js, its block in src/clavis.css):
  - The note, as Ingenium's (measured from its page: base312 SCHEDAE, R17, R19, the Forge's pass 592): a flat matte face, the floating
    window's four soft casts in Clavis's plum, a whisper of tilt, 2 px up under the hand, 3 px and a touch larger when picked up.
  - CLAVIS'S PAPERS, APPROVED (keep them exactly): by day Vellum #fcf8f5, Champagne #f7eedc, Bluebell #e8ecf9, Wisteria #f3e6f4, Pewter
    #efedf3, Amethyst #e9e0f7, in plum ink #3e2c45; by night Vellum #2a2330, Champagne #3a2e29, Bluebell #242741, Wisteria #36253c, Pewter
    #2d2a36, Amethyst #30244a, in lilac-ivory ink #efe6ee. The swatches show the day or the night paper (src/clavis.css, --sn-dot).
  - THE NOTE'S MENU, APPROVED: Ingenium's standard for side menus (its r359): one raised card of solid paper; the six swatches as small
    raised stones (by night too), the note's own ringed in Champagne; the rows flat at rest, each rising 1 px under the pointer; Minimise,
    Unpin, Notes list, Send to Tabula (new: the note's words into Tabula on the Desk), To your library, Copy the note, a fine gold line, and
    Delete note in plum (no red).
  - The notes list is one of Clavis's own sheets, as the Menu and Display: its title, a line saying what it holds, New note (Clavis's own
    primary key) and the search; the notes in two groups, On the page and Tucked away, each a row as the Menu's (flat on a fine edge,
    lifting under the pointer) with its paper's stone, its first words in the note's letters, its paper and its day; pressed, the note
    comes onto the page and to the front with a soft Champagne light; its ⋯ opens the note's own menu (Show the note or Put it on the
    page, Tuck it away, Send to Tabula, To your library, Copy, Delete).
  Tests: t_schedae 20/20 (new), t_smoke 184/184 (the approved papers), t_nav 13/13, t_auto 15/15, t_scholar 22/22, t_fontes 17/17,
  t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed.
  (Build 136 below answers it.)
- Build 136 (28 November), my words (28 November): "The Author Studio looks a little off right now, I want full parity with Ingenium, do
  not take any shortcuts please." THE AUTHOR STUDIO (src/studio.js, its block in src/clavis.css), rebuilt as Ingenium's is, part for part,
  read from Ingenium's own modules (r236 the studio and its measures, r329 Troubleshoot and the rail I approved there, r353 the studio
  raised, r226 Your layers), in Clavis's own palette, letters and keys:
  - The shell: over the whole window, or docked at the right (480 px) with Clavis live beside it. Its top bar: the pen's seal (Clavis's
    primary face) and Author Studio; All changes kept · on this device (the count, a Champagne dot, a flash on every save); Show Clavis
    beside, Export all, Import all, Reset all (in plum, asked first in the studio's own card: my layers stay), Close (Clavis's primary key).
    Ingenium's measures: 26 px pills, a 44 px bar, a 200 px rail, a room at most 960 px wide under its kicker (AUTHOR STUDIO), its title
    and its line.
  - The rail: Troubleshoot (New), The Editor, Words, Names, Menu, Look, Additions, Change log, each with its mark (Ingenium's own marks) and
    its count; the room I am in pressed into the rail; under the pointer a room glides and its mark tilts; no white keys. Docked, or in a
    narrow window, the rail is its 52 px of marks, each named under the pointer.
  - Raised (Ingenium's r353): the cards are raised slabs that rise in one after another; the Editor's five kinds are raised tiles that lean
    toward the pointer, each with its room's mark on a disc of Clavis's primary face; rows are raised plates; fields are lit wells (Clavis's
    own lists stay Clavis's own menus, their keys wells here); the layers' strip is a well whose chosen part slides under the choice. This
    depth is the studio's alone: the rest of Clavis keeps its depth as it was (build 129's rule; I asked for this room's parity).
  - Troubleshoot (r329): Check everything with the gauge (fine at the left, worth a look at the top, wrong at the right); the checks in four
    raised groups, each line unfolding (Why, Fold) to say why and what to do, with Copy this line; a new line for my layers; What went wrong;
    Say it in your own words with four ticks (the report, the last ten errors, this device, what the studio changed and my layers), copied
    or saved as a file (Clavis has no model: nothing is sent); Fixing safely. Fine in slate, worth a look in gold, wrong in plum.
  - The Editor: What are you changing (five kinds), Straight to the page (Edit words on the page), Lately.
  - Words: Rewrite words; Find words (every sentence Clavis says, each with where it says it); Your words (where, old struck through, new
    in bold, Rewrite, Restore). Picking: Ingenium's highlight, its pick bar ("Press any words in Clavis to rewrite them. Esc, or Done, to
    stop."), its small editor (the words as built, Everywhere these exact words appear, on every page; Restore the original, Cancel, Keep
    it). A rewrite stays in the language it was made in, and never touches what is mine or a source's.
  - Names: Clavis's name; each room's card: its name (wherever Clavis writes it so), in the bar (where its key is named apart: Display,
    Library, Guide, About, ☰ Menu), its line in the Menu, and its title where it has one of its own (Home's two, History, Travel).
  - Menu (Ingenium's Side bar): the order of the rooms in each of the Menu's groups (Rooms, Apps, Clavis) with Up and Down, and which are
    Shown; the full bar follows; Display, Home and the Author Studio always stay, so the way back is never hidden; The order it was built
    with, every room shown.
  - Look: six ready looks made of Clavis's own shades (Clavis's own, Bluebell, Amethyst, Pewter, Ink, Wisteria); the accent colour (its
    night shade made from it); the gold thread by day and by night; the headings' and the text's letters; the depth of the keys (Clavis's
    own, Soft, Deep). As built is always Clavis's own, exactly.
  - Additions (r226, Your layers; kept in clavis_layers, sealed with the rest): Pages (each its own room, #/mine?p=…, in a sandboxed frame
    apart from my data, its key in the Menu under Your pages, Read it from a file…), Sections (on a page, at the top or the foot, written
    text or HTML in a frame), Scripts (run as Clavis starts; Run it now; a stop says its error), Styles (they win over Clavis's own), Hidden
    (rooms, shared with the Menu room, and Home's three folders). Start without your layers; and on its own when the last start stopped
    while one of my scripts ran (Troubleshoot names it). Every layer change is in the Change log with its Undo.
  - Change log: every change, newest first, each with Undo; Undo the last change. Export all writes the words, names, look, Menu and layers
    to one file; Import all reads it (or an older studio file) back.
  - The doors: Display's Author Studio (Open the Author Studio, Edit words on the page, Troubleshoot); the Menu's row; a Studio key with
    the pen before About in the full bar (as Ingenium's). Clavis's pointer tips leave the studio's own keys alone.
  Also: the black discs' marks (my words: "the black keys' symbols are ineligible") in the light of the key's own face, bolder and larger;
  t_smoke's thought step now types into the thought itself (Home puts the cursor in its search a moment after it opens) and checks what Esc
  does (the thought is put away and the 💭 keeps its words), where it had pressed a Keep key on a cloud already leaving.
  Tests: t_studio 90/90 (rewritten for the parity), t_smoke 184/184, t_nav 13/13, t_auto 15/15, t_schedae 20/20, t_scholar 22/22,
  t_fontes 17/17, t_desk 23/23, t_lock 42/42, t_lang all passed.
  NEXT: the logo, weighted and 3D like the family's, sharp, whole at once, especially when animated (my words, 27 November).
  (Build 137 below answers my next words.)
- Build 137 (28 November), my words (28 November): "Please redesign the pages of the Author Studio, they look really plain and boring, just
  a lot of scrolling and dull info. It needs to look more interactive and inviting to use"; then "I approve of the previews". The same day:
  "You need to revert whatever you did to my sticky notes RIGHT NOW!"; "my previous 3D design was perfect the way I designed and made them,
  I just wanted new colours for the Clavis app"; "The Schedae panel is way too big and looks nothing like what I requested"; "replace the
  tan ugly colour check look with the wisteria colour"; "The language toggle is far too low on the menu panel"; "The menu panel looks
  really plain and ugly, it needs a redesign as well. I also don't like how the x button is"; "remove the mic emoji from the side emoji
  buttons and put Scriba where it actually belongs with the other apps"; "I don't want the menu to be flat, I like the new look though just
  please give the apps buttons their original jewelled gemstone design and colours"; "make the "Pin" and "Send to" buttons as well as the
  "Delete" buttons wisteria and to match the lively look of the Schedae panel from Carpe Diem and Ingenium"; and then "The apps buttons
  are way too big on the Menu panel and I did not ask you to change the way they look on the Schedae panel, change them back and do as you
  are told."
  - THE AUTHOR STUDIO'S ROOMS, redesigned as in the previews I approved: the Editor's six tiles to start from, with Your Clavis (its
    counts) and Lately; Words: one card to start (Edit words on the page, in three steps), Find words, Your words; Names: Clavis's name
    shown as it will read, then every room in one list, each opened beside it with its Menu row, bar key, line and title as they will
    read; Menu: Clavis's Menu in miniature, each row with a handle (drag it, or ↑ ↓) and a Wisteria switch, the three that always stay
    locked (Display, Home, the Author Studio), and the bar with every key out; Look: six ready looks as little Clavises, the swatches, the
    letters shown in themselves, the depth as three real keys, and Clavis in miniature changing as I choose; Additions: five tiles
    (Pages, Sections, Scripts, Styles, Hidden), each layer a card with its switch, Open, Edit, Run and Remove; Change log: chips by kind,
    Undo on each line, Undo the last change.
  - MY STICKY NOTES AS I DESIGNED THEM (build 134's, put back): the 3D note with its lit edges and its casts; under the pointer a 2 px lift
    that keeps its depth; its papers as they were (Vellum, Gilt, Lapis, Orchil, Pewter, Amethyst; by night Onyx, Old gold, Midnight
    lapis, Aubergine, Slate, Plum); the menu I approved; the note's own paper ringed in Wisteria, not the faded gold. New colours for
    Clavis wait for my choice, shown on this same note.
  - THE NOTES LIST as Ingenium's small card, 300 px at the foot of the side keys (no sheet): Schedae, its count, New note, the search, and
    each note in two lines (its paper's dot, its first words, its day; then Pin or Unpin, Send to Tabula, Delete). The three keys are
    Wisteria, raised as Ingenium's are, each rising 3 px under the pointer while its row stays still. No app keys in the card.
  - WISTERIA CHECKS: a switch that is on, the rings and the chosen lines are Wisteria (#61386a), never the faded gold.
  - THE MENU: the language first, at the top; Display and settings the one wide card; the rooms as tiles, two by two; the Desk's four
    apps as Magister's dock holds them in Carpe Diem, a row of small stones 6 px apart, each the exact size of its key there (Tabula 67,
    Abacus 69.5, Imago 63.9 and Scriba 81.8 px, by 26 px; Georgia 12 px in white), each Carpe Diem's own cut gem (its table, its facets
    lit above and dark below, a fine gilt line, gold glints, and its sparkles) in its own colour: Tabula onyx, Abacus green, Imago claret,
    Scriba sapphire with its nib and sound waves; what each app does is its tip. Then Guided tour, Author Studio and About Clavis. Every
    tile stands raised at rest and rises 2 px under the pointer: my words of 28 November ("I don't want the menu to be flat") replace
    build 128's flat rest. The sheets' close key is a round raised key with its cross centred, by day and by night.
  - SCRIBA: no 🎤 on the side keys; Scriba stands with the other apps, in the Menu's Apps.
  - Found by the tests and fixed: the studio no longer takes the focus back to its room list (40 ms after it opens), nor to a form's first
    field (30 ms after it opens), once I am already inside: a key pressed at once, or typing begun at once, stays where it is.
  Tests: t_studio 99/99 (rewritten for the rooms), t_smoke 185/185, t_nav 13/13, t_auto 15/15, t_schedae 23/23, t_scholar 22/22,
  t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  NEXT (my words of 28 November, in this order unless I say otherwise): new colours for my sticky notes, shown on my 3D note for me to
  choose (no red, peach, green or tan); Clavis's own browser ("I don't like being redirected to safari to view the results of my
  searches"); a translator in Clavis, with no AI; closing the gap with Google and making Clavis better and more refined; Ingenium's and
  Carpe Diem's Author Studios given this makeover, as the standard for all my apps; the Desk's apps in full parity with Carpe Diem's and
  Ingenium's (their keys' colours and the export key), in Clavis's look; the logo, weighted and 3D like the family's.
  (Build 138 below answers the first of them.)
- Build 138 (28 November), my words (28 November), choosing from the previews of three sets of papers shown on my own 3D note: "I choose
  Option B - Wisteria garden but I want the blue colour from option A to also be added and I want the champagne night mode look to be
  adjusted so it doesn't look like this ugly mustard colour". MY STICKY NOTES' PAPERS (src/schedae.js PAPERS, src/clavis.css), on my 3D
  note exactly as I designed it (build 134's), seven of them now, each with its own darker edge and its swatch, by day and by night:
  Pearl (#faf6f2; by night smoky plum #2b2730), Champagne (#f4e7c8; by night a champagne taupe #423833, no longer the mustard #3a3122 of
  the preview), Bluebell (option A's blue, #d9e3f5; midnight blue #1d2a45; my blue notes keep their place as it), Hydrangea (#dfe0f6;
  #24263f), Orchid (#f1dcef; #38213a), Lilac grey (#e8e3ee; #2c2833), Wisteria (#e4d6f3; #31234a). The note's menu holds the seven
  swatches, the note's own ringed in Wisteria; each is named under the pointer, in English, French and Kreyòl.
  Tests: t_schedae 24/24 (the seven papers by day and by night, the seven swatches), t_smoke 185/185, t_studio 99/99, t_nav 13/13,
  t_auto 15/15, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  ALSO THIS DAY, IN CARPE DIEM (my words: "Yes, ... also mean Carpe Diem's own Schedae panel"; then "please give it the same design as
  the Schedae panel from Ingenium and the rest of my other apps instead"): Carpe Diem 1092, made by Carpe-Diem-Gift's
  source/carpe_diem_1092 (its README): the panel's Tabula and Imago keys taken away, New note Carpe Diem's gold jewelled stone, Pin,
  Send to Tabula and Delete as Ingenium's raised keys in Carpe Diem's blue; the full edition on Carpe-Diem-Gift and the public sample
  on Carpe-DIem-Demo, each on the branch claude/offline-search-engine-scholarly-32qvhe (the public sample's live site, its main, waits
  for my word). The committee demonstration is sealed with my access code and stays at 1090.
  NEXT: Clavis's own browser; a translator (no AI); the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the
  Desk's apps; the logo.
- Build 139 (28 November), my words: "Clavis' sticky notes right click copy/paste panel still have the old tan look on both Day and
  Night mode, I want you to change and adjust their colours to match the colour palette of the rest of the app", then "The shades and
  colour paletts still look a little off for Clavis, please adjust and fix that". THE RIGHT-PRESS MENU (src/edit.js) now reads Clavis's own
  colours instead of its old ivory-and-tan paper and grey night: the paper, ink, plum hairlines and plum shadows of the Wisteria day, a
  wisteria tint with plum letters on the line under the pointer; the plum paper, lilac ink and a lilac light of the Aubergine night; the
  champagne thread for its two rules; each with the Wisteria or Aubergine value as a fallback for a window that does not carry Clavis's
  colours (Fontes now carries --t1, --t2, --t3, --t-ink and --accent-hi too). THE NOTE'S TRIM (src/clavis.css, the build 139 block):
  the seven papers stay exactly as I chose them in build 138; what was still Carpe Diem's (the blue-grey head, the olive-tan little keys,
  tool row, Save and hint, the olive-brown ink, the brown cast; by night the cream ink and tan keys) is now Clavis's: plum by day,
  lilac by night, a plum cast, a lilac light on the top edge by night. Tests: t_schedae 25/25 (the night ink and keys now checked in
  lilac), t_smoke 185/185, t_fontes 17/17, t_desk 29/29, t_lang all passed.
  ALSO ASKED THIS DAY, NOT YET DONE: (a) my sticky notes' palette as the family's standard: in every other app keep its established
  papers, add the new wisteria shades (Hydrangea, Orchid, Lilac grey, Wisteria) and give its mustard-yellow night paper Clavis's night
  dressing (the champagne taupe #423833, edge #24201d) (Clavis's reading of my words, to confirm with me); (b) Phaistos: its work in
  progress is in none of my repositories (Phastos-Mac, PPhastos-Mac-Inte-, Phastos-Windows and Phastos-Fire-Tab are empty); I want new
  builds and live interactive previews of a new introduction door to choose from.
- Build 140 (28 November), my words: "The Clepsydra inside of the Clavis app is all wrong, it does not behave like the one from Carpe
  Diem and Ingenium and I want full and absolute parity". THE CLEPSYDRA (src/side.js, from its ⏳ heading to the end) is now Ingenium's
  own (its pomo and its Custodia, which are Carpe Diem's instruments), part for part: the card titled Clepsydra with "Work in focused
  sprints, with breaks between."; the 188 px ring with the time and the phase; the set's dots; Start (Pause while the water runs), Reset
  and Skip; "N focus sessions today"; Settings (Focus 1 to 90, Short break 1 to 30, Long break 1 to 60, Sessions before a long break 1
  to 8; Chime, Auto-start next, Live countdown on the hourglass); "Custodia · the watch" (Guard my focus stretches; Speak after this
  many minutes, 5 to 240). Start closes the card; the hourglass then carries a 30 px ring round a 24 px bubble with the minutes and
  seconds (or a dot, with Live countdown off), and pressing it while the water runs stills it (Reset) without opening anything; pressed
  while still, it opens the card. A finished sprint chimes twice (660 and 880 Hz, quiet in the calm mode), counts towards today and the
  set, and the break starts by itself; after the set, a long break. Custodia counts the seconds of running water and at the chosen
  minutes offers "A pause, earned" (a word for the body, Short break, Long break, and once each "Ten more minutes, then ask again" and
  "Two minutes to finish the thought"). The settings live in Display's store (clepFocus, clepShort, clepLong, clepEvery, clepChime,
  clepAuto, clepLive, clepGuard, clepGuardMin); today's count in clavis_clep_today. The old card's "This search" block, its time check
  and its foot keys are gone from the Clepsydra; the time check of a search stays in Display (src/ui2.js) and src/support.js. While the
  card is open the side keys step away, as Carpe Diem's do (cd-757). In Clavis's colours: the focus arc plum by day and lilac by night,
  the breaks and the hourglass's ring in the champagne thread. UI.sheet takes a cls now. Tests: t_smoke 191/191 (the card, Start
  closing it, the ring and bubble, the press that stills it), t_lang, t_schedae 25/25, t_desk 29/29, t_fontes 17/17 all passed.
  PHAISTOS: I told Claude to stop work on the Phaistos door ("Just stop, you are making it worse"). Do not touch Phaistos again until I
  ask. Its work in progress is in none of my repositories.
  ALSO ASKED THIS DAY, FOR INGENIUM, DONE IN INGENIUM 8.14 (its four repositories, branch claude/festive-einstein-sjyhuk, built on
  claude/tender-fermat-3f415n's 8.13; its record is in Ingenium's source/README.md and modules/r421.js): a stop key for the writing model in the Engine panel, where the models load and
  unload; Ingenium to ask me before a model writes to or updates Ingenia's app folders, so I can pick and choose; the little app logo
  near "main" on Fabrica's second panel clickable and animated like the engine logo key; the "g" of the "Ingenium" title beside it
  clipped at the foot; Fabrica's three panels back to their original length and size; the Offline Project shield seal on the Ingenia
  folders page animated and clickable; no harsh blue ring round Carpe Diem's and the Forge's logo keys there, and no purple one round
  Ingenium's, keeping everything else.
  (Build 141, after the other session's 139 and 140 above, answers the first: Clavis's own browser.)
- Build 141 (28 November), my words (28 November): "I want Clavis to have its own browser, please build one for the app. I don't like
  being redirected to safari to view the results of my searches." CLAVIS'S OWN BROWSER, in every app; the rule "other sites open in
  the device's browser, never inside the app" is mine no longer:
  - The page (src/core.js LV.browse, LV.openUrl; one listener for every link to another site Clavis draws): inside the apps a page
    goes to Clavis's own browser, with Clavis's language; a link opened on purpose elsewhere (Ctrl or Cmd, a middle press) is left to
    the device. Display, Search: "Pages you open", In Clavis (the default) or In your browser; the apps hear the choice as Clavis
    starts and whenever it changes. In a web browser a page opens in a new tab, as before, and Display offers no choice there.
  - Mac and Windows (platforms/desktop/app.py: browse, BAR_JS): one window of Clavis's own serves every page and comes forward with
    each; the computer's own web view, as Clavis's window is; Clavis's bar at the foot of each page, a capsule in Wisteria by day and
    aubergine by night: its seal (folds it, kept while the window lives), back, forward, reload, the address (press to edit: an
    address, or words, which search DuckDuckGo), Copy link, and Open in your browser; Ctrl or Cmd with [ ], Alt with the arrows, L
    and R. A link asking for a new window opens in this one. The bar is made with DOM calls alone in a shadow root, so a site's
    Content Security Policy and Trusted Types cannot keep it out. The page in the window is given nothing of the app (no bridge, no
    files, no clipboard). The window's title is the page's, then Clavis.
  - Fire tablet (platforms/android/MainActivity.java): a view of Clavis's own over the app: close, back, forward, reload, the page's
    title, Share, the tablet's browser; Clavis's paper and Wisteria (aubergine and lilac by night); pinch to zoom; Back goes back a
    page, then closes it; links stay in it, mail goes to its app.
  - iPhone and iPad (platforms/ios/DeskView.swift, BrowserViewController): presented over the app: Done, back, forward, reload, the
    page's title in Georgia, Share, Safari; a fine Wisteria line that fills as the page loads; the swipe back and forward; alerts and
    confirms answered; links stay in it.
  Tests: t_browser 38/38 (new: the page in a web browser, in the Mac and Windows app and on the iPhone, iPad and tablet, with the
  bridges stood in for; the Mac's and Windows's bar drawn into pages as the app draws it, a site with the strictest CSP and Trusted
  Types among them), t_studio 99/99 (its build check now reads app.json), t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae
  25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed, on this build with the other session's 139
  (the right-press menu and the note's trim) and 140 (the Clepsydra) merged in. The tablet's Java and the iPhone's Swift are compiled by GitHub's builds (no Android
  SDK or Swift here); the Mac's and Windows's Python compiles here, and their builds start the app.
  NEXT: a translator in Clavis (no AI); the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps;
  the logo.
  (Build 142 below answers the first.)
- Build 142 (28 November), my words (28 November): "I also want a translator added into Clavis"; and Clavis's first words, mine: "I
  basically want my own alternative to Google without AI." INTERPRES, CLAVIS'S TRANSLATOR (src/interpres.js), with no model of any
  kind: it generates nothing and guesses nothing; every answer is one people wrote, and says who:
  - the dictionary: Wiktionary's translation tables, in its English and French editions: each sense with its words, their gender and
    their register ("bonne matinée f. (formal)"); its translations pages; a form followed to its word ("houses" is a form of "house",
    "maisons" of "maison"); and the meanings its editors give a word of another language (Kreyòl, Spanish, Portuguese, Italian,
    German, Latin); where no entry joins two languages, through French or English, and said so;
  - names and things: Wikidata's labels (a place, a person, a work, a thing: "Eiffel Tower", "tour Eiffel", "Tou Eyfèl");
  - sentences people translated: Tatoeba, each translation joined to its sentence by hand and signed by its author (a translation
    joined only through another language is left out), under CC BY 2.0 FR;
  - translation memory: MyMemory, people's translations only (it is asked with mt=0, and any machine translation left out);
  - a draft by rules: Apertium (dictionaries and grammar rules written by hand by linguists, no model), for English, French, Spanish,
    Portuguese and Italian, through Spanish where it has no direct rules; always called a draft, and set last;
  - word by word: each word of a sentence, one press each.
  The room (Menu, Rooms, after Travel; Home's desk folder; the bar with every key; the Guide): From (Find the language, which offers
  the other languages a word could be in, one press each) and Into; ⇄ swaps them and takes the translation back; the box (Enter
  translates); the best answer first, with Copy and Back the other way; each source's card in its place as it comes, a person's own
  translation first; the recent translations; the address keeps what it shows. In the search box: "translate house into French",
  "house in French", "how do you say … in …", "the German word for …", "traduire maison en anglais", "comment dit-on … en …",
  "maison en anglais", "tradui kay an angle", "kijan yo di … an …": the answer heads the results and opens Interpres with all of it;
  words already in the language asked for bring none. Eight languages: English, French, Haitian Creole, Spanish, Portuguese, Italian,
  German, Latin. All it sees is kept on this device (Clavis's cache), so a translation looked up once comes back with no connection.
  - Found by its tests and fixed: Clavis's database answered a record that is not there with an empty one, which the cache took for a
    hit (src/core.js). Offline, a search never made had come back as an empty "kept" page instead of saying there is no connection.
  - Mac and Windows (platforms/desktop/app.py): the app's window was kept on the page's bridge object in plain sight, and pywebview,
    walking it to build window.pywebview.api, now and then stalled there: Windows's builds 138 and 141 hung as the app opened (the
    watchdog's dump: webview/util.py get_functions). It is kept as Api._window, which pywebview leaves alone.
  - QUESTION FOR ME (28 November): Interpres has no machine translation, since that is AI. Should Clavis offer it as a switch I turn on
    myself, labelled as such? Until I say so, it does not.
  Tests: t_interpres 77/77 (new: every source answered as each service answers, Wiktionary's pages as captured; the
  search box's phrasings in three languages; a machine's translation never shown; offline; the address; night; a phone), t_browser
  38/38, t_studio 99/99, t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29,
  t_lock 42/42, t_lang all passed (the studio's and the smoke test's lists of rooms and tour cards now hold Interpres).
  NEXT: the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps; the logo.
- Build 143 (28 November), my words (28 November): "The Interpres button is out of format and badly placed on the "Kept on this device"
  folder, please redesign it and fix it. Also, the Menu panel still looks plain and basic and its buttons and cards violate a lot of my
  rules and set ways of working, I don't like bulky, long and wide buttons and cards and even the apps buttons are wider than needed,
  please redesign it and refine and elevate the look of the Menu panel to better reflect the app and have the Offline Project's sleek and
  refined display design and animated look and effect but customise it to reflect the Clavis app. After that, please continue working on
  my requests and proceed with the Google features parity gaps and the rest of my requests. I also want you to start providing me with
  the Handoff prompt, you stopped doing it but I want you to resume sending them after each new build please."
  - HOME: Interpres is one of the desk folder's ruled lines, after Travel (build 142 had put a wide key on "Kept on this device").
  - THE MENU (src/ui.js UI.menu; src/clavis.css, build 143's block), in the manner of the Offline Project's hall (its panel of the four
    apps: a gold rim, medallions, spaced capitals, a Latin date) and in Clavis's colours: a sheet 404 px wide (520 before) that ends where
    its contents end, a fine champagne rim inside it; under its title the day in Latin capitals (Clavis · XXVIII · NOVEMBRIS · MMXXVI);
    the language a slim line under a champagne rule; Display and settings one compact key; the rooms (Home, Your library, Fontes, Travel,
    Interpres, History) and Clavis's own (Guided tour, Author Studio, About Clavis) as small raised tiles, 117 by 84, three to a row, each a
    medallion (a champagne rim, a soft lilac face, a line drawn in Wisteria; Fontes keeps the family's mark in its blue) and its name
    alone; what each holds is its pointer tip (and is read to a screen reader); the headings in small capitals with a fine champagne rule;
    the apps' stones closer about their names (Tabula 57, Abacus 59, Imago 54, Scriba 72 px, 26 high; 67 to 82 before), centred. Motion:
    each part rises into place in its turn as the Menu opens; under the pointer a tile keeps Clavis's signature rise, a sheen crosses its
    medallion and only its drawing sways; Motion Calm slows it, Still stops it. Night: lilac drawings in champagne rims on aubergine. The
    Author Studio still orders, hides and renames every room (the ids, groups and names are as they were).
  - THE GAP WITH GOOGLE, first part. Answers at the head of the results, worked out here or read from a named public source, each saying
    which (src/facts.js; no model, nothing guessed):
    - money: "100 dollars in euros", "50 euros en gourdes", "100 dola an goud", "exchange rate dollar gourde": the European Central Bank's
      reference rates (Frankfurter) and, for the currencies the Bank does not publish (the gourde among them), ExchangeRate-API's open
      rates, credited as they ask; a converter (amount, from, ⇄, into); the date of the rate; the banks' margin said plainly; rates kept
      on this device for use with no connection, and said to be kept;
    - the time anywhere and the time difference: the device's clock and time zones (a city or country by name, in English, French and
      Kreyòl, Haiti's towns in Kreyòl too: Pòtoprens, Okap, Jakmèl...; the countries with several clocks show each); Open-Meteo's gazetteer
      for any other place; no card when the words name no place ("time in a bottle");
    - the sun: sunrise, sunset, solar noon and the day's length, by NOAA's sunrise equation, in the place's own time (checked against
      Paris on 21 June 2024: 05:47 and 21:57, published 05:47 and 21:58);
    - the moon: tonight's phase, drawn, how much is lit, the next new, first quarter, full and last quarter, by Jean Meeus's equations
      (checked against four published phases: within a minute);
    - public holidays of a country and year (Nager.Date), the next one first;
    - on the device: a coin, dice (their faces drawn), a random number, a colour and its codes with a picker, a timer with a chime, a
      stopwatch, and a function drawn as a graph by Clavis's own calculator ("graph sin(x)", "y = x^2 - 3"), read under the pointer.
    - THE VIDEOS TAB (after Images): PeerTube through SepiaSearch, the Internet Archive's films and Wikimedia Commons's videos, each tile
      its still, its length, its title, who made it and where it plays; a live stream left out; a row of tabs left as built takes it.
  - The gap, as it stands (Google's features, and Clavis's): web, images, videos (new), news, books, places and maps, Scholar, the
    dictionary, translation (142), the calculator, conversions, currency (new), dates, the time anywhere (new), weather, flights and
    travel, the knowledge panel, spelling, history, old copies, safe search, its own browser: matched. Still to do: suggestions from the
    web as I type (an opt-in, since it sends each letter out; my own searches suggest already), a time filter for news and the web,
    related searches, nutrition (Open Food Facts), the next public holiday on Home. Left out on purpose: anything only AI does (AI
    answers, voice search, Lens), and what no open source gives (live stock prices and sports scores without a paid key).
  Tests: t_menu 22/22 (new: Home's desk line; the sheet, its rim and its Latin day; the tiles' size,
  medallions and tips; Fontes's blue; the stones; the rise, the lift, the sheen and the sway; Still; night; French and Kreyòl; a phone),
  t_facts 45/45 (new: 46 ways of asking in three languages and the searches left alone; each answer and its source; the sunrise
  equation and Meeus's against published times; offline rates; the Videos tab), t_interpres 77/77, t_browser 38/38, t_studio 99/99,
  t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29 (the stones' new sizes),
  t_lock 42/42, t_lang all passed.
  NEXT: the rest of the gap with Google (above); the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps; the logo.
- Build 144 (28 November), my words (28 November): "proceed with the Google features parity gaps and the rest of my requests". THE GAP WITH
  GOOGLE, second part:
  - SUGGESTIONS AS I TYPE from the web, my choice (Display, Search: "Suggestions as you type": From this device only, the default, or Also
    from Wikipedia): Wikipedia's titles join my own searches and my library's, each saying "Wikipedia"; the choice says plainly that each
    letter is then sent to Wikipedia. (DuckDuckGo's suggestions do not let a page read them; Wikipedia's do.)
  - THE NEWS BY WHEN: the News tab's own line: Any time, Past day, Past week, Past month; GDELT and Hacker News are asked for it.
  - RELATED SEARCHES at the foot of the first page (All and Web): the encyclopaedia's other articles for the words, one press each.
  - DIRECTIONS: "directions from Paris to Oxford", "how far is ... from ...", "itinéraire de ... à ...", "distance entre ... et ...",
    "wout soti ... rive ...": the road's length and time by car (OSRM, on OpenStreetMap's roads; no traffic), as the crow flies, and the
    road on OpenStreetMap's map; places no one can find bring no card.
  - A CALCULATOR WITH KEYS: "calculator", "calculatrice", "kalkilatris": Clavis's own calculator behind keys and the keyboard (a long
    number is a sum there, never taken for a telephone number).
  - A BREATHING EXERCISE: "breathing exercise", "respiration", "respire": Clavis's quiet screen and its slow circle, one press away.
  - The gap now: what Google does that Clavis does not is what only AI does (AI answers, voice search, Lens) and what no open source
    gives without a paid key (live stock prices, sports scores, parcels). Left for later if I ask: nutrition (Open Food Facts).
  Tests: t_gap 19/19 (new: nothing typed leaves the device by default; Wikipedia's titles when chosen; the
  choice's own words; related searches; the news by when, each source asked for it; directions in English and French, the road on
  the map, no card for places no one finds; the calculator's keys and keyboard; the breathing exercise; Kreyòl), t_menu 22/22,
  t_facts 45/45, t_interpres 77/77, t_browser 38/38, t_studio 99/99, t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25,
  t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  NEXT: the Author Studios' makeover in Ingenium and Carpe Diem, as the standard for all my apps; the Desk's apps; the logo.
- Build 145 (28 November), my words (28 November): "I want you to redesign the Online Status panel and truly expand and deepen its features
  and capabilities to better support the app and improve Clavis as an app and ecosystem overall ... Most of all, I want it to be completely
  secure on the web and offer top notch state of the art end-to-end sealed encryption and security system"; and "Also please make sure that
  the flat surfaces get the signature animated popped out raised look upon hover in the app." (I approved the previews.)
  - THE STATUS PANEL (src/status.js, rewritten; src/clavis.css, build 145's block), in the Menu's manner: a sheet 440 px wide with a fine
    champagne rim, the state of things in spaced capitals under its title (Online · Guest · Not sealed; Private session when on), six small
    raised tiles with medallions (Connection, Sources, Privacy, Protection, Backups, This copy), each with a word of its state, and the chosen
    one's part below, one at a time (Protection first). No green: a source that answers is Wisteria, a slow one champagne, a silent one garnet.
    - CONNECTION: online or not, what the network says of itself (where the browser tells), the last question's time; STAY OFFLINE, a setting
      that lasts (LV.S.offlineOnly, now saved): Clavis asks no source at all, the Online key says Offline.
    - SOURCES: the 29 sources Clavis asks, in eight groups (the web, encyclopaedia and words, scholarly, news, pictures and videos, places,
      money and holidays, translation); never asked on their own: "Check every source" asks each once with the word astrolabe (four at a
      time, 9 s each), and says how fast each answered, or that it refused, or that it is turned off in Display.
    - PRIVACY: what has left the device since Clavis opened, source by source (every question, through window.fetch, named by LV.fetch; every
      picture or map drawn from the web, by the browser's own record): hosts, counts and times only, in memory, never the words; the ten
      busiest first, "Show every one"; the promises (no account, no tracking, no cookies with its questions, the page's address cut to its
      origin, https); a PRIVATE SESSION (nothing searched kept in History or in the result keep; memory only; the Online key says "· Private");
      suggestions as I type (this device only, or also Wikipedia, saying what it sends).
    - PROTECTION: build 124's sign-in, seal and recovery, keys and ids as they were (tests/t_lock.js still passes).
    - BACKUPS: what is kept (the library, History, the waiting list, answers kept for offline), the room it takes and the browser's quota, a
      request that the browser never clear it (navigator.storage.persist), and a SEALED BACKUP: everything Clavis keeps under its own names (as
      the lock's priv(), less the lock record, the door's look and the error log) and its keep's records (items, history, later, meta; not the
      result cache) in one .clavis file, sealed with AES-256-GCM under a key stretched from my own phrase (12 characters or more) or ten words
      given there (the lock's 512 words), by PBKDF2-SHA-256, 600,000 rounds, a fresh 16-byte salt and 12-byte nonce each time, gzip first; the
      file's own description (its kind, build, date, the stretching and the counts) is bound in as the additional data, so it cannot be altered
      unseen. Opened with its phrase anywhere, it is either added to what is there (Add what is missing) or put in place of it (a second press
      confirms); Clavis then opens again. The Public sample cannot make or open one.
    - THIS COPY: the build, where it runs, the offline keep, script errors since it opened, web cryptography, the copyright line, and the
      Author Studio's Troubleshoot one press away.
  - THE FLAT SURFACES RISE (src/clavis.css, the second build 145 block): build 129 had kept the raise for the search results alone (my words of
    27 November); now every flat surface takes it: the cards (the knowledge panel, the quick answers, Elsewhere, the library's card and drop,
    Interpres's and Travel's forms, Interpres's best answer), the image tiles, the citation box and the Status panel's part and form: at rest
    on a fine edge, under the pointer 2 px up over Ingenium's deep layered shadow (--raise); Still, Flat depth and less motion keep them still.
  Tests (the page opened from its file; this session could not start a local server): t_status 54/54 (new: the sheet, its tiles and state
  line; the sources asked only on request, each once, a refusal said, no green; the ledger and Show every one; a private session keeps
  nothing; Stay offline asks nothing and is kept; the sealed backup: too short a phrase refused, ten words, the file's cipher and stretching,
  nothing readable in it, an altered description and a wrong phrase refused, the right phrase opening it and putting a page back; This copy
  and Troubleshoot; French and Kreyòl; night; a phone; the surfaces rising, kept still by Still and Flat), t_lock 42/42, t_smoke 191/191,
  t_menu 22/22, t_gap 19/19, t_facts 45/45, t_nav 13/13, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_interpres 77/77,
  t_auto 15/15, t_lang all passed. t_studio 97/99 and t_browser 21/23: their remaining checks need the local server at 127.0.0.1 (the
  same two Studio checks fail on build 144's page opened from its file; the browser's expects the address 127.0.0.1); run them served.
  NEXT: the deeper pass I asked for (the search engine and browser further, security, AuDHD and scholarly needs), in verified builds; a
  strict Content Security Policy for the page (connect-src to the sources it asks), proposed as its own build since it touches every room.
- Build 146 (29 November), my words (29 November): "The search bar is limited to a small set amount of websites instead of searching as
  other search engines would such as duckduckgo and google. I want the search bar to complete searches on a similar scale to duckduckgo and
  google, loading search results 10 at a time to not overload the engine"; "Add autoscroll to the sticky notes"; "the refinement of discerning
  between ad like links and reliable results"; "The current layout's only change should be an added button next to everyday and scholarly
  buttons for browsing"; "The authors page should have more directories than OpenAlex that can comprehensively confirm serch results";
  "Refine the places page to improve the accuracy of the locations found. while keeping the size of the places page small." Asked, I chose
  both for the whole web (Brave Search with my own key, and my own SearXNG), native tabs (build 147) and both for Clavis Cloud (build 148).
  - BROWSE (src/ui.js, src/search.js): a third key beside Everyday and Scholarly (Browse, Naviguer, Navige), the layout otherwise as it was.
    Its tabs: All, Web, Images, Videos, News, Places, Library. An address typed in the box (a host, a host and path, or http and https)
    opens the page itself rather than a search.
  - THE WHOLE WEB (src/web.js, src/ui2.js, src/status.js): two connectors in Display, Search, "The whole web": BRAVE SEARCH (an independent
    index of the web; my own key from https://brave.com/search/api/, kept on this device and sent only to Brave) and MY OWN SEARXNG (its
    address; it asks Google, Bing, DuckDuckGo and others and joins their answers). Each is asked ten results at a time; "More results" asks
    the next ten (Brave gives ten pages at most). A test key asks each once and says what it found. Until one is connected, Browse says so
    plainly and asks the open indexes as before. Neither lets a web page read its answers, so the desktop apps ask them through their bridge
    (platforms/desktop/app.py, web_get): only Brave's /res/v1/ over https, or a SearXNG address ending /search with format=json; never an
    address with a name and password in it; a short list of headers, the key only to Brave; 3 MB and 15 seconds at most; the certificates
    checked (certifi when the app carries it, else the Mac's own list). Each question the bridge sends is in the Status panel's Privacy
    ledger. The sources' list in the Status panel now has Brave Search, SearXNG, ORCID, DBLP and Photon ("Not connected" until set).
  - AD-LIKE LINKS (src/web.js, src/search.js, src/core.js): a web or news result is marked "Ad-like" with its reason when its link goes
    through an ad or affiliate network (or a search engine's ad click), is a shop link carrying an affiliate tag, carries a paid or
    affiliate click mark in its address, leads to a coupon, cashback or price-comparison site, says it is sponsored, or uses shopping words
    ("promo code", "buy now", "% off"). By default it moves to the foot of the page with its badge; Display, Search, "Ad-like links" can
    leave them out instead, and the line under the results counts them ("ad-like links left out"). Hosts Clavis already judges reliable rise
    a little in the merge (a government or a scholarly publisher most; a university, a dictionary or a library a little less). More
    tracking marks are cut from every address the page opens, Amazon's tag and linkCode among them.
  - THE NOTES FOLLOW THE PEN (src/schedae.js): as I type, a sticky note keeps the caret in view (at the end, it follows to the foot), its
    height fits the window (it ends 14 px above the window's foot, and is never under 120 px) and refits when the window changes or the note is moved; a
    soft fade at its foot says there is more below.
  - AUTHORS IN FIVE DIRECTORIES (src/search.js, src/ui.js): OpenAlex, ORCID, Semantic Scholar, DBLP and Wikidata. Each author found is
    checked in the other four: a shared identifier confirms (the same ORCID iD, or the id Wikidata or Semantic Scholar gives for another
    directory); the same name with a near institution, a like count of works, or a scholar's description in Wikidata is "likely". Each
    result shows its chips (confirmed, likely or not found, directory by directory), and "Also in other directories" lists up to five people
    Semantic Scholar holds that OpenAlex's first page did not give. Wikidata links the directories only where its volunteers have filled
    those properties, so many scholars will show "likely" rather than "confirmed".
  - PLACES (src/web.js, src/search.js, src/ui.js): Nominatim asked with the address's parts, the names and duplicates folded, and Photon
    (Komoot's search on OpenStreetMap, forgiving of spelling) beside it; their answers joined by OpenStreetMap's own record; an exact name
    first, then by rank and how well known; the best match marked, each with its country's code. The map is smaller (260 px, from 340).
  Tests (the page opened from its file): t_browse 39/39 (new: the Browse key and its tabs; an address opens the page; Brave asked ten at a
  time with my key, the next ten on request; SearXNG joined with Brave, one page once; the bridge used when there is one; the ad-like
  results labelled with their reason and moved down, or left out and counted; the notes following the pen and fitting the window; five
  directories for an author; Places from both, the best match first, the page small; French and Kreyòl), t_web_get.py 11/11 (new: the
  addresses the bridge allows and refuses, the key only to Brave, no other header, 15 seconds), t_status 54/54, t_lock 42/42, t_smoke 191/191, t_gap 19/19,
  t_menu 22/22, t_facts 45/45, t_nav 13/13, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_interpres 77/77, t_auto 15/15,
  t_lang all passed. The answers of Brave, SearXNG, Photon and the directories are stood in for in the tests; on my Mac, a real key and a
  real SearXNG are the check.
  NEXT: build 147, native tabs in the Mac and Windows apps (a result opens in a tab of the same window, with the offer of a new window; the
  header bar and the side buttons in every tab and window); build 148, Clavis Cloud (my Mac minis and a cloud-drive folder), sealed end to
  end in build 145's backup format.
- STOPPED BY ME (28 November), my words: "Stop this, looks absolutely horrible." This was a preview only (never built or pushed): Carpe
  Diem's Author Studio restyled toward Clavis's studio (a nib mark, a flat rail with line icons, capsule keys, an eyebrow over a serif
  title, white step cards). Do not take up the Author Studios' makeover for Carpe Diem or Ingenium again, in this design or another,
  until I ask; Carpe Diem's and Ingenium's studios stay exactly as they are.
- MY REQUESTS OF 26 NOVEMBER STILL TO DO (in this order unless I say otherwise):
  1. DONE in build 122: Day Wisteria (its own shade, on a warm, bright white), Night Aubergine.
  2. The catalogue backup logo: put back the ORIGINAL "Option C - The Catalogue" I approved (the first round, drawn on the family's
     coin plate), not the catalogue cabinet ("primitive", "childish"). Its drawing is in no repository: ask me for a picture of it.
  3. DONE in build 124 (see its note). Ingenium's sign-in and sign-out, in full parity (modules/r197.js: AES-GCM under a random data key wrapped by the password and a
     ten-word recovery phrase; a login page; an unlocked guest page when no profile exists), on the device and the website; the
     "Online" key opens Ingenium's Status panel (connection, sign-in, encryption, recovery).
  4. A committee demo and a public sample demo of Clavis (Ingenium's editions.py and demo_recipe.py, Carpe Diem's Public sample).
  6. Live fares in Travel, once I choose a data source (Duffel with my own account, Amadeus Enterprise, or another).
  7. DONE in build 131: the Author Studio with Troubleshoot inside Clavis (see its note). Still to do: authorship of Clavis inside
     Ingenium and the Forge.
  8. DONE in build 130 (the Desk, see its note): Scriba (its functions, floating windows, side emoji keys, its key and symbol),
     Tabula and the family's other mini apps inside Clavis, and the path that sends work to Tabula.
  9. Full parity with Google, Google Scholar and DuckDuckGo, and beyond; no caps or limits unless they harm; deep security; everything
     working as one ecosystem; accurate and trustworthy above all. (Fontes in full parity with the other apps' Fontes: DONE in build 132.)
  10. Publish Clavis on the live website (its default branch) when I say so.
- The website's copy (Offline-project-forest/clavis) is written by tools/make_apps.py at every build.
- Open questions for me: the three Clavis repositories are now private (since 26 November), but the Android signing key kept in
  them (the family's recipe) was readable while they were public: swap in a fresh key (platforms/android/app.keystore, alias
  clavis) before I rely on the tablet app, when I say so (the tablet app must then be uninstalled once, its library exported first,
  because Android refuses an update signed with another key).
  The four old Lucerna releases on Offline-project-forest can be deleted if I say so.
- Next: the native speakers' corrections (above); then Stage 5 (devices, polish, a link from the website's hall).

HOW IT IS BUILT AND TESTED (in the clavis folder)
- python3 -I tools/seal_art.py   -> art/seal (the four layers, the 1024 icon seal, the 128 mark)
- python3 -I tools/build.py      -> clavis.html (the whole app in one file), sw.js, icons/
- python3 -I tools/make_apps.py  -> Mac project/ here, the other repos' projects, their workflows, the web copy
- python3 -I tools/i18n.py       -> i18n/catalogue.json and i18n/review.html; lists any line without its Kreyòl
- python3 -I tools/seal_concepts.py OUT -> the seal options (A, B, C and today's), each with its small mark
- python3 -m http.server 8151, then node tests/t_smoke.js http://127.0.0.1:8151/clavis.html OUT_DIR,
  node tests/t_lock.js http://127.0.0.1:8151/clavis.html OUT_DIR (the sign-in, the seal and the recovery, end to end),
  node tests/t_auto.js http://127.0.0.1:8151/clavis.html OUT_DIR (Auto follows the device)
  node tests/t_desk.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Desk: Tabula, Abacus, Imago and Scriba)
  node tests/t_studio.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Author Studio in parity with Ingenium's: Troubleshoot, the rooms, the layers)
  node tests/t_fontes.js http://127.0.0.1:8151/clavis.html OUT_DIR (Fontes in parity: the engine, the import, Edit, the offline switch)
  node tests/t_scholar.js http://127.0.0.1:8151/clavis.html OUT_DIR (Scholar's operators and Find it @ Oxford)
  node tests/t_nav.js http://127.0.0.1:8151/clavis.html OUT_DIR (a way back from every page)
  node tests/t_schedae.js http://127.0.0.1:8151/clavis.html OUT_DIR (Schedae: the papers, the menu, the notes list)
  node tests/t_browser.js http://127.0.0.1:8151/clavis.html OUT_DIR (Clavis's own browser: the page, and the Mac's and Windows's bar)
  node tests/t_interpres.js http://127.0.0.1:8151/clavis.html OUT_DIR (Interpres, the translator: every source, the search box, offline)
  node tests/t_facts.js http://127.0.0.1:8151/clavis.html OUT_DIR (the quick answers and the Videos tab)
  node tests/t_menu.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Menu, and Home's desk folder)
  node tests/t_gap.js http://127.0.0.1:8151/clavis.html OUT_DIR (suggestions, the news by when, related searches, directions, the calculator)
  node tests/t_status.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Status panel: sources, privacy, Stay offline, the sealed backup; the surfaces rising)
  and node tests/t_lang.js http://127.0.0.1:8151/clavis.html OUT_DIR (the language harvest)
- app.json: name Clavis, ids com.yannieforest.clavis / com.yannie.clavis, data folder Clavis, port 42071, build 145.
  Raise "pass" for each shipped build. Releases: tags clavis-mac (Clavis-Mac), clavis-windows (Clavis-Window),
  clavis-apk and clavis-ios (Clavis-IOS-Android). Every push that changes a project folder, on any branch, builds
  that app and replaces its release.

THE FAMILY'S CONVENTIONS (keep them)
- "© 2026 Yannie D. Forest. All rights reserved." and "Designed and built by Yannie D. Forest"; show only the build
  number, no build dates. Copyright header with NO LICENCE IS GRANTED in READMEs.
- No endless scrolling; settings in rooms with a plain line saying what each holds, a tip under every choice, a
  "find a setting" box and a "show every setting" key; dropdowns legible in dark mode; fits an iPhone screen; raised
  keys (Depth: Raised/Flat); Day/Dusk/Night/Auto; Motion Full/Calm/Still; the 💭 thoughts panel and the quiet screen
  carried whole. Nothing that moves under a reaching hand: only glyphs and layers move, never the button itself.
- No scroll bar is ever drawn in any app; scrolling is always kept.
- No system popup: every list opens as the app's own menu; the right press opens the family's edit menu.
- The side column is Carpe Diem's, to the pixel (see Stage 4c); only glyphs move, never the button.
- Sleek and refined, never bulky: Inkwell's capsule keys and Ingenium's restraint are the measure.
```

## Stages

| Stage | What | State |
| --- | --- | --- |
| 1 | The working app, smoke-tested, works by double-click | shipped |
| 2 | New name, seal and colour choices | shipped; Clavis chosen |
| 2b | Real installable apps: Mac, Windows, Fire tablet, iPhone/iPad | shipped; all four built on GitHub |
| 4 | Clavis: the layered seal, onyx and gold, its own repositories | shipped (build 101) |
| 4b | The refined seal (the Key and the Star), Inkwell's capsule keys, no scroll bars | shipped (build 102) |
| 3 | French and Haitian Creole, every line, tested; awaiting native review | shipped (build 103) |
| 4c | Carpe Diem's side column, Schedae, the right-press menu, Clavis's own lists, Fontes, depth | shipped (build 104); seal choice awaited |
| 5 | Devices, polish, the website's hall | to do |

## Othello's research service (added 22 December 2026, branch claude/othello-research-service)

Othello (DevGroup2313/othello) uses Clavis as its browser. platforms/desktop/service.py (written beside the app as
clavis_service.py by tools/make_apps.py) starts with the window and listens on 127.0.0.1:42072 (any free port if taken).
Its address and a key made new at every start are written to service.json in Clavis's data folder (beside storage/,
readable by this user only). No AI is used in Clavis: search asks GDELT, Wikipedia, Hacker News and Marginalia, as the
page does; read fetches one page (robots.txt honoured, two seconds between requests to one site, local addresses
refused) and hands over its main text, details and cited links, keeping nothing; browse opens a research window with a
"Save to Othello" panel that sends only what the person selects, when they press Save. Tests: python3 -I tests/t_service.py
(26 checks, no network). Not yet built on GitHub: the commit carries [skip ci] so the clavis-mac release is not replaced
until you choose to build it (Actions, Build Clavis for Mac, Run workflow on that branch).

## Clavis-Othello: the news search and the window Othello builds in (added 22 December 2026, branch claude/clavis-othello)

DevGroup2313/Clavis-Othello is the Clavis that Othello builds in: all of Clavis-Mac, with its history, plus what
Othello's searches need. Othello starts this service itself (one download, no separate Clavis app), so the
research window for X and TikTok opens from Othello and its sign-ins stay in Othello's own browser storage.

- **POST /v1/news** (service 2): other outlets' reports of one event, so that Othello's "extra sources" is no
  longer empty. It asks GDELT's news index (DOC 2.0, ArtList, JSON) with the event's time window (startdatetime and
  enddatetime; GDELT keeps three months, so an older window is refused and a wider one narrowed), and each named
  outlet's own news sitemap: only a sitemap that the outlet's robots.txt lists, with "news" in its path, never a
  guessed address. Headlines are kept when they share most of the event's words and fall inside the window (12 hours
  either side). The same article found twice (or with tracking words in its address) is kept once, and outlets
  already in the event are left out. Only headlines, links and dates come back; each page is then read with
  /v1/read, which honours robots.txt.
- **Wikipedia's Current events** (part of /v1/news when a window is given): the daily page
  Portal:Current_events/2026_December_21, asked through the MediaWiki API (action=parse, prop=wikitext,
  formatversion=2), one day after another and seven days at most. Each item there names the outlets that reported it,
  as [https://... (Reuters)]; an item that shares half or more of the event's words gives those outlets' reports, with
  the outlet's name, the day and the Wikipedia page that lists it. Like the other search indexes (GDELT, Hacker News),
  this public API is asked by its own rules (a named program with a contact address, requests in series, 429 waited
  out) rather than through robots.txt, which is for pages. A day already asked for is kept for 15 minutes, so several
  searches about one event ask Wikipedia for each day once.
- **GDELT's 15-minute files** (service 3; Othello turns this on, Clavis's own app does not): GDELT publishes every 15
  minutes a file of the articles it saw (about a thousand rows, each with the address, outlet, time and page title;
  data.gdeltproject.org/gdeltv2/lastupdate.txt names the newest). Clavis downloads each new file, checks it against
  the checksum GDELT publishes, and keeps only the address, outlet, title and time of each article, in a small
  file of its own (about 2 MB an hour); no article text. On first start it fills the last 12 hours (Othello's default), newest first, one
  file at a time; it keeps 4 days. /v1/news searches this first, with no request to anyone, so it still answers when
  GDELT's search service refuses a shared address. A search needs most of its words (rounded up). Each distinct
  headline comes first and its copies (one agency story on many sites) after, with the count. GDELT's terms allow
  "unlimited and unrestricted use" with "a citation to the GDELT Project and a link" (gdeltproject.org/about.html), so
  every result and every answer that uses them carries "The GDELT Project, https://www.gdeltproject.org/". When the
  window starts before the files kept, the answer says so. Cost: about 4 MB downloaded per file, roughly 400 MB a day
  while the app is open. Live test from the build computer (22 December 2026): 4 files in 13 seconds, 4,067 articles;
  two real stories of that hour were each found at 20 outlets, while GDELT's search answered 429.
- **Other languages** (service 4; `gdelt_files={"languages": "all"}`): GDELT also publishes translated files every 15
  minutes (data.gdeltproject.org/gdeltv2/lastupdate-translation.txt): news in other languages, about 1,350 articles a
  file from some 250 outlets. Their headlines stay in their own language, but GDELT lists the people, places and
  organisations in each article in English. Clavis keeps those names with the headline and the language. An article
  in another language is found when it shares at least two of the search's words, and most of them, with its
  headline and names together, and at least one of the shared names is uncommon in those days (in no more than 3 in
  100 of them), so "Russia" or "United States" alone never match. Each such find says its language and that it
  matched on names. Live test (23 December 2026): 90 minutes of files in both sets gave 10,526 articles from 1,914
  outlets in 51 languages, in an index of 6 MB; a story found at 77 outlets included Greek and French reports. Files
  that GDELT's list names but that are not yet online (it runs ahead) are asked for again 20 minutes later. The kept
  files are also a source of /v1/search ("gdelt_files"), asked first when they are kept. A plural's last s is
  dropped on both sides of every match ("Iranians" meets "Iranian").
- **Politeness**: one request to GDELT every 5.5 seconds (GDELT asks for one every 5); a 429 or 503 answer is
  waited out once, for the Retry-After time (5 to 30 seconds), then given up on. Clavis now names itself with a
  contact address, as Wikimedia's API rules ask: "Clavis/146 (https://github.com/DevGroup2313/Clavis-Othello; reads
  pages for a person)". It is a web page, never anyone's e-mail.
- **Safety in the sitemaps**: every sitemap address is checked like any page (no address on this computer or the
  local network), a sitemap with a DTD is refused unread (no entity tricks), a gzip is unpacked only up to a limit,
  and a cookie page sent in place of a sitemap is reported as such (the same cause as Othello's old "not well-formed
  (invalid token)" feed error).
- **platforms/desktop/research.py**: the research window as a module Othello imports (Clavis's bar and the "Save to
  Othello" panel, word for word the same as in app.py; tests/t_research.py fails if they ever differ).
- **Checked live from the build computer**: GDELT's search and Wikipedia's API mostly answered 429 ("too many
  requests") there, because that computer's address is shared with many others (Wikimedia's own limiter said so in
  its headers); GDELT's files were read live and work. On your own computer, whose address is not shared, the search
  services should answer normally; that is still to be confirmed.
- Tests: python3 -I tests/t_news.py (54 checks), tests/t_gdelt_files.py (37), tests/t_research.py (15), tests/t_service.py (27), tests/t_web_get.py (11),
  all with no network. Commits carry [skip ci]: the workflow in .github/workflows builds and replaces the
  "Clavis for Mac" release, which is left for you to choose.

## Clavis Othello, the app (added 25 December 2026, branch claude/clavis-othello)

Made with the author's permission for Othello. Clavis-Mac itself is not changed, and tools/make_apps.py was not run.

- **platforms/othello/clavis_othello.py** is the program. `--plugin --folder F --port P` runs it inside Othello: no
  window, its page and its service on 127.0.0.1, its key from the environment, and it ends when Othello does (its
  input closes). Without `--plugin` it opens its own window, as Clavis does, with its own folder and address (42081).
  It runs Clavis's own code: platforms/desktop/app.py with this app's name filled in, service.py and research.py.
- **platforms/othello/bridge.js** gives the page, inside Othello, the few calls it had from its window: save a file, ask
  the search services Clavis allows, dark or light, what app this is, and the news reports kept here. Opening another
  window or browser is not among them.
- **POST /v1/open** {"url"} (service 5): checks a link (web pages only; no address on this computer or the local
  network, no password in it) and gives it back for Othello's Clavis tab to open. Every link in an Othello event goes this way.
- **The order of results** (src/rank.js): the answers of Wikipedia, Marginalia, Mwmbl (a free, non-profit index), the
  official site Wikidata records and, for news, the reports kept here are read again against the words asked. No model:
  only counts (the notes at the top of the file say which). **src/linked.js** holds the 20,000 sites most linked to, from
  The Majestic Million (CC BY 3.0); `python3 tools/linked.py` renews it.
- **Tests**: tests/t_rank.js (Node, no page), tests/t_othello.py (the program, no network), t_service.py (the /v1/open ability).
