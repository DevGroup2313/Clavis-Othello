/* Copied by tools/build.py from src/floating.js. Do not change it here. */
/* CLAVIS OTHELLO · THE FLOATING WINDOW. What a sticky note does under the hand, in one place: its top carries it, its
   corner and every edge grow it, and it stays within reach. Taken out of schedae.js as it was, so that the sticky notes
   and Othello's Saved posts window (platforms/othello/saved) are moved and sized by the same code.
     el    the window                n     what is kept of it: x, y, w, h
     o     grip      the part that carries it            corner    the part that grows it
           save()    called when the hand lets go        screen    count on the screen: for a window that itself moves
           min       its least width and height          room()    how far it may go, [width, height]
           put(n, what)  puts it there ("move", "size", "both"); without it the element itself is placed */
(function(){
"use strict";
var LV=window.LV||(window.LV={});
LV.floating=function(el,n,o){
  var save=o.save||function(){},X=o.screen?"screenX":"clientX",Y=o.screen?"screenY":"clientY",min=o.min||[150,120],grip=o.grip,corner=o.corner;
  var room=o.room||function(){return [innerWidth-214,innerHeight-164];};
  var put=o.put||function(n,what){if(what!=="move"){el.style.width=n.w+"px";el.style.height=n.h+"px";}if(what!=="size"){el.style.left=n.x+"px";el.style.top=n.y+"px";}};
  /* the corner grows the note */
  var rz=null;
  corner.addEventListener("pointerdown",function(e){e.preventDefault();rz={sx:e[X],sy:e[Y],ow:el.offsetWidth,oh:el.offsetHeight};try{corner.setPointerCapture(e.pointerId);}catch(x){}});
  corner.addEventListener("pointermove",function(e){if(!rz)return;n.w=Math.max(min[0],rz.ow+(e[X]-rz.sx));n.h=Math.max(min[1],rz.oh+(e[Y]-rz.sy));put(n,"size");});
  corner.addEventListener("pointerup",function(){if(rz){rz=null;save();}});corner.addEventListener("pointercancel",function(){rz=null;});
  el.appendChild(corner);
  /* every edge grows it too (Carpe Diem's edges: four sides and three corners) */
  [["n","ns-resize"],["s","ns-resize"],["e","ew-resize"],["w","ew-resize"],["ne","nesw-resize"],["sw","nesw-resize"],["nw","nwse-resize"]].forEach(function(g){
    var k=g[0],edge=document.createElement("div"),on=null;edge.className="cd-sn-edge cd-sn-edge-"+k;edge.setAttribute("aria-hidden","true");edge.style.cursor=g[1];
    edge.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();var r=el.getBoundingClientRect();on={sx:e[X],sy:e[Y],x:n.x,y:n.y,w:r.width,h:r.height};try{edge.setPointerCapture(e.pointerId);}catch(x){}});
    edge.addEventListener("pointermove",function(e){if(!on)return;var dx=e[X]-on.sx,dy=e[Y]-on.sy,x=on.x,y=on.y,w=on.w,hh=on.h;
      if(k.indexOf("e")>=0)w=on.w+dx;if(k.indexOf("w")>=0){w=on.w-dx;x=on.x+dx;}if(k.indexOf("s")>=0)hh=on.h+dy;if(k.indexOf("n")>=0){hh=on.h-dy;y=on.y+dy;}
      if(w<min[0]){if(k.indexOf("w")>=0)x-=min[0]-w;w=min[0];}if(hh<min[1]){if(k.indexOf("n")>=0)y-=min[1]-hh;hh=min[1];}
      n.w=Math.round(w);n.h=Math.round(hh);n.x=Math.max(0,Math.round(x));n.y=Math.max(0,Math.round(y));put(n,"both");});
    function up(){if(on){on=null;save();}}edge.addEventListener("pointerup",up);edge.addEventListener("pointercancel",up);el.appendChild(edge);});
  /* the top carries the note anywhere on the page */
  var drag=null,frame=0;
  grip.addEventListener("pointerdown",function(e){drag={sx:e[X],sy:e[Y],ox:n.x||90,oy:n.y||100};try{grip.setPointerCapture(e.pointerId);}catch(x){}grip.style.cursor="grabbing";el.classList.add("sn-dragging");});
  grip.addEventListener("pointermove",function(e){if(!drag)return;if(!(e.buttons&1)&&e.pointerType==="mouse"){drag=null;grip.style.cursor="";el.classList.remove("sn-dragging");return;}
    var far=room();n.x=Math.max(0,Math.min(drag.ox+(e[X]-drag.sx),far[0]));n.y=Math.max(0,Math.min(drag.oy+(e[Y]-drag.sy),far[1]));
    if(frame)return;frame=requestAnimationFrame(function(){frame=0;put(n,"move");});});
  function drop(){if(drag){drag=null;grip.style.cursor="";el.classList.remove("sn-dragging");save();}}
  grip.addEventListener("pointerup",drop);grip.addEventListener("pointercancel",drop);
};
})();

