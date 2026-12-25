/* CLAVIS · ASKING THE SOURCES. Each tab names the sources it asks. A search is asked in batches, one batch from every
   source at a time, joined into one list; page two adds the next batch after page one, so a page you have seen never
   changes under you. Each source's answer is kept in the result cache: with no connection, the same search comes back
   from the cache, and anything never seen comes from your library. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,Q=LV.search={};

Q.TABS={
  everyday:[
    {id:"all",name:["All","Tout"],ico:"✦",src:["wikipedia","official","mwmbl","marginalia"],extras:true},
    {id:"web",name:["Web","Web"],ico:"🌐",src:["official","mwmbl","marginalia","wikipedia","ddg"]},
    {id:"wikipedia",name:["Encyclopaedia","Encyclopédie"],ico:"📖",src:["wikipedia"]},
    {id:"images",name:["Images","Images"],ico:"🖼",src:["openverse","commons"],layout:"images",n:20},
    {id:"videos",name:["Videos","Vidéos"],ico:"🎬",src:["peertube","archivevideo","commonsvideo"],layout:"videos",n:12},
    {id:"books",name:["Books","Livres"],ico:"📚",src:["openlibrary"]},
    {id:"places",name:["Places","Lieux"],ico:"📍",src:["osm","photon"],layout:"places",n:8,single:true},
    {id:"news",name:["News","Actualités"],ico:"📰",src:["reports","gdelt","hn"]},
    {id:"qa",name:["Q&A","Q&R"],ico:"💬",src:["stackexchange"]},
    {id:"code",name:["Code","Code"],ico:"⌨",src:["github"]},
    {id:"dictionary",name:["Dictionary","Dictionnaire"],ico:"🔤",src:["wiktionary"],layout:"dictionary",single:true},
    {id:"archive",name:["Archive","Archives"],ico:"🏛",src:["archive"]},
    {id:"library",name:["Your library","Votre bibliothèque"],ico:"⌂",src:[],layout:"library"}],
  /* build 146, her words (29 November 2026): "The current layout's only change should be an added button next to everyday and scholarly buttons
     for browsing". Browse searches the whole web as Google and DuckDuckGo do (Brave Search and her own SearXNG, with the open indexes beside
     them), ten at a time, and an address typed in it opens the page itself (src/ui.js UI.submit). */
  browse:[
    {id:"all",name:["All","Tout"],ico:"✦",src:["brave","searxng","wikipedia","official","mwmbl","marginalia"],extras:true,web:true},
    {id:"web",name:["Web","Web"],ico:"🌐",src:["brave","searxng","official","mwmbl","marginalia","wikipedia","ddg"],web:true},
    {id:"images",name:["Images","Images"],ico:"🖼",src:["openverse","commons"],layout:"images",n:20},
    {id:"videos",name:["Videos","Vidéos"],ico:"🎬",src:["peertube","archivevideo","commonsvideo"],layout:"videos",n:12},
    {id:"news",name:["News","Actualités"],ico:"📰",src:["reports","gdelt","hn"]},
    {id:"places",name:["Places","Lieux"],ico:"📍",src:["osm","photon"],layout:"places",n:8,single:true},
    {id:"library",name:["Your library","Votre bibliothèque"],ico:"⌂",src:[],layout:"library"}],
  scholarly:[
    {id:"articles",name:["Articles","Articles"],ico:"📄",src:["openalex","crossref","europepmc","pubmed","doaj","s2"],scholar:true},
    {id:"books",name:["Scholarly books","Livres savants"],ico:"📚",src:["openalex","crossref","s2"],scholar:true,type:"book"},
    {id:"authors",name:["Authors","Auteurs"],ico:"👤",src:[],layout:"authors"},
    {id:"library",name:["Your library","Votre bibliothèque"],ico:"⌂",src:[],layout:"library",kind:"paper"}]};
Q.tab=function(mode,id){var l=Q.TABS[mode]||Q.TABS.everyday;for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return l[0];};
Q.srcOn=function(id){if(LV.S.src[id]===false)return false;var s=LV.web.sources[id]||LV.scholar.sources[id];return !(s&&s.ready&&!s.ready());};  /* build 146: a source that needs a key or an address waits for it */
/* build 146: whether the whole web is connected (Brave Search or her own SearXNG) */
Q.wholeWeb=function(){return ["brave","searxng"].filter(Q.srcOn);};
Q.srcName=function(id){var s=LV.web.sources[id]||LV.scholar.sources[id];return s?s.name:id;};

/* ---------- a stream: the batches of one search ---------- */
var STREAMS=new Map();
var FRESH=6*36e5;  /* a source's answer is asked again after six hours */
function ask(mode,src,q,f,page,n){var key=LV.cache.key(["r",mode,src,q,f||{},page,n,LV.wikiLang()]);
  var run=function(){var s=mode==="scholarly"?LV.scholar.sources[src]:LV.web.sources[src];
    return (mode==="scholarly"?s.run(q,f||{},page,n):s.run(q,{page:page,n:n,f:f})).then(function(r){
      /* what is kept in the cache is the answer itself, small, without the parts that only make sense this minute */
      if(!r.gap)LV.cache.put(key,{items:(r.items||[]).map(slim),total:r.total,suggestion:r.suggestion,answer:r.answer,dict:r.dict},{q:q,src:src});return r;});};
  return LV.cache.get(key).then(function(hit){
    if(hit&&(Date.now()-hit.at<FRESH||!LV.online()))return Object.assign({cached:true,at:hit.at},hit.data);
    if(!LV.online()){var e=new Error("offline");e.offline=true;throw e;}
    return run().catch(function(e){if(hit)return Object.assign({cached:true,stale:true,at:hit.at},hit.data);throw e;});});}
/* Clavis Othello: the free indexes are asked for twenty, so that the order (rank.js) has enough to choose ten from */
var POOL={wikipedia:20,marginalia:20};
function slim(x){var o={};for(var k in x)if(k!=="score"&&k!=="rel"&&k!=="relT")o[k]=x[k];return o;}
Q.ask=ask;

Q.stream=function(mode,tabId,q,f){var tab=Q.tab(mode,tabId),srcs=tab.src.filter(Q.srcOn),key=LV.cache.key([mode,tab.id,q,f||{},LV.wikiLang(),srcs]);
  var st=STREAMS.get(key);if(st)return st;
  st={key:key,mode:mode,tab:tab,q:q,f:Object.assign({},f||{}),srcs:srcs,batches:0,items:[],seen:new Map(),urls:{},status:{},totals:{},done:{},extras:{},busy:null,suggestion:"",cachedAt:0,offline:false};
  /* build 133: Google Scholar's operators (author:, intitle:, allintitle:, source:), read once; each source asks them in its own syntax */
  if(mode==="scholarly"&&LV.scholar&&LV.scholar.ops){var o=LV.scholar.ops(q);if(Object.keys(o.f).length){st.q=o.q;Object.assign(st.f,o.f);}}
  srcs.forEach(function(s){st.status[s]={state:"idle",n:0};});STREAMS.set(key,st);if(STREAMS.size>40)STREAMS.delete(STREAMS.keys().next().value);return st;};
/* fetch the next batch from every source still giving */
Q.more=function(st,onStep){if(st.busy)return st.busy;var page=st.batches+1,n=st.tab.n||(st.mode==="scholarly"?10:LV.perPage()),live=st.srcs.filter(function(s){return !st.done[s];});
  if(!live.length){return Promise.resolve(st);}
  live.forEach(function(s){st.status[s]={state:"wait",n:st.status[s]?st.status[s].n:0};});if(onStep)onStep(st);
  var f=Object.assign({},st.f);if(st.tab.type&&!f.type)f.type=st.tab.type;
  st.busy=Promise.all(live.map(function(s){var t0=Date.now();
    var many=st.mode!=="scholarly"&&!st.tab.n&&(st.tab.id==="all"||st.tab.id==="web")&&POOL[s]>n?POOL[s]:n;
    return ask(st.mode,s,st.q,f,page,many).then(function(r){var got=(r.items||[]).length;st.status[s]={state:r.cached?"kept":got?"ok":"none",n:(st.status[s].n||0)+got,ms:Date.now()-t0,at:r.at};
      if(r.total!=null)st.totals[s]=r.total;if(!got&&!r.gap)st.done[s]=true;if(r.total!=null&&page*many>=r.total)st.done[s]=true;
      if(r.suggestion&&!st.suggestion)st.suggestion=r.suggestion;if(r.answer)st.extras.ddg=r.answer;if(r.dict)st.extras.dict=r.dict;if(r.cached)st.cachedAt=Math.max(st.cachedAt,r.at||0);
      if(onStep)onStep(st);return {src:s,items:r.items||[]};},
    function(e){st.status[s]={state:"err",n:st.status[s].n||0,err:e&&e.offline?T("no connection","pas de connexion"):(e&&e.message)||String(e)};st.done[s]=true;if(e&&e.offline)st.offline=true;if(onStep)onStep(st);return {src:s,items:[]};});}))
  .then(function(lists){st.batches=page;var added;
    if(st.mode==="scholarly")added=LV.scholar.merge(lists,st.q,f,st.seen);
    else added=mergeWeb(lists,st);
    added.forEach(function(x){x.batch=page;});st.items=st.items.concat(added);st.busy=null;return st;});
  return st.busy;};
/* the web's lists made into one, best first, by rank.js; what Display, Search asks to be left out is left out here, and counted */
function mergeWeb(lists,st){var words=LV.words(st.q),hid=0;
  var kept=lists.map(function(L){return {src:L.src,items:L.items.filter(function(x){
    if(LV.S.safe&&/\b(porn|xxx|nsfw)\b/i.test(x.title+" "+x.url))return false;
    if(x.vet&&x.vet.trust==="ad"&&LV.S.adLinks==="hide"){hid++;return false;}return true;})};});
  st.hidden=(st.hidden||0)+hid;
  var out=LV.rank.merge(kept,st.q,{seen:st.urls,room:st.tab.n||LV.perPage()});
  /* build 146: a place whose name is the words asked comes first */
  var name=words.join(" "),first=out.filter(function(x){return x.kind==="place"&&words.length&&LV.fold(x.title).replace(/[^\p{L}\p{N}]+/gu," ").trim()===name;});
  if(first.length)out=first.concat(out.filter(function(x){return first.indexOf(x)<0;}));
  out.forEach(function(x){st.urls[x.key]=1;});return out;}
/* make sure the stream holds what page p shows */
Q.page=function(st,p,onStep){var per=st.tab.n||LV.perPage(),need=p*per;
  function step(){if(st.items.length>=need)return Promise.resolve(st);if(st.srcs.every(function(s){return st.done[s];}))return Promise.resolve(st);
    if(st.batches>=p+3)return Promise.resolve(st);return Q.more(st,onStep).then(step);}
  return step();};
Q.slice=function(st,p){var per=st.tab.n||LV.perPage();return st.items.slice((p-1)*per,p*per);};
Q.pages=function(st){var per=st.tab.n||LV.perPage(),have=Math.ceil(st.items.length/per),more=!st.srcs.every(function(s){return st.done[s];});return {have:have,more:more};};
Q.forget=function(){STREAMS.clear();};

/* ---------- the extras beside the "All" list ---------- */
Q.panelFor=function(st){var first=st.items.filter(function(x){return x.src==="wikipedia";})[0];if(!first||!Q.srcOn("wikipedia"))return Promise.resolve(null);
  var words=LV.words(st.q),t=LV.fold(first.title);if(!words.length)return Promise.resolve(null);
  var hits=words.filter(function(w){return t.indexOf(w)>=0;}).length;if(hits<Math.max(1,Math.ceil(words.length*.6)))return Promise.resolve(null);
  var key=LV.cache.key(["panel",first.wiki.lang,first.wiki.title,LV.lang()]);
  return LV.cache.get(key).then(function(hit){if(hit&&(Date.now()-hit.at<24*36e5||!LV.online()))return hit.data;if(!LV.online())return null;
    return LV.web.panel(first.wiki.title).then(function(p){if(p)LV.cache.put(key,p);return p;},function(){return hit?hit.data:null;});});};
Q.imagesFor=function(q){var srcs=["openverse","commons"].filter(Q.srcOn);if(!srcs.length)return Promise.resolve([]);
  return ask("everyday",srcs[0],q,{},1,8).then(function(r){return (r.items||[]).slice(0,6);},function(){return [];});};

/* ---------- scholarly authors (OpenAlex) ---------- */
/* build 146, her words (29 November 2026): "The authors page should have more directories than OpenAlex that can comprehensively confirm search
   results." Four more directories are asked with OpenAlex, each for the name: ORCID (the researchers' own register of themselves), Semantic
   Scholar, DBLP (computer science) and Wikidata. An author is CONFIRMED by a directory when an identifier ties them (the same ORCID iD, or a
   directory's own record of the other's identifier: Wikidata's ORCID, DBLP, Semantic Scholar and OpenAlex numbers, Semantic Scholar's ORCID and
   DBLP names), and LIKELY when only the name and the institution or the number of works agree; nothing else is claimed. */
function orcidQ(name){var w=name.trim().split(/\s+/).filter(Boolean);if(w.length<2)return 'family-name:"'+name.trim()+'"';
  return 'given-names:"'+w.slice(0,-1).join(" ")+'" AND family-name:"'+w[w.length-1]+'"';}
Q.authorDirs=function(q){var name=String(q||"").trim(),key=LV.cache.key(["authordirs",name]);
  return LV.cache.get(key).then(function(hit){if(hit&&(Date.now()-hit.at<FRESH||!LV.online()))return hit.data;if(!LV.online())return {orcid:[],s2:[],dblp:[],wd:[],err:{all:"offline"}};
    var err={};function safe(p,k){return p.catch(function(e){err[k]=String(e&&e.message||e);return [];});}
    var orcid=safe(LV.fetch("https://pub.orcid.org/v3.0/expanded-search/?q="+encodeURIComponent(orcidQ(name))+"&rows=20",{name:"ORCID",headers:{"Accept":"application/json"}}).then(function(d){
      return ((d&&d["expanded-result"])||[]).map(function(r){return {id:r["orcid-id"],name:[r["given-names"],r["family-names"]].filter(Boolean).join(" "),inst:(r["institution-name"]||[])[0]||""};});}),"orcid");
    var s2=safe(LV.fetch("https://api.semanticscholar.org/graph/v1/author/search?query="+encodeURIComponent(name)+"&limit=20&fields=name,affiliations,paperCount,citationCount,hIndex,externalIds,url",{name:"Semantic Scholar"}).then(function(d){
      return ((d&&d.data)||[]).filter(function(a){return a&&a.authorId&&a.name;}).map(function(a){var x=a.externalIds||{};return {id:String(a.authorId),name:a.name,inst:(a.affiliations||[])[0]||"",works:a.paperCount,cites:a.citationCount,h:a.hIndex,
        orcid:String(x.ORCID||""),dblp:String((x.DBLP||[])[0]||""),url:a.url||("https://www.semanticscholar.org/author/"+a.authorId)};});}),"s2");
    var dblp=safe(LV.fetch("https://dblp.org/search/author/api?q="+encodeURIComponent(name)+"&format=json&h=20",{name:"DBLP"}).then(function(d){
      var hit=(d&&d.result&&d.result.hits&&d.result.hits.hit)||[];return hit.map(function(x){var i=x.info||{},notes=i.notes&&i.notes.note;notes=Array.isArray(notes)?notes:notes?[notes]:[];
        return {id:String(i.url||""),name:String(i.author||""),inst:(notes.filter(function(n){return n&&n["@type"]==="affiliation";})[0]||{}).text||"",url:String(i.url||"")};}).filter(function(a){return a.name;});}),"dblp");
    var wd=safe(LV.fetch("https://www.wikidata.org/w/api.php?action=query&list=search&srsearch="+encodeURIComponent(name+" haswbstatement:P31=Q5")+"&srlimit=10&format=json&origin=*",{name:"Wikidata"}).then(function(d){
      var ids=((d&&d.query&&d.query.search)||[]).map(function(x){return x.title;}).filter(function(t){return /^Q\d+$/.test(t);});if(!ids.length)return [];
      return LV.fetch("https://www.wikidata.org/w/api.php?action=wbgetentities&ids="+ids.join("|")+"&props=labels|descriptions|claims&languages=en|fr&format=json&origin=*",{name:"Wikidata"}).then(function(e){var ents=(e&&e.entities)||{};
        return ids.map(function(id){var en=ents[id]||{},cl=en.claims||{};function v(pp){var c=(cl[pp]||[])[0];var x=c&&c.mainsnak&&c.mainsnak.datavalue?c.mainsnak.datavalue.value:"";return typeof x==="string"?x:"";}
          var lab=en.labels||{},des=en.descriptions||{};return {id:id,name:(lab.en||lab.fr||{}).value||id,desc:(des.en||des.fr||{}).value||"",orcid:v("P496"),dblp:v("P2456"),s2:v("P4012"),oa:v("P10283"),url:"https://www.wikidata.org/wiki/"+id};});});}),"wd");
    return Promise.all([orcid,s2,dblp,wd]).then(function(r){var out={orcid:r[0],s2:r[1],dblp:r[2],wd:r[3],err:err};if(Object.keys(err).length<4)LV.cache.put(key,out);return out;});});};
/* a name in the shape the directories share: folded, its initials and its family name */
function nm(s){var w=LV.fold(String(s||"")).replace(/\b\d{4}\b/g," ").replace(/[^\p{L}\s-]+/gu," ").split(/[\s-]+/).filter(Boolean);return {w:w,last:w[w.length-1]||"",first:(w[0]||"").charAt(0),full:w.join(" ")};}
function sameName(a,b){var x=nm(a),y=nm(b);if(!x.last||x.last!==y.last)return false;return x.full===y.full||x.first===y.first;}
function near(a,b){a=LV.fold(a||"");b=LV.fold(b||"");if(!a||!b)return false;var wa=a.split(/\W+/).filter(function(w){return w.length>3&&!/^(university|universite|universidad|institute|institut|college|school|department|centre|center)$/.test(w);});
  return wa.some(function(w){return b.indexOf(w)>=0;});}
/* how far each directory confirms one OpenAlex author: "yes" (an identifier ties them), "likely" (the name and something else agree), or "" */
Q.confirm=function(a,d){var out={},orc=a.orcid||"",oaid=a.id||"";
  var w=(d.wd||[]).filter(function(x){return (orc&&x.orcid===orc)||(oaid&&x.oa===oaid);})[0]||(d.wd||[]).filter(function(x){return sameName(x.name,a.name)&&/(research|scien|professor|historian|scholar|chercheu|profess|universit|academ|physic|chemist|biolog|economist|philosoph|mathemat|engineer|writer|author)/i.test(x.desc);})[0];
  out.wd=w?{s:((orc&&w.orcid===orc)||(oaid&&w.oa===oaid))?"yes":"likely",url:w.url,name:w.name,why:w.desc}:null;
  var s=(d.s2||[]).filter(function(x){return (orc&&x.orcid===orc)||(w&&w.s2&&x.id===w.s2);})[0]||(d.s2||[]).filter(function(x){return sameName(x.name,a.name)&&(near(x.inst,a.inst)||(x.works&&a.works&&Math.abs(x.works-a.works)<=Math.max(5,a.works*.35)));})[0];
  out.s2=s?{s:((orc&&s.orcid===orc)||(w&&w.s2&&s.id===w.s2))?"yes":"likely",url:s.url,name:s.name,why:s.inst}:null;
  var o=(d.orcid||[]).filter(function(x){return orc&&x.id===orc;})[0]||(!orc?(d.orcid||[]).filter(function(x){return sameName(x.name,a.name)&&near(x.inst,a.inst);})[0]:null);
  out.orcid=o?{s:orc&&o.id===orc?"yes":"likely",url:"https://orcid.org/"+o.id,name:o.name,why:o.inst}:(orc?{s:"yes",url:"https://orcid.org/"+orc,name:a.name,why:T("OpenAlex gives this ORCID iD","OpenAlex donne cet identifiant ORCID","OpenAlex bay idantifyan ORCID sa a")}:null);
  var dbn=(s&&s.dblp)||(w&&w.dblp)||"";
  var b=(d.dblp||[]).filter(function(x){return dbn&&(x.name===dbn||x.url.indexOf(dbn)>=0);})[0]||(d.dblp||[]).filter(function(x){return sameName(x.name,a.name)&&near(x.inst,a.inst);})[0];
  out.dblp=b?{s:dbn&&(b.name===dbn||b.url.indexOf(dbn)>=0)?"yes":"likely",url:b.url,name:b.name,why:b.inst}:null;
  out.n=["orcid","s2","dblp","wd"].filter(function(k){return out[k]&&out[k].s==="yes";}).length+1;out.likely=["orcid","s2","dblp","wd"].filter(function(k){return out[k]&&out[k].s==="likely";}).length;
  return out;};
Q.authors=function(q,page){var key=LV.cache.key(["authors",q,page]);
  return LV.cache.get(key).then(function(hit){if(hit&&(Date.now()-hit.at<FRESH||!LV.online()))return hit.data;
    return LV.fetch("https://api.openalex.org/authors?search="+encodeURIComponent(q)+"&per-page=10&page="+page+"&select=id,display_name,orcid,works_count,cited_by_count,summary_stats,last_known_institutions,topics"+
      (LV.S.openalexKey?"&api_key="+encodeURIComponent(LV.S.openalexKey):""),{name:"OpenAlex"}).then(function(d){
      var r={total:d&&d.meta&&d.meta.count,items:((d&&d.results)||[]).map(function(a){return {id:String(a.id).replace(/^https:\/\/openalex\.org\//,""),name:a.display_name,works:a.works_count,cites:a.cited_by_count,
        h:(a.summary_stats||{}).h_index,inst:((a.last_known_institutions||[])[0]||{}).display_name||"",topics:(a.topics||[]).slice(0,3).map(function(t){return t.display_name;}),
        orcid:String(a.orcid||"").replace(/^https?:\/\/orcid\.org\//,"")};})};
      LV.cache.put(key,r);return r;},function(e){if(hit)return hit.data;throw e;});});};
})();
