/* CLAVIS · STATUS (build 124; redesigned and deepened in build 145): the "Online" key opens Clavis's Status panel.
   Her words (26 November 2026): "I want the "Online" button from the top bar of Clavis to be clickable and have the same functions and similar
   drop down panel as the "Status" button from Ingenium and its sign-in/sign-out system as well as the encrypted end-to-end security system and
   recovery system." The lock itself is src/lock.js, which runs before the app.
   Build 145, her words (28 November 2026): "I want you to redesign the Online Status panel and truly expand and deepen its features and
   capabilities to better support the app and improve Clavis as an app and ecosystem overall ... Most of all, I want it to be completely secure
   on the web and offer top notch state of the art end-to-end sealed encryption and security system." The panel is drawn in the Menu's manner
   (build 143: a narrow sheet with a fine champagne rim, a line of spaced capitals under its title, small raised tiles with medallions) and holds
   six parts, one shown at a time, so it never asks to be read all at once:
   - Connection: whether this device is online, what the network says of itself, and Stay offline (Clavis then asks no source at all);
   - Sources: every source Clavis asks, by what it answers, each checked on request (once, with the word astrolabe; nothing about her);
   - Privacy: what has left this device since Clavis opened, source by source (every question, and every picture or map drawn from the web),
     the promises it keeps (no account, no cookies, the page's address cut to its origin), suggestions from the web, and a private session
     (nothing searched is kept while it lasts);
   - Protection: the sign-in, the seal (AES-256-GCM) and the recovery, as before, keys and all (the ids tests/t_lock.js knows are kept);
   - Backups: what is kept here and how much room it takes, a request that the browser never clear it, and a SEALED BACKUP: everything Clavis
     keeps, in one file sealed with AES-256-GCM under a key stretched from a phrase of her own or ten words given here (PBKDF2-SHA-256, 600,000
     rounds; the file's own description bound in, so it cannot be altered unseen). It can be carried by any road (a stick, mail, a cloud) and
     opened only where the phrase is known: sealed end to end, from this device to the next; then added to, or put in place of, what is there;
   - This copy: its build, where it runs, its offline keep, and anything that went wrong since it opened, with the Author Studio's Troubleshoot
     one press away. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h,T=LV.T;
function L(){return window.__cvLock||null;}
function st(){var l=L();return l?l.state():{guest:true,on:false,user:"",idle:0,iter:0,since:0,can:false};}
var IDLES=[[5,T("5 minutes","5 minutes","5 minit")],[15,T("15 minutes","15 minutes","15 minit")],[60,T("an hour","une heure","inèdtan")],[0,T("never","jamais","janm")]];  /* Ingenium's four */
function clock(ms){if(!ms)return "";try{return new Date(ms).toLocaleTimeString(LV.loc(),{hour:"2-digit",minute:"2-digit"});}catch(e){return "";}}
/* a count with its word, in the three languages (Kreyòl does not change the word for more than one) */
function P(n,en1,enN,fr1,frN,ht){var l=LV.lang();return LV.num(n)+" "+(l==="fr"?(n<2?fr1:frN):l==="ht"?ht:(n===1?en1:enN));}
function size(b){if(!(b>=0))return "";var u=[T("bytes","octets","okte"),"KB","MB","GB"],i=0;while(b>=1024&&i<3){b/=1024;i++;}return (i?b.toFixed(b<10?1:0):String(Math.round(b)))+" "+u[i];}
var BOOT=Date.now();

/* ======================= what leaves this device: the ledger =======================
   Every request to another site is counted here, by host: the questions Clavis asks (window.fetch, through which LV.fetch goes) and the
   pictures, maps and frames the page draws from the web (the browser's own record of what it loaded). Only hosts, counts and times are kept,
   in memory, for this opening of Clavis: never the words asked. LV.fetch tells the name of the source each host belongs to. */
var LED={since:BOOT,asks:{},pics:{}},NAMES={},dirty=0,LEDALL=false;
function cross(u){try{var x=new URL(u,location.href);if(!/^https?:$/.test(x.protocol))return "";if(location.origin!=="null"&&x.origin===location.origin)return "";
  if(/^(127\.0\.0\.1|localhost)$/.test(x.hostname))return "";return x.hostname.replace(/^www\./,"");}catch(e){return "";}}
function soon(){if(dirty)return;dirty=setTimeout(function(){dirty=0;if(CUR==="privacy"&&paneEl&&paneEl.isConnected)paint();else if(box&&box.isConnected)tiles();},400);}
(function(){var f0=window.fetch;if(!f0||f0.__cvLed)return;
  var w=function(input){var url=typeof input==="string"?input:(input&&input.url)||String(input||""),host=cross(url),t0=Date.now(),p=f0.apply(window,arguments);
    if(!host)return p;var e=LED.asks[host]||(LED.asks[host]={n:0,fail:0,last:0,ms:0});e.n++;e.last=t0;soon();
    return p.then(function(r){e.ms+=Date.now()-t0;if(!r||!r.ok)e.fail++;return r;},function(err){e.fail++;soon();throw err;});};
  try{Object.defineProperty(w,"__cvLed",{value:1});}catch(e){}window.fetch=w;})();
(function(){var f1=LV.fetch;LV.fetch=function(url,o){var host=cross(url);if(host&&o&&o.name)NAMES[host]=o.name;return f1.apply(this,arguments);};})();
(function(){try{var po=new PerformanceObserver(function(list){list.getEntries().forEach(function(en){var t=en.initiatorType;if(t==="fetch"||t==="xmlhttprequest"||t==="beacon")return;
    var host=cross(en.name);if(!host)return;var k=LED.pics[host]||(LED.pics[host]={n:0,last:0});k.n++;k.last=Date.now();});soon();});
  po.observe({type:"resource",buffered:true});}catch(e){}})();
/* build 146: what the Mac and Windows apps ask for the page (Brave Search, her SearXNG) goes round window.fetch, so it is noted here */
function note(host,name,what,msT){if(!host)return;if(name)NAMES[host]=name;var e=LED.asks[host]||(LED.asks[host]={n:0,fail:0,last:0,ms:0});
  if(what==="ask"){e.n++;e.last=Date.now();}else{if(what==="fail")e.fail++;if(msT)e.ms+=msT;}soon();}
function ledger(){var asks=Object.keys(LED.asks).map(function(k){var e=LED.asks[k];return {host:k,name:NAMES[k]||k,n:e.n,fail:e.fail,last:e.last,ms:e.n?Math.round(e.ms/Math.max(1,e.n-e.fail||1)):0};}).sort(function(a,b){return b.n-a.n||b.last-a.last;}),
  pics=Object.keys(LED.pics).map(function(k){return {host:k,n:LED.pics[k].n,last:LED.pics[k].last};}).sort(function(a,b){return b.n-a.n;});
  var n=0,p=0;asks.forEach(function(a){n+=a.n;});pics.forEach(function(a){p+=a.n;});return {asks:asks,pics:pics,n:n,p:p,since:LED.since};}

/* ======================= a private session, and Stay offline =======================
   A private session keeps nothing of what is searched while it lasts (no History, no result kept to reopen offline); it is held in memory
   only and ends when Clavis closes. Stay offline is a setting that lasts: Clavis then asks no source at all (LV.online is false). */
LV.privateSession=false;
(function(){if(LV.hist&&LV.hist.add){var a0=LV.hist.add;LV.hist.add=function(){return LV.privateSession?Promise.resolve():a0.apply(this,arguments);};}
  if(LV.cache&&LV.cache.put){var c0=LV.cache.put;LV.cache.put=function(){return LV.privateSession?Promise.resolve():c0.apply(this,arguments);};}})();
/* the top bar's Online key says so while a private session lasts, and follows Stay offline at once */
(function(){var n0=UI.net;if(!n0)return;UI.net=function(){n0.apply(this,arguments);var n=document.getElementById("net");if(n&&LV.privateSession&&n.firstChild)n.firstChild.textContent+=" · "+T("Private","Privé","Prive");};})();
function setPrivate(on){LV.privateSession=!!on;document.documentElement.setAttribute("data-private",on?"1":"0");if(UI.net)UI.net();redraw();
  LV.toast(on?T("Private session: nothing you search now is kept.","Session privée : rien de ce que vous cherchez maintenant n’est gardé.","Sesyon prive: anyen ou chèche kounye a pa kenbe."):T("Private session ended.","Session privée terminée.","Sesyon prive a fini."));}
function setOffline(on){LV.S.offlineOnly=!!on;LV.save();if(UI.net)UI.net();redraw();
  LV.toast(on?T("Clavis stays offline: it asks no source.","Clavis reste hors ligne : il n’interroge aucune source.","Clavis rete san entènèt: li pa mande okenn sous."):T("Clavis may ask its sources again.","Clavis peut de nouveau interroger ses sources.","Clavis ka mande sous li yo ankò."));}

/* ======================= the sources, and their check ======================= */
function wl(){return LV.wikiLang?LV.wikiLang():"en";}
function GROUPS(){return [["web",T("The web","Le web","Entènèt la")],["know",T("Encyclopaedia and words","Encyclopédie et mots","Ansiklopedi ak mo")],
  ["sch",T("Scholarly","Savant","Akademik")],["news",T("News","Actualités","Nouvèl")],["media",T("Pictures and videos","Images et vidéos","Foto ak videyo")],
  ["place",T("Places, maps and weather","Lieux, cartes et météo","Kote, kat ak meteyo")],["money",T("Money and holidays","Argent et jours fériés","Lajan ak jou ferye")],
  ["tr",T("Translation","Traduction","Tradiksyon")]];}
/* group, id, name, the setting that turns it off (or none), the probe: the source's own address, as Clavis asks it, with one word */
function SOURCES(){var y=new Date().getFullYear();return [
  ["web","wikipedia","Wikipedia","wikipedia",function(){return "https://"+wl()+".wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&formatversion=2&origin=*";}],
  ["web","ddg","DuckDuckGo","ddg","https://api.duckduckgo.com/?q=astrolabe&format=json&no_html=1&skip_disambig=1"],
  ["web","marginalia","Marginalia","marginalia","https://api2.marginalia-search.com/search?query=astrolabe&count=1&dc=2",function(){return {"API-Key":LV.S.marginaliaKey||"public"};}],
  ["web","mwmbl","Mwmbl","mwmbl","https://api.mwmbl.org/api/v1/search/?s=astrolabe"],
  ["web","stackexchange","Stack Exchange","stackexchange","https://api.stackexchange.com/2.3/search?order=desc&sort=relevance&intitle=astrolabe&site=stackoverflow&pagesize=1"],
  ["web","github","GitHub","github","https://api.github.com/search/repositories?q=astrolabe&per_page=1"],
  /* build 146: the whole web, when she has connected it (Display, Search); asked through the app, as a search asks them */
  ["web","brave","Brave Search","brave","run"],
  ["web","searxng","SearXNG","searxng","run"],
  ["know","wikidata","Wikidata","wikidata","https://www.wikidata.org/w/api.php?action=wbsearchentities&search=astrolabe&language=en&limit=1&format=json&origin=*"],
  ["know","wiktionary","Wiktionary","wiktionary","https://en.wiktionary.org/api/rest_v1/page/definition/astrolabe"],
  ["know","openlibrary","Open Library","openlibrary","https://openlibrary.org/search.json?q=astrolabe&limit=1&fields=key"],
  ["sch","openalex","OpenAlex","openalex","https://api.openalex.org/works?per-page=1&select=id"],
  ["sch","crossref","Crossref","crossref","https://api.crossref.org/works?rows=0"],
  ["sch","s2","Semantic Scholar","s2","https://api.semanticscholar.org/graph/v1/paper/search?query=astrolabe&limit=1&fields=title"],
  ["sch","europepmc","Europe PMC","europepmc","https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=astrolabe&format=json&pageSize=1"],
  ["sch","pubmed","PubMed","pubmed","https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=1&term=astrolabe"],
  ["sch","doaj","DOAJ","doaj","https://doaj.org/api/search/articles/astrolabe?pageSize=1"],
  /* build 146: the directories that confirm an author, beside OpenAlex and Semantic Scholar */
  ["sch","orcid","ORCID",null,"https://pub.orcid.org/v3.0/expanded-search/?q=family-name%3Aastrolabe&rows=1",function(){return {"Accept":"application/json"};}],
  ["sch","dblp","DBLP",null,"https://dblp.org/search/author/api?q=astrolabe&format=json&h=1"],
  ["news","gdelt","GDELT","gdelt","https://api.gdeltproject.org/api/v2/doc/doc?query=astrolabe&mode=artlist&maxrecords=1&format=json"],
  ["news","hn","Hacker News","hn","https://hn.algolia.com/api/v1/search?query=astrolabe&hitsPerPage=1"],
  ["media","commons","Wikimedia Commons","commons","https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=astrolabe&srnamespace=6&srlimit=1&format=json&origin=*"],
  ["media","openverse","Openverse","openverse","https://api.openverse.org/v1/images/?q=astrolabe&page_size=1"],
  ["media","archive","Internet Archive","archive","https://archive.org/advancedsearch.php?q=astrolabe&fl[]=identifier&rows=1&output=json"],
  ["media","peertube","PeerTube (SepiaSearch)","peertube","https://sepiasearch.org/api/v1/search/videos?search=astrolabe&count=1"],
  ["place","osm","OpenStreetMap","osm","https://nominatim.openstreetmap.org/search?q=Paris&format=json&limit=1"],
  ["place","photon","Photon","photon","https://photon.komoot.io/api/?q=Paris&limit=1"],
  ["place","osrm","OSRM",null,"https://router.project-osrm.org/route/v1/driving/2.35,48.85;2.29,48.86?overview=false"],
  ["place","meteo","Open-Meteo",null,"https://api.open-meteo.com/v1/forecast?latitude=48.85&longitude=2.35&current=temperature_2m"],
  ["money","ecb","Frankfurter (ECB)",null,"https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD"],
  ["money","erapi","ExchangeRate-API",null,"https://open.er-api.com/v6/latest/USD"],
  ["money","nager","Nager.Date",null,"https://date.nager.at/api/v3/PublicHolidays/"+y+"/FR"],
  ["tr","apertium","Apertium",null,"https://www.apertium.org/apy/translate?markUnknown=no&langpair=eng|spa&q=key"],
  ["tr","mymemory","MyMemory",null,"https://api.mymemory.translated.net/get?q=key&langpair=en|fr"],
  ["tr","tatoeba","Tatoeba",null,"https://api.tatoeba.org/unstable/sentences?lang=eng&q=key&limit=1"]];}
var CHK={at:0,busy:false,res:{}};
function off(src){return src[3]&&LV.S.src&&LV.S.src[src[3]]===false;}
function unready(src){var w=LV.web&&LV.web.sources[src[1]];return !!(w&&w.ready&&!w.ready());}
function ms(t){return t<1000?Math.round(t)+" ms":(t/1000).toFixed(1)+" s";}
function pool(list,n,fn){var i=0;function next(){if(i>=list.length)return Promise.resolve();var x=list[i++];return Promise.resolve().then(function(){return fn(x);}).catch(function(){}).then(next);}
  var w=[];for(var k=0;k<Math.min(n,list.length);k++)w.push(next());return Promise.all(w);}
function checkSources(){if(CHK.busy)return CHK.p;CHK.busy=true;CHK.res={};var list=SOURCES();if(CUR==="sources")paint();
  CHK.p=pool(list,4,function(s){var id=s[1];
    if(off(s)){CHK.res[id]={s:"off",line:T("Turned off in Display","Désactivée dans Affichage","Fèmen nan Afichaj")};return;}
    if(unready(s)){CHK.res[id]={s:"off",line:T("Not connected (Display, Search)","Non connectée (Affichage, Recherche)","Pa konekte (Afichaj, Rechèch)")};return;}
    if(!LV.online()){CHK.res[id]={s:"off",line:LV.S.offlineOnly?T("Not asked: Clavis stays offline","Pas interrogée : Clavis reste hors ligne","Pa mande: Clavis rete san entènèt"):T("Not asked: no connection","Pas interrogée : pas de connexion","Pa mande: pa gen koneksyon")};return;}
    CHK.res[id]={s:"wait",line:T("Asking…","Interrogation…","N ap mande…")};if(CUR==="sources")paint();
    var url=typeof s[4]==="function"?s[4]():s[4],t0=performance.now();
    var ask=url==="run"?LV.web.sources[id].run("astrolabe",{page:1,n:1}):LV.fetch(url,{timeout:9000,name:s[2],as:"text",headers:s[5]?s[5]():{}});
    return ask.then(function(){var t=performance.now()-t0;
        CHK.res[id]=t>4000?{s:"look",line:T("Slow: ","Lente : ","Lan: ")+ms(t),t:t}:{s:"ok",line:ms(t),t:t};},
      function(e){CHK.res[id]={s:"bad",line:/took too long/.test(String(e&&e.message))?T("No answer in 9 s","Pas de réponse en 9 s","Pa reponn nan 9 s"):(e&&e.status?T("Refused (","Refusée (","Refize (")+e.status+")":T("No answer","Pas de réponse","Pa reponn"))};})
      .then(function(){if(CUR==="sources")paint();});})
    .then(function(){CHK.busy=false;CHK.at=Date.now();redraw();});
  return CHK.p;}
function checked(){var ok=0,all=0;SOURCES().forEach(function(s){var r=CHK.res[s[1]];if(!r||r.s==="off")return;all++;if(r.s==="ok"||r.s==="look")ok++;});return {ok:ok,all:all};}

/* ======================= the sealed backup =======================
   Everything Clavis keeps under its own names (as the lock seals them: src/lock.js priv(), less the lock record, the door's look and the
   error log), and its keep's records (the library, the history, the waiting list, the keep's notes; not the result cache, which comes back
   by itself). The file says plainly what it is; what it holds is sealed. */
var BK={iter:600000,kind:"clavis-sealed-backup",v:1};
var SKIPK={clavis_lock:1,clavis_look:1,clavis_errors:1,clavis_lastBackup:1,clavis_sysdark:1};
function ours(k){return /^(clavis_|fontes_|tabula_|abacus_|scriba_|carpe_|cd_)/.test(k)&&!SKIPK[k]&&!/\.(sealed|broken)-\d+$/.test(k);}
var STORES=["items","history","later","meta"],TE=new TextEncoder(),TD=new TextDecoder();
function sub(){try{return window.isSecureContext===false?null:(window.crypto&&window.crypto.subtle)||null;}catch(e){return null;}}
function b64e(u8){var s="",CH=0x8000;for(var i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));return btoa(s);}
function b64d(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
var GZ=typeof window.CompressionStream==="function"&&typeof window.DecompressionStream==="function";
function gz(u8){return new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b);});}
function gunz(u8){return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b);});}
function gather(){var ls={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k||!ours(k))continue;var v=localStorage.getItem(k);if(v!=null)ls[k]=v;}}catch(e){}
  return Promise.all(STORES.map(function(s){return LV.db.all(s).catch(function(){return [];});})).then(function(r){var db={};STORES.forEach(function(s,i){db[s]=r[i]||[];});return {ls:ls,db:db};});}
function counts(d){return {lib:(d.db.items||[]).length,hist:(d.db.history||[]).length,later:(d.db.later||[]).length,keys:Object.keys(d.ls||{}).length};}
/* the description that travels in plain, bound into the seal as its additional data */
function aadOf(hd){return TE.encode(JSON.stringify([hd.kind,hd.v,hd.app,hd.build,hd.made,hd.kdf,hd.cipher,hd.zip,hd.count]));}
function keyFrom(phrase,salt,iter){var S=sub();return S.importKey("raw",TE.encode(String(phrase).normalize("NFKC")),"PBKDF2",false,["deriveKey"]).then(function(k){
  return S.deriveKey({name:"PBKDF2",salt:salt,iterations:iter,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);});}
function sealBackup(phrase){var S=sub();if(!S)return Promise.reject(new Error("no web cryptography"));
  return gather().then(function(d){var c=counts(d),plain=TE.encode(JSON.stringify(d)),salt=new Uint8Array(16),iv=new Uint8Array(12);crypto.getRandomValues(salt);crypto.getRandomValues(iv);
    var hd={kind:BK.kind,v:BK.v,app:"Clavis",build:LV.BUILD,made:new Date().toISOString(),kdf:{name:"PBKDF2",hash:"SHA-256",iterations:BK.iter,salt:b64e(salt)},
      cipher:{name:"AES-GCM",length:256,iv:b64e(iv)},zip:GZ?"gzip":"none",count:c};
    return (GZ?gz(plain):Promise.resolve(plain)).then(function(body){return keyFrom(phrase,salt,BK.iter).then(function(key){
      return S.encrypt({name:"AES-GCM",iv:iv,additionalData:aadOf(hd),tagLength:128},key,body);}).then(function(ct){hd.data=b64e(new Uint8Array(ct));return {text:JSON.stringify(hd),count:c};});});});}
function readHeader(text){var hd;try{hd=JSON.parse(text);}catch(e){return null;}if(!hd||hd.kind!==BK.kind||hd.v!==1||!hd.kdf||!hd.cipher||typeof hd.data!=="string")return null;return hd;}
function openBackup(hd,phrase){var S=sub();if(!S)return Promise.reject(new Error("no web cryptography"));
  var iter=Math.max(100000,Math.min(10000000,+hd.kdf.iterations||BK.iter));
  return keyFrom(phrase,b64d(hd.kdf.salt),iter).then(function(key){return S.decrypt({name:"AES-GCM",iv:b64d(hd.cipher.iv),additionalData:aadOf(hd),tagLength:128},key,b64d(hd.data));})
    .then(function(pt){pt=new Uint8Array(pt);return hd.zip==="gzip"?gunz(pt):pt;}).then(function(u8){var d=JSON.parse(TD.decode(u8));if(!d||typeof d!=="object"||!d.db||!d.ls)throw new Error("shape");return d;});}
function putBack(d,replace){var ls=d.ls||{},done={keys:0,recs:0};
  Object.keys(ls).forEach(function(k){if(!ours(k))return;try{if(replace||localStorage.getItem(k)==null){localStorage.setItem(k,String(ls[k]));done.keys++;}}catch(e){}});
  return STORES.reduce(function(p,s){var list=Array.isArray(d.db[s])?d.db[s]:[];return p.then(function(){
      return (replace?LV.db.clear(s).catch(function(){}):Promise.resolve()).then(function(){return LV.db.all(s).catch(function(){return [];});}).then(function(have){var ids={};(have||[]).forEach(function(x){if(x&&x.id!=null)ids[x.id]=1;});
        return list.reduce(function(q,rec){return q.then(function(){if(!rec||rec.id==null||ids[rec.id])return;done.recs++;return LV.db.put(s,rec).catch(function(){});});},Promise.resolve());});});},Promise.resolve())
    .then(function(){return done;});}
function tenWords(){var l=L(),w=l&&l.words?l.words():null;if(!w||w.length<256)return "";var out=[],u=new Uint32Array(10);crypto.getRandomValues(u);
  for(var i=0;i<10;i++)out.push(w[u[i]%w.length]);return out.join(" ");}

/* ======================= the panel ======================= */
var MI={conn:'<path d="M4.4 9.6a11 11 0 0 1 15.2 0"/><path d="M7.3 12.7a7 7 0 0 1 9.4 0"/><path d="M10.1 15.7a3 3 0 0 1 3.8 0"/><circle cx="12" cy="18.7" r=".9"/>',
  sources:'<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17.6" r="2.2"/><path d="M7.9 8.5l2.9 7.2M16.1 8.5l-2.9 7.2M8.3 7h7.4"/>',
  privacy:'<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
  protect:'<path d="M12 3.2 19 6v5.4c0 4.6-3 7.9-7 9.4-4-1.5-7-4.8-7-9.4V6z"/><circle cx="12" cy="10.8" r="1.6"/><path d="M12 12.4v3"/>',
  keep:'<path d="M3.8 6.6h16.4v3.3H3.8z"/><path d="M5.4 9.9v9.2h13.2V9.9"/><path d="M10 13.6h4"/>',
  copy:'<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12h9M17.6 12v3M20.2 12v2.2"/>'};
function medal(k){return h("span.cs-medal",{"aria-hidden":"true",html:'<i class="cs-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+MI[k]+'</svg></i>'});}
function PARTS(){return [["conn",T("Connection","Connexion","Koneksyon")],["sources",T("Sources","Sources","Sous yo")],["privacy",T("Privacy","Confidentialité","Vi prive")],
  ["protect",T("Protection","Protection","Pwoteksyon")],["keep",T("Backups","Sauvegardes","Sovgad")],["copy",T("This copy","Cette copie","Kopi sa a")]];}
var CUR="protect",box=null,tilesEl=null,paneEl=null,mottoEl=null,form=null;
function state(id){var s=st(),on=LV.online();
  if(id==="conn")return LV.S.offlineOnly?T("Staying offline","Reste hors ligne","Rete san entènèt"):on?T("Online","En ligne","Sou entènèt"):T("Offline","Hors ligne","San entènèt");
  if(id==="sources"){if(CHK.busy)return T("Checking…","Contrôle…","N ap tcheke…");var c=checked();return CHK.at?c.ok+" / "+c.all+" "+T("answer","répondent","reponn"):T("Not checked","Non contrôlées","Poko tcheke");}
  if(id==="privacy"){if(LV.privateSession)return T("Private session","Session privée","Sesyon prive");var g=ledger();return g.n+g.p?P(g.n+g.p,"request out","requests out","requête sortie","requêtes sorties","demann ki soti"):T("Nothing sent","Rien d’envoyé","Anyen pa soti");}
  if(id==="protect")return s.on?T("Sealed","Scellé","Sele"):T("Not sealed","Non scellé","Pa sele");
  if(id==="keep"){var t=+(localStorage.getItem("clavis_lastBackup")||0);return t?T("Sealed ","Scellée ","Sele ")+UI.ago(t):P((LV.lib&&LV.lib.items||[]).length,"kept","kept","gardé","gardés","kenbe");}
  return T("Build ","Version ","Vèsyon ")+LV.BUILD;}
function motto(){var s=st(),bits=[LV.S.offlineOnly?T("Staying offline","Reste hors ligne","Rete san entènèt"):LV.online()?T("Online","En ligne","Sou entènèt"):T("Offline","Hors ligne","San entènèt"),
  s.guest?T("Guest","Invité","Envite"):s.user,s.on?T("Sealed","Scellé","Sele"):T("Not sealed","Non scellé","Pa sele")];if(LV.privateSession)bits.push(T("Private session","Session privée","Sesyon prive"));return bits.join(" · ");}
function tiles(){if(!tilesEl)return;LV.clear(tilesEl);PARTS().forEach(function(p,i){var on=CUR===p[0];
  tilesEl.appendChild(UI.key([medal(p[0]),h("span.cs-tt",null,[h("b",{text:p[1]}),h("small",{text:state(p[0])})])],function(){go(p[0]);},"cs-tile",
    {id:"cs-t-"+p[0],"aria-pressed":on?"true":"false","aria-controls":"cs-pane","data-part":p[0],style:{"--i":String(i)}}));});
  if(mottoEl)mottoEl.textContent=motto();}
function go(id){CUR=id;form=null;tiles();paint();if(id==="sources"&&!CHK.at&&!CHK.busy&&LV.online()){/* a check is asked for, never made on its own */}}
function head(title,line){return [h("h3.cs-h",{text:title}),line?h("p.cs-l",{text:line}):null];}
function dl(rows){return h("dl.cs-dl",null,rows.filter(Boolean).map(function(r){return h("div.cs-di",null,[h("dt",{text:r[0]}),h("dd",null,r[1])]);}));}
function choice(id,label,opts,val,fn,tip){return h("div.cs-choice",{id:id},[h("div.cs-ch-l",{text:label}),UI.seg(opts,val,fn,label),tip?h("p.cs-tip",{text:tip}):null]);}
function keys(list){return h("div.st-keys",null,list.filter(Boolean));}

/* ---------- Connection ---------- */
function paneConn(){var on=LV.online(),nc=navigator.connection||navigator.mozConnection||navigator.webkitConnection,net=[];
  if(nc&&on){if(nc.effectiveType)net.push(T("like ","comme ","tankou ")+String(nc.effectiveType).toUpperCase());if(nc.rtt)net.push(T("about ","environ ","anviwon ")+nc.rtt+" ms");if(nc.downlink)net.push(nc.downlink+" Mb/s");}
  return head(LV.S.offlineOnly?T("Staying offline","Reste hors ligne","Rete san entènèt"):on?T("Online","En ligne","Sou entènèt"):T("Offline","Hors ligne","San entènèt"),
      LV.S.offlineOnly?T("Clavis is set to stay offline: it asks no source at all, and searches only what you keep on this device.","Clavis est réglé pour rester hors ligne : il n’interroge aucune source, et ne cherche que dans ce que vous gardez sur cet appareil.","Clavis regle pou l rete san entènèt: li pa mande okenn sous, e li chèche sèlman nan sa ou kenbe sou aparèy sa a.")
      :on?T("This device has a connection. Clavis asks only the sources you choose, only when you search, and sends nothing about you.","Cet appareil est connecté. Clavis n’interroge que les sources que vous choisissez, seulement quand vous cherchez, et n’envoie rien sur vous.","Aparèy sa a gen koneksyon. Clavis mande sèlman sous ou chwazi yo, sèlman lè w ap chèche, e li pa voye anyen sou ou.")
        :T("This device has no connection. Everything you keep still opens and can be searched here.","Cet appareil n’est pas connecté. Tout ce que vous gardez s’ouvre encore et peut être cherché ici.","Aparèy sa a pa gen koneksyon. Tout sa ou kenbe toujou louvri e ou ka chèche yo isit la."))
    .concat([dl([[T("The network","Le réseau","Rezo a"),net.length?net.join(" · "):(on?T("this browser does not say","ce navigateur ne le dit pas","navigatè sa a pa di l"):"—")],
        nc&&nc.saveData?[T("Data saver","Économie de données","Ekonomi done"),T("on: Clavis keeps its pictures small","activée : Clavis garde ses images petites","aktive: Clavis kenbe foto li yo piti")]:null,
        [T("Last question","Dernière question","Dènye kesyon"),(function(){var g=ledger(),last=0;g.asks.forEach(function(a){if(a.last>last)last=a.last;});return last?UI.ago(last):T("none yet","aucune encore","poko genyen");})()]]),
      choice("cs-offline",T("Stay offline","Rester hors ligne","Rete san entènèt"),[["0",T("Off","Non","Non")],["1",T("On","Oui","Wi")]],LV.S.offlineOnly?"1":"0",function(v){setOffline(v==="1");},
        T("On: Clavis asks no source, even with a connection; you search what you keep, and nothing leaves for a search. It lasts until you turn it off.","Oui : Clavis n’interroge aucune source, même connecté ; vous cherchez dans ce que vous gardez, et rien ne sort pour une recherche. Cela dure jusqu’à ce que vous le désactiviez.","Wi: Clavis pa mande okenn sous, menm avèk koneksyon; ou chèche nan sa ou kenbe, e anyen pa soti pou yon rechèch. Sa dire jiskaske ou retire l.")),
      keys([UI.key(T("Check every source","Contrôler chaque source","Tcheke chak sous"),function(){go("sources");checkSources();},"small",{id:"cs-conn-check",disabled:!LV.online()})])]);}
/* ---------- Sources ---------- */
function paneSources(){var by={},list=SOURCES();list.forEach(function(s){(by[s[0]]=by[s[0]]||[]).push(s);});var c=checked();
  var out=head(T("The sources Clavis asks","Les sources que Clavis interroge","Sous Clavis mande yo"),T("Each is asked only when you search, for its own part of the answer. A check asks each one once, with the word astrolabe, and sends nothing about you.","Chacune n’est interrogée que lorsque vous cherchez, pour sa part de la réponse. Un contrôle interroge chacune une fois, avec le mot astrolabe, et n’envoie rien sur vous.","Yo mande chak sèlman lè w ap chèche, pou pati pa l nan repons lan. Yon kontwòl mande chak youn yon fwa, ak mo astrolab, e li pa voye anyen sou ou."));
  out.push(keys([UI.key(CHK.busy?T("Checking…","Contrôle…","N ap tcheke…"):CHK.at?T("Check again","Contrôler de nouveau","Tcheke ankò"):T("Check every source","Contrôler chaque source","Tcheke chak sous"),function(){checkSources();},"small primary",{id:"cs-check",disabled:CHK.busy||!LV.online()}),
    CHK.at?h("span.cs-sum",{id:"cs-sum",text:c.ok+" / "+c.all+" "+T("answer","répondent","reponn")+" · "+clock(CHK.at)}):null]));
  if(!LV.online())out.push(h("p.cs-tip",{text:LV.S.offlineOnly?T("Clavis stays offline, so no source is asked.","Clavis reste hors ligne : aucune source n’est interrogée.","Clavis rete san entènèt, kidonk yo pa mande okenn sous."):T("No connection: the sources can be checked once it returns.","Pas de connexion : les sources pourront être contrôlées à son retour.","Pa gen koneksyon: ou ka tcheke sous yo lè li tounen.")}));
  GROUPS().forEach(function(g){if(!by[g[0]])return;out.push(h("div.cs-group",{"data-group":g[0]},[h("div.cs-gh",{text:g[1]}),h("div.cs-srcs",null,by[g[0]].map(function(s){var r=CHK.res[s[1]]||(off(s)?{s:"off",line:T("Turned off in Display","Désactivée dans Affichage","Fèmen nan Afichaj")}:{s:"idle",line:""});
    if(!CHK.res[s[1]]&&unready(s))r={s:"off",line:T("Not connected (Display, Search)","Non connectée (Affichage, Recherche)","Pa konekte (Afichaj, Rechèch)")};
    return h("div.cs-src",{"data-s":r.s,"data-id":s[1]},[h("span.cs-dot",{"aria-hidden":"true"}),h("span.cs-sn",{text:s[2]}),h("span.cs-sv",{text:r.line})]);}))]));});
  return out;}
/* ---------- Privacy ---------- */
function panePrivacy(){var g=ledger(),out=head(T("What leaves this device","Ce qui quitte cet appareil","Sa ki kite aparèy sa a"),
    g.n+g.p?T("Since Clavis opened at ","Depuis l’ouverture de Clavis à ","Depi Clavis louvri a ")+clock(g.since)+": "+P(g.n,"question","questions","question","questions","kesyon")+T(" to "," à "," bay ")+P(g.asks.length,"source","sources","source","sources","sous")+(g.p?"; "+P(g.p,"picture or map drawn","pictures or maps drawn","image ou carte affichée","images ou cartes affichées","foto oswa kat")+T(" from "," de "," ki soti nan ")+P(g.pics.length,"site","sites","site","sites","sit"):"")+".":
      T("Nothing has left this device since Clavis opened at ","Rien n’a quitté cet appareil depuis l’ouverture de Clavis à ","Anyen pa kite aparèy sa a depi Clavis louvri a ")+clock(g.since)+".");
  if(g.asks.length||g.pics.length){var NA=LEDALL?g.asks.length:10,NP=LEDALL?g.pics.length:6,rows=g.asks.slice(0,NA).map(function(a){return h("li.cs-led",{"data-host":a.host},[h("b",{text:a.name}),h("span.cs-lh",{text:a.name!==a.host?a.host:""}),h("span.cs-ln",{text:P(a.n,"question","questions","question","questions","kesyon")+(a.fail?" · "+P(a.fail,"unanswered","unanswered","sans réponse","sans réponse","san repons"):"")}),h("span.cs-lt",{text:UI.ago(a.last)})]);});
    g.pics.slice(0,NP).forEach(function(a){rows.push(h("li.cs-led.cs-pic",{"data-host":a.host},[h("b",{text:a.host}),h("span.cs-lh",{text:""}),h("span.cs-ln",{text:P(a.n,"picture or map","pictures or maps","image ou carte","images ou cartes","foto oswa kat")}),h("span.cs-lt",{text:UI.ago(a.last)})]));});
    var more=Math.max(0,g.asks.length-NA)+Math.max(0,g.pics.length-NP);out.push(h("ul.cs-ledger",{id:"cs-ledger","aria-label":T("What has left this device","Ce qui a quitté cet appareil","Sa ki kite aparèy sa a")},rows));
    if(more)out.push(keys([h("span.cs-sum",{text:T("And ","Et ","Ak ")+P(more,"other","others","autre","autres","lòt")+"."}),UI.key(T("Show every one","Les montrer toutes","Montre yo tout"),function(){LEDALL=true;paint();},"small ghost",{id:"cs-led-all"})]));}
  out.push(h("ul.cs-promise",null,[
    h("li",{text:T("No account, no advertising, no tracking: Clavis has no server of its own and keeps nothing of yours anywhere but here.","Aucun compte, aucune publicité, aucun pistage : Clavis n’a pas de serveur à lui et ne garde rien de vous ailleurs qu’ici.","Pa gen kont, pa gen piblisite, pa gen swivi: Clavis pa gen sèvè pa l e li pa kenbe anyen pou ou okenn lòt kote ke isit la.")}),
    h("li",{text:T("No cookies go out with its questions, and the address of this page is cut to its origin before a source sees it.","Aucun cookie ne part avec ses questions, et l’adresse de cette page est réduite à son origine avant qu’une source la voie.","Pa gen kouki ki soti ak kesyon li yo, e yo koupe adrès paj sa a jis orijin li anvan yon sous wè l.")}),
    h("li",{text:T("The words you search go only to the sources that answer them, over an encrypted connection (https).","Les mots que vous cherchez ne vont qu’aux sources qui y répondent, par une connexion chiffrée (https).","Mo ou chèche yo ale sèlman bay sous ki reponn yo, sou yon koneksyon chifre (https).")})]));
  out.push(choice("cs-private",T("Private session","Session privée","Sesyon prive"),[["0",T("Off","Non","Non")],["1",T("On","Oui","Wi")]],LV.privateSession?"1":"0",function(v){setPrivate(v==="1");},
    T("On: nothing you search is kept, neither in History nor in the answers kept to reopen offline. It ends when Clavis closes; what you keep on purpose stays kept.","Oui : rien de ce que vous cherchez n’est gardé, ni dans l’historique ni dans les réponses gardées pour rouvrir hors ligne. Elle prend fin à la fermeture de Clavis ; ce que vous gardez exprès reste gardé.","Wi: anyen ou chèche pa kenbe, ni nan Istwa ni nan repons yo kenbe pou relouvri san entènèt. Li fini lè Clavis fèmen; sa ou kenbe espre rete kenbe.")));
  out.push(choice("cs-suggest",T("Suggestions as you type","Suggestions pendant la frappe","Sijesyon pandan w ap tape"),[["off",T("This device only","Cet appareil seulement","Aparèy sa a sèlman")],["wiki",T("Also Wikipedia","Aussi Wikipédia","Wikipedya tou")]],LV.S.suggestWeb==="wiki"?"wiki":"off",
    function(v){LV.S.suggestWeb=v;LV.save();redraw();},T("Also Wikipedia: each letter you type is sent to Wikipedia for its titles. This device only: nothing you type leaves until you search.","Aussi Wikipédia : chaque lettre tapée est envoyée à Wikipédia pour ses titres. Cet appareil seulement : rien de ce que vous tapez ne sort avant la recherche.","Wikipedya tou: chak lèt ou tape ale bay Wikipedya pou tit li yo. Aparèy sa a sèlman: anyen ou tape pa soti anvan ou chèche.")));
  out.push(keys([UI.key(T("Forget this record","Oublier ce relevé","Bliye kont sa a"),function(){LED.asks={};LED.pics={};LED.since=Date.now();paint();tiles();},"small ghost",{id:"cs-forget"})]));
  return out;}
/* ---------- Protection: the sign-in, the seal and the recovery (build 124's, with its ids) ---------- */
function paneProtect(){var s=st(),l=L(),out=[];
  if(s.guest){
    out=out.concat(head(T("Guest: no sign-in","Invité : sans connexion","Envite: san koneksyon"),T("No profile on this device: Clavis opens without a sign-in, and what it keeps here is not sealed.","Aucun profil sur cet appareil : Clavis s’ouvre sans connexion, et ce qu’il garde ici n’est pas scellé.","Pa gen pwofil sou aparèy sa a: Clavis louvri san koneksyon, e sa li kenbe isit la pa sele.")));
    out.push(keys([UI.key(T("Protect this copy with a sign-in…","Protéger cette copie par une connexion…","Pwoteje kopi sa a ak yon koneksyon…"),function(){if(l)l.setup();},"small primary",{id:"st-protect",disabled:!s.can}),
      UI.key(T("Save a sealed backup…","Enregistrer une sauvegarde scellée…","Anrejistre yon sovgad sele…"),function(){go("keep");openForm("save");},"small",{id:"cs-p-backup"})]));
    out.push(h("div.cs-note",null,[h("b",{text:T("Protection: off.","Protection : désactivée.","Pwoteksyon: pa aktive.")}),h("span",{text:" "+T("With a sign-in, your library, history, notes, sources and settings are sealed on this device with AES-256-GCM, opened only by your password or your ten-word recovery phrase, as Ingenium seals its desk.","Avec une connexion, votre bibliothèque, votre historique, vos notes, vos sources et vos réglages sont scellés sur cet appareil avec AES-256-GCM, ouverts seulement par votre mot de passe ou votre phrase de récupération de dix mots, comme Ingenium scelle son bureau.","Avèk yon koneksyon, bibliyotèk, istwa, nòt, sous ak reglaj ou yo sele sou aparèy sa a ak AES-256-GCM, louvri sèlman ak modpas ou oswa fraz rekiperasyon dis mo ou, jan Ingenium sele biwo li.")})]));
  }else{
    out=out.concat(head(T("Signed in as ","Connecté en tant que ","Konekte kòm ")+s.user,(s.since?T("Since ","Depuis ","Depi ")+clock(s.since)+". ":"")+T("Clavis locks itself after the time chosen below with nothing done; it opens again with your password.","Clavis se verrouille après le temps choisi ci-dessous sans activité ; il s’ouvre de nouveau avec votre mot de passe.","Clavis fèmen tèt li apre tan ou chwazi anba a si anyen pa fèt; li louvri ankò ak modpas ou.")));
    out.push(keys([UI.key(T("Lock now","Verrouiller maintenant","Fèmen kounye a"),function(){if(l)l.lockNow("lock");},"small primary",{id:"st-lock"}),
      UI.key(T("Sign out","Se déconnecter","Dekonekte"),function(){if(l)l.lockNow("out");},"small",{id:"st-signout"})]));
    var sel=h("select.field",{id:"st-idle","aria-label":T("Lock after","Verrouiller après","Fèmen apre")},IDLES.map(function(x){return h("option",{value:String(x[0]),selected:x[0]===s.idle,text:x[1]});}));
    sel.addEventListener("change",function(){if(l)l.setIdle(+sel.value);});
    out.push(h("div.cs-note",null,[h("b",{text:T("Protection: on.","Protection : activée.","Pwoteksyon: aktive.")}),h("span",{text:" "+T("Sealed with AES-256-GCM under a 256-bit key held only in memory; your password is stretched with PBKDF2-SHA-256 (","Scellé avec AES-256-GCM sous une clé de 256 bits gardée seulement en mémoire ; votre mot de passe est étiré avec PBKDF2-SHA-256 (","Sele ak AES-256-GCM anba yon kle 256 bit ki rete sèlman nan memwa; modpas ou etire ak PBKDF2-SHA-256 (")+(s.iter||0).toLocaleString(LV.loc())+T(" rounds); a ten-word recovery phrase opens it too. Your library, history, notes, sources and settings are sealed on this device."," tours) ; une phrase de récupération de dix mots l’ouvre aussi. Votre bibliothèque, votre historique, vos notes, vos sources et vos réglages sont scellés sur cet appareil."," tou); yon fraz rekiperasyon dis mo louvri l tou. Bibliyotèk, istwa, nòt, sous ak reglaj ou yo sele sou aparèy sa a.")})]));
    out.push(h("label.st-idle",null,[h("span",{text:T("Lock on its own after","Se verrouiller seul après","Fèmen pou kont li apre")}),sel,h("span",{text:T("away","d’absence","lwen")})]));
    out.push(keys([UI.key(T("Change the password…","Changer le mot de passe…","Chanje modpas la…"),function(){if(l)l.changePassword();},"small",{id:"st-change"}),
      UI.key(T("Show the recovery phrase…","Montrer la phrase de récupération…","Montre fraz rekiperasyon an…"),function(){if(l)l.showRecovery();},"small",{id:"st-phrase"}),
      UI.key(T("Turn protection off…","Désactiver la protection…","Retire pwoteksyon an…"),function(){if(l)l.disable();},"small ghost",{id:"st-off"})]));}
  /* Ingenium's "What is sealed, and what is not" */
  out.push(h("details.st-more",{id:"st-more"},[h("summary",{text:T("What is sealed, and what is not","Ce qui est scellé, et ce qui ne l’est pas","Sa ki sele, ak sa ki pa sele")}),
    h("p.small.muted",{text:T("Sealed, with a sign-in: your settings; your library (the pages and papers you keep); your history and your waiting list; the pages kept to read offline; your sticky notes, thoughts, reminders and timers; your fare diary and the weather places you keep; your Fontes sources. Each is sealed with AES-256-GCM under a key that only your password or your recovery phrase opens, and even the names it is filed under are hidden.","Scellés, avec une connexion : vos réglages ; votre bibliothèque (les pages et les travaux que vous gardez) ; votre historique et votre liste d’attente ; les pages gardées pour lire hors ligne ; vos notes, pensées, rappels et minuteurs ; votre carnet de tarifs et les lieux météo que vous gardez ; vos sources Fontes. Chacun est scellé avec AES-256-GCM sous une clé que seuls votre mot de passe ou votre phrase de récupération ouvrent, et même les noms sous lesquels il est classé sont cachés.","Sele, avèk yon koneksyon: reglaj ou; bibliyotèk ou (paj ak travay ou kenbe); istwa ou ak lis datant ou; paj ou kenbe pou li san entènèt; nòt, panse, rapèl ak revèy ou; kaye pri ou ak kote meteyo ou kenbe; sous Fontes ou. Chak sele ak AES-256-GCM anba yon kle se sèlman modpas ou oswa fraz rekiperasyon ou ki louvri l, e menm non yo klase l anba yo kache.")}),
    h("p.small.muted",{text:T("Not sealed: how the sign-in looks (day or night, its colours, its language) and whether this device is set to dark, so the door can greet you before it opens; the lock record itself, which holds only keys sealed by your password and your phrase; and files you save out of Clavis (citations, exports), which are yours to keep where you choose. A sealed backup (Backups) is sealed by its own phrase.","Non scellés : l’apparence de la connexion (jour ou nuit, ses couleurs, sa langue) et le réglage sombre de cet appareil, pour que la porte puisse vous accueillir avant de s’ouvrir ; l’enregistrement du verrou lui-même, qui ne contient que des clés scellées par votre mot de passe et votre phrase ; et les fichiers que vous enregistrez hors de Clavis (citations, exports), que vous gardez où vous voulez. Une sauvegarde scellée (Sauvegardes) est scellée par sa propre phrase.","Pa sele: jan koneksyon an parèt (jou oswa lannwit, koulè li, lang li) ak si aparèy sa a mete sou nwa, pou pòt la ka resevwa w anvan li louvri; anrejistreman kadna a li menm, ki genyen sèlman kle ki sele ak modpas ou ak fraz ou; ak fichye ou anrejistre deyò Clavis (sitasyon, ekspòtasyon), ou kenbe yo kote ou vle. Yon sovgad sele (Sovgad) sele ak pwòp fraz pa l.")})]));
  if(!s.can)out.push(h("p.small.muted",{text:T("This browser gives no web cryptography here, so a sign-in cannot be set up in it.","Ce navigateur n’offre pas ici la cryptographie du web, donc une connexion ne peut pas y être créée.","Navigatè sa a pa bay kriptografi entènèt la isit la, kidonk yo pa ka kreye yon koneksyon ladan l.")}));
  return out;}
/* ---------- Backups ---------- */
var KEEP={est:null,persisted:null,hist:null,cache:null};
function measure(){var jobs=[];
  if(navigator.storage&&navigator.storage.estimate)jobs.push(navigator.storage.estimate().then(function(e){KEEP.est=e;}).catch(function(){}));
  if(navigator.storage&&navigator.storage.persisted)jobs.push(navigator.storage.persisted().then(function(p){KEEP.persisted=!!p;}).catch(function(){}));
  jobs.push(LV.db.all("history").then(function(a){KEEP.hist=(a||[]).length;}).catch(function(){}));
  jobs.push(LV.db.all("cache").then(function(a){KEEP.cache=(a||[]).length;}).catch(function(){}));
  return Promise.all(jobs).then(function(){if(CUR==="keep"&&paneEl&&paneEl.isConnected&&!form)paint();});}
function paneKeep(){var lib=(LV.lib&&LV.lib.items||[]).length,later=(LV.later&&LV.later.list||[]).length,lastB=+(localStorage.getItem("clavis_lastBackup")||0),lastE=+(localStorage.getItem("clavis_lastExport")||0),e=KEEP.est;
  var out=head(T("What is kept here","Ce qui est gardé ici","Sa ki kenbe isit la"),T("Everything Clavis keeps stays on this device. A sealed backup carries all of it to another device, or keeps it safe from a lost one, and only your phrase opens it.","Tout ce que Clavis garde reste sur cet appareil. Une sauvegarde scellée en emporte tout vers un autre appareil, ou le met à l’abri d’un appareil perdu, et seule votre phrase l’ouvre.","Tout sa Clavis kenbe rete sou aparèy sa a. Yon sovgad sele pote tout bay yon lòt aparèy, oswa pwoteje l si yon aparèy pèdi, e se sèlman fraz ou ki louvri l."));
  out.push(dl([[T("Your library","Votre bibliothèque","Bibliyotèk ou"),P(lib,"page or paper","pages and papers","page ou article","pages et articles","paj oswa atik")],
    [T("History","Historique","Istwa"),KEEP.hist==null?"…":P(KEEP.hist,"step","steps","étape","étapes","etap")],
    [T("Waiting list","Liste d’attente","Lis datant"),P(later,"search or page","searches and pages","recherche ou page","recherches et pages","rechèch oswa paj")],
    [T("Answers kept for offline","Réponses gardées hors ligne","Repons kenbe pou san entènèt"),KEEP.cache==null?"…":P(KEEP.cache,"search","searches","recherche","recherches","rechèch")],
    e&&e.usage!=null?[T("Room it takes","Place occupée","Plas li pran"),size(e.usage)+(e.quota?T(" of about "," sur environ "," sou anviwon ")+size(e.quota):"")]:null,
    [T("Safe from clean-ups","À l’abri des nettoyages","Pwoteje kont netwayaj"),KEEP.persisted==null?(navigator.storage&&navigator.storage.persist?"…":T("not offered here","non proposé ici","pa disponib isit la")):KEEP.persisted?T("yes: the browser will not clear it on its own","oui : le navigateur ne l’effacera pas de lui-même","wi: navigatè a p ap efase l pou kont li"):T("not asked yet","pas encore demandé","poko mande")],
    [T("Last sealed backup","Dernière sauvegarde scellée","Dènye sovgad sele"),lastB?UI.ago(lastB):T("never","jamais","janm")],
    lastE?[T("Last library file","Dernier fichier de bibliothèque","Dènye fichye bibliyotèk"),UI.ago(lastE)]:null]));
  var canPersist=navigator.storage&&navigator.storage.persist&&KEEP.persisted===false,canSeal=!!sub();
  out.push(keys([UI.key(T("Save a sealed backup…","Enregistrer une sauvegarde scellée…","Anrejistre yon sovgad sele…"),function(){openForm("save");},"small primary",{id:"cs-bk-save",disabled:!canSeal||(LV.edAllows&&!LV.edAllows("backup"))}),
    UI.key(T("Open a sealed backup…","Ouvrir une sauvegarde scellée…","Louvri yon sovgad sele…"),function(){pick();},"small",{id:"cs-bk-open",disabled:!canSeal||(LV.edAllows&&!LV.edAllows("backup"))}),
    canPersist?UI.key(T("Keep it safe from clean-ups","Le mettre à l’abri des nettoyages","Pwoteje l kont netwayaj"),function(){navigator.storage.persist().then(function(ok){KEEP.persisted=!!ok;LV.toast(ok?T("The browser will keep it.","Le navigateur le gardera.","Navigatè a ap kenbe l."):T("The browser declined; a sealed backup keeps it safe all the same.","Le navigateur a refusé ; une sauvegarde scellée le protège tout de même.","Navigatè a refize; yon sovgad sele pwoteje l kanmenm."));paint();});},"small ghost",{id:"cs-persist"}):null]));
  if(!canSeal)out.push(h("p.cs-tip",{text:T("This browser gives no web cryptography here, so a sealed backup cannot be made in it.","Ce navigateur n’offre pas ici la cryptographie du web, donc une sauvegarde scellée ne peut pas y être faite.","Navigatè sa a pa bay kriptografi entènèt la isit la, kidonk yo pa ka fè yon sovgad sele ladan l.")}));
  if(form)out.push(form);
  out.push(h("p.cs-tip",{text:T("How it is sealed: AES-256-GCM, under a key stretched from your phrase by PBKDF2-SHA-256 (600,000 rounds), with a fresh salt and nonce for every file; what the file says of itself is bound into the seal. Without the phrase, no one can open it, not even Clavis.","Comment elle est scellée : AES-256-GCM, sous une clé étirée de votre phrase par PBKDF2-SHA-256 (600 000 tours), avec un sel et un nonce neufs pour chaque fichier ; ce que le fichier dit de lui-même est lié au sceau. Sans la phrase, personne ne peut l’ouvrir, pas même Clavis.","Kijan li sele: AES-256-GCM, anba yon kle yo etire nan fraz ou ak PBKDF2-SHA-256 (600 000 tou), ak yon sèl ak yon nonce tou nèf pou chak fichye; sa fichye a di sou tèt li mare nan sele a. San fraz la, pèsonn pa ka louvri l, menm Clavis.")}));
  return out;}
function field(id,label,type,ph){var i=h("input.field",{id:id,type:type||"password",autocomplete:"off",spellcheck:"false",placeholder:ph||""});return [h("label.cs-fl",{"for":id,text:label}),i];}
function openForm(kind,hd){var err=h("p.cs-err",{id:"cs-bk-err",role:"alert"});
  function fail(m){err.textContent=m;}
  if(kind==="save"){var f1=field("cs-bk-p1",T("A phrase of your own (12 characters or more)","Une phrase à vous (12 caractères ou plus)","Yon fraz pa w (12 karaktè oswa plis)")),f2=field("cs-bk-p2",T("The same phrase again","La même phrase encore","Menm fraz la ankò")),words=h("p.cs-words",{id:"cs-bk-words"});
    var give=UI.key(T("Give me ten words","Donnez-moi dix mots","Ban m dis mo"),function(){var w=tenWords();if(!w)return;f1[1].value=w;f2[1].value=w;f1[1].type="text";f2[1].type="text";words.textContent=T("Write these ten words down and keep them apart from the file: ","Écrivez ces dix mots et gardez-les loin du fichier : ","Ekri dis mo sa yo e kenbe yo lwen fichye a: ")+w;},"small ghost",{id:"cs-bk-ten"});
    var go1=UI.key(T("Seal and save","Sceller et enregistrer","Sele epi anrejistre"),function(){var a=f1[1].value,b=f2[1].value;if(a.length<12)return fail(T("The phrase needs 12 characters or more.","La phrase doit avoir 12 caractères ou plus.","Fraz la bezwen 12 karaktè oswa plis."));
      if(a!==b)return fail(T("The two phrases differ.","Les deux phrases diffèrent.","De fraz yo pa menm."));fail("");go1.disabled=true;go1.textContent=T("Sealing…","Scellement…","N ap sele…");
      sealBackup(a).then(function(r){LV.download("clavis-sealed-"+new Date().toISOString().slice(0,10)+".clavis",r.text,"application/json");try{localStorage.setItem("clavis_lastBackup",String(Date.now()));}catch(e){}
        form=null;paint();tiles();LV.toast(T("Sealed backup saved: ","Sauvegarde scellée enregistrée : ","Sovgad sele anrejistre: ")+P(r.count.lib,"page or paper","pages and papers","page ou article","pages et articles","paj oswa atik")+", "+P(r.count.keys,"setting or store","settings and stores","réglage ou réserve","réglages et réserves","reglaj oswa rezèv")+".");},
        function(e){go1.disabled=false;go1.textContent=T("Seal and save","Sceller et enregistrer","Sele epi anrejistre");fail(T("It could not be sealed: ","Elle n’a pas pu être scellée : ","Li pa t ka sele: ")+String(e&&e.message||e).slice(0,90));});},"small primary",{id:"cs-bk-go"});
    form=h("div.cs-form",{id:"cs-bk-form","data-kind":"save"},[h("h4.cs-fh",{text:T("A sealed backup","Une sauvegarde scellée","Yon sovgad sele")}),h("p.cs-tip",{text:T("Everything Clavis keeps (your library, history, waiting list, notes, Fontes, the Desk's work and your settings) in one file. Choose a phrase, or take ten words: only they open it.","Tout ce que Clavis garde (votre bibliothèque, l’historique, la liste d’attente, les notes, Fontes, le travail du Bureau et vos réglages) en un seul fichier. Choisissez une phrase, ou prenez dix mots : eux seuls l’ouvrent.","Tout sa Clavis kenbe (bibliyotèk ou, istwa, lis datant, nòt, Fontes, travay Biwo a ak reglaj ou) nan yon sèl fichye. Chwazi yon fraz, oswa pran dis mo: se sèlman yo ki louvri l.")})]
      .concat(f1,f2,[words,err,keys([give,go1,UI.key(T("Cancel","Annuler","Anile"),function(){form=null;paint();},"small ghost",{id:"cs-bk-cancel"})])]));}
  else if(kind==="open"){var f=field("cs-bk-ph",T("Its phrase","Sa phrase","Fraz li"),"password");
    var go2=UI.key(T("Open it","L’ouvrir","Louvri l"),function(){fail("");go2.disabled=true;go2.textContent=T("Opening…","Ouverture…","N ap louvri…");
      openBackup(hd,f[1].value).then(function(d){var c=counts(d);form=h("div.cs-form",{id:"cs-bk-form","data-kind":"put"},[h("h4.cs-fh",{text:T("Opened: what it holds","Ouverte : ce qu’elle contient","Louvri: sa li genyen")}),
          dl([[T("Made","Faite","Fèt"),UI.when(hd.made)+(hd.build?" · "+T("build ","version ","vèsyon ")+hd.build:"")],[T("Your library","Votre bibliothèque","Bibliyotèk ou"),P(c.lib,"page or paper","pages and papers","page ou article","pages et articles","paj oswa atik")],
            [T("History","Historique","Istwa"),P(c.hist,"step","steps","étape","étapes","etap")],[T("Waiting list","Liste d’attente","Lis datant"),P(c.later,"search or page","searches and pages","recherche ou page","recherches et pages","rechèch oswa paj")],
            [T("Settings and stores","Réglages et réserves","Reglaj ak rezèv"),LV.num(c.keys)]]),
          h("p.cs-tip",{text:T("Add what is missing keeps everything here and adds what this device lacks. Put it in place replaces what is here with the backup (a second press confirms). Clavis then opens again.","Ajouter ce qui manque garde tout ce qui est ici et ajoute ce qui manque à cet appareil. La mettre en place remplace ce qui est ici par la sauvegarde (un second appui confirme). Clavis s’ouvre ensuite de nouveau.","Ajoute sa ki manke kenbe tout sa ki isit la e ajoute sa aparèy sa a pa genyen. Mete l an plas ranplase sa ki isit la ak sovgad la (yon dezyèm peze konfime). Apre sa Clavis louvri ankò.")}),
          keys([UI.key(T("Add what is missing","Ajouter ce qui manque","Ajoute sa ki manke"),function(){apply(d,false);},"small primary",{id:"cs-bk-merge"}),
            (function(){var armed=false,k=UI.key(T("Put it in place…","La mettre en place…","Mete l an plas…"),function(){if(!armed){armed=true;k.textContent=T("Press again to replace","Appuyez encore pour remplacer","Peze ankò pou ranplase");return;}apply(d,true);},"small ghost",{id:"cs-bk-replace"});return k;})(),
            UI.key(T("Cancel","Annuler","Anile"),function(){form=null;paint();},"small ghost",{id:"cs-bk-cancel"})])]);paint();},
        function(){go2.disabled=false;go2.textContent=T("Open it","L’ouvrir","Louvri l");fail(T("That phrase does not open this file, or the file was changed.","Cette phrase n’ouvre pas ce fichier, ou le fichier a été modifié.","Fraz sa a pa louvri fichye sa a, oswa yo chanje fichye a."));});},"small primary",{id:"cs-bk-unseal"});
    f[1].addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go2.click();}});
    form=h("div.cs-form",{id:"cs-bk-form","data-kind":"open"},[h("h4.cs-fh",{text:T("A sealed backup","Une sauvegarde scellée","Yon sovgad sele")}),
      dl([[T("Made","Faite","Fèt"),UI.when(hd.made)+(hd.build?" · "+T("build ","version ","vèsyon ")+hd.build:"")],[T("Sealed with","Scellée avec","Sele ak"),"AES-256-GCM · PBKDF2-SHA-256 ("+(+hd.kdf.iterations||0).toLocaleString(LV.loc())+")"]])].concat(f,[err,keys([go2,UI.key(T("Cancel","Annuler","Anile"),function(){form=null;paint();},"small ghost",{id:"cs-bk-cancel"})])]));}
  CUR="keep";tiles();paint();setTimeout(function(){var i=form&&form.querySelector("input");if(i)try{i.focus({preventScroll:true});}catch(e){}},40);}
function pick(){var fi=h("input",{type:"file",accept:".clavis,.json,application/json",style:{display:"none"}});document.body.appendChild(fi);
  fi.addEventListener("change",function(){var f=fi.files&&fi.files[0];fi.remove();if(!f)return;f.text().then(function(t){var hd=readHeader(t);
    if(!hd){LV.toast(T("This file is not a sealed backup of Clavis.","Ce fichier n’est pas une sauvegarde scellée de Clavis.","Fichye sa a pa yon sovgad sele Clavis."));return;}openForm("open",hd);});});fi.click();}
function apply(d,replace){putBack(d,replace).then(function(r){form=null;LV.toast(T("Restored: ","Restaurée : ","Retabli: ")+P(r.recs,"record","records","fiche","fiches","fich")+", "+P(r.keys,"setting or store","settings and stores","réglage ou réserve","réglages et réserves","reglaj oswa rezèv")+". "+T("Clavis opens again…","Clavis s’ouvre de nouveau…","Clavis ap louvri ankò…"));
  setTimeout(function(){try{location.reload();}catch(e){}},1400);},function(){LV.toast(T("It could not be put back.","Elle n’a pas pu être remise.","Li pa t ka remete."));});}
/* ---------- This copy ---------- */
function where(){var s=LV.shell();if(s==="desktop"){var p=String(navigator.platform||"")+" "+navigator.userAgent;return /Mac/i.test(p)?T("the Mac app","l’app pour Mac","aplikasyon Mac la"):/Win/i.test(p)?T("the Windows app","l’app pour Windows","aplikasyon Windows la"):T("the computer app","l’app pour ordinateur","aplikasyon òdinatè a");}
  if(s==="mobile")return T("the tablet app","l’app pour tablette","aplikasyon tablèt la");
  return location.protocol==="file:"?T("a page opened from a file","une page ouverte depuis un fichier","yon paj louvri nan yon fichye"):T("a browser","un navigateur","yon navigatè");}
var SW={s:null};
function swState(){if(location.protocol==="file:"||!("serviceWorker" in navigator)){SW.s="none";return Promise.resolve();}
  return navigator.serviceWorker.getRegistration().then(function(r){SW.s=r?(navigator.serviceWorker.controller?"on":"next"):"off";}).catch(function(){SW.s="off";});}
function paneCopy(){var errs=(LV.errs||[]).filter(function(e){return e.at>=BOOT;}).length;
  var out=head("Clavis · "+T("build ","version ","vèsyon ")+LV.BUILD,T("This copy runs in ","Cette copie tourne dans ","Kopi sa a mache nan ")+where()+".");
  out.push(dl([[T("Offline keep","Réserve hors ligne","Rezèv san entènèt"),SW.s==null?"…":SW.s==="none"?T("not needed: the page carries everything inside it","inutile : la page porte tout en elle","pa nesesè: paj la pote tout anndan l"):SW.s==="on"?T("on: Clavis opens with no connection","active : Clavis s’ouvre sans connexion","aktive: Clavis louvri san koneksyon"):SW.s==="next"?T("ready from the next opening","prête à la prochaine ouverture","pare pwochen fwa li louvri"):T("not set up yet","pas encore en place","poko an plas")],
    [T("Since it opened","Depuis son ouverture","Depi li louvri"),errs?P(errs,"script error","script errors","erreur de script","erreurs de script","erè script"):T("nothing went wrong","rien ne s’est mal passé","anyen pa mal pase")],
    [T("Web cryptography","Cryptographie du web","Kriptografi entènèt"),sub()?T("available: sealing works here","disponible : le scellement fonctionne ici","disponib: sele mache isit la"):T("not available here","non disponible ici","pa disponib isit la")],
    [T("Made by","Conçu par","Fèt pa"),"© 2026 Yannie D. Forest. "+T("All rights reserved.","Tous droits réservés.","Tout dwa rezève.")]]));
  out.push(keys([UI.key(T("Check every part of Clavis…","Contrôler chaque partie de Clavis…","Tcheke chak pati Clavis…"),function(){UI.closeSheet();if(LV.studio&&LV.studio.open)LV.studio.open("trouble");},"small",{id:"cs-trouble"})]));
  return out;}
function paint(){if(!paneEl)return;LV.clear(paneEl);paneEl.setAttribute("data-part",CUR);
  var f={conn:paneConn,sources:paneSources,privacy:panePrivacy,protect:paneProtect,keep:paneKeep,copy:paneCopy}[CUR]||paneProtect;
  f().forEach(function(n){if(n)paneEl.appendChild(n);});}
function body(){mottoEl=h("p.cs-motto",{id:"cs-motto",text:motto()});tilesEl=h("div.cs-tiles",{id:"cs-tiles",role:"group","aria-label":T("Status","Statut","Estati")});
  paneEl=h("div.cs-pane",{id:"cs-pane","aria-live":"polite"});tiles();paint();measure();swState().then(function(){if(CUR==="copy")paint();});
  return [mottoEl,tilesEl,paneEl];}
function open(part){if(part)CUR=part;form=null;box=h("div.st-panel.cs",{id:"st-panel"},body());UI.sheet({title:T("Status","Statut","Estati"),body:[box],cls:"cs-sheet"});}
function redraw(){if(box&&box.isConnected){tiles();if(!form)paint();}
  var n=document.getElementById("net");if(n){var s=st();n.setAttribute("data-lock",s.on?"1":"0");n.setAttribute("data-private",LV.privateSession?"1":"0");n.setAttribute("data-offline",LV.S.offlineOnly?"1":"0");
    n.setAttribute("data-tip",(s.on?T("Status: signed in as ","Statut : connecté en tant que ","Estati: konekte kòm ")+s.user:T("Status: guest, nothing sealed","Statut : invité, rien de scellé","Estati: envite, anyen pa sele"))+(LV.privateSession?" · "+T("private session","session privée","sesyon prive"):"")+(LV.S.offlineOnly?" · "+T("staying offline","reste hors ligne","rete san entènèt"):""));}}
if(L())L().on(redraw);
window.addEventListener("online",redraw);window.addEventListener("offline",redraw);
LV.status={open:open,redraw:redraw,state:st,ledger:ledger,note:note,check:checkSources,checked:function(){return CHK;},sources:SOURCES,
  backup:{seal:sealBackup,read:readHeader,open:openBackup,put:putBack,gather:gather,words:tenWords}};
})();
