/* CLAVIS · CORE. The parts every room leans on: words in English, French and Haitian Creole, the settings and how they dress the page,
   the keep on this device (IndexedDB, with a memory keep when the browser refuses one), fetching with a time limit, the
   result cache that lets a search come back with no connection, small helpers for safe text, and the router, so the
   browser's own Back key always goes back one step. Nothing here sends anything anywhere by itself. */
(function(){
"use strict";
var LV=window.LV={NAME:"Clavis",VERSION:"1.0",BUILD:"100",AUTHOR:"Yannie D. Forest",YEAR:"2026"};
LV.SEAL_DAY=(window.LV_SEALS||{}).day||"";LV.SEAL_NIGHT=(window.LV_SEALS||{}).night||"";
/* build 128: an edition (the Public sample, the Committee demo: tools/editions.py) names itself here; the full Clavis has none. Its
   pictures' keep has a name of its own, as its store has (src/edition.js) */
LV.ED=window.CV_EDITION||null;
LV.edName=function(){var E=LV.ED;return E&&E.name?LV.T(E.name.en,E.name.fr,E.name.ht):"";};
LV.PICS=LV.ED&&LV.ED.cache?LV.ED.cache+"-pictures":"clavis-pictures";

/* ---------- words: English, French and Haitian Creole ----------
   The English is written at the call site with its French beside it, T("English","Français"); the Kreyòl is kept in
   one dictionary keyed by the English line (src/i18n/ht.js), as the family keeps its French, so a native speaker can
   read it all in one place. A line built from numbers carries its Kreyòl as a third word. A line with no Kreyòl yet
   shows its English and is noted in LV.missing, which the language test reads; tools/i18n.py lists any before a build. */
LV.LANGS=[["en","English"],["fr","Français"],["ht","Kreyòl"]];
LV.lang=function(){var l=LV.S&&LV.S.lang;return l==="fr"||l==="ht"?l:"en";};
LV.HT=window.LV_HT||{};LV.missing={};
var T=LV.T=function(en,fr,ht){var l=LV.lang();if(l==="en")return en;if(l==="fr")return fr!=null?fr:en;
  if(ht!=null)return ht;var k=LV.HT[en];if(k!=null)return k;LV.missing[en]=1;return en;};
/* numbers as each language writes them: Haiti writes them as France does (1 234,5) */
LV.loc=function(){var l=LV.lang();return l==="fr"?"fr-FR":l==="ht"?"fr-HT":"en-GB";};
/* build 109: a date in Latin capitals, as Inkwell and Carpe Diem write theirs (XXII · NOVEMBRIS · MMXXVI) */
LV.roman=function(n){var r="",t=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];t.forEach(function(x){while(n>=x[0]){r+=x[1];n-=x[0];}});return r;};
LV.latinDate=function(d){d=d||new Date();var M=["IANUARII","FEBRUARII","MARTII","APRILIS","MAII","IUNII","IULII","AUGUSTI","SEPTEMBRIS","OCTOBRIS","NOVEMBRIS","DECEMBRIS"];
  return LV.roman(d.getDate())+" \u00b7 "+M[d.getMonth()]+" \u00b7 "+LV.roman(d.getFullYear());};
LV.num=function(n){try{return Number(n).toLocaleString(LV.loc());}catch(e){return String(n);}};
/* a counted word: English and French take a plural; Kreyòl does not (1 rezilta, 5 rezilta) */
LV.plural=function(n,en1,enN,fr1,frN){var l=LV.lang();
  return LV.num(n)+" "+(l==="fr"?(n<2?fr1:frN):l==="ht"?T(en1,fr1):(n===1?en1:enN));};
/* dates: a browser may not know Kreyòl's names for the days and months, so Clavis writes them itself, day first, as
   Haiti does (samdi 21 novanm 2026); English and French are written by the browser. Times are the same in French and
   in Kreyòl (18:05). */
var HT_DAY=["dimanch","lendi","madi","mèkredi","jedi","vandredi","samdi"],
    HT_MONTH=["janvye","fevriye","mas","avril","me","jen","jiyè","out","septanm","oktòb","novanm","desanm"];
LV.date=function(d,o){d=d instanceof Date?d:new Date(d);o=o||{};if(isNaN(d))return "";
  if(LV.lang()!=="ht")try{return d.toLocaleDateString(LV.loc(),o);}catch(e){return d.toDateString();}
  var utc=o.timeZone==="UTC",g=function(k){return utc?d["getUTC"+k]():d["get"+k]();},out=[];
  if(o.weekday)out.push(HT_DAY[g("Day")]);if(o.day)out.push(String(g("Date")));if(o.month)out.push(HT_MONTH[g("Month")]);if(o.year)out.push(String(g("FullYear")));
  return out.join(" ");};
LV.time=function(d){d=d instanceof Date?d:new Date(d);if(isNaN(d))return "";try{return d.toLocaleTimeString(LV.loc(),{hour:"numeric",minute:"2-digit"});}catch(e){return d.toTimeString().slice(0,5);}};

/* ---------- small helpers ---------- */
var $=LV.$=function(id){return document.getElementById(id);};
LV.qs=function(sel,root){return (root||document).querySelector(sel);};
LV.qsa=function(sel,root){return [].slice.call((root||document).querySelectorAll(sel));};
/* h("div.card#id",{attrs},[children]): text is always text; html only where asked for with {html:...} after sanitising */
LV.h=function(tag,attrs,kids){var m=/^([a-z0-9]+)((?:[.#][\w-]+)*)$/i.exec(tag)||[0,tag,""],n=document.createElement(m[1]);
  (m[2].match(/[.#][\w-]+/g)||[]).forEach(function(p){if(p[0]===".")n.classList.add(p.slice(1));else n.id=p.slice(1);});
  if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;
    if(k==="text")n.textContent=v;else if(k==="html")n.innerHTML=v;
    else if(k==="on"){for(var e in v)n.addEventListener(e,v[e]);}
    else if(k==="style"&&typeof v==="object"){for(var s in v)n.style.setProperty(s,v[s]);}
    else if(k==="data"){for(var d in v)n.setAttribute("data-"+d,v[d]);}
    else n.setAttribute(k,v===true?"":v);}
  (Array.isArray(kids)?kids:kids==null?[]:[kids]).forEach(function(c){if(c==null||c===false)return;n.appendChild(typeof c==="string"||typeof c==="number"?document.createTextNode(String(c)):c);});
  return n;};
LV.clear=function(n){while(n&&n.firstChild)n.removeChild(n.firstChild);return n;};
LV.uid=function(p){return (p||"x")+Date.now().toString(36)+Math.random().toString(36).slice(2,7);};
LV.clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
LV.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
/* plain text from a bit of HTML a source sent (its tags are dropped, its entities read) */
var _tx=null;LV.text=function(html){if(html==null)return "";var s=String(html);if(s.indexOf("<")<0&&s.indexOf("&")<0)return s.replace(/\s+/g," ").trim();
  try{if(!_tx)_tx=new DOMParser();var d=_tx.parseFromString("<body>"+s.replace(/<(br|\/p|\/div|\/li)\b[^>]*>/gi," $&")+"</body>","text/html");return (d.body.textContent||"").replace(/\s+/g," ").trim();}
  catch(e){return s.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();}};
LV.trunc=function(s,n){s=String(s||"").replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,"")+"…":s;};
LV.host=function(u){try{return new URL(u).hostname.replace(/^www\./,"");}catch(e){return "";}};
/* the tracking bits some links carry are taken off before a link is shown or kept */
LV.cleanUrl=function(u){try{var x=new URL(u);if(!/^https?:$/.test(x.protocol))return "";
  ["utm_source","utm_medium","utm_campaign","utm_term","utm_content","utm_id","fbclid","gclid","dclid","msclkid","mc_cid","mc_eid","igshid","ref_src","_hsenc","_hsmi","yclid","spm",
   /* build 146: the trackers and affiliate marks of the shops' and ad networks' links, taken off before a page is opened or kept */
   "gbraid","wbraid","twclid","ttclid","li_fat_id","irclickid","clickid","click_id","cjevent","sscid","awc","ranMID","ranEAID","ranSiteID","_branch_match_id","mkt_tok","oly_enc_id","oly_anon_id","vero_id","__hstc","__hssc","__hsfp","s_cid","epik","rb_clickid","affid","aff_id","affiliate_id"].forEach(function(k){x.searchParams.delete(k);});
  if(/(^|\.)amazon\.[a-z.]+$/.test(x.hostname)){["tag","linkCode","linkId","ascsubtag","creative","creativeASIN","camp","ref_"].forEach(function(k){x.searchParams.delete(k);});}
  return x.toString();}catch(e){return "";}};
LV.safeUrl=function(u){u=String(u||"").trim();if(/^\/\//.test(u))u="https:"+u;return /^https?:\/\//i.test(u)?LV.cleanUrl(u):"";};
LV.debounce=function(f,ms){var t=0;return function(){var a=arguments,s=this;clearTimeout(t);t=setTimeout(function(){f.apply(s,a);},ms);};};
LV.copy=function(text){var done=function(){LV.toast(T("Copied.","Copié."));};
  try{if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(text).then(done,fallback);}catch(e){}fallback();
  function fallback(){var t=LV.h("textarea",{style:{position:"fixed",opacity:"0"}});t.value=text;document.body.appendChild(t);t.select();try{document.execCommand("copy");done();}catch(e){}t.remove();}};
/* inside the family's app shells a file is saved through the app: the Mac and Windows apps' Save dialog
   (window.pywebview.api.save_file), the iPhone's and iPad's share sheet and the tablet's Save as (window.CarpeNative,
   the family's bridge name); in a browser, by a download */
LV.shell=function(){try{if(window.pywebview&&window.pywebview.api&&window.pywebview.api.save_file)return "desktop";if(window.CarpeNative&&window.CarpeNative.saveFile)return "mobile";}catch(e){}return "";};
function b64utf8(text){var bytes=new TextEncoder().encode(String(text)),bin="";for(var i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));return btoa(bin);}
/* build 139, her words (28 November 2026): "I want Clavis to have its own browser, please build one for the app. I don't like being
   redirected to safari to view the results of my searches." Inside the apps a page opens in Clavis's own browser: on the Mac and
   Windows a window of Clavis's own with its bar (back, forward, reload, the address, copy, the device's browser), on the iPhone, iPad
   and tablet a view of its own with its toolbar. Display's "Pages you open" can send them to the device's browser instead. In a web
   browser a page opens in a new tab, as before: the browser is already there. */
LV.browser=function(){try{if(window.pywebview&&window.pywebview.api&&window.pywebview.api.browse)return "desktop";if(window.CarpeNative&&window.CarpeNative.browse)return "mobile";}catch(e){}return "";};
LV.browse=function(u){u=LV.safeUrl(u);if(!u)return false;try{
    if(window.pywebview&&window.pywebview.api&&window.pywebview.api.browse){window.pywebview.api.browse(u,LV.lang());return true;}
    if(window.CarpeNative&&window.CarpeNative.browse)return window.CarpeNative.browse(u,LV.lang())!==false;}catch(e){}return false;};
LV.openUrl=function(u){u=LV.safeUrl(u);if(!u)return;if(LV.S.pages!=="outside"&&LV.browse(u))return;
  try{if(window.pywebview&&window.pywebview.api&&window.pywebview.api.open_url){window.pywebview.api.open_url(u);return;}
  if(window.CarpeNative&&window.CarpeNative.openUrl){window.CarpeNative.openUrl(u);return;}}catch(e){}window.open(u,"_blank","noopener");};
/* every link to another site, wherever Clavis draws it (a result, a source, a map, a fare), goes the same way inside the apps; a link
   opened on purpose elsewhere (with a modifier key, or a middle press) is left to the device */
document.addEventListener("click",function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a||!LV.browser())return;var href=a.getAttribute("href")||"";
  if(!/^https?:\/\//i.test(href)||a.hasAttribute("download"))return;e.preventDefault();LV.openUrl(href);},true);
/* the apps' own fallback for a page that leaves without a link (a script's window.open) follows the same choice */
LV.tellPages=function(){try{if(window.CarpeNative&&window.CarpeNative.pages)window.CarpeNative.pages(LV.S.pages==="outside"?"outside":"clavis");}catch(e){}};
/* build 130: a file made of bytes (a Word, Excel, PowerPoint or PDF file from Tabula, Abacus, Imago or Scriba) goes out the same way */
LV.downloadBytes=function(name,mime,bytes){var u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes||[]),sh=LV.shell();mime=mime||"application/octet-stream";
  if(sh){try{var s="",CH=0x8000;for(var i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));var b64=btoa(s);
      if(sh==="desktop"){Promise.resolve(window.pywebview.api.save_file(name,mime,b64)).then(function(r){if(r&&r!=="cancelled"&&typeof r==="string")LV.toast(LV.T("Saved: ","Enregistré : ","Anrejistre: ")+r);});}
      else window.CarpeNative.saveFile(name,mime,b64);return;}catch(e){}}
  try{var bl=new Blob([u8],{type:mime}),a=LV.h("a",{href:URL.createObjectURL(bl),download:name});document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}
  catch(e){LV.toast(LV.T("The file could not be made.","Le fichier n’a pas pu être créé.","Fichye a pa t ka fèt."));}};
LV.download=function(name,text,type){var sh=LV.shell();
  if(sh){try{var b64=b64utf8(text),mime=type||"text/plain";if(sh==="desktop"){Promise.resolve(window.pywebview.api.save_file(name,mime,b64)).then(function(r){if(r&&r!=="cancelled"&&typeof r==="string")LV.toast(LV.T("Saved: ")+r);});}
    else window.CarpeNative.saveFile(name,mime,b64);return;}catch(e){}}
  try{var b=new Blob([text],{type:type||"text/plain;charset=utf-8"}),a=LV.h("a",{href:URL.createObjectURL(b),download:name});
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}catch(e){LV.toast(T("The file could not be made.","Le fichier n’a pas pu être créé."));}};

/* ---------- words of a query ---------- */
var STOP={};("a an the and or of to in on at by for with from as is are was were be been it its this that these those what which who whom how why when where "+
  "do does did i you he she we they my your our their me him her us them not no but if then than so such can could would should will shall may might "+
  "le la les un une des du de et ou en au aux sur par pour avec dans est sont qui que quoi dont où ce cet cette ces il elle ils elles nous vous je tu ne pas plus").split(" ").forEach(function(w){STOP[w]=1;});
LV.STOP=STOP;
LV.fold=function(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"");};
LV.words=function(q){return LV.fold(q).replace(/"[^"]*"/g,function(m){return m.replace(/[^\p{L}\p{N}]+/gu," ");}).split(/[^\p{L}\p{N}]+/u).filter(function(w){return w&&w.length>1&&!STOP[w];});};
/* a query, read the way the search box reads it: "a phrase", -left out, site:a.host */
LV.parseQuery=function(q){var o={raw:String(q||"").trim(),phrases:[],not:[],site:"",words:[],plain:""};var s=o.raw;
  s=s.replace(/(^|\s)site:(\S+)/i,function(m,a,h){o.site=h.replace(/^https?:\/\//,"").replace(/\/.*$/,"").toLowerCase();return " ";});
  s=s.replace(/"([^"]+)"/g,function(m,p){o.phrases.push(p.trim());return " "+p+" ";});
  s=s.replace(/(^|\s)-(\S+)/g,function(m,a,w){o.not.push(LV.fold(w));return " ";});
  o.plain=s.replace(/\s+/g," ").trim();o.words=LV.words(o.plain);return o;};
/* marks the query's words inside a text, as DOM, never as HTML */
LV.hl=function(text,words,max){text=String(text||"");if(max)text=LV.trunc(text,max);var frag=document.createDocumentFragment();
  if(!words||!words.length){frag.appendChild(document.createTextNode(text));return frag;}
  var folded=LV.fold(text),marks=[];words.forEach(function(w){if(!w||w.length<2)return;var i=0;while((i=folded.indexOf(w,i))>=0){
    var before=i===0||/[^\p{L}\p{N}]/u.test(folded[i-1]);if(before)marks.push([i,i+w.length]);i+=w.length;}});
  marks.sort(function(a,b){return a[0]-b[0];});var at=0;marks.forEach(function(m){if(m[0]<at)return;
    if(m[0]>at)frag.appendChild(document.createTextNode(text.slice(at,m[0])));
    frag.appendChild(LV.h("mark",{text:text.slice(m[0],m[1])}));at=m[1];});
  if(at<text.length)frag.appendChild(document.createTextNode(text.slice(at)));return frag;};

/* ---------- the settings ---------- */
var SKEY="clavis_settings";
LV.DEFAULTS={libLink:"",libLinkUrl:"",libLinkName:"",lang:(function(l){l=(l||"en").slice(0,2);return l==="fr"||l==="ht"?l:"en";})(navigator.language),dress:"auto",depth:"raised",text:"m",gap:"normal",font:"family",motion:"full",
  links:"plain",snippets:"full",thumbs:true,calmResults:false,perPage:10,ruler:false,
  pinQuestion:true,timeCheck:25,history:true,door:true,mode:"everyday",paper:"ivory",pages:"clavis",seal:"instrument",tintDay:"wisteria",tintNight:"aubergine",tempUnit:"auto",dressHold:0,bar:"simple",
  wikiLang:"auto",safe:true,seSite:"stackoverflow",marginaliaKey:"",openalexKey:"",mailto:"",
  ipFrom:"auto",ipTo:"",ipRecent:[],suggestWeb:"off",offlineOnly:false,braveKey:"",searxUrl:"",adLinks:"down",
  tabs:["all","web","images","videos","books","places"],
  src:{marginalia:true,mwmbl:true,official:true,reports:true,wikipedia:true,ddg:true,wikidata:true,openlibrary:true,archive:true,stackexchange:true,hn:true,github:true,commons:true,openverse:true,osm:true,gdelt:true,wiktionary:true,
    openalex:true,crossref:true,europepmc:true,pubmed:true,doaj:true,s2:true,peertube:true,archivevideo:true,commonsvideo:true,brave:true,searxng:true,photon:true}};
LV.S=(function(){var s={};try{s=JSON.parse(localStorage.getItem(SKEY)||"{}")||{};}catch(e){}
  var o=JSON.parse(JSON.stringify(LV.DEFAULTS));for(var k in s)if(k in o){if(k==="src"&&s.src&&typeof s.src==="object"){for(var j in s.src)if(j in o.src)o.src[j]=!!s.src[j];}else o[k]=s[k];}
  /* build 143: the Videos tab joins a row of tabs left as it was built */
  if(JSON.stringify(o.tabs)==='["all","web","images","books","places"]')o.tabs=["all","web","images","videos","books","places"];
  return o;})();
LV.save=function(){try{localStorage.setItem(SKEY,JSON.stringify(LV.S));}catch(e){}};
/* build 120. Her words (27 November 2026): "I want you to use the wisteria lane but I want the colours of the app to be adjusted further
   to best compliment the cooler shade of wisteria". Wisteria is the Day colour, given once to every copy that has not had it yet, so the
   apps already on her devices change too; another can still be chosen in Display, Look, and is kept. */
(function(){try{if(!localStorage.getItem("clavis_wisteria120")){LV.S.tintDay="wisteria";localStorage.setItem("clavis_wisteria120","1");LV.save();}}catch(e){}})();
/* build 122. Her words (27 November 2026): "I like the aubergine look for Night mode for Clavis, please make the change and commit and push it
   everywhere." Aubergine is the Night colour, given once to every copy in the same way. */
(function(){try{if(!localStorage.getItem("clavis_aubergine122")){LV.S.tintNight="aubergine";localStorage.setItem("clavis_aubergine122","1");LV.save();}}catch(e){}})();
/* build 126. Her words (27 November 2026): "I really liked this simplified look for Clavis' top bar instead of having so many buttons up there,
   please make the fix and add this display look as an option on the app and make it the default look." The simple bar (the status and the
   Menu) is the default, given once to every copy already installed; the full bar is a choice in Display, Look, and is kept. */
(function(){try{if(!localStorage.getItem("clavis_bar126")){LV.S.bar="simple";localStorage.setItem("clavis_bar126","1");LV.save();}}catch(e){}})();
/* build 134: Dusk (the tan dress) is gone, at her word ("I told you that I wanted it GONE!"): a copy that kept it opens on Auto */
(function(){try{if(LV.S.dress==="dusk"){LV.S.dress="auto";LV.save();}}catch(e){}})();
LV.set=function(k,v){LV.S[k]=v;if(k==="dress")LV.S.dressHold=0;LV.save();LV.dress();LV.emit("settings",k);};
/* the encyclopaedia follows Clavis, except that a Kreyòl reader is given the French Wikipedia, which holds far more;
   the Kreyòl one is a choice under Search */
LV.wikiLang=function(){var w=LV.S.wikiLang;return w&&w!=="auto"?w:LV.lang()==="ht"?"fr":LV.lang();};

/* events, kept small */
var subs={};LV.on=function(ev,f){(subs[ev]=subs[ev]||[]).push(f);};
LV.emit=function(ev,a){(subs[ev]||[]).forEach(function(f){try{f(a);}catch(e){console.error(e);if(LV.err)LV.err(e,"on "+ev);}});};
/* build 139: the apps hear the "Pages you open" choice whenever it changes (Display, the Author Studio's import, a reset) */
LV.on("settings",function(k){if(k==="pages")LV.tellPages();});
/* build 131: what went wrong, kept for the Author Studio's Troubleshoot (src/studio.js): the last fifty script errors, on this device only
   (sealed with the rest when the sign-in is on), each with when, where and the first lines of its trace; a picture that did not load or a
   search a person stopped is not an error */
LV.errs=[];(function(){var K="clavis_errors";try{var a=JSON.parse(localStorage.getItem(K)||"[]");if(Array.isArray(a))LV.errs=a.slice(-50);}catch(e){}
  LV.err=function(e,where){try{var m=e&&e.message?String(e.message):String(e==null?"":e);if(!m)return;var stack=e&&e.stack?String(e.stack).split("\n").slice(0,4).join("\n"):"";
    var last=LV.errs[LV.errs.length-1];if(last&&last.m===m&&Date.now()-last.at<5000){last.n=(last.n||1)+1;last.at=Date.now();}
    else LV.errs.push({at:Date.now(),m:m.slice(0,400),w:String(where||"").slice(0,200),s:stack.slice(0,900),b:LV.BUILD,n:1});
    if(LV.errs.length>50)LV.errs=LV.errs.slice(-50);localStorage.setItem(K,JSON.stringify(LV.errs));}catch(x){}};
  window.addEventListener("error",function(ev){if(ev&&ev.target&&ev.target!==window&&ev.target.nodeType===1)return;
    LV.err(ev.error||ev.message,(ev.filename?String(ev.filename).replace(/^.*\//,""):"")+(ev.lineno?":"+ev.lineno+":"+(ev.colno||0):""));},true);
  window.addEventListener("unhandledrejection",function(ev){var r=ev&&ev.reason;if(r&&(r.name==="AbortError"||/took too long|answered [0-9]{3}/.test(String(r.message||""))))return;LV.err(r,"promise");});})();

/* ---------- the dress: day, dusk or night, and the rest of Display ---------- */
var mqDark=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
/* build 112: Auto follows the device. Her words (26 November 2026): "The app still does not read match my device when it is set to Auto, I
   have to manually make the change." Inside the apps the web view did not always say the device was dark (the tablet's never does), so
   the page also asks the app itself (pywebview's system_dark on a Mac or a Windows computer, CarpeNative.isNight on the tablet): on
   opening, whenever the window comes back, and once a minute. The app's answer wins; the web view's own word is kept when there is none. */
LV.sysDark=null;
/* build 126. Her words (27 November 2026): "Clavis' auto theme mode is broken, it does not turn the app to night mode on auto when my laptop
   is on night mode, instead it gives it that tan day mode look again". The app's answer used to win over the web view's, and on a Mac the
   app read a setting that can stay behind when the appearance is Auto (it says light at night after a Mac sleeps through the change), so
   Clavis stayed in its day dress at night. Now it is night when either one says dark: the web view (which follows a Mac's appearance as it
   changes, and Windows' app mode) or the app (Windows' app mode or its own mode, the tablet's night). The Mac app no longer answers, and an
   answer kept from an older build is let go. */
function deviceDark(){return LV.sysDark===true||!!(mqDark&&mqDark.matches);}
var lastDark=deviceDark();
/* a hold is for this visit only: Clavis opens again in Auto */
if(LV.S.dressHold){LV.S.dress="auto";LV.S.dressHold=0;LV.save();}
function deviceMoved(){var now=deviceDark();if(lastDark!==null&&now!==lastDark&&LV.S&&LV.S.dressHold){LV.S.dressHold=0;LV.S.dress="auto";LV.save();LV.emit("settings","dress");}lastDark=now;}
function setSysDark(v){if(v!==true&&v!==false){if(v===null){var had=LV.sysDark!==null;LV.sysDark=null;try{localStorage.removeItem("clavis_sysdark");}catch(e){}if(had){deviceMoved();if(LV.S&&LV.S.dress==="auto")LV.dress();}}return;}
  var was=LV.sysDark;LV.sysDark=v;try{localStorage.setItem("clavis_sysdark",v?"1":"0");}catch(e){}deviceMoved();if(was!==v&&LV.S&&LV.S.dress==="auto")LV.dress();}
LV.askDevice=function(){try{
  if(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api.system_dark==="function"){var r=window.pywebview.api.system_dark();if(r&&r.then)r.then(function(x){setSysDark(x===true||x===false?x:null);},function(){});}
  else if(window.CarpeNative&&typeof window.CarpeNative.isNight==="function")setSysDark(!!window.CarpeNative.isNight());}catch(e){}};
/* the side column's day-or-night key changes the look for now without forgetting Auto: chosen while Auto was on, it holds until the device
   itself next turns from day to night or back, and from then Auto follows the device again. A dress chosen by name (Display, the door) is
   kept as chosen. */
LV.flipDress=function(){var to=LV.night()?"day":"night",hold=LV.S.dress==="auto"||!!LV.S.dressHold;LV.S.dress=to;LV.S.dressHold=hold?1:0;LV.save();LV.dress();LV.emit("settings","dress");};
window.addEventListener("pywebviewready",LV.askDevice);
window.addEventListener("focus",LV.askDevice);
document.addEventListener("visibilitychange",function(){if(!document.hidden)LV.askDevice();});
setInterval(LV.askDevice,60000);setTimeout(LV.askDevice,0);
var mqStill=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
LV.night=function(){return document.documentElement.getAttribute("data-dress")==="night";};
LV.still=function(){var m=LV.S.motion;return m==="still"||(m!=="full"&&!!(mqStill&&mqStill.matches))||document.documentElement.hasAttribute("data-sc-calm");};
LV.dress=function(){var r=document.documentElement,S=LV.S;if(S.dress==="dusk")S.dress="auto";var d=S.dress==="auto"?(deviceDark()?"night":"day"):S.dress;
  r.setAttribute("data-dress",d);r.setAttribute("data-depth",S.depth);r.setAttribute("data-text",S.text);r.setAttribute("data-gap",S.gap);
  r.setAttribute("data-font",S.font);r.setAttribute("data-motion",S.motion);r.setAttribute("data-links",S.links);r.setAttribute("data-snippets",S.calmResults?"short":S.snippets);
  r.setAttribute("data-thumbs",S.thumbs&&!S.calmResults?"1":"0");r.setAttribute("data-calm-results",S.calmResults?"1":"0");r.setAttribute("data-ruler",S.ruler?"1":"0");r.setAttribute("data-paper",S.paper==="pearl"?"pearl":"ivory");  /* build 118: Parchment, the tan paper, is retired; a stored Parchment opens as Ivory */
  r.setAttribute("data-tint-day",S.tintDay||"wisteria");r.setAttribute("data-tint-night",S.tintNight||"aubergine");
  r.setAttribute("data-bar",S.bar==="full"?"full":"simple");
  r.lang=LV.lang();
  var mc=document.querySelector('meta[name="theme-color"]');if(mc)mc.setAttribute("content",d==="night"?({onyx:"#0e0e11",midnight:"#0c111b"}[S.tintNight]||"#110d14"):d==="dusk"?"#e4dfd3":(S.tintDay||"wisteria")==="wisteria"?"#fdf9fa":S.paper==="pearl"?"#f9f9fa":"#fcfcfa");
  /* the tab's icon follows the dress, as the family's do */
  var ic=document.getElementById("lv-icon"),SL=window.LV_SEALS||{};if(ic){var want=/^https?:$/.test(location.protocol)&&!/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?(d==="night"?"icons/seal-night-32.png":"icons/seal-32.png"):(d==="night"?SL.iconNight:SL.iconDay);  /* build 111: on the website, the icon file itself, which every browser (Safari too) reads for its tab */if(want&&ic.getAttribute("href")!==want)ic.setAttribute("href",want);}
  LV.emit("dress",d);};
if(mqDark){var md=function(){LV.askDevice();deviceMoved();if(LV.S.dress==="auto")LV.dress();};if(mqDark.addEventListener)mqDark.addEventListener("change",md);else if(mqDark.addListener)mqDark.addListener(md);}
LV.perPage=function(){return LV.S.calmResults?Math.min(5,LV.S.perPage):LV.S.perPage;};

/* ---------- the toast: one short line, then gone ---------- */
var toastT=0;LV.toast=function(msg,ms){var t=$("lv-toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastT);
  toastT=setTimeout(function(){t.classList.remove("show");},ms||(2600+Math.min(3000,msg.length*30)));};

/* ---------- the keep on this device ---------- */
var DBN="clavis",DBV=1,STORES=["items","cache","history","later","meta"],dbp=null,mem={};
STORES.forEach(function(s){mem[s]=new Map();});
function openDB(){if(dbp)return dbp;dbp=new Promise(function(res){if(!window.indexedDB){res(null);return;}
  try{var rq=indexedDB.open(DBN,DBV);
    rq.onupgradeneeded=function(){var db=rq.result;STORES.forEach(function(s){if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:"id"});});};
    rq.onsuccess=function(){res(rq.result);};rq.onerror=function(){res(null);};rq.onblocked=function(){res(null);};}catch(e){res(null);}});return dbp;}
function tx(store,mode,fn){return openDB().then(function(db){if(!db)return fn(null);return new Promise(function(res,rej){
  try{var t=db.transaction(store,mode),st=t.objectStore(store),out=fn(st);t.oncomplete=function(){res(out&&typeof out==="object"&&("__r" in out)?out.__r:out);};t.onerror=function(){rej(t.error);};t.onabort=function(){rej(t.error);};}
  catch(e){rej(e);}});});}
/* build 142: a record that is not there is answered as nothing (it had been answered with the empty box, which every caller took for a record) */
function req(r,box){r.onsuccess=function(){box.__r=r.result;};return box;}
LV.db={
  get:function(s,id){return tx(s,"readonly",function(st){if(!st)return {__r:mem[s].get(id)};return req(st.get(id),{});});},
  put:function(s,v){return tx(s,"readwrite",function(st){if(!st){mem[s].set(v.id,v);return {__r:v};}st.put(v);return {__r:v};});},
  del:function(s,id){return tx(s,"readwrite",function(st){if(!st){mem[s].delete(id);return {__r:true};}st.delete(id);return {__r:true};});},
  all:function(s){return tx(s,"readonly",function(st){if(!st)return {__r:Array.from(mem[s].values())};return req(st.getAll(),{});});},
  clear:function(s){return tx(s,"readwrite",function(st){if(!st){mem[s].clear();return {__r:true};}st.clear();return {__r:true};});},
  count:function(s){return tx(s,"readonly",function(st){if(!st)return {__r:mem[s].size};return req(st.count(),{});});}};
LV.db.ready=function(){return openDB().then(function(db){LV.memOnly=!db;return !!db;});};
/* build 124: with a profile on this device, the keep is sealed record by record (src/lock.js) */
if(window.__cvLock&&window.__cvLock.wrapDb)LV.db=window.__cvLock.wrapDb(LV.db);
/* ask the browser to keep this app's keep even when space runs low (the owner asked for the apps' storage to be expanded) */
LV.persist=function(){try{if(navigator.storage&&navigator.storage.persist)return navigator.storage.persisted().then(function(p){return p||navigator.storage.persist();}).catch(function(){return false;});}catch(e){}return Promise.resolve(false);};  /* 106: a window that cannot keep storage refuses the question: no error */
LV.usage=function(){try{if(navigator.storage&&navigator.storage.estimate)return navigator.storage.estimate();}catch(e){}return Promise.resolve(null);};
LV.bytes=function(n){if(n==null)return "–";var u=["B","KB","MB","GB"],i=0;while(n>=1024&&i<u.length-1){n/=1024;i++;}return (i?n.toFixed(n<10?1:0):n)+" "+u[i];};

/* ---------- what the page carries inside it ----------
   The dictionary, the word list, the citation engine and its styles, and the PDF reader travel inside the page itself,
   compressed (as Ingenium carries its parts), so the page works by double-click with no server and no connection. Each is
   read only the first time it is needed. A browser too old to unpack them reads them from the vendor folder instead. */
var RES={};
function unpack(b64){var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  var ds=new DecompressionStream("gzip"),out=new Blob([u]).stream().pipeThrough(ds);return new Response(out).text();}
LV.res=function(name){if(RES[name])return RES[name];
  var csl=/^csl\//.test(name),key=csl?"csl.json":name,node=document.getElementById("lvres-"+key.replace(/[^a-z0-9]/gi,"-"));
  var p;if(node&&window.DecompressionStream){p=(RES["@"+key]||(RES["@"+key]=unpack(node.textContent.replace(/\s+/g,""))));if(csl)p=p.then(function(t){var j=JSON.parse(t),v=j[name.slice(4)];if(v==null)throw new Error(name);return v;});}
  else p=fetch("vendor/"+name).then(function(r){if(!r.ok)throw new Error(name+" "+r.status);return r.text();});
  RES[name]=p.catch(function(e){delete RES[name];throw e;});return RES[name];};
/* a script the page carries, run once */
LV.script=function(name,test){if(test())return Promise.resolve();return LV.res(name).then(function(code){var s=document.createElement("script");s.textContent=code+"\n//# sourceURL=clavis-"+name;document.head.appendChild(s);if(!test())throw new Error(name);});};

/* ---------- the connection ---------- */
LV.online=function(){return navigator.onLine!==false&&!LV.S.offlineOnly;};
/* one fetch with a time limit; the answer as JSON (or text), or a plain error that names the source */
LV.fetch=function(url,o){o=o||{};var ctl=window.AbortController?new AbortController():null,ms=o.timeout||12000,timer=0;
  if(!LV.online())return Promise.reject(new Error("offline"));
  var p=fetch(url,{headers:o.headers||{},signal:ctl?ctl.signal:undefined,credentials:"omit",referrerPolicy:"strict-origin-when-cross-origin",cache:o.cache||"default"}).then(function(r){
    clearTimeout(timer);if(!r.ok){var e=new Error((o.name||LV.host(url))+" answered "+r.status);e.status=r.status;throw e;}
    return o.as==="text"?r.text():o.as==="blob"?r.blob():o.as==="buf"?r.arrayBuffer():r.json();});
  timer=setTimeout(function(){try{ctl&&ctl.abort();}catch(e){}},ms);
  return p.catch(function(e){clearTimeout(timer);if(e&&e.name==="AbortError")e=new Error((o.name||LV.host(url))+" took too long");throw e;});};

/* the result cache: each answer a source gave is kept a while, so the same search comes back with no connection */
LV.cache={
  key:function(parts){return parts.map(function(p){return typeof p==="object"?JSON.stringify(p):String(p==null?"":p);}).join("|");},
  get:function(k,maxAge){return LV.db.get("cache",k).then(function(v){if(!v)return null;if(maxAge&&Date.now()-v.at>maxAge)return null;return v;}).catch(function(){return null;});},
  put:function(k,data,extra){var v={id:k,at:Date.now(),data:data};if(extra)for(var x in extra)v[x]=extra[x];return LV.db.put("cache",v).catch(function(){});},
  prune:function(){return LV.db.all("cache").then(function(all){var old=Date.now()-1000*60*60*24*45,list=all.sort(function(a,b){return b.at-a.at;});
    return Promise.all(list.filter(function(v,i){return v.at<old||i>1500;}).map(function(v){return LV.db.del("cache",v.id);}));}).catch(function(){});}};

/* ---------- the router: #/search?q=…  The browser's Back key always goes back one step. ---------- */
LV.route=function(){var h=location.hash.replace(/^#\/?/,""),i=h.indexOf("?"),path=(i<0?h:h.slice(0,i))||"home",p={};
  new URLSearchParams(i<0?"":h.slice(i+1)).forEach(function(v,k){p[k]=v;});return {path:path,p:p};};
LV.go=function(path,p,replace){var qs=new URLSearchParams();if(p)for(var k in p)if(p[k]!=null&&p[k]!==""&&p[k]!==false)qs.set(k,p[k]);
  var h="#/"+path+(qs.toString()?"?"+qs.toString():"");if(location.hash===h){LV.emit("route");return;}
  if(replace)history.replaceState(null,"",h);else{history.pushState(null,"",h);LV.navDepth=(LV.navDepth||0)+1;}LV.emit("route");};
/* build 134: how many steps back stay inside Clavis, so Back never leaves it (and with none, Back goes Home) */
LV.navDepth=0;
window.addEventListener("popstate",function(){LV.navDepth=Math.max(0,(LV.navDepth||0)-1);LV.emit("route");});
window.addEventListener("hashchange",function(){LV.emit("route");});
})();
