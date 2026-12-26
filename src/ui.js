/* CLAVIS · THE ROOMS, PART ONE: the bar, the door, the home page and the results. One thing at a time: ten results to a
   page with numbered pages (never an endless scroll), every result labelled with its source and what kind of source it
   is, a line showing which sources answered, and the search you came for kept in view. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui={gen:0,papers:new Map()};

/* the seal: src/seal3d.js (UI.seal), a picture in the bar and a stage of layers in depth everywhere else */

/* ---------- keys and small parts ---------- */
UI.key=function(label,on,cls,attrs){var a=Object.assign({type:"button",on:on?{click:on}:null},attrs||{});return h("button.key"+(cls?"."+cls.split(" ").join("."):""),a,label);};
UI.link=function(label,url,cls){return h("a.key"+(cls?"."+cls.split(" ").join("."):""),{href:url,target:"_blank",rel:"noopener noreferrer"},label);};
UI.badge=function(trust,label){return h("span.badge."+(trust||"plain"),{title:label},[h("span.dot",{"aria-hidden":"true"}),label]);};
UI.seg=function(opts,val,on,label){var g=h("div.seg",{role:"group","aria-label":label||""});opts.forEach(function(o){
  g.appendChild(UI.key(o[1],function(){on(o[0]);LV.qsa(".key",g).forEach(function(k){k.setAttribute("aria-pressed",k.dataset.v===String(o[0])?"true":"false");});},"small",{"aria-pressed":String(val)===String(o[0])?"true":"false","data-v":String(o[0])}));});return g;};
UI.when=function(t){if(!t)return "";var d=new Date(t);if(isNaN(d))return "";var days=(Date.now()-d)/864e5;
  if(days<1&&days>=0)return LV.time(d);
  return LV.date(d,{day:"numeric",month:"short",year:days>300?"numeric":undefined});};
UI.ago=function(t){var m=Math.round((Date.now()-t)/6e4);if(m<1)return T("just now","à l’instant");if(m<60)return T(m+" min ago","il y a "+m+" min","sa gen "+m+" minit");var hh=Math.round(m/60);
  if(hh<24){var p=LV.plural(hh,"hour","hours","heure","heures");return T(p+" ago","il y a "+p,"sa gen "+p);}return UI.when(t);};

/* ---------- sheets: one at a time, Esc to close, focus kept inside and given back after ---------- */
var openSheet=null;
UI.sheet=function(o){if(openSheet)openSheet.close(true,true);var from=document.activeElement,veil=h("div.veil",{on:{click:function(){close();}}});
  /* build 137, her words (28 November 2026): "I also don't like how the x button is, it looks like its not properly fitted to the circle on Night
     mode and it looks flat and nonexistent on Day mode": a round raised key of Clavis's paper, its × drawn true in the middle */
  var head=h("div.sh",null,[h("h2",{id:"sheet-title",text:o.title}),UI.key([h("span.sh-xi",{"aria-hidden":"true",html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>'})],function(){close();},"sh-x",{"aria-label":T("Close","Fermer","Fèmen"),"data-tip":T("Close","Fermer","Fèmen")})]);
  var body=h("div.sb",null,o.body),sh=h("section.sheet"+(o.center?".center":"")+(o.cls?"."+o.cls.split(" ").join("."):""),{role:"dialog","aria-modal":"true","aria-labelledby":"sheet-title"},[head,body,o.foot?h("div.sf",null,o.foot):null]);
  document.body.appendChild(veil);document.body.appendChild(sh);
  function keys(e){if(e.key!=="Tab")return;var f=LV.qsa('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])',sh).filter(function(n){return n.offsetParent!==null&&!n.disabled;});
    if(!f.length)return;var i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}
  sh.addEventListener("keydown",keys);
  function esc(e){if(e.key==="Escape"&&openSheet===api&&!e.defaultPrevented){e.preventDefault();close();}}document.addEventListener("keydown",esc);
  function close(silent,nav){if(!sh.parentNode)return;document.removeEventListener("keydown",esc);sh.remove();veil.remove();openSheet=null;if(o.onClose&&!nav)o.onClose();if(!silent&&from&&from.focus)try{from.focus({preventScroll:true});}catch(e){}}
  var api={el:sh,body:body,close:close};openSheet=api;setTimeout(function(){var f=sh.querySelector(o.focus||"input,select,.sb button,.sb a");(f||head.querySelector("button")).focus({preventScroll:true});},30);return api;};
UI.closeSheet=function(nav){if(openSheet)openSheet.close(!!nav,!!nav);};

/* ---------- the bar ----------
   Build 108. The seal is a button of its own, the family's fidget button (src/seal3d.js), the same long slim key as Home's; the name
   beside it goes home. Every other key sits in her signature top bar, Carpe Diem's cluster, its fold key first: it lays the other keys
   away and brings them back, and Clavis remembers which (clavis_topbar). Her words (22 November 2026): "give Clavis my signature top
   bar with the same style, design and animation but remodeled to fit the Clavis app." */
UI.folded=function(){try{return localStorage.getItem("clavis_topbar")==="shut";}catch(e){return false;}};
UI.fold=function(shut,quiet){document.documentElement.setAttribute("data-topbar",shut?"shut":"open");
  if(!quiet)try{localStorage.setItem("clavis_topbar",shut?"shut":"open");}catch(e){}
  var f=$("bar-fold");if(!f)return;
  var tip=shut?T("Bring the top bar back","Rouvrir la barre","Montre bouton anlè yo"):T("Fold the top bar away","Replier la barre","Sere bouton anlè yo");
  f.textContent=shut?"\u2039":"\u203a";f.title=tip;f.setAttribute("aria-label",tip);f.setAttribute("aria-expanded",shut?"false":"true");};
UI.bar=function(){var b=$("bar");LV.clear(b);var mode=LV.S.mode,sk=LV.qs(".skip");if(sk)sk.textContent=T("Skip to the page","Aller au contenu","Ale nan paj la");
  var brand=h("a.brand",{href:"#/home","aria-label":T("Clavis, home","Clavis, accueil")},h("span",null,[h("b",{text:"Clavis"}),h("small",{text:LV.latinDate(new Date())+" \u00b7 v"+LV.VERSION})]));
  /* build 124: the Online key opens Status (src/status.js), as Ingenium's Status key does: the connection, the sign-in, the seal */
  var net=h("button.net",{id:"net",type:"button","data-on":LV.online()?"1":"0","aria-haspopup":"dialog","data-tip":T("Status: the connection, the sign-in and the seal","Statut : la connexion, la connexion au compte et le sceau","Estati: koneksyon an, koneksyon kont lan ak sele a"),
    on:{click:function(){if(LV.status)LV.status.open();}}},h("span",{text:LV.online()?T("Online","En ligne"):T("Offline","Hors ligne")}));
  try{var lk=window.__cvLock&&__cvLock.state();if(lk&&lk.on)net.setAttribute("data-lock","1");}catch(e){}
  var fold=UI.key("\u203a",function(){UI.fold(!UI.folded());},"small bar-fold",{id:"bar-fold"});  /* a Clavis key, in Clavis's colours */
  /* build 126. Her words (27 November 2026): "The Travel section and other latests additions have still not been added to the app ... please
     make it look more elegant and organised". The bar's keys stand in three groups, each with a little room and a fine line between them:
     the status; the rooms (the library, Fontes, Travel, now on the bar itself, and the history); and the app's own (Display, the Guide,
     About, the language). The rooms are named alike, with no stray glyph before one and not the others; Fontes keeps the family's mark. */
  var sep=function(){return h("i.cl-sep",{"aria-hidden":"true"});};
  var pills=h("div.cluster",null,[fold,h("div.cl-row",null,[net,sep(),
    UI.key(T("Library","Bibliothèque","Bibliyotèk"),function(){LV.go("library");},"small wide",{id:"bar-library"}),
    LV.fontes&&LV.fontes.key?LV.fontes.key("wide",{id:"bar-fontes"}):UI.key("Fontes",function(){LV.fontes&&LV.fontes.open();},"small wide",{id:"bar-fontes"}),
    UI.key(T("Travel","Voyages","Vwayaj"),function(){LV.go("travel");},"small wide",{id:"bar-travel","data-tip":T("Flights, trains and fares: compare, book with the airline, and see when fares are lowest","Vols, trains et tarifs : comparer, réserver auprès de la compagnie, et voir quand les tarifs sont les plus bas","Vòl, tren ak pri: konpare, rezève ak konpayi a, epi wè kilè pri yo pi ba")}),
    UI.key("Interpres",function(){LV.go("interpres");},"small wide",{id:"bar-interpres","data-tip":T("Translate words and sentences, from dictionaries and people, with no AI","Traduire mots et phrases, d’après les dictionnaires et les gens, sans IA","Tradui mo ak fraz, dapre diksyonè ak moun, san IA")}),
    UI.key(T("History","Historique"),function(){LV.go("history");},"small wide",{id:"bar-history"}),sep(),
    UI.key(T("Display","Affichage"),function(){UI.settings();},"small wide",{id:"bar-display"}),
    UI.key(T("Guide","Guide"),function(){LV.tour&&LV.tour.start();},"small wide",{id:"bar-guide"}),
    LV.studio&&LV.studio.allowed()?LV.studio.barKey():null,
    UI.key(T("About","À propos"),function(){UI.about();},"small wide",{id:"bar-about"}),
    UI.langPick("wide"),
    UI.key("☰ "+T("Menu","Menu"),function(){UI.menu();},"small menu-key",{id:"bar-menu"})])]);
  var sm=UI.seal("seal-mini");sm.id="bar-seal";sm.setAttribute("aria-label",T("Clavis: open the welcome door","Clavis : ouvrir la porte d’accueil","Clavis: louvri pòt akèy la"));
  sm.title=T("Open the welcome door","Ouvrir la porte d’accueil","Louvri pòt akèy la");
  /* build 109: her words, "I also want a way to bring back Clavis' Introduction door from the main page ... I want the 3D animated logo
     button on the app's top left corner to be clickable and fufill that function". The seal plays its flourish, then the door opens. */
  sm.addEventListener("click",function(){if(document.getElementById("door"))return;setTimeout(function(){UI.door(true);},LV.still()?0:620);});
  /* build 112: her words (26 November 2026), "The search bar already has the Everyday/Scholarly toggle on top of its text box but the same
     toggle buttons are duplicated on Clavis' header ... please remove the Everyday/Scholarly button toggle from Clavis' header and only leave
     the one that is on top of the search bar". The two index tabs stand on the search, on Home and on the results page (UI.modeTabs). */
  b.appendChild(h("div.brandrow",null,[sm,brand]));b.appendChild(h("div.spacer"));b.appendChild(pills);UI.fold(UI.folded(),true);if(LV.studio&&LV.studio.side)LV.studio.side(b);};
UI.menu=function(){var go=function(f){return function(){UI.closeSheet();f();};};
  /* build 137, her words (28 November 2026): "The language toggle is far too low on the menu panel, it looks hidden when it should be easily
     found"; "The menu panel looks really plain and ugly, it needs a redesign as well". The language is the first thing in the Menu now; then
     Display and settings, the one wide card; the rooms as tiles, two by two, each picture on its own soft stone; the Desk's four apps with
     their own coloured marks (Scriba among them, with the other apps, as she asked); and Clavis's own three keys in a row. Each tile lies on a
     fine edge and rises under the pointer, as the Menu's rows have done since build 128. */
  /* build 143, her words (28 November 2026): "the Menu panel still looks plain and basic and its buttons and cards violate a lot of my rules
     and set ways of working, I don't like bulky, long and wide buttons and cards and even the apps buttons are wider than needed, please
     redesign it and refine and elevate the look of the Menu panel to better reflect the app and have the Offline Project's sleek and refined
     display design and animated look and effect but customise it to reflect the Clavis app". The Offline Project's hall, in Clavis's
     colours: a narrower sheet with a fine champagne rim and the day in Latin capitals under its title, as the hall's cards carry theirs;
     the language a slim line; Display and settings one compact key; the rooms and Clavis's own as small raised tiles, three to a row, each
     a medallion (a champagne rim, a line drawn in Wisteria; Fontes keeps the family's mark and its blue) and its name alone, the line that
     says what it holds its pointer tip; the apps' stones closer about their names. The tiles rise into place one after another as the Menu
     opens; under the pointer a tile lifts, a sheen crosses its medallion and its drawing sways (Motion: Calm and Still keep it still). */
  var MI={display:'<path d="M4 7.5h9.5M17.5 7.5H20M4 16.5h3.5M11.5 16.5H20"/><circle cx="15.5" cy="7.5" r="2"/><circle cx="9.5" cy="16.5" r="2"/>',
    home:'<path d="M3.8 11.2 12 4.3l8.2 6.9"/><path d="M5.9 9.6V19.7h12.2V9.6"/><path d="M10.2 19.7v-5.2h3.6v5.2"/>',
    library:'<path d="M4.8 4.6h3.4v14.8H4.8z"/><path d="M9.7 4.6h3.4v14.8H9.7z"/><path d="m14.7 5.5 3.2-.8 3.4 14-3.2.8z"/><path d="M4.8 8.2h3.4M9.7 8.2h3.4"/>',
    fontes:null,
    travel:'<path d="M20.6 3.6 3.4 10.3l6.9 2.6 2.6 6.9z"/><path d="m10.3 12.9 10.3-9.3"/>',
    interpres:'<path d="M4.5 4.8h8.6a2 2 0 0 1 2 2v4.8a2 2 0 0 1-2 2H9.3l-3.1 2.8v-2.8H4.5a2 2 0 0 1-2-2V6.8a2 2 0 0 1 2-2z"/><path d="M17.6 9.2h1.9a2 2 0 0 1 2 2v4.6a2 2 0 0 1-2 2h-.9v2.8l-3-2.8h-2.6a2 2 0 0 1-2-1.9"/><path d="M6.6 8.4h4.6M6.6 10.6h3"/>',
    history:'<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M3.6 3.9v3.8h3.8"/><path d="M12 7.8V12l2.9 1.9"/>',
    guide:'<circle cx="12" cy="12" r="8.6"/><path d="m15.4 8.6-1.9 4.9-4.9 1.9 1.9-4.9z"/>',
    studio:'<path d="M12 3.2c2.9 2.2 4.3 4.6 4.3 7.2L12 19.6l-4.3-9.2c0-2.6 1.4-5 4.3-7.2z"/><path d="M12 11.2v8.4"/><circle cx="12" cy="10" r="1"/><path d="M8.5 20.8h7"/>',
    about:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><path d="M12 7.6v.2"/>'};
  function medal(k){var inner=k==="fontes"&&LV.fontes&&LV.fontes.SYMBOL?LV.fontes.SYMBOL.replace(/ width="14" height="14"/,""):MI[k]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+MI[k]+'</svg>':null;
    return inner?h("span.mn-ico.mn-medal"+(k==="fontes"?".mn-fontes":""),{"aria-hidden":"true",html:'<i class="mn-glyph">'+inner+'</i>'}):null;}
  function row(ico,name,line,f,id,cls){var k=String(id||"").replace(/^mn-/,"");var m=medal(k);
    return UI.key([m||h("span.mn-ico",{text:ico,"aria-hidden":"true"}),h("span.mn-t",null,[h("b",{text:name}),line?h("small",{text:line}):null])],go(f),"mn-row"+(cls?" "+cls:""),id?{id:id,"data-tip":line||null}:null);}
  /* build 137 (her words, 28 November): "give the apps buttons their original jewelled gemstone design and colours", and "The apps buttons
     are way too big on the Menu panel": the Desk's four apps as Magister's dock holds them in Carpe Diem, a row of small stones, each in its
     own colour and the exact size of its key there; Scriba with its nib and sound waves, as there (src/clavis.css). The line that told
     what each app does is its tip now. */
  var NIB='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f0dca6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5c2.9 2.2 4.3 4.6 4.3 7.2L13.5 20l-4.3-9.3c0-2.6 1.4-5 4.3-7.2z"/><path d="M13.5 11.6V20"/><circle cx="13.5" cy="10.4" r="1"/><path d="M6 9c-.8.9-1.2 1.9-1.2 3s.4 2.1 1.2 3"/><path d="M3.6 7.2C2.6 8.6 2 10.4 2 12s.6 3.4 1.6 4.8"/></svg>';
  function app(k,name,line,f,id){return UI.key([k==="scriba"?h("span.cv-nib",{"aria-hidden":"true",html:NIB}):null,h("b",{text:name})],go(f),"mn-app cv-gem cv-dock",
    {id:id,"data-gem":k==="slides"?"imago":k,"data-tip":line,"aria-label":name+": "+line});}
  function group(id,title,kids,cls){return h("div.mn-group",{"data-group":id},[h("div.eyebrow.mn-h",{text:title}),h("div."+(cls||"mn-grid"),null,kids.filter(Boolean))]);}
  var lang=h("div.mn-lang",{id:"mn-lang"},[h("span.mn-lang-l",null,[h("span.mn-globe",{"aria-hidden":"true",html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/></svg>'}),
    h("span",{text:T("Language","Langue","Lang")})]),UI.seg(LV.LANGS,LV.lang(),function(v){UI.closeSheet();UI.setLang(v);},T("Language","Langue","Lang"))]);
  var list=h("div.mn",null,[lang,
    row("🎛",T("Display and settings","Affichage et réglages","Afichaj ak reglaj"),T("Day and night, the bar, the text, every setting","Jour et nuit, la barre, le texte, chaque réglage","Jou ak lannwit, ba a, tèks la, chak reglaj"),function(){UI.settings();},"mn-display","mn-wide"),
    group("rooms",T("Rooms","Salles","Sal yo"),[
      row("🏠",T("Home","Accueil","Akèy"),T("The search and your folders","La recherche et vos dossiers","Rechèch la ak dosye ou yo"),function(){LV.go("home");},"mn-home"),
      row("📚",T("Your library","Votre bibliothèque","Bibliyotèk ou"),T("Everything kept on this device","Tout ce qui est gardé sur cet appareil","Tout sa ki kenbe sou aparèy sa a"),function(){LV.go("library");},"mn-library"),
      row("⛲",T("Fontes","Fontes","Fontes"),T("The well of sources: cite, sort and export","Le puits des sources : citer, trier, exporter","Pi sous yo: site, klase, ekspòte"),function(){LV.fontes&&LV.fontes.open();},"mn-fontes"),
      row("✈️",T("Travel","Voyages","Vwayaj"),T("Flights, trains and fares","Vols, trains et tarifs","Vòl, tren ak pri"),function(){LV.go("travel");},"mn-travel"),
      /* build 142: Interpres, the translator (src/interpres.js) */
      row("🗣️","Interpres",T("Translate words and sentences, from dictionaries and people","Traduire mots et phrases, d’après les dictionnaires et les gens","Tradui mo ak fraz, dapre diksyonè ak moun"),function(){LV.go("interpres");},"mn-interpres"),
      row("🕘",T("History","Historique","Istwa"),T("Every search and page, in order","Chaque recherche et chaque page, dans l’ordre","Chak rechèch ak chak paj, nan lòd"),function(){LV.go("history");},"mn-history")]),
    /* build 130: the Desk's apps, whole (src/desk.js), named with no emoji beside them (her word); build 137: each with its own coloured mark */
    group("apps",T("Apps","Apps","Aplikasyon"),[
      app("tabula","Tabula",LV.desk.line("tabula"),function(){LV.desk.open("tabula");},"mn-tabula"),
      app("abacus","Abacus",LV.desk.line("abacus"),function(){LV.desk.open("abacus");},"mn-abacus"),
      app("slides","Imago",LV.desk.line("slides"),function(){LV.desk.open("slides");},"mn-imago"),
      app("scriba","Scriba",LV.desk.line("scriba"),function(){LV.desk.open("scriba");},"mn-scriba")],"mn-dock"),
    group("clavis","Clavis",[
      row("🧭",T("Guided tour","Visite guidée","Vizit gide"),T("A short walk through Clavis","Une courte promenade dans Clavis","Yon ti pwomnad nan Clavis"),function(){LV.tour&&LV.tour.start();},"mn-guide"),
      /* build 131: the Author Studio, before About as in Ingenium's bar (src/studio.js); an edition carries none */
      LV.studio&&LV.studio.allowed()?row("🖋️",T("Author Studio","Atelier de l’auteur","Atelye otè a"),T("Troubleshoot, words, names, the Menu, the look and your own additions","Dépannage, mots, noms, le Menu, l’apparence et vos propres ajouts","Depanaj, mo, non, Meni an, aparans lan ak pwòp ajou pa w"),function(){LV.studio.open();},"mn-studio"):null,
      row("ℹ️",T("About Clavis","À propos de Clavis","Apropo Clavis"),T("Who made it, and its build","Qui l’a fait, et sa version","Ki moun ki fè l, ak vèsyon li"),function(){UI.about();},"mn-about")])]);
  if(LV.studio&&LV.studio.side)LV.studio.side(list,go);
  /* the day, in the Latin capitals the bar and the family's cards carry (XXVIII · NOVEMBRIS · MMXXVI), under the Menu's title */
  list.insertBefore(h("div.mn-motto",{"aria-hidden":"true",text:"Clavis · "+LV.latinDate()}),list.firstChild);
  var n=0;[].forEach.call(list.querySelectorAll(".mn-lang,.key.mn-row,.key.mn-app,.mn-h"),function(e){e.style.setProperty("--i",String(n++));});
  var s=UI.sheet({title:T("Menu","Menu","Meni"),body:list});if(s&&s.el)s.el.classList.add("mn-sheet");};
/* the language: English, Français or Kreyòl, the same choice in the bar, the menu and Display */
UI.setLang=function(l){LV.set("lang",l);UI.bar();UI.render();};
UI.langPick=function(cls){var s=h("select.langsel"+(cls?"."+cls:""),{id:"bar-lang","aria-label":T("Language","Langue"),title:T("Language","Langue"),
  on:{change:function(){UI.setLang(s.value);}}},LV.LANGS.map(function(o){return h("option",{value:o[0],selected:LV.lang()===o[0],text:o[1]});}));return s;};
UI.setMode=function(m){LV.set("mode",m);LV.qsa(".mode .key").forEach(function(k){k.setAttribute("aria-pressed",k.id==="mode-"+m?"true":"false");});
  var r=LV.route();if(r.path==="search"&&r.p.q)LV.go("search",{q:r.p.q,m:m,t:Q().TABS[m][0].id});else LV.go("home");};
UI.net=function(){var n=$("net");if(!n)return;var on=LV.online();n.setAttribute("data-on",on?"1":"0");n.firstChild.textContent=on?T("Online","En ligne"):T("Offline","Hors ligne");};
function Q(){return LV.search;}

/* ---------- the search box ---------- */
UI.form=function(q,o){o=o||{};var mode=LV.S.mode;
  var input=h("input",{type:"search",name:"q",id:o.id||"q",value:q||"",autocomplete:"off",spellcheck:"true",enterkeyhint:"search","aria-label":T("Search","Rechercher"),
    placeholder:mode==="scholarly"?T("Search articles, books and authors…","Cherchez des articles, des livres, des auteurs…"):mode==="browse"?T("Search the whole web, or type an address…","Cherchez dans tout le web, ou tapez une adresse…","Chèche nan tout entènèt la, oswa tape yon adrès…"):T("Search the web, or what you keep…","Cherchez sur le web, ou dans ce que vous gardez…")});
  var clearK=h("button.clear",{type:"button","aria-label":T("Clear","Effacer"),hidden:!q,on:{click:function(){input.value="";clearK.hidden=true;input.focus();}}},"×");
  var glass=h("span.glass",{"aria-hidden":"true",html:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>'});
  var go=h("button.key.primary",{type:"submit"},T("Search","Chercher"));
  var box=h("div.qbox",null,[glass,input,clearK,go]),sug=h("ul.suggest",{role:"listbox",id:"sug",hidden:true});
  var f=h("form.qform",{role:"search",on:{submit:function(e){e.preventDefault();sug.hidden=true;UI.submit(input.value,o.tab);}}},[box,sug]);
  input.setAttribute("aria-controls","sug");input.setAttribute("aria-autocomplete","list");
  /* suggestions come first from what is already on this device: your earlier searches and your library's titles. Build 143's gap with
     Google: Google suggests as you type from the web; Clavis does too if you choose it (Display, Search: "Suggestions as you type"),
     from Wikipedia's titles only, and then each letter you type is sent to Wikipedia; by default nothing leaves the device. */
  var pick=-1,opts=[];
  function drawSug(out){opts=out;pick=-1;LV.clear(sug);if(!out.length||document.activeElement!==input){sug.hidden=true;return;}
    out.forEach(function(s,i){sug.appendChild(h("li",{role:"option",id:"sug-"+i,"aria-selected":"false","data-from":s.from||"",on:{mousedown:function(e){e.preventDefault();input.value=s.t;sug.hidden=true;UI.submit(s.t,o.tab);}}},[s.t,h("small",{text:s.k})]));});
    sug.hidden=false;}
  input.addEventListener("input",LV.debounce(function(){clearK.hidden=!input.value;var raw=input.value.trim(),v=LV.fold(raw);if(v.length<2){sug.hidden=true;return;}
    LV.hist.all().then(function(hs){var seen={},out=[];hs.forEach(function(e){if(e.kind==="q"&&e.q&&LV.fold(e.q).indexOf(v)===0&&!seen[LV.fold(e.q)]&&out.length<5){seen[LV.fold(e.q)]=1;out.push({t:e.q,k:T("searched before","déjà cherché")});}});
      LV.lib.items.forEach(function(it){if(out.length<8&&it.title&&LV.fold(it.title).indexOf(v)>=0&&!seen[LV.fold(it.title)]){seen[LV.fold(it.title)]=1;out.push({t:it.title,k:T("in your library","dans votre bibliothèque")});}});
      drawSug(out);
      if(LV.S.suggestWeb!=="wiki"||!LV.online()||out.length>=8)return;
      LV.fetch("https://"+LV.wikiLang()+".wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&namespace=0&limit=6&search="+encodeURIComponent(raw),{name:"Wikipedia",timeout:4000}).then(function(d){
        if(input.value.trim()!==raw)return;var more=out.slice();((d&&d[1])||[]).forEach(function(t){if(more.length<10&&!seen[LV.fold(t)]){seen[LV.fold(t)]=1;more.push({t:t,k:"Wikipedia",from:"wiki"});}});
        if(more.length>out.length)drawSug(more);},function(){});});},120));
  input.addEventListener("keydown",function(e){if(sug.hidden)return;var lis=LV.qsa("li",sug);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();pick=(pick+(e.key==="ArrowDown"?1:-1)+lis.length+1)%(lis.length+1)-0;if(pick===lis.length)pick=-1;
      lis.forEach(function(l,i){l.setAttribute("aria-selected",i===pick?"true":"false");});input.setAttribute("aria-activedescendant",pick>=0?"sug-"+pick:"");if(pick>=0)input.value=opts[pick].t;}
    else if(e.key==="Escape"){sug.hidden=true;}});
  input.addEventListener("blur",function(){setTimeout(function(){sug.hidden=true;},150);});
  return f;};
/* build 146: in Browse, an address opens the page itself (in Clavis's own browser), as a browser's address bar does */
UI.asAddress=function(q){q=String(q||"").trim();if(!q||/\s/.test(q))return "";if(/^https?:\/\/\S+$/i.test(q))return q;
  if(/^(localhost|[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24})(:\d{2,5})?([\/?#]\S*)?$/i.test(q)&&!/^\d+(\.\d+)*$/.test(q))return (/^localhost/i.test(q)?"http://":"https://")+q;return "";};
UI.submit=function(q,tab){q=String(q||"").trim();if(!q)return;var mode=LV.S.mode,r=LV.route();
  if(mode==="browse"&&!tab){var addr=UI.asAddress(q);if(addr){LV.hist.add({kind:"open",title:addr,url:addr});LV.openUrl(addr);return;}}
  var t=tab||(r.path==="search"&&r.p.m===mode&&r.p.t?r.p.t:null);if(t==="library"&&!tab)t=null;
  var p={q:q,m:mode,t:t||Q().TABS[mode][0].id,p:1};if(mode==="scholarly"&&r.path==="search")["from","to","sort","oa","peer","type"].forEach(function(k){if(r.p[k])p[k]=r.p[k];});
  if(LV.support)LV.support.searched(q,mode);LV.hist.add({kind:"q",q:q,mode:mode,tab:p.t});LV.go("search",p);};

/* ---------- the door: the first card, as Inkwell's ---------- */
UI.door=function(force){if(!force&&(!LV.S.door||sessionStorage.getItem("lv_door")))return;try{sessionStorage.setItem("lv_door","1");}catch(e){}
  var d=h("div.door",{id:"door",role:"dialog","aria-modal":"true","aria-labelledby":"door-title"});
  function shut(then){d.remove();document.removeEventListener("keydown",esc,true);if(then)then();else{var q=$("q");if(q)q.focus();}}
  function esc(e){if(e.key==="Escape"){e.preventDefault();shut();}}
  var straight=h("input",{type:"checkbox",checked:!LV.S.door,on:{change:function(){LV.set("door",!straight.checked);}}});
  /* build 134, her words (27 November 2026): "Why are there TWO auto buttons on the Introduction door and why does the original one still add
     the tan shading??? I told you that I wanted it GONE! I also want the black "auto" button removed as well. I want the original button to
     stay and for you to actually fix it". The door has its three keys again, as before build 126: Day, the original ◖ and Night; ◖ is Auto
     now, and follows this device (Wisteria by day, Aubergine by night); the tan Dusk it used to give is gone from Clavis. */
  var dress=UI.seg([["day","☀"],["auto","◖"],["night","☾"]],LV.S.dressHold||LV.S.dress==="dusk"?"auto":LV.S.dress,function(v){LV.set("dress",v);},T("Day, Auto or Night","Jour, Auto ou Nuit","Jou, Oto oswa Lannwit"));
  dress.classList.add("dress3");LV.qsa(".key",dress).forEach(function(k,i){var l=[T("Day","Jour","Jou"),T("Auto: follows this device’s day and night","Auto : suit le jour et la nuit de cet appareil","Oto: swiv jou ak lannwit aparèy sa a"),T("Night","Nuit","Lannwit")][i];k.setAttribute("aria-label",l);k.setAttribute("data-tip",l);k.classList.add("icon");});
  var card=h("div.door-card",null,[dress,UI.seal("seal-big"),h("h1",{id:"door-title",tabindex:"-1",text:"Clavis"}),h("div.strap",null,h("span",{text:T("An offline search engine","Un moteur de recherche hors ligne")})),
    h("p.say",{text:T("Clavis is a key to what you are looking for: the open web and the scholarly record when you are online, and everything you have kept when you are not. No AI writes your answers, no advertiser sees your questions, and what you keep stays on this device.",
      "Clavis est une clé pour ce que vous cherchez : le web ouvert et les travaux savants quand vous êtes en ligne, et tout ce que vous avez gardé quand vous ne l’êtes pas. Aucune IA n’écrit vos réponses, aucun annonceur ne voit vos questions, et ce que vous gardez reste sur cet appareil.")}),
    h("p.door-tour",null,[T("New here? ","Nouveau ici ? "),h("a",{href:"#",on:{click:function(e){e.preventDefault();shut(function(){LV.tour&&LV.tour.start();});}},style:{"font-weight":"650"}},T("Take the guided tour","Faire la visite guidée"))]),
    h("div.acts",null,[UI.key(T("Open the search","Ouvrir la recherche"),function(){LV.set("mode","everyday");UI.bar();shut();if(LV.route().path!=="home")LV.go("home");else UI.render();},"primary",{id:"door-open"}),
      UI.key(T("Scholarly search","Recherche savante"),function(){LV.set("mode","scholarly");UI.bar();shut();LV.go("home");UI.render();},"",{id:"door-scholar"})]),
    h("label.switch",null,[straight,h("span.track",{"aria-hidden":"true"}),T("Open straight to the search from now on","Ouvrir directement la recherche désormais")]),
    h("hr.rule"),h("div.sign",{text:T("Designed and built by ","Conçu et réalisé par ")+LV.AUTHOR}),h("div.copy",{text:"© "+LV.YEAR+" "+LV.AUTHOR+T(". All rights reserved.",". Tous droits réservés.")})]);
  d.appendChild(card);document.body.appendChild(d);document.addEventListener("keydown",esc,true);setTimeout(function(){var t=$("door-title");if(t)t.focus({preventScroll:true});},50);};

/* ---------- the router's rooms ---------- */
UI.render=function(){var r=LV.route(),m=$("main"),g=++UI.gen;UI.closeSheet(true);
  if(r.p.m&&r.p.m!==LV.S.mode&&(r.p.m==="everyday"||r.p.m==="scholarly"||r.p.m==="browse")){LV.S.mode=r.p.m;LV.save();UI.bar();}
  LV.clear(m);document.title="Clavis";
  var view={home:UI.home,search:UI.results,read:UI.reader,paper:UI.paper,author:UI.author,library:UI.library,history:UI.history,travel:UI.travel,interpres:UI.interpres,mine:UI.mine}[r.path]||UI.home;
  try{view(m,r.p,g);}catch(e){console.error(e);if(LV.err)LV.err(e,"page "+r.path);m.appendChild(h("div.view",null,UI.oops(e)));}
  if(r.path!=="home")UI.crumbs(m,r);
  LV.emit("rendered",r);};
/* build 134, her words (27 November 2026): "There is no way to go back from the Clavis Travel page, once I am on that page I can’t go back to the
   Home page or anywhere else on the Clavis app ... there is no path back for any of the pages". Every page but Home now begins with its way
   back: ‹ Back (to where she was, inside Clavis; Home when there is nowhere before), then Home, then where she is. The Menu holds Home too. */
UI.back=function(){if((LV.navDepth||0)>0)history.back();else LV.go("home");};
/* the Mac app has no browser's Back: its mouse's back button and Cmd+[ go back too (Windows's web view does both by itself) */
(function(){var mac=/Mac/i.test(String(navigator.platform||"")+" "+navigator.userAgent);if(!mac)return;
  window.addEventListener("mouseup",function(e){if(LV.shell()!=="desktop")return;if(e.button===3){e.preventDefault();UI.back();}else if(e.button===4){e.preventDefault();history.forward();}});
  window.addEventListener("keydown",function(e){if(LV.shell()!=="desktop"||e.defaultPrevented||!e.metaKey)return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
    if(e.key==="["){e.preventDefault();UI.back();}else if(e.key==="]"){e.preventDefault();history.forward();}});})();
UI.crumbs=function(m,r){var v=m.querySelector(".view");if(!v)return;
  var here={search:T("Results","Résultats","Rezilta"),read:T("Reading","Lecture","Lekti"),paper:T("A paper","Un article","Yon atik"),author:T("An author","Un auteur","Yon otè"),
    library:T("Your library","Votre bibliothèque","Bibliyotèk ou"),history:T("History","Historique","Istwa"),travel:T("Travel","Voyages","Vwayaj"),interpres:"Interpres",
    mine:LV.studio&&LV.studio.pageName?LV.studio.pageName(r.p.p):""}[r.path]||"";
  var nav=h("nav.crumbs",{id:"crumbs","aria-label":T("Where you are","Où vous êtes","Kote ou ye")},[
    UI.key(T("‹ Back","‹ Retour","‹ Retounen"),UI.back,"tiny crumb-back",{id:"crumb-back","data-tip":T("Back to where you were","Retour où vous étiez","Retounen kote ou te ye")}),
    h("a.crumb-home",{href:"#/home",id:"crumb-home","data-tip":T("Home: the search and your folders","Accueil : la recherche et vos dossiers","Akèy: rechèch la ak dosye ou yo"),text:T("Home","Accueil","Akèy")}),
    here?h("span.crumb-sep",{"aria-hidden":"true",text:"›"}):null,here?h("span.crumb-here",{"aria-current":"page",text:here}):null]);
  v.insertBefore(nav,v.firstChild);};
UI.oops=function(e){return h("div.empty",null,[h("p.big",{text:T("Something did not open.","Quelque chose ne s’est pas ouvert.")}),h("p",{text:String(e&&e.message||e)}),UI.key(T("Back to the search","Retour à la recherche"),function(){LV.go("home");})]);};
UI.stale=function(g){return g!==UI.gen;};

/* ---------- the two index tabs (Everyday, Scholarly) that stand on the search, on Home and on the results page ---------- */
UI.modeTabs=function(mode){return h("div.dtabs",{role:"group","aria-label":T("Kind of search","Type de recherche")},[["everyday",T("Everyday","Au quotidien"),"I",
      T("Everyday: the open web, encyclopaedias, pictures, books, places and news","Au quotidien : le web, les encyclopédies, les images, les livres, les lieux et l’actualité","Chak jou: entènèt la, ansiklopedi, foto, liv, kote ak nouvèl")],
    ["scholarly",T("Scholarly","Savant"),"II",T("Scholarly: papers, books and theses from the scholarly record, vetted and citable","Savant : articles, livres et thèses de la recherche, vérifiés et citables","Akademik: atik, liv ak tèz rechèch yo, verifye epi ou ka site yo")],
    /* build 146, her words (29 November 2026): "The current layout's only change should be an added button next to everyday and scholarly buttons
       for browsing" */
    ["browse",T("Browse","Naviguer","Navige"),"III",T("Browse: the whole web, ten results at a time, or type an address to open the page","Naviguer : tout le web, dix résultats à la fois, ou tapez une adresse pour ouvrir la page","Navige: tout entènèt la, dis rezilta alafwa, oswa tape yon adrès pou louvri paj la")]].map(function(x){
    return h("button.dtab",{type:"button",id:"dtab-"+x[0],"aria-pressed":mode===x[0]?"true":"false","data-tip":x[3],on:{click:function(){if(LV.S.mode===x[0])return;UI.setMode(x[0]);if(LV.route().path==="home")UI.render();}}},[h("span.ix",{"aria-hidden":"true",text:x[2]}),x[1]]);}));};

/* ---------- home ---------- */
/* build 109: her words (22 November 2026), "Clavis does not need to mimick Google and have an oversized logo and Title directly above the
   search bar area. I want for Clavis to be original and have its own elegant and inspired design". The seal stays in the bar, where it
   opens the welcome door; Home is a reading room's desk: the date in Latin capitals, one question, and the search set into a drawer front
   with two index tabs, the way a library's card catalogue was its search engine; below it, the catalogue's own cards. */
UI.home=function(m){var mode=LV.S.mode,v=h("div.view.home.h109");m.appendChild(v);
  /* build 112: her words, "The Latin date is repeated twice ... remove the Latin date from the top of the search bar and only keep the live
     Latin date at the top of the header". */
  v.appendChild(h("h1.hq",{text:mode==="scholarly"?T("What does the scholarship say?","Que dit la recherche ?","Kisa rechèch yo di?"):T("What are you looking for?","Que cherchez-vous ?","Kisa w ap chèche?")}));
  var tabs=UI.modeTabs(mode);
  var front=h("div.dfront",null,[h("span.plate",{"aria-hidden":"true",text:T("A to Z","A à Z","A rive Z")}),UI.form("",{id:"q"}),
    h("p.qhint",{text:LV.online()?T("Press / to search from anywhere. Nothing you keep leaves this device.","Appuyez sur / pour chercher de partout. Rien de ce que vous gardez ne quitte cet appareil.")
      :T("No connection: Clavis searches what this device keeps.","Pas de connexion : Clavis cherche dans ce que cet appareil garde.")})]);
  v.appendChild(h("div.drawer",null,[tabs,front]));
  /* build 111: the catalogue's cards as before, deepened (her words, 22 November 2026: "I prefer the way they looked before but with the 3D
     look deepened and the animations added ... with the buttons worked into the folders in the design"): two more cards stand behind each
     one and fan out under the pointer as the card rises and leans; its keys are brass label plates set into its foot */
  function card(tab,kids,attrs){return h("div.icard.deep",attrs||null,[h("span.ic-back.b2",{"aria-hidden":"true"}),h("span.ic-back.b1",{"aria-hidden":"true"}),
    h("div.ic-face",null,[h("span.itab",{text:tab}),h("div.rl")].concat(kids))]);}
  /* build 112: her order (26 November 2026), "The 'Pick up where you left off' folder should be placed first ... please arrange the other two
     in the best placement for them that makes sense on how the app will be navigated and used by users on the day to day". A working day
     reads from left to right: pick up what you were doing, then what is on your desk (or waiting for you), then what is kept for good. */
  var kept=LV.lib.items.length,cat=h("div.catalogue");v.appendChild(cat);
  var lastCard=card(T("Pick up where you left off","Reprendre où vous en étiez"),[h("p.say",{text:T("Your recent searches appear here (History can be paused in Display).","Vos recherches récentes apparaissent ici (l’historique peut être mis en pause dans Affichage).")})],{id:"home-last"});
  cat.appendChild(lastCard);
  var later=LV.later.list.slice(0,4);
  /* build 126: a folder that is only a list (what waits for you, the searches to pick up) writes it from the top of its ruled lines, under
     its title, never at its foot (her words, 27 November 2026: "Why is the first search card on the 'Waiting for you' card start at the bottom?
     It looks off") */
  if(later.length)cat.appendChild((function(c){c.classList.add("ic-list");return c;})(card(T("Waiting for you","Ce qui vous attend"),[h("div.acts",null,later.map(function(l){
      return UI.key((l.url?"🔖 ":"🔎 ")+(l.q||l.title||l.url),function(){if(l.q){LV.later.remove(l.id);UI.submit(l.q);}else window.open(l.url,"_blank","noopener");},"small",
        {"data-tip":l.q?T("Search it now","Le chercher maintenant","Chèche l kounye a"):T("Open the page you kept for later","Ouvrir la page gardée pour plus tard","Louvri paj ou te kenbe pou pita")});}))])));
  else cat.appendChild(card(T("On your desk","Sur votre bureau","Sou biwo ou"),[h("p.say",{text:T("Your sources, your notes and the trail of what you have searched.","Vos sources, vos notes et la trace de ce que vous avez cherché.","Sous ou yo, nòt ou yo ak tras sa w te chèche.")}),
    h("div.acts",null,[(LV.fontes&&LV.fontes.key?LV.fontes.key("",{id:"home-fontes"}):UI.key("Fontes",function(){LV.fontes&&LV.fontes.open();},"small")),
      UI.key(T("History","Historique"),function(){LV.go("history");},"small",{"data-tip":T("Every search and page, in order","Chaque recherche et chaque page, dans l’ordre","Chak rechèch ak chak paj, nan lòd")}),
      UI.key(T("✈️ Travel","✈️ Voyages","✈️ Vwayaj"),function(){LV.go("travel");},"small",{id:"home-travel","data-tip":T("Flights, trains and fares: compare, book with the airline, and see when fares are lowest","Vols, trains et tarifs : comparer, réserver auprès de la compagnie et voir quand les tarifs sont les plus bas","Vòl, tren ak pri: konpare, rezève ak konpayi a epi wè ki lè pri yo pi ba")}),
      /* build 143, her words (28 November 2026): "The Interpres button is out of format and badly placed on the "Kept on this device"
         folder": it is one of the desk's ruled lines now, after Travel, as Fontes, History and Travel are */
      UI.key(T("🗣️ Interpres","🗣️ Interpres","🗣️ Interpres"),function(){LV.go("interpres");},"small",{id:"home-interpres","data-tip":T("Translate words and sentences, from dictionaries and people, with no AI","Traduire mots et phrases, d’après les dictionnaires et les gens, sans IA","Tradui mo ak fraz, dapre diksyonè ak moun, san IA")})])]));
  cat.appendChild(card(T("Kept on this device","Gardé sur cet appareil"),[h("div.big",{text:LV.num(kept)}),
    h("p.say",{text:kept?T("pages, papers, books and files you can search with no connection","pages, articles, livres et fichiers à chercher sans connexion"):T("Press Keep on any result and it stays here, searchable offline.","Appuyez sur Garder sur un résultat et il reste ici, cherchable hors ligne.")}),
    h("div.acts",null,[UI.key(T("Open the library","Ouvrir la bibliothèque"),function(){LV.go("library");},"small",{"data-tip":T("Everything kept on this device","Tout ce qui est gardé sur cet appareil","Tout sa ki kenbe sou aparèy sa a")}),
      UI.key(T("Take a topic offline","Emporter un sujet hors ligne"),function(){UI.takeOffline();},"small gold",{"data-tip":T("Keep the first encyclopaedia articles on a subject, to read with no connection","Garder les premiers articles d’encyclopédie sur un sujet, à lire sans connexion","Kenbe premye atik ansiklopedi sou yon sijè, pou li san koneksyon")})])]));
  /* the recent searches are written on the folder's own ruled lines, as the other two folders' keys are (build 112: they had been added
     beneath the folder, outside its face; her words, "it needs to be on the Folder the same way the other ones ... as embedded buttons") */
  /* each drawing of Home writes onto its own folder only (two drawings close together had both written onto the newer one) */
  LV.hist.all().then(function(hs){var c=lastCard;if(!c||!c.isConnected||LV.qs(".ic-face .acts",c))return;var face=LV.qs(".ic-face",c)||c,qs=[],seen={};hs.forEach(function(e){if(e.kind==="q"&&!seen[e.q]&&qs.length<5){seen[e.q]=1;qs.push(e);}});if(!qs.length)return;
    var say=LV.qs("p.say",face);if(say)say.remove();c.classList.add("ic-list");
    face.appendChild(h("div.acts",null,qs.map(function(e){return UI.key((e.mode==="scholarly"?"🎓 ":"")+e.q,function(){LV.set("mode",e.mode||"everyday");UI.bar();UI.submit(e.q);},"small",
      {"data-tip":(e.mode==="scholarly"?T("Search the scholarly record again for this","Chercher à nouveau ceci dans la recherche savante","Chèche sa ankò nan rechèch akademik"):T("Search for this again","Chercher ceci à nouveau","Chèche sa ankò"))});})));});
  LV.qsa(".icard",v).forEach(UI.lean);
  /* build 136: each folder has a name of its own (the Author Studio's Additions, Hidden, can set one aside) */
  LV.qsa(".catalogue > .icard",v).forEach(function(c,i){var n=["recent","desk","kept"][i];if(n)c.setAttribute("data-card",n);});
  setTimeout(function(){var q=$("q");if(q&&!document.getElementById("door")&&window.matchMedia("(min-width:721px)").matches)q.focus({preventScroll:true});},60);};

/* ---------- results ---------- */
UI.results=function(m,p,g){var mode=p.m==="scholarly"||p.m==="browse"?p.m:"everyday",q=p.q||"",tab=LV.search.tab(mode,p.t),page=Math.max(1,+p.p||1);
  if(!q){LV.go("home",null,true);return;}document.title=q+" · Clavis";
  var v=h("div.view"),head=h("div.rhead");m.appendChild(v);v.appendChild(head);
  /* build 112: Everyday and Scholarly stand on the results page's search as on Home's (the header no longer carries them) */
  head.appendChild(h("div.rdrawer",null,[UI.modeTabs(mode),UI.form(q,{id:"q"})]));
  if(LV.support)head.appendChild(LV.support.intentLine(q));
  /* the tabs: the ones chosen in Display, the one in use, and More for the rest */
  var tabs=h("div.tabs",{role:"tablist","aria-label":T("Kinds of result","Types de résultat")}),all=LV.search.TABS[mode],shown=mode==="everyday"?all.filter(function(t){return LV.S.tabs.indexOf(t.id)>=0||t.id===tab.id||t.id==="library";}):all;
  shown.forEach(function(t){var a=h("button.tab",{role:"tab",type:"button","aria-selected":t.id===tab.id?"true":"false",id:"tab-"+t.id,on:{click:function(){var np=Object.assign({},p,{t:t.id,p:1});LV.go("search",np);}}},[h("span",{"aria-hidden":"true",text:t.ico}),T(t.name[0],t.name[1])]);tabs.appendChild(a);});
  var rest=all.filter(function(t){return shown.indexOf(t)<0;});
  if(rest.length){var sel=h("select.field",{"aria-label":T("More kinds of result","Plus de types de résultat"),style:{width:"auto"},
    on:{change:function(){if(sel.value)LV.go("search",Object.assign({},p,{t:sel.value,p:1}));}}},[h("option",{value:"",text:T("More…","Plus…")})].concat(rest.map(function(t){return h("option",{value:t.id,text:t.ico+" "+T(t.name[0],t.name[1])});})));tabs.appendChild(sel);}
  head.appendChild(tabs);
  if(mode==="scholarly"&&tab.scholar)head.appendChild(UI.filters(p));
  var wrap=h("div.rwrap"),main=h("div.rmain",{id:"results","aria-live":"polite","aria-busy":"true"}),side=h("aside",{id:"side","aria-label":T("About this search","À propos de cette recherche")});
  wrap.appendChild(main);wrap.appendChild(side);v.appendChild(wrap);
  if(tab.layout==="images"||tab.layout==="videos"||tab.layout==="places"||tab.layout==="library"||tab.layout==="authors"||mode==="scholarly")wrap.classList.add("single");
  LV.hist&&LV.support&&LV.support.inSearch();
  if(tab.layout==="library")return UI.libResults(main,q,tab,page,g);
  if(tab.layout==="authors")return UI.authorResults(main,q,page,g);
  var f={};if(mode==="scholarly"){["from","to","sort","type","lang"].forEach(function(k){if(p[k])f[k]=p[k];});if(p.oa)f.oa=true;if(p.peer)f.peer=true;}
  /* build 144: the news by when, as Google's tools give it: any time, the past day, the past week, the past month */
  if(mode!=="scholarly"&&tab.id==="news"){if(/^[dwm]$/.test(p.when||""))f.when=p.when;
    head.appendChild(h("div.when",{id:"news-when"},[h("span.small.muted",{text:T("When","Quand","Kilè")}),UI.seg([["",T("Any time","N’importe quand","Nenpòt ki lè")],["d",T("Past day","Dernières 24 heures","Dènye 24 èdtan")],["w",T("Past week","Semaine passée","Semèn pase")],["m",T("Past month","Mois passé","Mwa pase")]],
      f.when||"",function(v){LV.go("search",Object.assign({},p,{when:v,p:1}));},T("When","Quand","Kilè"))]));}
  var st=LV.search.stream(mode,tab.id,q,f),chips=h("div.srcline",{"aria-label":T("Sources asked","Sources interrogées")}),stat=h("div.rstat");
  main.appendChild(stat);main.appendChild(chips);var answerSlot=h("div"),libSlot=h("div"),list=h("div",{id:"rlist"});main.appendChild(answerSlot);main.appendChild(libSlot);main.appendChild(list);
  function drawChips(){LV.clear(chips);st.srcs.forEach(function(s){var x=st.status[s]||{};var lab=LV.search.srcName(s)+(x.state==="ok"||x.state==="kept"?" "+x.n:"");
    chips.appendChild(h("span.srcchip",{"data-s":x.state==="idle"?"wait":x.state,title:x.state==="err"?x.err:x.state==="kept"?T("Kept answer from ","Réponse gardée de ")+UI.ago(x.at):""},lab));});}
  drawChips();if(!st.srcs.length)chips.appendChild(h("span.srcchip",{"data-s":"none"},T("Every source for this tab is switched off in Display.","Toutes les sources de cet onglet sont désactivées dans Affichage.")));
  /* the answers worked out on this device come first, and the panel beside */
  /* build 116: a search that asks for the weather shows the weather first (src/weather.js) */
  var wx=page===1&&mode!=="scholarly"&&(tab.id==="all"||tab.id==="web")&&LV.weather&&LV.weather.show(answerSlot,q,g);
  /* build 117: a search for a trip offers the Travel room with the trip filled in (src/travel.js) */
  var tvc=!wx&&page===1&&mode!=="scholarly"&&(tab.id==="all"||tab.id==="web")&&LV.travel&&LV.travel.card(q);if(tvc)answerSlot.appendChild(tvc);
  /* build 146: Browse says, once, how to reach the whole web if neither Brave Search nor her SearXNG is connected yet */
  if(mode==="browse"&&tab.web&&page===1&&!LV.search.wholeWeb().length)answerSlot.appendChild(h("div.cv-ww",{id:"ww-hint"},[h("span",{text:T("For results on the scale of Google and DuckDuckGo, connect Brave Search (your own key) or your own SearXNG; until then Browse asks the open indexes below.","Pour des résultats à l’échelle de Google et de DuckDuckGo, connectez Brave Search (votre propre clé) ou votre propre SearXNG ; d’ici là, Naviguer interroge les index ouverts ci-dessous.","Pou rezilta menm gwosè ak Google ak DuckDuckGo, konekte Brave Search (pwòp kle pa w) oswa pwòp SearXNG pa w; jiskaske sa fèt, Navige mande endèks ouvè ki anba yo.")}),
    UI.key(T("Connect…","Connecter…","Konekte…"),function(){UI.settings("search");},"tiny",{id:"ww-connect"})]));
  if(!wx&&page===1&&tab.layout!=="dictionary")LV.answers.detect(q,tab.id).then(function(a){if(a&&!UI.stale(g))answerSlot.appendChild(UI.answer(a));});
  if(tab.layout==="dictionary")UI.dictionary(answerSlot,q,g);
  if(page===1&&(tab.extras||mode==="scholarly"||tab.id==="web"))LV.index.search(q,{only:"lib",kind:mode==="scholarly"?"paper":null,max:3}).then(function(hits){if(UI.stale(g)||!hits.length)return;
    libSlot.appendChild(h("div.block",null,[h("div.bh",null,[h("h2",{text:T("From your library","De votre bibliothèque")}),UI.key(T("All of it","Tout"),function(){LV.go("search",Object.assign({},p,{t:"library",p:1}));},"tiny")]),
      h("div",null,hits.map(function(x){return UI.keptCard(x,q);}))]));});
  if(!LV.online())stat.appendChild(h("span",{text:T("No connection: these come from what this device keeps.","Pas de connexion : ces résultats viennent de ce que cet appareil garde.")}));
  LV.search.page(st,page,function(){if(!UI.stale(g))drawChips();}).then(function(){if(UI.stale(g))return;drawChips();
    var items=LV.search.slice(st,page);
    /* nothing from any source and no connection: what this device holds, searched instead */
    if(!items.length&&(st.offline||!LV.online()))return UI.offlineResults(list,q,mode,g).then(function(){main.setAttribute("aria-busy","false");});
    main.setAttribute("aria-busy","false");
    LV.clear(stat);var per=st.tab.n||LV.perPage(),tot=Object.keys(st.totals).reduce(function(a,k){return a+(+st.totals[k]||0);},0);
    stat.appendChild(h("span",{text:items.length?T("Page ","Page ")+page+(tot?T(" · about "," · environ ")+LV.num(tot)+T(" in all"," en tout"):""):""}));
    if(st.cachedAt)stat.appendChild(h("span",{text:"· "+T("some answers kept from ","des réponses gardées de ")+UI.ago(st.cachedAt)}));
    /* build 146: ad-like links left out, said, never silently */
    if(st.hidden)stat.appendChild(h("span",{id:"ad-hidden",text:"· "+LV.num(st.hidden)+" "+T("ad-like links left out","liens publicitaires écartés","lyen piblisite retire")}));
    stat.appendChild(h("button.why",{type:"button",on:{click:function(){UI.why(st);}}},T("Why these results?","Pourquoi ces résultats ?")));
    var sug=st.suggestion;if(page===1&&sug&&LV.fold(sug)!==LV.fold(q))list.appendChild(UI.didYou(sug));
    else if(page===1&&items.length<3)LV.answers.spell(q).then(function(s){if(s&&!UI.stale(g))list.insertBefore(UI.didYou(s),list.firstChild);});
    if(!items.length){list.appendChild(UI.nothing(q,mode,st));}
    else if(tab.layout==="images")list.appendChild(h("div.imgs",null,items.map(UI.imageTile)));
    else if(tab.layout==="videos")list.appendChild(h("div.vids",null,items.map(UI.videoTile)));
    else if(tab.layout==="places")UI.places(list,items);
    else items.forEach(function(x,i){list.appendChild(x.kind==="paper"?UI.paperCard(x,q):UI.resultCard(x,q));if(tab.extras&&page===1&&i===2&&LV.search.srcOn("openverse"))list.appendChild(UI.imageStrip(q,g));});
    /* build 144: related searches, as Google ends its first page: the encyclopaedia's other articles for these words */
    if(page===1&&mode!=="scholarly"&&(tab.id==="all"||tab.id==="web")){var rel=UI.related(q,st.items);if(rel)list.appendChild(rel);}
    list.appendChild(UI.pager(st,page,p));
    list.appendChild(UI.elsewhere(q,mode));
    if(tab.extras&&page===1)LV.search.panelFor(st).then(function(pn){if(UI.stale(g))return;if(pn)side.appendChild(UI.panel(pn));else if(st.extras.ddg&&st.extras.ddg.abstract)side.appendChild(UI.ddgPanel(st.extras.ddg));});
    if(!side.childNodes.length&&!(tab.extras&&page===1))wrap.classList.add("single");});};

/* build 133: your university library's own key for a paper (LV.scholar.libLink): "Find it @ Oxford" into SOLO, or another library's */
UI.libKey=function(x,cls){var L=LV.scholar&&LV.scholar.libLink?LV.scholar.libLink(x):null;if(!L)return null;
  var k=UI.link(L.label,L.url,cls+" libkey");k.setAttribute("data-tip",T("Opens this work in your library’s own search, to read it through your university’s subscriptions (you sign in there once)","Ouvre ce travail dans la recherche de votre bibliothèque, pour le lire par les abonnements de votre université (vous vous y connectez une fois)","Louvri travay sa a nan rechèch bibliyotèk ou, pou li l pa abònman inivèsite w (ou konekte la yon fwa)"));return k;};
UI.filters=function(p){var bar=h("div.filters",{role:"group","aria-label":T("Filters","Filtres")}),yr=new Date().getFullYear();
  function upd(k,v){var np=Object.assign({},p,{p:1});if(v)np[k]=v;else delete np[k];LV.go("search",np);}
  var from=h("input",{type:"number",min:"1500",max:String(yr+1),value:p.from||"",placeholder:T("from","de"),"aria-label":T("From year","Depuis l’année")}),to=h("input",{type:"number",min:"1500",max:String(yr+1),value:p.to||"",placeholder:T("to","à"),"aria-label":T("To year","Jusqu’à l’année")});
  var yrs=h("label",null,[T("Years","Années"),from,"–",to,UI.key(T("Apply","Appliquer"),function(){var np=Object.assign({},p,{p:1,from:from.value||"",to:to.value||""});LV.go("search",np);},"tiny")]);
  [from,to].forEach(function(i){i.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();yrs.querySelector("button").click();}});});
  var sort=h("select",{"aria-label":T("Order","Ordre"),on:{change:function(){upd("sort",sort.value==="rel"?"":sort.value);}}},[["rel",T("Most relevant","Les plus pertinents")],["cited",T("Most cited","Les plus cités")],["new",T("Newest","Les plus récents")],["old",T("Oldest","Les plus anciens")],["trust",T("Most trustworthy first","Les plus fiables d’abord")]].map(function(o){return h("option",{value:o[0],selected:(p.sort||"rel")===o[0],text:o[1]});}));
  var type=h("select",{"aria-label":T("Kind of work","Type de travail"),on:{change:function(){upd("type",type.value);}}},[["",T("Any kind","Tous types")],["article",T("Research articles","Articles de recherche")],["review",T("Reviews","Revues de littérature")],["preprint",T("Preprints","Prépublications")],["thesis",T("Theses","Thèses")],["dataset",T("Datasets","Jeux de données")]].map(function(o){return h("option",{value:o[0],selected:(p.type||"")===o[0],text:o[1]});}));
  var oa=h("input",{type:"checkbox",checked:!!p.oa,on:{change:function(){upd("oa",oa.checked?"1":"");}}}),peer=h("input",{type:"checkbox",checked:!!p.peer,on:{change:function(){upd("peer",peer.checked?"1":"");}}});
  [yrs,h("label",null,[T("Order","Ordre"),sort]),h("label",null,[T("Kind","Type"),type]),h("label",null,[oa,T("Free to read only","Libre accès seulement")]),h("label",null,[peer,T("Peer-reviewed journals only","Revues à comité de lecture seulement")])].forEach(function(n){bar.appendChild(n);});
  if(p.from||p.to||p.sort||p.type||p.oa||p.peer)bar.appendChild(UI.key(T("Clear filters","Effacer les filtres"),function(){LV.go("search",{q:p.q,m:p.m,t:p.t,p:1});},"tiny ghost"));
  bar.appendChild(h("p.small.muted.ops-tip",{id:"ops-tip",text:T("As in Google Scholar: author:Shannon · intitle:\u201cinformation theory\u201d · allintitle: words · source:Nature · \u201cexact words\u201d · -leave-out","Comme dans Google Scholar : author:Shannon · intitle:« théorie de l’information » · allintitle: mots · source:Nature · « mots exacts » · -exclure","Tankou nan Google Scholar: author:Shannon · intitle:“teyori enfòmasyon” · allintitle: mo · source:Nature · “mo egzat” · -retire")}));
  return bar;};

/* one web result */
UI.resultCard=function(x,q){var words=LV.words(q),kept=LV.lib.has(x.wiki?"w:"+x.wiki.lang+":"+x.wiki.title:"u:"+x.url);
  var host=LV.host(x.url),path="";try{path=decodeURIComponent(new URL(x.url).pathname).replace(/\/$/,"").split("/").filter(Boolean).slice(0,2).join(" › ");}catch(e){}
  var a=h("a",{href:x.url,target:"_blank",rel:"noopener noreferrer",on:{click:function(){LV.hist.add({kind:"open",title:x.title,url:x.url,q:q});}}},LV.hl(x.title,words));
  var card=h("article.res"+(kept?".kept":""),{"data-id":x.id},[x.thumb?h("img.thumb",{src:x.thumb,alt:"",loading:"lazy",referrerpolicy:"no-referrer",on:{error:function(){this.remove();}}}):null,
    h("div.src",null,[h("span.fav",{"aria-hidden":"true",text:(LV.search.srcName(x.src)||"?").charAt(0)}),h("span.host",{text:host+(path?" › "+path:"")})]),
    h("h3",null,a),x.snippet?h("p.snip",null,LV.hl(x.snippet,words,400)):null,
    h("div.meta",null,[UI.badge(x.vet&&x.vet.trust,x.vet&&x.vet.label),h("span",{text:T("via ","via ")+LV.search.srcName(x.src)}),x.date?h("span",{text:"· "+UI.when(x.date)}):null]),
    h("div.acts",null,[x.wiki?UI.key(T("Read here","Lire ici"),function(){LV.go("read",{wiki:x.wiki.title,lang:x.wiki.lang});},"tiny primary"):null,
      UI.keepKey(x,q),UI.savedKey(x),UI.key(T("Later","Plus tard"),function(){LV.later.add({url:x.url,title:x.title,q:q,from:"result"});LV.toast(T("Put aside for later. It waits on the home page.","Mis de côté. Il vous attend sur la page d’accueil."));},"tiny"),
      x.also?UI.link(x.also.label,x.also.url,"tiny"):null,
      UI.link(T("Old copy","Copie ancienne"),"https://web.archive.org/web/2/"+x.url,"tiny ghost")])]);
  return card;};
/* CLAVIS OTHELLO: inside Othello, one press puts a result in Othello's Saved posts window (platforms/othello/saved) */
UI.savedKey=function(x){var CO=window.ClavisOthello,url=x.doi?UI.doiUrl(x.doi):x.url;if(!CO||CO.where==="window"||!/^https?:/i.test(url||""))return null;
  var k=UI.key(T("Save post","Enregistrer","Anrejistre"),function(){k.disabled=true;
    window.pywebview.api.save_post({url:url,title:x.title||"",source:x.site||x.venue||LV.host(url),date:x.date||(x.year?String(x.year):"")}).then(function(r){k.textContent=r&&r.already?T("Already saved","Déjà enregistré","Deja anrejistre"):T("✓ Saved","✓ Enregistré","✓ Anrejistre");},
      function(e){k.disabled=false;LV.toast(String(e&&e.message||e));});},"tiny",{"data-tip":T("Puts it in Othello’s Saved posts window","L’ajoute à la fenêtre Saved posts d’Othello","Mete l nan fenèt Saved posts Othello a")});return k;};
UI.keepKey=function(x,q){var id=x.kind==="paper"?x.id:x.wiki?"w:"+x.wiki.lang+":"+x.wiki.title:"u:"+x.url,has=LV.lib.has(id);
  var k=UI.key(has?T("✓ Kept","✓ Gardé"):T("Keep","Garder"),function(){if(LV.lib.has(id)){LV.lib.remove(id).then(function(){k.textContent=T("Keep","Garder");k.setAttribute("aria-pressed","false");var c=k.closest(".res");if(c)c.classList.remove("kept");LV.toast(T("Taken out of your library.","Retiré de votre bibliothèque."));});return;}
    k.disabled=true;k.textContent=T("Keeping…","Je garde…");LV.lib.keep(x,q).then(function(){k.disabled=false;k.textContent=T("✓ Kept","✓ Gardé");k.setAttribute("aria-pressed","true");var c=k.closest(".res");if(c)c.classList.add("kept");
      if(!x.wiki)LV.toast(T("Kept in your library, searchable offline.","Gardé dans votre bibliothèque, cherchable hors ligne."));},function(){k.disabled=false;k.textContent=T("Keep","Garder");});},"tiny gold",{"aria-pressed":has?"true":"false"});return k;};
/* one scholarly record */
UI.paperCard=function(x,q){var id=UI.paperId(x);UI.papers.set(id,x);var words=LV.words(q),kept=LV.lib.has(x.id);
  var au=x.authors||[],shownA=au.slice(0,4),authors=h("p.authors");
  shownA.forEach(function(a,i){if(i)authors.appendChild(document.createTextNode(", "));authors.appendChild(a.oa?h("button",{type:"button",on:{click:function(){LV.go("author",{id:a.oa});}}},a.name):document.createTextNode(a.name));});
  if(au.length>4)authors.appendChild(document.createTextNode(T(" and "," et ")+LV.plural(au.length-4,"other","others","autre","autres")));
  if(x.venue){authors.appendChild(document.createTextNode(" · "));authors.appendChild(h("span.venue",{text:x.venue}));}if(x.year)authors.appendChild(document.createTextNode(" · "+x.year));
  var abs=x.abstract?h("p.abs.clamp",null,LV.hl(x.abstract,words,1400)):h("p.abs.muted",{text:T("No abstract in the open records.","Pas de résumé dans les notices ouvertes.")});
  var more=x.abstract&&x.abstract.length>320?UI.key(T("Whole abstract","Tout le résumé"),function(){abs.classList.toggle("clamp");more.textContent=abs.classList.contains("clamp")?T("Whole abstract","Tout le résumé"):T("Shorter","Plus court");},"tiny ghost"):null;
  var card=h("article.res.paper"+(kept?".kept":""),{"data-id":x.id},[
    h("div.src",null,[UI.badge(x.vet.trust,x.vet.label),x.oa?h("span.badge.oa",{text:T("Free to read","Libre accès")}):null,x.preprint?null:h("span.badge.plain",{text:LV.scholar.typeName(x.type)})]),
    h("h3",null,h("a",{href:"#/paper?id="+encodeURIComponent(id)},LV.hl(x.title,words))),authors,abs,more,
    h("div.meta",null,[x.cites?h("span",{text:T("Cited by ","Cité par ")+LV.num(x.cites)}):null,h("span",{text:(x.cites?"· ":"")+T("Found in ","Trouvé dans ")+(x.srcs||[x.src]).map(LV.search.srcName).join(", ")})]),
    h("div.acts",null,[UI.key(T("Cite","Citer"),function(){UI.cite([x]);},"tiny primary"),UI.keepKey(x,q),UI.savedKey(x),
      x.pdf?UI.link("PDF",x.pdf,"tiny"):x.oaUrl?UI.link(T("Read it free","Lire gratuitement"),x.oaUrl,"tiny"):null,
      x.doi?UI.link("DOI",UI.doiUrl(x.doi),"tiny ghost"):x.url?UI.link(T("Open","Ouvrir"),x.url,"tiny ghost"):null,
      UI.libKey(x,"tiny"),
      x.cites&&x.oaid?UI.key(T("Who cites it","Qui le cite"),function(){LV.go("paper",{id:id,v:"cited"});},"tiny ghost"):null])]);
  return card;};
UI.doiUrl=function(d){return "https://doi.org/"+String(d).split("/").map(function(s,i){return i?encodeURIComponent(s).replace(/%2F/g,"/"):s;}).join("/");};
UI.paperId=function(x){return x.doi?"doi:"+x.doi:x.oaid?"oa:"+x.oaid:x.pmid?"pmid:"+x.pmid:x.id;};
/* something kept, found in the library */
UI.keptCard=function(r,q){var x=r.item,words=LV.words(q),lib=r.lib;
  var open=function(){if(x.kind==="paper"||x.paper){var pp=x.paper||x;UI.papers.set(UI.paperId(pp),pp);LV.go("paper",{id:UI.paperId(pp)});return;}
    if(lib&&(x.html||x.text||x.plain))LV.go("read",{id:x.id});else if(x.url)LV.openUrl(x.url);};
  var ico={page:"📖",paper:"📄",book:"📚",file:"🗂",image:"🖼",link:"🔗",web:"🌐",news:"📰",qa:"💬",code:"⌨",place:"📍"}[x.kind]||"🔗";
  return h("article.res"+(lib?".kept":""),null,[h("div.src",null,[h("span.fav",{"aria-hidden":"true",text:ico}),h("span.host",{text:lib?(x.shelf?T("Shelf: ","Étagère : ")+x.shelf:T("In your library","Dans votre bibliothèque")):T("Seen before · ","Déjà vu · ")+(LV.host(x.url||"")||LV.search.srcName(x.src))})]),
    h("h3",null,h("a",{href:x.url||"#",on:{click:function(e){e.preventDefault();open();}}},LV.hl(x.title,words))),
    r.snippet?h("p.snip",null,LV.hl(r.snippet,words,400)):null,
    h("div.meta",null,[x.vet&&x.vet.label?UI.badge(x.vet.trust,x.vet.label):null,h("span",{text:lib?T("kept ","gardé ")+UI.ago(x.at):T("seen ","vu ")+UI.ago(r.at||Date.now())})]),
    h("div.acts",null,[UI.key(lib&&(x.html||x.text||x.plain)?T("Read here","Lire ici"):T("Open","Ouvrir"),open,"tiny primary"),!lib?UI.keepKey(x,q):null])]);};
/* build 143: a video's tile: its still, its length, its title, who made it, where it plays */
UI.videoTile=function(x){var play='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(20,14,26,.55)"/><path d="M9.5 7.5v9l7-4.5z" fill="#fff"/></svg>';
  var src=x.src==="peertube"?"PeerTube":x.src==="archivevideo"?"Internet Archive":"Wikimedia Commons";
  return h("a.vtile",{href:x.url,target:"_blank",rel:"noopener noreferrer",title:x.title},[
    h("div.vthumb",null,[x.thumb?h("img",{src:x.thumb,alt:"",loading:"lazy",referrerpolicy:"no-referrer",on:{error:function(){this.remove();}}}):null,h("span.vplay",{html:play}),x.dur?h("span.vdur",{text:x.dur}):null]),
    h("div.vtitle",{text:x.title}),h("div.vmeta",{text:[x.by,x.when].filter(Boolean).join(" · ")}),h("div.vsrc",{text:src+(x.host&&x.src==="peertube"?" · "+x.host:"")})]);};
UI.imageTile=function(x){return h("a.tile",{href:x.url,target:"_blank",rel:"noopener noreferrer",title:x.title},[h("img",{src:x.thumb,alt:x.title,loading:"lazy",referrerpolicy:"no-referrer",on:{error:function(){this.closest(".tile").remove();}}}),h("div.cap",{text:x.title+(x.snippet?" · "+x.snippet:"")})]);};
UI.imageStrip=function(q,g){var b=h("div.block",null,[h("div.bh",null,[h("h2",{text:T("Pictures","Images")}),UI.key(T("More pictures","Plus d’images"),function(){var r=LV.route();LV.go("search",Object.assign({},r.p,{t:"images",p:1}));},"tiny")])]),s=h("div.strip");b.appendChild(s);b.hidden=true;
  LV.search.imagesFor(q).then(function(items){if(UI.stale(g)||!items.length)return;items.forEach(function(x){s.appendChild(UI.imageTile(x));});b.hidden=false;});return b;};
/* build 146: Places kept small (her words: "while keeping the size of the places page small"): a shorter map, each place one short line of
   where it is (town, region, country), the first named the best match, and the sources that found it */
UI.places=function(list,items){var map=h("iframe",{title:T("Map","Carte"),style:{width:"100%",height:"260px",border:"0","border-radius":"var(--r-lg)","box-shadow":"var(--card)",background:"var(--bg-2)"},loading:"lazy",referrerpolicy:"no-referrer"});
  function show(x){var bb=x.place.bbox||[],b=bb.length===4?[+bb[2],+bb[0],+bb[3],+bb[1]]:[x.place.lon-.02,x.place.lat-.02,x.place.lon+.02,x.place.lat+.02];
    map.src="https://www.openstreetmap.org/export/embed.html?bbox="+b.map(function(n){return n.toFixed(5);}).join("%2C")+"&layer=mapnik&marker="+x.place.lat.toFixed(5)+"%2C"+x.place.lon.toFixed(5);}
  list.appendChild(h("div.block",null,[map,h("p.small.muted",{style:{margin:".35rem 0 0"}},[T("Map data © ","Données cartographiques © "),h("a",{href:"https://www.openstreetmap.org/copyright",target:"_blank",rel:"noopener noreferrer",text:T("OpenStreetMap contributors","contributeurs d’OpenStreetMap")})])]));
  items.forEach(function(x,i){var c=UI.resultCard(x,"");c.classList.add("place-res");if(i===0)c.setAttribute("data-best","1");
    if(i===0)c.querySelector(".meta").prepend(h("span.badge.high.best",{text:T("Best match","Meilleure correspondance","Pi bon koresponn")}));
    if(x.place&&x.place.cc)c.querySelector(".meta").appendChild(h("span",{text:"· "+x.place.cc}));
    c.querySelector(".acts").prepend(UI.key(T("Show on the map","Voir sur la carte"),function(){show(x);map.scrollIntoView({behavior:LV.still()?"auto":"smooth",block:"center"});},"tiny primary"));
    if(x.place.type)c.querySelector(".meta").appendChild(h("span",{text:"· "+x.place.type}));list.appendChild(c);});
  if(items[0])show(items[0]);};
UI.answer=function(a){if(a&&a.kind==="translate"&&LV.interpres)return LV.interpres.card(a);if(a&&a.kind==="fact"&&LV.facts)return LV.facts.card(a);var c=h("section.answer",{"aria-label":T("Worked out on this device","Calculé sur cet appareil")});
  if(a.kind==="define"){c.appendChild(h("div.q",{text:T("Dictionary · on this device","Dictionnaire · sur cet appareil")}));c.appendChild(h("div.big",{text:a.word}));
    Object.keys(a.groups).forEach(function(pos){c.appendChild(h("div.pos",{text:pos}));c.appendChild(h("ol",null,a.groups[pos].map(function(s){return h("li",null,[s.gloss,s.also.length?h("div.syn",null,s.also.map(function(w){return h("button",{type:"button",on:{click:function(){UI.submit("define "+w);}}},w);})):null]);})));});
    c.appendChild(h("p.small.muted",{style:{margin:".6rem 0 0"},text:a.source}));return c;}
  c.appendChild(h("div.q",{text:a.q}));c.appendChild(h("div.big",{text:a.value}));if(a.sub)c.appendChild(h("div.small.muted",{text:a.sub}));
  c.appendChild(h("div",{style:{display:"flex",gap:".4rem","margin-top":".6rem","align-items":"center"}},[UI.key(T("Copy","Copier"),function(){LV.copy(String(a.raw!=null?a.raw:a.value));},"tiny"),h("span.small.muted",{text:T("Worked out on this device, with no connection.","Calculé sur cet appareil, sans connexion.")})]));return c;};
UI.dictionary=function(slot,q,g){LV.answers.define(q).then(function(a){if(UI.stale(g))return;if(a)slot.insertBefore(UI.answer(a),slot.firstChild);},function(){});
  var st=LV.search.stream("everyday","dictionary",q,{});LV.search.page(st,1).then(function(){if(UI.stale(g))return;var d=st.extras.dict;if(!d||!d.entries.length)return;
    var c=h("section.answer",null,[h("div.q",{text:"Wiktionary"}),h("div.big",{text:d.word})]);
    d.entries.forEach(function(e){c.appendChild(h("div.pos",{text:e.lang+" · "+e.pos}));c.appendChild(h("ol",null,e.defs.map(function(t){return h("li",{text:t});})));});
    c.appendChild(h("p.small",{style:{margin:".6rem 0 0"}},h("a",{href:d.url,target:"_blank",rel:"noopener noreferrer",text:T("The whole entry on Wiktionary ↗","Toute l’entrée sur le Wiktionnaire ↗")})));slot.appendChild(c);});};
UI.panel=function(p){var dl=h("dl");(p.facts||[]).forEach(function(f){dl.appendChild(h("dt",{text:f.label}));dl.appendChild(h("dd",null,f.vals.map(function(v,i){return [i?", ":"",v.url?h("a",{href:LV.safeUrl(v.url),target:"_blank",rel:"noopener noreferrer",text:LV.host(v.url)||v.txt}):v.txt];}).flat()));});
  return h("section.panel",null,[p.image?h("img.hero",{src:p.image,alt:"",loading:"lazy",referrerpolicy:"no-referrer"}):null,h("div.in",null,[h("h2",{text:p.title}),p.desc?h("div.desc",{text:p.desc}):null,h("p",{text:p.extract}),
    dl.childNodes.length?dl:null,h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap","margin-bottom":".6rem"}},[UI.key(T("Read here","Lire ici"),function(){LV.go("read",{wiki:p.title,lang:p.lang});},"tiny primary"),
      p.ht?UI.key(T("Read it in Kreyòl","Le lire en kreyòl","Li l an kreyòl"),function(){LV.go("read",{wiki:p.ht,lang:"ht"});},"tiny gold",{id:"panel-ht",title:p.ht}):null,p.url?UI.link("Wikipedia ↗",p.url,"tiny"):null]),
    h("div.from",{text:T("From Wikipedia","D’après Wikipédia")+(p.facts&&p.facts.length?T(" and Wikidata"," et Wikidata"):"")+T(" · background, not evidence"," · un contexte, pas une preuve")})])]);};
UI.ddgPanel=function(d){return h("section.panel",null,[d.image?h("img.hero",{src:d.image,alt:"",loading:"lazy",referrerpolicy:"no-referrer"}):null,h("div.in",null,[d.heading?h("h2",{text:d.heading}):null,h("p",{text:d.abstract}),
  d.infobox&&d.infobox.length?h("dl",null,d.infobox.map(function(r){return [h("dt",{text:r[0]}),h("dd",{text:r[1]})];}).flat()):null,d.url?h("p.small",null,h("a",{href:LV.safeUrl(d.url),target:"_blank",rel:"noopener noreferrer",text:(d.source||LV.host(d.url))+" ↗"})):null,
  h("div.from",{text:T("Instant answer from DuckDuckGo","Réponse instantanée de DuckDuckGo")+(d.source?" ("+d.source+")":"")})])]);};
UI.related=function(q,items){var seen={},out=[];seen[LV.fold(q)]=1;
  (items||[]).forEach(function(x){if(x.src!=="wikipedia"||!x.title||out.length>=8)return;var k=LV.fold(x.title);if(seen[k])return;seen[k]=1;out.push(x.title);});
  if(out.length<2)return null;
  return h("div.block.related",{id:"related"},[h("div.bh",null,h("h2",{text:T("Related searches","Recherches associées","Rechèch ki gen rapò")})),
    h("div.relchips",null,out.map(function(t){return UI.key(t,function(){UI.submit(t);},"small",{"data-tip":T("Search it","Le chercher","Chèche l")});}))]);};
UI.didYou=function(s){return h("p.didyou",null,[T("Did you mean ","Vouliez-vous dire "),h("button",{type:"button",on:{click:function(){UI.submit(s);}}},s),"?"]);};
UI.nothing=function(q,mode,st){var errs=st.srcs.filter(function(s){return st.status[s]&&st.status[s].state==="err";});
  return h("div.empty",null,[h("p.big",{text:T("Nothing came back for this.","Rien n’est revenu pour cela.")}),
    h("p",{text:errs.length===st.srcs.length&&errs.length?T("The sources did not answer just now (they may be busy). Try again in a moment, or search elsewhere below.","Les sources n’ont pas répondu (elles sont peut-être occupées). Réessayez dans un instant, ou cherchez ailleurs ci-dessous.")
      :T("Try fewer words, other words, or another tab.","Essayez moins de mots, d’autres mots, ou un autre onglet.")}),
    UI.key(T("Try again","Réessayer"),function(){LV.search.forget();UI.render();},"small")]);};
UI.pager=function(st,page,p){var info=LV.search.pages(st),bar=h("nav.pager",{"aria-label":T("Pages","Pages")});
  bar.appendChild(UI.key(T("‹ Previous","‹ Précédente"),function(){LV.go("search",Object.assign({},p,{p:page-1}));window.scrollTo(0,0);},"small",{disabled:page<=1}));
  bar.appendChild(h("span",{text:T("Page ","Page ")+page}));
  bar.appendChild(UI.key(T("Next ›","Suivante ›"),function(){LV.go("search",Object.assign({},p,{p:page+1}));window.scrollTo(0,0);},"small",{disabled:!(info.have>page||info.more)}));return bar;};
UI.elsewhere=function(q,mode){return h("section.elsewhere.card",null,[h("div.eyebrow",{text:T("Search elsewhere","Chercher ailleurs")}),h("p.small.muted",{style:{margin:".3rem 0 .6rem"},text:T("Each opens in its own tab with your words. Where an engine lets its AI be left out, Clavis leaves it out.","Chacun s’ouvre dans son propre onglet avec vos mots. Quand un moteur permet de laisser son IA de côté, Clavis la laisse de côté.")}),
  h("div.links",null,LV.web.elsewhere(q,mode).map(function(e){return h("a.key.small",{href:e[1],target:"_blank",rel:"noopener noreferrer"},e[0]);}))]);};
UI.why=function(st){var rows=st.srcs.map(function(s){var x=st.status[s]||{},src=LV.web.sources[s]||LV.scholar.sources[s];
  return h("div.opt",null,[h("div.ol",null,[LV.search.srcName(s),h("span.small.muted",{text:"· "+(x.state==="ok"?LV.plural(x.n,"result","results","résultat","résultats"):x.state==="kept"?T("kept answer, ","réponse gardée, ")+UI.ago(x.at):x.state==="err"?T("did not answer: ","n’a pas répondu : ")+x.err:T("nothing","rien"))})]),
    src&&src.about?h("p.tip",{text:T(src.about[0],src.about[1])}):null]);});
  UI.sheet({title:T("Why these results?","Pourquoi ces résultats ?"),center:true,body:[h("p",{text:st.mode==="scholarly"?
    T("Each source was asked with your words and filters. Records of the same work were joined into one (by DOI, or by title and year). Retracted works were left out. The order follows your choice; for Most relevant, a work found high by several sources, with your words in its title, comes first. Nothing was ranked by a model, and no one paid to be here.","Chaque source a été interrogée avec vos mots et vos filtres. Les notices d’un même travail ont été réunies (par DOI, ou par titre et année). Les travaux rétractés ont été écartés. L’ordre suit votre choix ; pour « Les plus pertinents », un travail trouvé haut par plusieurs sources, avec vos mots dans son titre, vient d’abord. Aucun modèle n’a classé, et personne n’a payé pour être ici.")
    :T("Each source was asked with your words. The lists were joined by their rank in each source: a page found high by two sources counts for both, and a Wikipedia article whose title is exactly your words comes first. Nothing was ranked by a model, and no one paid to be here.","Chaque source a été interrogée avec vos mots. Les listes ont été réunies selon leur rang dans chaque source : une page trouvée haut par deux sources compte pour les deux, et un article de Wikipédia dont le titre est exactement vos mots vient d’abord. Aucun modèle n’a classé, et personne n’a payé pour être ici.")})].concat(rows)});};
/* the library searched, as a tab of the results */
UI.libResults=function(main,q,tab,page,g){LV.index.search(q,{only:"lib",kind:tab.kind||null}).then(function(hits){if(UI.stale(g))return;main.setAttribute("aria-busy","false");
  main.appendChild(h("div.rstat",null,h("span",{text:LV.plural(hits.length,"thing","things","élément","éléments")+T(" in your library match"," de votre bibliothèque correspondent")})));
  if(!hits.length)main.appendChild(h("div.empty",null,[h("p.big",{text:T("Nothing you keep matches this yet.","Rien de ce que vous gardez ne correspond encore.")}),h("p",{text:T("Press Keep on a result and it will be found here, with or without a connection.","Appuyez sur Garder sur un résultat et il sera trouvé ici, avec ou sans connexion.")})]));
  var per=LV.perPage();hits.slice((page-1)*per,page*per).forEach(function(r){main.appendChild(UI.keptCard(r,q));});
  if(hits.length>per){var p=LV.route().p;main.appendChild(h("nav.pager",null,[UI.key(T("‹ Previous","‹ Précédente"),function(){LV.go("search",Object.assign({},p,{p:page-1}));},"small",{disabled:page<=1}),h("span",{text:page+" / "+Math.ceil(hits.length/per)}),
    UI.key(T("Next ›","Suivante ›"),function(){LV.go("search",Object.assign({},p,{p:page+1}));},"small",{disabled:page*per>=hits.length})]));}});};
/* with no connection: everything this device holds that matches */
UI.offlineResults=function(list,q,mode,g){return LV.index.search(q,{kind:mode==="scholarly"?"paper":null}).then(function(hits){if(UI.stale(g))return;
  list.appendChild(h("div.answer",null,[h("div.q",{text:T("No connection","Pas de connexion")}),h("p",{style:{margin:".3rem 0 0"},text:hits.length?T("These come from what this device keeps: things in your library first, then results you have seen before.","Ces résultats viennent de ce que cet appareil garde : votre bibliothèque d’abord, puis des résultats déjà vus.")
    :T("Nothing kept on this device matches this yet. When the connection returns, the search will run again.","Rien de ce qui est gardé sur cet appareil ne correspond encore. Quand la connexion reviendra, la recherche reprendra.")})]));
  hits.slice(0,30).forEach(function(r){list.appendChild(UI.keptCard(r,q));});});};
/* build 146: each author with the directories that confirm them (search.js Q.authorDirs, Q.confirm): ORCID, Semantic Scholar, DBLP and
   Wikidata beside OpenAlex; a firm mark where an identifier ties them, a softer one where only the name and more agree; and those the
   other directories know that OpenAlex did not give */
UI.dirChips=function(c){var D=[["oa","OpenAlex"],["orcid","ORCID"],["s2","Semantic Scholar"],["dblp","DBLP"],["wd","Wikidata"]];
  return h("div.dirs",null,[h("span.dirs-l",{text:T("Confirmed in ","Confirmé dans ","Konfime nan ")+c.n+T(" of 5 directories"," annuaires sur 5"," anyè sou 5")+(c.likely?" · "+c.likely+" "+T("likely","probable","pwobab"):"")})]
    .concat(D.map(function(d){var x=d[0]==="oa"?{s:"yes"}:c[d[0]];var st=x?x.s:"no";
      var lab=(st==="yes"?"✓ ":st==="likely"?"≈ ":"– ")+d[1];var tip=st==="yes"?T("An identifier ties this record to the author","Un identifiant lie cette fiche à l’auteur","Yon idantifyan mare fich sa a ak otè a"):st==="likely"?T("The name and the institution or the works agree","Le nom et l’institution ou les travaux concordent","Non an ak enstitisyon an oswa travay yo dakò"):T("Not found there","Introuvable là","Pa jwenn la");
      return x&&x.url?h("a.dir",{href:x.url,target:"_blank",rel:"noopener noreferrer","data-s":st,"data-dir":d[0],"data-tip":tip+(x.why?" · "+x.why:""),text:lab}):h("span.dir",{"data-s":st,"data-dir":d[0],"data-tip":tip,text:lab});})));};
UI.authorResults=function(main,q,page,g){Promise.all([LV.search.authors(q,page),page===1?LV.search.authorDirs(q).catch(function(){return null;}):Promise.resolve(null)]).then(function(rr){var r=rr[0],dirs=rr[1];if(UI.stale(g))return;main.setAttribute("aria-busy","false");
  if(!r.items.length&&!(dirs&&dirs.s2&&dirs.s2.length)){main.appendChild(h("div.empty",null,h("p.big",{text:T("No author by that name in OpenAlex.","Aucun auteur de ce nom dans OpenAlex.")})));return;}
  if(dirs)main.appendChild(h("p.small.muted.dirs-intro",{text:T("Each author is checked in five directories: OpenAlex, ORCID, Semantic Scholar, DBLP and Wikidata.","Chaque auteur est vérifié dans cinq annuaires : OpenAlex, ORCID, Semantic Scholar, DBLP et Wikidata.","Yo tcheke chak otè nan senk anyè: OpenAlex, ORCID, Semantic Scholar, DBLP ak Wikidata.")+(dirs.err&&Object.keys(dirs.err).length?" "+T("Did not answer: ","N’ont pas répondu : ","Pa t reponn: ")+Object.keys(dirs.err).map(function(k){return {orcid:"ORCID",s2:"Semantic Scholar",dblp:"DBLP",wd:"Wikidata",all:T("all","tous","tout")}[k]||k;}).join(", ")+".":"")}));
  var matchedS2={};
  r.items.forEach(function(a){var c=dirs?LV.search.confirm(a,dirs):null;if(c&&c.s2&&c.s2.url)matchedS2[c.s2.url]=1;
    main.appendChild(h("article.res",{"data-author":a.id},[h("h3",null,h("a",{href:"#/author?id="+a.id,text:a.name})),h("p.authors",{text:[a.inst,a.topics.join(", ")].filter(Boolean).join(" · ")}),
    h("div.meta",null,[h("span",{text:LV.plural(a.works||0,"work","works","travail","travaux")}),h("span",{text:"· "+T("cited ","cité ")+LV.num(a.cites||0)+T(" times"," fois")}),a.h?h("span",{text:"· h-index "+a.h}):null,a.orcid?h("span",{text:"· ORCID "+a.orcid}):null]),
    c?UI.dirChips(c):null]));});
  /* those the other directories know that OpenAlex did not give */
  var more=dirs&&page===1?(dirs.s2||[]).filter(function(x){return !matchedS2[x.url];}).slice(0,5):[];
  if(more.length)main.appendChild(h("div.block.dirs-more",{id:"dirs-more"},[h("div.bh",null,h("h2",{text:T("Also in other directories","Aussi dans d’autres annuaires","Tou nan lòt anyè")})),
    h("div",null,more.map(function(x){return h("article.res",null,[h("h3",null,h("a",{href:x.url,target:"_blank",rel:"noopener noreferrer",text:x.name})),
      h("div.meta",null,[h("span",{text:"Semantic Scholar"}),x.inst?h("span",{text:"· "+x.inst}):null,x.works!=null?h("span",{text:"· "+LV.plural(x.works||0,"work","works","travail","travaux")}):null,x.orcid?h("span",{text:"· ORCID "+x.orcid}):null])]);}))]));
  var p=LV.route().p;main.appendChild(h("nav.pager",null,[UI.key(T("‹ Previous","‹ Précédente"),function(){LV.go("search",Object.assign({},p,{p:page-1}));},"small",{disabled:page<=1}),h("span",{text:T("Page ","Page ")+page}),
    UI.key(T("Next ›","Suivante ›"),function(){LV.go("search",Object.assign({},p,{p:page+1}));},"small",{disabled:!r.total||page*10>=r.total})]));},
  function(e){if(UI.stale(g))return;main.setAttribute("aria-busy","false");main.appendChild(h("div.empty",null,[h("p.big",{text:T("OpenAlex did not answer.","OpenAlex n’a pas répondu.")}),h("p",{text:String(e.message||e)})]));});};
})();
