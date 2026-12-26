/* OTHELLO'S SAVED POSTS WINDOW. It looks and moves as a sticky note does (note.css and floating.js come from the notes'
   own code). It is a small view of its own that Othello's window lays over any page, also over a news site or a platform,
   so nothing is put into those pages. Othello keeps the list and says where the window stands. */
(function(){
"use strict";
var TOKEN=document.querySelector('meta[name="token"]').content,framed=window.parent!==window,root=document.documentElement;
function api(path,body){return fetch(path,{method:body?"POST":"GET",headers:{"X-Token":TOKEN,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined})
  .then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||"Othello did not answer.");return d;});});}
function h(tag,at,kids){var e=document.createElement(tag);Object.keys(at||{}).forEach(function(k){if(k==="on")e.addEventListener("click",at.on);else if(k==="cls")e.className=at.cls;else e.setAttribute(k,at[k]);});
  [].concat(kids==null?[]:kids).forEach(function(k){if(k!=null)e.appendChild(typeof k==="string"?document.createTextNode(k):k);});return e;}
var dark=matchMedia("(prefers-color-scheme: dark)");
function dress(){root.setAttribute("data-dress",dark.matches?"night":"day");}dress();dark.addEventListener("change",dress);

var n={x:0,y:0,w:340,h:420},area=[1200,800],folded=false,items=[],seen="",timer=0;
var el=h("div",{cls:"sticky-note saved",role:"dialog","aria-label":"Saved posts","data-sn-col":"ivory"}),grip=h("div",{cls:"sn-grip",title:"Drag to move"},h("span",{cls:"sn-title"},"Saved posts"));
function key(sign,title,fn){return h("button",{cls:"sn-iconbtn",type:"button",title:title,"aria-label":title,on:fn},sign);}
var fold=key("–","Fold to its head",function(){folded=!folded;if(folded)el.setAttribute("data-sn-min","1");else el.removeAttribute("data-sn-min");fold.textContent=folded?"▢":"–";fold.title=folded?"Unfold":"Fold to its head";put(n,"both");keep();});
el.appendChild(h("div",{cls:"sn-head"},[key("+","Save the page that is open",function(){add();}),grip,fold,key("✕","Close",function(){api("/api/saved/window",{open:false});if(framed)parent.postMessage({othello:"saved-changed"},"*");})]));
var say=h("div",{cls:"say",role:"status",hidden:""}),find=h("input",{cls:"sn-find",type:"search",placeholder:"Find in saved posts","aria-label":"Find in saved posts"}),body=h("div",{cls:"sn-body",tabindex:"0"});
el.appendChild(say);el.appendChild(find);el.appendChild(body);document.body.appendChild(el);find.addEventListener("input",draw);
document.addEventListener("keydown",function(e){if(e.key==="Escape")api("/api/saved/window",{open:false}).then(function(){if(framed)parent.postMessage({othello:"saved-changed"},"*");});});

/* the window itself is moved: by Othello, or, in a web browser, by the page around this frame. One request at a time, the
   latest place last, so the window follows the hand and never lags behind a queue. */
var going=false,next=null;
function put(n){next={x:n.x,y:n.y,w:n.w,h:n.h,folded:folded};if(framed)parent.postMessage({othello:"saved-place",place:next},"*");if(!going)send();}
function send(){if(!next)return;var p=next;next=null;going=true;api("/api/saved/window",p).then(done,done);function done(){going=false;send();}}
function keep(){api("/api/saved/window",{x:n.x,y:n.y,w:n.w,h:n.h,folded:folded,keep:true}).catch(function(){});}
LV.floating(el,n,{grip:grip,corner:h("div",{cls:"sn-resize",title:"Resize"}),save:keep,screen:true,put:put,min:[240,170],room:function(){return [Math.max(0,area[0]-80),Math.max(0,area[1]-40)];}});

function tell(t,bad){say.textContent=t||"";say.hidden=!t;say.classList.toggle("bad",!!bad);}
function add(){tell("Saving…");api("/api/saved/add",{}).then(function(r){tell(r.already?"This page was already saved.":"Saved.");look();},function(e){tell(e.message,true);});}
function day(t){if(!t)return null;if(/^\d{4}$/.test(t))return t;var d=new Date(t);return isNaN(d)?String(t).slice(0,20):d.toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"});}
function row(x){return h("div",{cls:"item","data-id":x.id},[h("b",{dir:"auto"},x.title||x.url),
  h("small",{},[x.source||"source not known",x.platform||"Web",day(x.date)||"date not given"].join(" · ")),
  h("small",{},x.stage2?"Saved in Stage 2, "+day(x.saved_at):"Saved "+day(x.saved_at)+" by "+x.by),
  h("button",{cls:"go",type:"button",title:x.url+"\nOpens in Clavis",on:function(){api("/api/saved/open",{url:x.url}).then(function(){tell("");if(framed)parent.postMessage({othello:"open-link",url:x.url},"*");},function(e){tell(e.message,true);});}},x.url.replace(/^https?:\/\/(www\.)?/,"")),
  x.stage2?null:key("✕","Take out of saved posts",function(){api("/api/saved/remove",{id:x.id}).then(look,function(e){tell(e.message,true);});})]);}
function draw(){var q=find.value.trim().toLowerCase(),list=items.filter(function(x){return !q||[x.title,x.source,x.platform,x.url].join(" ").toLowerCase().indexOf(q)>=0;});
  body.replaceChildren.apply(body,list.length?list.map(row):[h("p",{cls:"empty"},items.length?"Nothing saved matches these words.":"Nothing is saved yet. Press + to save the page that is open. Posts you save in Stage 2 are listed here too.")]);}
function look(){clearTimeout(timer);return api("/api/saved").then(function(d){area=d.room;var w=d.window;
    if(!going&&!el.classList.contains("sn-dragging")){n.x=w.x;n.y=w.y;n.w=w.w;n.h=w.h;}
    if(w.folded!==folded&&!going){folded=w.folded;if(folded)el.setAttribute("data-sn-min","1");else el.removeAttribute("data-sn-min");fold.textContent=folded?"▢":"–";}
    var s=JSON.stringify(d.items);if(s!==seen){seen=s;items=d.items;draw();}},function(e){tell(e.message,true);}).then(function(){timer=setTimeout(look,2500);});}
look();
})();
