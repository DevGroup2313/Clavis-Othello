/* Clavis build 144: the gap with Google, second part. Her words (28 November 2026): "proceed with the Google features parity gaps".
   Suggestions from Wikipedia as she types (only if she chooses it), the news by when, related searches, directions between two places,
   a calculator with keys, a breathing exercise.
   node tests/t_gap.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const txt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const ask = async (q, sel, until) => { await p.evaluate(q => { document.querySelectorAll('.fx-card').forEach(e => e.remove()); LV.go('search', { q }); }, q); await p.waitForSelector(sel, { timeout: 10000 }).catch(() => {});
    if (until) await p.waitForFunction(([s, u]) => { const e = document.querySelector(s); return e && new RegExp(u).test(e.textContent); }, [sel, until], { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(150); return txt(sel); };

  // ---- suggestions as she types: her own; Wikipedia's only when she chooses ----
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('#q');
  const seen0 = mock.seen.length;
  await p.click('#q'); await p.keyboard.type('lan', { delay: 40 }); await p.waitForTimeout(900);
  ok(!mock.seen.slice(seen0).some(u => /action=opensearch/.test(u)), 'by default, nothing she types leaves the device');
  await p.evaluate(() => LV.set('suggestWeb', 'wiki'));
  await p.fill('#q', ''); await p.click('#q'); await p.keyboard.type('lan', { delay: 40 });
  await p.waitForFunction(() => [...document.querySelectorAll('#sug li[data-from="wiki"]')].length > 0, null, { timeout: 5000 }).catch(() => {});
  const sug = await p.evaluate(() => [...document.querySelectorAll('#sug li')].map(l => l.textContent));
  ok(sug.some(s => /Lantern festival/.test(s) && /Wikipedia/.test(s)), 'chosen, Wikipedia\'s titles join her own, each saying so: ' + sug.join(' | ').slice(0, 120));
  await p.click('#sug li[data-from="wiki"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LV.route().path === 'search' && /^Lantern/.test(LV.route().p.q)), 'one press searches it');
  await p.evaluate(() => LV.set('suggestWeb', 'off'));
  await p.evaluate(() => UI.settings ? 0 : 0).catch(() => {});
  await p.evaluate(() => LV.ui.settings('search')); await p.waitForTimeout(400);
  ok(/Suggestions as you type/.test(await txt('.sheet')) && /each letter you type is also sent to Wikipedia/.test(await txt('.sheet')), 'Display, Search, says what the choice sends, and where');
  await p.keyboard.press('Escape');

  // ---- related searches ----
  await p.evaluate(() => LV.go('search', { q: 'lantern' })); await p.waitForSelector('#related', { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => { const r = document.getElementById('results'); return r && r.getAttribute('aria-busy') === 'false' && document.querySelector('#related .key'); }, null, { timeout: 15000 }).catch(() => {});   // every source has answered
  const rel = await p.evaluate(() => [...document.querySelectorAll('#related .key')].map(k => k.textContent));
  ok(rel.length >= 2 && rel.includes('Paper lantern') && !rel.some(r => r.toLowerCase() === 'lantern'), 'related searches at the foot of the first page: ' + rel.join(', '));
  await p.click('#related .key'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LV.route().p.q === 'Paper lantern'), 'one press searches it');

  // ---- the news by when ----
  await p.evaluate(() => LV.go('search', { q: 'lantern', t: 'news' })); await p.waitForSelector('#news-when', { timeout: 10000 }).catch(() => {});
  ok(/Any time.*Past day.*Past week.*Past month/.test(await txt('#news-when')), 'the news tab: any time, the past day, week or month');
  const s1 = mock.seen.length; await p.click('#news-when .key:nth-child(3)'); await p.waitForTimeout(1500);
  const asked = mock.seen.slice(s1);
  ok(await p.evaluate(() => LV.route().p.when === 'w') && asked.some(u => /gdeltproject\.org.*timespan=1w/.test(u)) && asked.some(u => /hn\.algolia\.com.*numericFilters=created_at_i/.test(u)), 'the past week: each news source asked for it');

  // ---- directions ----
  await ask('directions from Paris to Oxford', '#fx-dir .fx-big', 'km'); let t = await txt('#fx-dir');
  ok(/Paris, France → Oxford, United Kingdom/.test(t) && /457 km · 5 h 42 by road/.test(t) && /As the crow flies: 41[0-4] km/.test(t), 'directions: ' + t.slice(0, 120));
  ok(await p.$eval('#fx-map', a => /openstreetmap\.org\/directions\?engine=fossgis_osrm_car&route=48\.85341%2C2\.3488%3B51\.75222%2C-1\.25596/.test(a.href)), 'and the road on OpenStreetMap\'s map');
  t = await ask('distance entre Paris et Oxford', '#fx-dir .fx-big', 'km');
  ok(/457/.test(t), 'in French: distance entre Paris et Oxford');
  await p.evaluate(() => LV.go('search', { q: 'directions from Nowhereville to Elsewhere' })); await p.waitForTimeout(1500);
  ok(!(await p.$('#fx-dir')), 'places no one can find bring no card');

  // ---- a calculator with keys ----
  await ask('calculator', '#fx-calc .fx-pad');
  for (const k of ['7', '*', '6']) await p.click(`#fx-calc .fx-ck[data-k="${k}"]`);
  await p.click('#fx-calc .fx-ck[data-k="="]'); await p.waitForTimeout(150);
  ok(await txt('#fx-calcout') === '42', 'calculator: 7 × 6 = 42');
  await p.click('#fx-calc .fx-ck[data-k="C"]'); await p.focus('#fx-calc'); await p.keyboard.type('2^10'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok(/1,024|1 024|1024/.test(await txt('#fx-calcout')), 'its keys answer the keyboard too: 2^10 = ' + await txt('#fx-calcout'));
  await p.click('#fx-calc .fx-ck[data-k="C"]'); for (const k of ['1', '2', '3', '4', '5', '6', '7', '-', '1']) await p.click(`#fx-calc .fx-ck[data-k="${k}"]`); await p.click('#fx-calc .fx-ck[data-k="="]');
  ok(/1,234,566|1 234 566|1234566/.test(await txt('#fx-calcout')), 'a long number is a sum here, never taken for a telephone number: ' + await txt('#fx-calcout'));
  await p.screenshot({ path: out + '/gap-calc.png' });

  // ---- breathe ----
  await ask('breathing exercise', '#fx-breathe');
  await p.click('#fx-breathe-go'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => { const q = document.querySelector('.qsc-screen'); return !!q && !q.hidden; }), 'a breathing exercise: Clavis\'s quiet screen and its slow circle');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // ---- in Kreyòl ----
  await p.evaluate(() => LV.set('lang', 'ht'));
  t = await ask('kalkilatris', '#fx-calc');
  ok(/Kalkilatris/.test(t), 'in Kreyòl: kalkilatris');
  await p.evaluate(() => LV.go('search', { q: 'lantern', t: 'news' })); await p.waitForSelector('#news-when', { timeout: 10000 }).catch(() => {});
  ok(/Kilè/.test(await txt('#news-when')) && /Semèn pase/.test(await txt('#news-when')), 'the news by when, in Kreyòl');
  await p.evaluate(() => LV.set('lang', 'en'));

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
