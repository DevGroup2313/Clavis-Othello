// The order of results (src/rank.js, src/linked.js): node tests/t_rank.js   (no page and no network)
require('../src/linked.js'); const R = require('../src/rank.js');
let pass = 0, fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); c ? pass++ : fail++; };
const L = (src, ...a) => ({ src, items: a.map(([url, title, snippet, more]) => ({ url, title, snippet: snippet || '', src, ...more })) });
const urls = l => l.map(x => x.url), first = (lists, q, o) => R.merge(lists, q, o)[0].url;

ok(first([L('mwmbl', ['https://forum.example/t/99', 'Re: Re: old thread', 'someone mentions python once'], ['https://docs.python.org/3/tutorial/', 'The Python Tutorial', 'Python is an easy to learn language'])], 'python tutorial') === 'https://docs.python.org/3/tutorial/', 'a page about the words comes before one that mentions them');
ok(first([L('wikipedia', ['https://en.wikipedia.org/wiki/List_of_news_agencies', 'List of news agencies', 'Reuters and others']), L('mwmbl', ['https://blog.example/reuters', 'Why I read Reuters', 'reuters'], ['https://www.reuters.com/', 'Reuters | Breaking International News', 'Reuters.com brings you the latest news'])], 'reuters') === 'https://www.reuters.com/', 'the site that was named comes first');
ok(first([L('mwmbl', ['https://who.blog.example/', 'WHO are we', 'who']), L('official', ['https://www.who.int/', 'World Health Organization', '', { official: true }])], 'world health organization') === 'https://www.who.int/', 'the official site Wikidata records comes first');
ok(first([L('mwmbl', ['https://unknown-copy.example/geneva', 'Geneva Conventions', 'the geneva conventions'], ['https://www.icrc.org/geneva', 'Geneva Conventions', 'the geneva conventions'])], 'geneva conventions') === 'https://www.icrc.org/geneva', 'of two equal pages, the one on a site others link to');
const many = L('mwmbl', ...[1, 2, 3, 4, 5].map(i => ['https://one.example/' + i, 'Lantern repair ' + i, 'lantern repair']), ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => ['https://s' + i + '.example/', 'A lantern', 'repair']));
ok(urls(R.merge([many], 'lantern repair')).slice(0, 10).filter(u => u.includes('one.example')).length === 2, 'no site holds more than two of ten places');
ok(R.merge([many], 'lantern repair').length === 13, 'and nothing is thrown away: the rest come after');
const both = R.merge([L('wikipedia', ['https://a.example/x', 'Lantern', 'short']), L('mwmbl', ['https://www.a.example/x/', 'Lantern', 'a longer summary of it'])], 'lantern');
ok(both.length === 1 && both[0].snippet === 'a longer summary of it', 'a page two indexes found is shown once, with the fuller summary');
const now = Date.parse('2026-12-25');
ok(first([L('reports', ['https://p.example/1', 'Port strike', 'port strike', { date: '2026-01-02' }], ['https://q.example/2', 'Port strike', 'port strike', { date: '2026-12-24' }])], 'port strike latest', { now }) === 'https://q.example/2', 'for a search about news, the recent one first');
const ad = R.merge([L('mwmbl', ['https://shop.example/', 'Lantern', 'lantern', { vet: { trust: 'ad' } }], ['https://b.example/z', 'Other things', 'a lantern'])], 'lantern');
ok(ad[ad.length - 1].url === 'https://shop.example/', 'an ad-like link comes after every other');
ok(R.merge([], 'x').length === 0 && R.merge([L('mwmbl', ['not an address', 'x', 'x'])], '').length === 1, 'an empty list, empty words and a broken address do no harm');
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
