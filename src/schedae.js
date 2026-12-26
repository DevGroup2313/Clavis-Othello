/* CLAVIS · SCHEDAE, Carpe Diem's sticky notes, behind the 🗒️ key at the foot of the side column.
   A note floats over every page of Clavis until it is unpinned. It takes bold, italic, underline, strikethrough, a
   bulleted list and pictures; it moves by its top, grows from any edge or its corner, folds to its head, and changes
   its paper: Carpe Diem's six, each with its own night paper (Foolscap, Primrose, Inkwell, Claret, Laurel, Vespers).
   The notes list finds, pins, unpins and deletes them; Carpe Diem's "To Tabula" becomes "To your library", which keeps
   the note's words in Clavis's library (searchable with no connection), and a note's words can be copied anywhere.
   The look is Carpe Diem's, measured: a matte paper face with no gloss, the floating window's four casts beneath it, a
   whisper of tilt, a lift under the hand, a note that is born with a little spring and torn away when deleted.
   A note's words and marks are kept as a small model of allowed marks, never as markup (Lakay's way), so a note can
   never carry a script, a link or a picture from outside. The notes live on this device only (clavis_schedae). */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui;
var S=LV.schedae={},KEY="clavis_schedae";
/* build 112: Clavis's own six papers (her words, 26 November 2026: "I want Clavis to have its own customised names and colour shades if
   possible just like all of my other apps have their own"), named from the scriptorium and the library, in Clavis's ivory, gold and pastel
   colours, with no green and no red; each has its own night paper. The stored ids stay, so a note already written keeps its paper. */
/* build 137 had put back her papers as they were (build 134), at her word (28 November 2026): "the new colour swatches for the sticky
   notes are freaking ugly and do not fit the app"; build 138 gives them the papers she then chose from the previews, below. */
/* build 138, her papers (28 November 2026): "I choose Option B - Wisteria garden but I want the blue colour from option A to also be
   added and I want the champagne night mode look to be adjusted so it doesn't look like this ugly mustard colour". The blue notes
   (sky) keep their place as Bluebell; Hydrangea is the seventh. */
var PAPERS=[
  {id:"ivory",name:["Pearl","Perle","Pèl"],day:["pearl white","blanc perle","blan pèl"],night:["smoky plum","prune fumée","prin fimen"]},
  {id:"gold",name:["Champagne","Champagne","Chanpay"],day:["pale champagne","champagne pâle","chanpay pal"],night:["champagne taupe","champagne taupe","chanpay tòp"]},
  {id:"sky",name:["Bluebell","Jacinthe","Jasent"],day:["soft blue","bleu doux","ble dous"],night:["midnight blue","bleu de minuit","ble minui"]},
  {id:"hydrangea",name:["Hydrangea","Hortensia","Ortansya"],day:["periwinkle","pervenche","pèvank"],night:["deep periwinkle","pervenche profonde","pèvank fon"]},
  {id:"rose",name:["Orchid","Orchidée","Òkide"],day:["orchid pink","rose orchidée","woz òkide"],night:["dark orchid","orchidée sombre","òkide fonse"]},
  {id:"sage",name:["Lilac grey","Gris lilas","Gri lila"],day:["lilac grey","gris lilas","gri lila"],night:["slate lilac","lilas ardoise","lila adwaz"]},
  {id:"violet",name:["Wisteria","Glycine","Glisin"],day:["wisteria","glycine","glisin"],night:["deep wisteria","glycine profonde","glisin fon"]}];
function paper(id){for(var i=0;i<PAPERS.length;i++)if(PAPERS[i].id===id)return PAPERS[i];return PAPERS[0];}
function tr(a){return T(a[0],a[1],a[2]);}
function paperLabel(p){return tr(p.name)+" ("+(LV.night()?tr(p.night):tr(p.day))+")";}
function still(){return LV.S.motion==="still"||!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);}
var list=(function(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a:[];}catch(e){return [];}})();
var saveWait=0;
function save(now){clearTimeout(saveWait);var go=function(){try{localStorage.setItem(KEY,JSON.stringify(list));}catch(e){LV.toast(T("This device would not keep the note (its storage may be full).","Cet appareil n’a pas pu garder la note (son stockage est peut-être plein).","Aparèy sa a pa t ka kenbe nòt la (espas li ka plen)."));}};
  if(now)go();else saveWait=setTimeout(go,250);}
window.addEventListener("pagehide",function(){save(true);});
function byId(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}
function uid(){return "sn-"+Date.now()+"-"+Math.floor(Math.random()*1e6);}
S.list=function(){return list;};

/* ---------- the words of a note: a small model of allowed marks ----------
   A string is text; ["br"] a line break; ["img","data:image/..."] a picture kept in the note itself; [mark,[...]] a
   mark around its contents, where the mark is one of b, i, u, s, ul, ol, li, div. Anything else that arrives in a note
   (a paste from elsewhere, say) keeps its words and loses its markup. */
var KEEPM={B:"b",STRONG:"b",I:"i",EM:"i",U:"u",INS:"u",S:"s",STRIKE:"s",DEL:"s",UL:"ul",OL:"ol",LI:"li",DIV:"div",P:"div",H1:"div",H2:"div",H3:"div",H4:"div",H5:"div",H6:"div",BLOCKQUOTE:"div",PRE:"div",SECTION:"div",ARTICLE:"div"};
var SKIP={SCRIPT:1,STYLE:1,TEMPLATE:1,IFRAME:1,OBJECT:1,EMBED:1,NOSCRIPT:1,SVG:1,MATH:1,LINK:1,META:1,HEAD:1,TITLE:1,INPUT:1,BUTTON:1,SELECT:1,TEXTAREA:1,VIDEO:1,AUDIO:1,CANVAS:1,PICTURE:1,SOURCE:1};
var MAKE={b:1,i:1,u:1,s:1,ul:1,ol:1,li:1,div:1};
var PIC=/^data:image\/(png|jpeg|gif|webp|bmp|avif);base64,[A-Za-z0-9+\/=]+$/;
function push(out,x){if(typeof x==="string"){if(!x)return;if(typeof out[out.length-1]==="string")out[out.length-1]+=x;else out.push(x);}else out.push(x);}
function toModel(node,depth){var out=[];if(depth>24){push(out,node.textContent||"");return out;}
  for(var c=node.firstChild;c;c=c.nextSibling){
    if(c.nodeType===3){push(out,c.nodeValue||"");continue;}if(c.nodeType!==1)continue;
    var tag=String(c.tagName).toUpperCase();if(SKIP[tag])continue;
    if(tag==="BR"){out.push(["br"]);continue;}
    if(tag==="IMG"){var src=c.getAttribute("src")||"";if(PIC.test(src))out.push(["img",src]);continue;}
    var kids=toModel(c,depth+1),k=KEEPM[tag];if(k){out.push([k,kids]);continue;}
    var st=c.style||{},fw=String(st.fontWeight||""),deco=String(st.textDecorationLine||st.textDecoration||""),wrap=kids;
    if(deco.indexOf("line-through")>=0)wrap=[["s",wrap]];if(deco.indexOf("underline")>=0)wrap=[["u",wrap]];
    if(st.fontStyle==="italic")wrap=[["i",wrap]];if(fw==="bold"||fw==="bolder"||parseInt(fw,10)>=600)wrap=[["b",wrap]];
    wrap.forEach(function(x){push(out,x);});}
  return out;}
function fromModel(model,into,depth){if(!Array.isArray(model)||depth>24)return into;
  model.forEach(function(x){if(typeof x==="string")into.appendChild(document.createTextNode(x));
    else if(Array.isArray(x)){if(x[0]==="br")into.appendChild(document.createElement("br"));
      else if(x[0]==="img"){if(typeof x[1]==="string"&&PIC.test(x[1])){var im=document.createElement("img");im.alt="";im.src=x[1];into.appendChild(im);}}
      else if(MAKE[x[0]])into.appendChild(fromModel(x[1],document.createElement(x[0]),depth+1));}});
  return into;}
function plain(model){var s="";(function walk(m,depth){if(!Array.isArray(m)||depth>24)return;m.forEach(function(x){
    if(typeof x==="string")s+=x;else if(Array.isArray(x)){if(x[0]==="br")s+="\n";else if(x[0]!=="img"){var block=x[0]==="div"||x[0]==="li";
      if(block&&s&&s.slice(-1)!=="\n")s+="\n";if(x[0]==="li")s+="• ";walk(x[1],depth+1);}}});})(model,0);
  return s.replace(/\n{3,}/g,"\n\n").trim();}
S.plain=plain;
function preview(n){var p=plain(n&&n.doc).replace(/\s+/g," ").trim();return p?p.slice(0,64):T("(empty note)","(note vide)","(nòt vid)");}

/* ---------- the notes ---------- */
var Z=10;
S.create=function(){var e=list.length%5;
  var n={id:uid(),doc:[],ts:Date.now(),pinned:true,color:PAPERS[0].id,x:90+e*20,y:100+e*20};
  list.unshift(n);save(true);render(n.id);
  var el=cardOf(n.id),body=el&&el.querySelector(".sn-body");
  if(body){try{body.focus({preventScroll:true});}catch(x){}setTimeout(function(){try{if(document.activeElement!==body)body.focus({preventScroll:true});}catch(x){}},40);}
  return n;};
function remove(id){for(var i=0;i<list.length;i++)if(list[i].id===id){list.splice(i,1);break;}save(true);render();if(panelOpen())openPanel();}
S.remove=function(id){var el=cardOf(id);if(el&&!still()){el.classList.add("cd-ripping");setTimeout(function(){remove(id);},430);}else remove(id);};
S.togglePin=function(id){var n=byId(id);if(!n)return;n.pinned=!n.pinned;save(true);render();if(panelOpen())openPanel();};
S.copy=function(id){var n=byId(id);if(!n)return Promise.resolve(false);var w=LV.clip?LV.clip.write(plain(n.doc)):Promise.reject(new Error("no clipboard"));
  return w.then(function(ok){if(ok===false)throw new Error("refused");LV.toast(T("The note’s words are copied.","Les mots de la note sont copiés.","Mo nòt la kopye."));return true;},
    function(){LV.toast(T("The note could not be copied. Select its words and press Ctrl+C (⌘C on a Mac).","La note n’a pas pu être copiée. Sélectionnez ses mots et appuyez sur Ctrl+C (⌘C sur un Mac).","Nòt la pa t ka kopye. Chwazi mo li yo epi peze Ctrl+C (⌘C sou yon Mac)."));return false;});};
/* Carpe Diem sends a note to Tabula; Clavis keeps it in the library, where it is found again with no connection */
/* build 135: as Ingenium's Send to Tabula: the note's words and marks (rebuilt from its own model, so nothing but allowed marks travels)
   arrive in Tabula on the Desk under a heading of their own */
S.toTabula=function(id){var n=byId(id);if(!n)return false;var box=document.createElement("div");fromModel(n.doc,box,0);
  var when="";try{when=new Date().toLocaleDateString(LV.loc());}catch(e){}
  var title=T("Sticky note","Note","Nòt")+(when?" · "+when:"");
  try{localStorage.setItem("tabula_incoming",JSON.stringify({title:title,html:"<h2>"+LV.esc(title)+"</h2>"+(box.innerHTML||"<p></p>")}));}catch(e){}
  if(LV.desk&&LV.desk.open){LV.desk.open("tabula");LV.toast(T("Sent to Tabula.","Envoyée à Tabula.","Voye bay Tabula."));return true;}
  return false;};
S.toLibrary=function(id){var n=byId(id);if(!n)return Promise.resolve(false);var words=plain(n.doc);
  if(!words){LV.toast(T("This note is empty: there is nothing to keep yet.","Cette note est vide : rien à garder pour l’instant.","Nòt sa a vid: poko gen anyen pou kenbe."));return Promise.resolve(false);}
  var title=words.split("\n")[0].replace(/^•\s*/,"").slice(0,80)||T("Sticky note","Note","Ti nòt");
  return LV.lib.put({id:"n:"+n.id,kind:"file",src:"file",title:title,url:"",text:words,file:{name:title+".txt",type:"txt",size:words.length,modified:Date.now()},shelf:T("Schedae","Schedae","Schedae"),note:""})
    .then(function(){LV.toast(T("Kept in your library, on the Schedae shelf.","Gardée dans votre bibliothèque, sur l’étagère Schedae.","Kenbe nan bibliyotèk ou, sou etajè Schedae a."));return true;},function(){return false;});};
function cardOf(id){if(!pins)return null;for(var c=pins.firstChild;c;c=c.nextSibling)if(c.getAttribute&&c.getAttribute("data-sn-id")===id)return c;return null;}

/* a picture, made small enough to keep in a note (as Carpe Diem does: at most 600 points a side, as a JPEG) */
function picture(file,done){if(!file||!/^image\//.test(file.type||""))return;var rd=new FileReader();
  rd.onload=function(){var img=new Image();img.onload=function(){var max=600,w=img.width,hh=img.height;
      if(w>max||hh>max){var k=Math.min(max/w,max/hh);w=Math.round(w*k);hh=Math.round(hh*k);}
      var cv=document.createElement("canvas");cv.width=w;cv.height=hh;var src;
      try{cv.getContext("2d").drawImage(img,0,0,w,hh);src=cv.toDataURL("image/jpeg",0.82);}catch(e){src=rd.result;}
      if(PIC.test(src))done(src);};img.src=rd.result;};
  rd.readAsDataURL(file);}

/* one note on the page */
/* build 146: the caret kept in sight as she writes, and the fade that says there is more */
function caretRect(body){var sel=window.getSelection&&window.getSelection();if(!sel||!sel.rangeCount)return null;var r=sel.getRangeAt(0);if(!body.contains(r.endContainer))return null;
  var rr=r.cloneRange();rr.collapse(false);var rs=rr.getClientRects(),rect=rs&&rs.length?rs[rs.length-1]:null;
  if(!rect||(!rect.height&&!rect.top)){var node=rr.endContainer,el=node.nodeType===1?(node.childNodes[rr.endOffset]||node.childNodes[rr.endOffset-1]||node):node.parentNode;
    if(el&&el.nodeType!==1)el=el.parentNode;rect=el&&el!==body&&el.getBoundingClientRect?el.getBoundingClientRect():null;
    if(!rect||!rect.height){var tail=document.createRange();tail.selectNodeContents(body);tail.setStart(rr.endContainer,rr.endOffset);if(!tail.toString().trim())return {atEnd:true};}}
  return rect;}
function follow(body){if(!body||!body.isConnected)return;var c=caretRect(body),b=body.getBoundingClientRect(),pad=12;
  if(c&&c.atEnd)body.scrollTop=body.scrollHeight;
  else if(c&&c.height){if(c.bottom>b.bottom-pad)body.scrollTop+=Math.ceil(c.bottom-(b.bottom-pad));else if(c.top<b.top+pad)body.scrollTop-=Math.ceil((b.top+pad)-c.top);}
  more(body);}
function more(body){if(!body)return;body.setAttribute("data-more",body.scrollHeight-body.clientHeight-body.scrollTop>4?"1":"0");}
window.addEventListener("resize",LV.debounce(function(){LV.qsa(".sticky-note").forEach(function(c){if(c.__fit)c.__fit();});},150));
document.addEventListener("pointerup",function(){setTimeout(function(){LV.qsa(".sticky-note").forEach(function(c){if(c.__fit)c.__fit();});},30);},true);
function card(n,born){
  if(paper(n.color).id!==n.color)n.color=paper(n.color).id;
  var el=h("div.sticky-note",{"data-sn-id":n.id,"data-sn-col":n.color,role:"group","aria-label":T("Sticky note","Note","Ti nòt")});
  if(n.min)el.setAttribute("data-sn-min","1");
  var body=h("div.sn-body",{contenteditable:"true",role:"textbox","aria-multiline":"true","aria-label":T("Sticky note","Note","Ti nòt"),"data-ph":T("Write a note…","Écrire une note…","Ekri yon nòt…"),spellcheck:"true"});
  fromModel(n.doc,body,0);
  function keep(){n.doc=toModel(body,0);n.ts=Date.now();save();}
  body.addEventListener("input",keep);
  /* build 146, her words (29 November 2026): "Add autoscroll to the sticky notes so i don't have to keep expanding the page". The note follows
     the pen: the line being written stays in sight (the browser's own scrolling of a written field is not the same in every web view), and a
     soft fade at the foot says there is more below, since Clavis draws no scroll bar. */
  body.addEventListener("input",function(){requestAnimationFrame(function(){follow(body);});});
  body.addEventListener("keyup",function(e){if(/^(Arrow|Page|Home|End|Enter|Backspace|Delete)/.test(e.key))follow(body);});
  body.addEventListener("scroll",function(){more(body);});
  setTimeout(function(){more(body);},0);
  /* what arrives from elsewhere comes in as words (or as a picture), never as foreign markup */
  body.addEventListener("paste",function(e){var cd=e.clipboardData;if(!cd)return;e.preventDefault();
    var file=null;try{for(var i=0;i<cd.items.length;i++)if(cd.items[i].kind==="file"&&/^image\//.test(cd.items[i].type)){file=cd.items[i].getAsFile();break;}}catch(x){}
    if(file){picture(file,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});return;}
    var text=cd.getData("text/plain");if(!text)return;try{document.execCommand("insertText",false,text);}catch(x){}keep();});
  body.addEventListener("drop",function(e){var dt=e.dataTransfer;if(!dt)return;e.preventDefault();var file=dt.files&&dt.files[0];
    if(file){picture(file,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});return;}
    var text=dt.getData("text/plain");if(!text)return;body.focus();try{document.execCommand("insertText",false,text);}catch(x){}keep();});
  function iconKey(sym,title,fn){var b=h("button.sn-iconbtn",{type:"button",title:title,"aria-label":title},sym);b.addEventListener("click",function(e){e.stopPropagation();fn(b);});return b;}
  var grip=h("div.sn-grip",{title:T("Drag to move","Glisser pour déplacer","Trennen pou deplase")});
  var mac=/Mac|iPhone|iPad/.test(navigator.platform||"");
  el.appendChild(h("div.sn-head",null,[
    iconKey("+",T("New note","Nouvelle note","Nouvo nòt"),function(){S.create();}),grip,
    iconKey("↶",T("Undo","Annuler","Defèt")+(mac?" (⌘Z)":" (Ctrl+Z)"),function(){try{body.focus();document.execCommand("undo");}catch(x){}}),
    iconKey("↷",T("Redo","Rétablir","Refè")+(mac?" (⇧⌘Z)":" (Ctrl+Y)"),function(){try{body.focus();document.execCommand("redo");}catch(x){}}),
    iconKey("⋯",T("Menu","Menu","Meni"),function(b){openMenu(n,b);}),
    iconKey("✕",T("Close (unpin)","Fermer (détacher)","Fèmen (detache)"),function(){S.togglePin(n.id);})]));
  el.appendChild(body);
  /* the tools: bold, italic, underline, strikethrough, a list, a picture, and Save (which Carpe Diem shows first) */
  var tools=h("div.sn-tools");
  function tool(label,cmd,title,cls){var b=h("button.sn-tool"+(cls?"."+cls:""),{type:"button",title:title,"aria-label":title},label);
    b.addEventListener("mousedown",function(e){e.preventDefault();});
    b.addEventListener("click",function(e){e.preventDefault();body.focus();try{document.execCommand(cmd,false,null);}catch(x){}keep();});return b;}
  tools.appendChild(tool("B","bold",T("Bold","Gras","Gra"),"snb"));
  tools.appendChild(tool("I","italic",T("Italic","Italique","Italik"),"sni"));
  tools.appendChild(tool("U","underline",T("Underline","Souligné","Souliye"),"snu"));
  tools.appendChild(tool("ab","strikeThrough",T("Strikethrough","Barré","Bare"),"sns"));
  tools.appendChild(tool("•","insertUnorderedList",T("Bulleted list","Liste à puces","Lis ak pwen")));
  var file=h("input.sn-file",{type:"file",accept:"image/*",hidden:true,tabindex:"-1","aria-hidden":"true"});
  file.addEventListener("change",function(){var f=file.files&&file.files[0];file.value="";picture(f,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});});
  var pic=h("button.sn-tool.sn-pic",{type:"button",title:T("Insert a picture","Insérer une image","Mete yon foto"),"aria-label":T("Insert a picture","Insérer une image","Mete yon foto"),
    html:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L6 21"/></svg>'});
  pic.addEventListener("mousedown",function(e){e.preventDefault();});pic.addEventListener("click",function(e){e.preventDefault();file.click();});
  tools.appendChild(pic);
  var saveKey=h("button.sn-tool.sn-save",{type:"button",title:T("Save this note now (it also saves itself as you write)","Enregistrer cette note maintenant (elle s’enregistre aussi pendant que vous écrivez)","Anrejistre nòt sa a kounye a (li anrejistre tou pandan w ap ekri)")},T("Save","Enregistrer","Anrejistre"));
  saveKey.addEventListener("mousedown",function(e){e.preventDefault();});
  saveKey.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();n.doc=toModel(body,0);save(true);
    saveKey.textContent=T("Saved","Enregistré","Anrejistre ✓");setTimeout(function(){saveKey.textContent=T("Save","Enregistrer","Anrejistre");},1200);});
  tools.appendChild(saveKey);
  el.appendChild(tools);el.appendChild(file);
  if(n.w)el.style.width=n.w+"px";if(n.h)el.style.height=n.h+"px";
  /* build 146: a note never grows past the foot of the window; from there its words scroll inside it, following the pen (follow) */
  el.__fit=function(){var top=el.getBoundingClientRect().top;el.style.maxHeight=Math.max(120,Math.round((window.innerHeight||800)-Math.max(0,top)-14))+"px";more(body);};
  setTimeout(el.__fit,0);
  /* its corner and edges grow it, its top carries it (src/floating.js, which Othello's Saved posts window uses too) */
  LV.floating(el,n,{grip:grip,corner:h("div.sn-resize",{title:T("Resize","Redimensionner","Chanje gwosè")}),save:function(){save();}});
  /* where it stands: on the page, never off it */
  var x=Math.max(0,Math.min(n.x||90,innerWidth-214)),y=Math.max(0,Math.min(n.y||100,innerHeight-164));
  if((n.x||0)>innerWidth-60||(n.y||0)>innerHeight-60){var i=list.indexOf(n);if(i<0)i=0;x=90+(i%5)*20;y=100+(i%5)*20;}
  n.x=x;n.y=y;el.style.left=x+"px";el.style.top=y+"px";el.style.zIndex=String(++Z);
  el.addEventListener("pointerdown",function(){el.style.zIndex=String(++Z);},true);
  if(born&&!still()){el.classList.add("cd-born");setTimeout(function(){el.classList.remove("cd-born");},360);}
  return el;}

/* ---------- the notes on the page ---------- */
var pins=null;
function render(bornId){closeMenu();
  if(!pins||!pins.isConnected){pins=h("div#sticky-pins",{role:"region","aria-label":T("Schedae: sticky notes","Schedae : notes autocollantes","Schedae: ti nòt")});document.body.appendChild(pins);}
  LV.clear(pins);list.filter(function(n){return n.pinned;}).forEach(function(n){pins.appendChild(card(n,n.id===bornId));});}
S.render=render;
var resizeWait=0;
window.addEventListener("resize",function(){clearTimeout(resizeWait);resizeWait=setTimeout(function(){if(!pins)return;var moved=false;
  list.forEach(function(n){var x=Math.max(0,Math.min(n.x||90,innerWidth-214)),y=Math.max(0,Math.min(n.y||100,innerHeight-164));
    if(x!==n.x||y!==n.y){n.x=x;n.y=y;moved=true;var el=cardOf(n.id);if(el){el.style.left=x+"px";el.style.top=y+"px";}}});if(moved)save();},180);});

/* ---------- a note's ⋯ menu: its paper, fold, unpin, the list, Tabula, the library, copy, delete ----------
   build 135: the look she approved (28 November 2026: "I approve of all of the sticky notes new colour swatches and the new menu panel look
   with the raised 3D popped out look"); the same menu serves a note on the page and a row of the notes list (inList) */
function closeMenu(){var m=document.querySelector(".sticky-card-menu-back");if(m)m.remove();}
function keepWords(n){var c=cardOf(n.id),b=c&&c.querySelector(".sn-body");if(b){n.doc=toModel(b,0);save(true);}}
function openMenu(n,btn,inList){closeMenu();if(!inList)closePanel(true);
  var back=h("div.sticky-card-menu-back");back.addEventListener("click",function(e){if(e.target===back)back.remove();});
  var r=btn.getBoundingClientRect(),left=Math.min(Math.round(inList?r.right-206:r.left),(innerWidth||360)-214);
  var box=h("div.sn-menu",{role:"menu","aria-label":T("Menu","Menu","Meni")});
  box.style.left=Math.max(8,left)+"px";box.style.top=Math.max(8,Math.min(Math.round(r.bottom+4),innerHeight-360))+"px";
  var dots=h("div.sn-dots",{role:"group","aria-label":T("Paper colour","Couleur du papier","Koulè papye a")});
  PAPERS.forEach(function(p){var d=h("button.sn-dot",{type:"button","data-sn-col":p.id,"aria-label":paperLabel(p),title:paperLabel(p),"aria-pressed":String(paper(n.color).id===p.id)});
    d.addEventListener("click",function(){n.color=p.id;save(true);var c=cardOf(n.id);if(c)c.setAttribute("data-sn-col",p.id);
      var rd=document.querySelector('[data-sn-row="'+n.id+'"] .sn-rowdot');if(rd)rd.setAttribute("data-sn-col",p.id);
      Array.prototype.forEach.call(dots.children,function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-sn-col")===p.id));});});
    dots.appendChild(d);});
  box.appendChild(dots);
  function item(label,fn,cls){var b=h("button.sn-mbtn"+(cls?"."+cls:""),{type:"button",role:"menuitem"},label);b.addEventListener("click",fn);box.appendChild(b);return b;}
  if(inList){
    item(n.pinned?T("Show the note","Montrer la note","Montre nòt la"):T("Put it on the page","La remettre sur la page","Remete l sou paj la"),function(){back.remove();closePanel(true);S.show(n.id);});
    if(n.pinned)item(T("Tuck it away","La ranger","Sere l"),function(){back.remove();S.togglePin(n.id);});
  }else{
    item(n.min?T("Unfold note","Déplier la note","Depliye nòt la"):T("Minimise note","Réduire la note","Pliye nòt la"),function(){n.min=!n.min;save(true);render();});
    item(T("Unpin note","Détacher la note","Detache nòt la"),function(){back.remove();S.togglePin(n.id);});
    item(T("Notes list","Liste des notes","Lis nòt yo"),function(){back.remove();openPanel();});}
  item(T("Send to Tabula","Envoyer à Tabula","Voye bay Tabula"),function(){back.remove();keepWords(n);if(inList)closePanel(true);S.toTabula(n.id);});
  item(T("To your library","Vers votre bibliothèque","Nan bibliyotèk ou"),function(){back.remove();keepWords(n);S.toLibrary(n.id);});
  item(T("Copy the note","Copier la note","Kopye nòt la"),function(){back.remove();S.copy(n.id);});
  box.appendChild(h("div.sn-menu-sep",{"aria-hidden":"true"}));
  item(T("Delete note","Supprimer la note","Efase nòt la"),function(){back.remove();S.remove(n.id);if(inList)setTimeout(function(){if(panelOpen())openPanel();},480);},"sn-danger");
  back.appendChild(box);document.body.appendChild(back);
  var first=box.querySelector(".sn-mbtn");if(first)try{first.focus({preventScroll:true});}catch(x){}}

/* ---------- the notes list (the 🗒️ key) ----------
   build 137, her words (28 November 2026): "The Schedae panel is way too big and looks nothing like what I requested" (she had asked for
   "full and exact parity with Ingenium"). As Ingenium's (openSchedae, #schedaePanel): a small card at the foot of the side keys, its title
   and New note, the search, and each note a row, its paper's stone and its first words, with Pin, To Tabula and Delete. Pressed, a note comes
   to the front (onto the page if it was tucked away). The backdrop, Escape and the 🗒️ key let it go. */
function panelOpen(){return !!document.querySelector(".sticky-panel-back");}
function closePanel(quiet){var p=document.querySelector(".sticky-panel-back");if(!p)return;p.remove();if(!quiet){var f=$("fab-notes");if(f)try{f.focus({preventScroll:true});}catch(x){}}}
function dayOf(ts){try{return new Date(ts).toLocaleDateString(LV.loc(),{day:"numeric",month:"short"});}catch(e){return "";}}
function rowOf(n){var p=paper(n.color),r=h("div.sn-row",{"data-sn-row":n.id});r.__pv=plain(n.doc).toLowerCase();
  var tip=n.pinned?T("Show this note","Montrer cette note","Montre nòt sa a"):T("Put this note back on the page","Remettre cette note sur la page","Remete nòt sa a sou paj la");
  var main=h("button.sn-row-main",{type:"button","data-tip":tip,"aria-label":tip+": "+preview(n)},[
    h("span.sn-rowdot",{"data-sn-col":p.id,title:tr(p.name),"aria-hidden":"true"}),
    h("span.sn-row-t",null,[h("b",{text:preview(n)}),h("small",{text:(n.pinned?"":T("tucked away","rangée","sere")+(n.ts?" · ":""))+(n.ts?dayOf(n.ts):"")})])]);
  main.addEventListener("click",function(){closePanel(true);S.show(n.id);});
  var pin=UI.key(n.pinned?T("Unpin","Détacher","Detache"):T("Pin","Épingler","Tache"),function(){S.togglePin(n.id);},"tiny",{"data-act":"pin"});
  var tab=UI.key(T("Send to Tabula","Envoyer à Tabula","Voye bay Tabula"),function(){keepWords(n);closePanel(true);S.toTabula(n.id);},"tiny",{"data-act":"tabula"});
  var del=UI.key(T("Delete","Supprimer","Efase"),function(){S.remove(n.id);},"tiny ghost sn-del",{"data-act":"delete"});
  r.appendChild(main);r.appendChild(h("div.sn-row-keys",null,[pin,tab,del]));return r;}
function openPanel(){closePanel(true);closeMenu();
  var back=h("div.sticky-panel-back");back.addEventListener("click",function(e){if(e.target===back)closePanel();});
  var box=h("div.sn-panel#sn-panel",{role:"dialog","aria-modal":"true","aria-labelledby":"sn-panel-title"});
  var newKey=UI.key(T("New note","Nouvelle note","Nouvo nòt"),function(){closePanel(true);S.create();},"small primary",{id:"sn-new"});
  box.appendChild(h("div.sn-panel-head",null,[h("h3.sn-panel-title#sn-panel-title",{text:"Schedae"}),list.length?h("span.sn-count",{text:String(list.length)}):null,newKey]));
  var q=null,rows=h("div.sn-list");
  if(list.length){q=h("input.field.sn-search#sn-search",{type:"search",placeholder:T("Search notes…","Rechercher des notes…","Chèche nan nòt yo…"),"aria-label":T("Search notes…","Rechercher des notes…","Chèche nan nòt yo…"),autocomplete:"off",spellcheck:"false"});
    q.addEventListener("input",function(){var v=q.value.toLowerCase().trim();LV.qsa(".sn-row",rows).forEach(function(r){r.hidden=!!v&&(r.__pv||"").indexOf(v)<0;});});box.appendChild(q);}
  else rows.appendChild(h("p.sn-empty",{text:T("No notes yet. A new note floats on every page until you unpin it, and its words can go to Tabula or into your library.","Aucune note pour l’instant. Une nouvelle note flotte sur chaque page jusqu’à ce que vous la détachiez, et ses mots peuvent aller dans Tabula ou dans votre bibliothèque.","Poko gen nòt. Yon nouvo nòt rete sou chak paj jiskaske ou detache l, e mo li yo ka ale nan Tabula oswa nan bibliyotèk ou.")}));
  list.slice().sort(function(a,b){return (b.pinned?1:0)-(a.pinned?1:0)||(b.ts||0)-(a.ts||0);}).forEach(function(n){rows.appendChild(rowOf(n));});
  box.appendChild(rows);back.appendChild(box);document.body.appendChild(back);
  setTimeout(function(){try{(q||newKey).focus({preventScroll:true});}catch(x){}},30);}
/* a note shown from the list: onto the page if it was tucked away, to the front, and a soft light round it for a moment */
S.show=function(id){var n=byId(id);if(!n)return;if(!n.pinned){n.pinned=true;save(true);render();}
  var el=cardOf(id);if(!el)return;el.style.zIndex=String(++Z);el.classList.remove("sn-flash");void el.offsetWidth;
  if(!still()){el.classList.add("sn-flash");setTimeout(function(){el.classList.remove("sn-flash");},1300);}
  var b=el.querySelector(".sn-body");if(b)try{b.focus({preventScroll:true});}catch(e){}};
S.panel=openPanel;
S.toggle=function(){if(panelOpen())closePanel();else openPanel();};
S.badge=function(){};
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;
  if(document.getElementById("cd-em-menu"))return;
  if(document.querySelector(".sticky-card-menu-back")){e.preventDefault();closeMenu();return;}
  if(panelOpen()){e.preventDefault();closePanel();}},true);
/* the notes come with Clavis: shown once the page is drawn, and again when the language or the dress changes */
function start(){render();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(start,0);});else setTimeout(start,0);
LV.on("settings",function(k){if(k==="lang"&&pins)render();});
window.addEventListener("storage",function(e){if(e.key!==KEY)return;try{var a=JSON.parse(e.newValue||"[]");if(Array.isArray(a)){list=a;render();}}catch(x){}});
})();
