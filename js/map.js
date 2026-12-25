(function(){
"use strict";
var NS="http://www.w3.org/2000/svg",C=Math.sqrt(3)/2,L=36,PITCH=L*1.12,BG="#0A0203",RED="#FF2B2B",DIM="#8F1418",GRID="#2A0709",W2=0.8,W3=0.4;
var I18=window.CitadelI18n||{lang:"en",set:function(){}},lang=I18.lang==="it"?"it":"en";
var UIS={en:{close:"Close",zin:"Zoom in",zout:"Zoom out",reset:"Reset view",tech:"Stack",ver:"Version",status:"Status",feat:"Features",
 st:{active:"Active",completed:"Completed",archived:"Archived"},draft:"DRAFT: not confirmed by the client",
 skip:"Skip to project list",projects:"Projects",nike:"NAO: project not affiliated with Nike",f_all:"all",hint:"Select a cube to explore a project. Use the filters to narrow the map.",hintx:"Dismiss",desc:"The Citadel is an independent technology and game development collective: Android apps, software, videogames and commissions. Interactive map of projects.",f_apps:"apps",f_clients:"clients",f_media:"media",title:"The Citadel | Independent Technology & Game Development",
 help:["commands:","  help                     this list","  ls [apps|clients|media]  list projects","  open <id|name>           open a project","  filter <all|apps|clients|media>","  lang <en|it>             language","  close                    close card","  clear"],
 unk:"unknown command: ",noMatch:"no project: ",many:"multiple matches: ",opened:"opened: ",filt:"filter: ",langset:"language: ",bad:"invalid argument: ",loading:"[ LOADING... ]",unavail:"[ UNAVAILABLE ]",map:"Isometric map of projects"},
 it:{close:"Chiudi",zin:"Ingrandisci",zout:"Riduci",reset:"Ripristina vista",tech:"Stack",ver:"Versione",status:"Stato",feat:"Caratteristiche",
 st:{active:"Attivo",completed:"Completato",archived:"Archiviato"},draft:"BOZZA: non confermata dal cliente",
 skip:"Vai alla lista dei progetti",projects:"Progetti",nike:"NAO: progetto non affiliato a Nike",f_all:"tutti",hint:"Seleziona un cubo per esplorare un progetto. Usa i filtri per restringere la mappa.",hintx:"Chiudi",desc:"The Citadel è un collettivo indipendente di sviluppo tecnologico e videogiochi: app Android, software, videogiochi e commissioni. Mappa interattiva dei progetti.",f_apps:"app",f_clients:"clienti",f_media:"media",title:"The Citadel | Tecnologia e videogiochi indipendenti",
 help:["comandi:","  help                     questa lista","  ls [apps|clients|media]  elenca i progetti","  open <id|nome>           apri un progetto","  filter <all|apps|clients|media>","  lang <en|it>             lingua","  close                    chiudi scheda","  clear"],
 unk:"comando sconosciuto: ",noMatch:"nessun progetto: ",many:"più risultati: ",opened:"aperto: ",filt:"filtro: ",langset:"lingua: ",bad:"argomento non valido: ",loading:"[ CARICAMENTO... ]",unavail:"[ NON DISPONIBILE ]",map:"Mappa isometrica dei progetti"}};
var UI=UIS[lang],filter="all";
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var booted=false,D,host,svg,card,POS={},byId={},view,curId=null,home,dragged=false;
function el(n,a,p){var e=document.createElementNS(NS,n),k;for(k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pts(a){return a.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" ")}
function T(o){return typeof o==="string"?o:(o[lang]||o.en)}
/* ---------- drawing ---------- */
function cube(g,x,y,p){
 var lt=-C*L,rt=C*L,top=y-L,hex=[[x,top-L/2],[x+rt,top],[x+rt,y],[x,y+L/2],[x+lt,y],[x+lt,top]],
  G=el("g",{"class":"cube","data-id":p.id},g),lit=p.state==="active",cy=y-L/2;
 el("polygon",{points:pts(hex),fill:BG},G);
 [[x+lt,y],[x+rt,y],[x,top-L/2]].forEach(function(q){el("line",{x1:x,y1:cy,x2:q[0],y2:q[1],stroke:DIM,"stroke-width":W3,"stroke-dasharray":"3 3","class":"hid"},G)});
 var TP=[[x,top-L/2],[x+rt,top],[x,top+L/2],[x+lt,top]],LF=[[x+lt,y],[x,y+L/2],[x,top+L/2],[x+lt,top]],RF=[[x,y+L/2],[x+rt,y],[x+rt,top],[x,top+L/2]];
 [TP,LF,RF].forEach(function(f){el("polygon",{points:pts(f),"class":"edge",pathLength:"1"},G)});
 function win(f,u0,u1,v0,v1){var o=f[0],a=[f[1][0]-o[0],f[1][1]-o[1]],b=[f[3][0]-o[0],f[3][1]-o[1]];
  function P(u,v){return[o[0]+a[0]*u+b[0]*v,o[1]+a[1]*u+b[1]*v]}
  el("polygon",{"class":"win",points:pts([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)]),fill:lit?RED:"none",stroke:lit?RED:DIM,"stroke-width":lit?W3:W2},G)}
 [LF,RF].forEach(function(f){win(f,.16,.42,.3,.7);win(f,.58,.84,.3,.7)});
 el("polygon",{points:pts(hex),"class":"hit",tabindex:"0",role:"button","aria-label":T(p.name)+" ["+p.tag+"]","data-id":p.id},G);
 el("polygon",{points:pts(hex),"class":"ring","pointer-events":"none"},G);
 POS[p.id]=[x,y-L/2];return G}
function label(g,x,y,side,p){
 var d=side==="left"?-1:1,x0=x+d*C*L,x1=x+d*(C*L+14),yy=y-L/2,anc=side==="left"?"end":"start",tx=x1+d*6;
 el("line",{x1:x0,y1:yy,x2:x1,y2:yy,stroke:DIM,"stroke-width":W2,"stroke-dasharray":"3 3","class":"lab","data-for":p.id},g);
 el("text",{x:tx,y:yy-2,"text-anchor":anc,"class":"lbl lab","data-for":p.id},g).textContent=T(p.name);
 el("text",{x:tx,y:yy+16,"text-anchor":anc,"class":"lbl t2 lab","data-for":p.id},g).textContent="["+p.tag+"]";
 var w=210;el("rect",{x:side==="left"?tx-w:tx,y:yy-22,width:w,height:44,"class":"hit lhit","data-id":p.id},g)}
function route(g,x0,y0,x1,y1){var a=(2*(y1-y0)+(x1-x0)/C)/2;
 var q=pts([[x0,y0],[x0+a*C,y0+a*.5],[x1,y1]]);
 el("polyline",{points:q,fill:"none",stroke:DIM,"stroke-width":W2,"class":"cable",pathLength:"1"},g);
 el("polyline",{points:q,fill:"none","class":"pulse",pathLength:"100"},g);
 [[x0,y0],[x1,y1]].forEach(function(q){el("circle",{cx:q[0],cy:q[1],r:3,fill:RED},g)})}
function build(){
 svg=el("svg",{viewBox:"-700 -330 1400 560",role:"group","aria-label":"Map","preserveAspectRatio":"xMidYMid meet"});
 var grid=el("g",{},svg),k,N=1600;
 for(k=-N;k<=N;k+=80){
  el("line",{x1:(k+N)*C,y1:(k-N)*.5,x2:(k-N)*C,y2:(k+N)*.5,stroke:GRID,"stroke-width":W3},grid);
  el("line",{x1:(-N-k)*C,y1:(-N+k)*.5,x2:(N-k)*C,y2:(N+k)*.5,stroke:GRID,"stroke-width":W3},grid)}
 var cab=el("g",{},svg),o=D.stacks[0].pos;
 D.stacks.slice(1).forEach(function(st){route(cab,o[0],o[1],st.pos[0],st.pos[1])});
 D.stacks.slice().sort(function(a,b){return a.pos[1]-b.pos[1]}).forEach(function(st){
  var g=el("g",{"class":"stack","data-stack":st.id},svg),x=st.pos[0],y0=st.pos[1],
   ps=D.projects.filter(function(p){return p.stack===st.id}).sort(function(a,b){return a.floor-b.floor}),f=1.6*L;
  el("polygon",{points:pts([[x,y0-f/2],[x+f*C,y0],[x,y0+f/2],[x-f*C,y0]]),fill:BG,stroke:DIM,"stroke-width":W2},g);
  ps.forEach(function(p,i){var yy=y0-i*PITCH;cube(g,x,yy,p);label(g,x,yy,st.side,p)});
  el("text",{x:x,y:y0-(ps.length-1)*PITCH-L*1.5-14,"text-anchor":"middle","class":"lbl lab"},g).textContent=st.n+" // "+st.title});
 host.innerHTML="";host.appendChild(svg);showHint();if(!RM&&!booted){booted=true;boot()}}
function boot(){svg.classList.add("booting");
 var ss=svg.querySelectorAll(".stack");
 Array.prototype.forEach.call(ss,function(g,i){Array.prototype.forEach.call(g.querySelectorAll(".cube"),function(c,j){
  Array.prototype.forEach.call(c.querySelectorAll(".edge"),function(e){e.style.animationDelay=(i*.25+j*.12)+"s"})})});
 Array.prototype.forEach.call(svg.querySelectorAll(".cable"),function(c,i){c.style.animationDelay=(.2+i*.2)+"s"});
 Array.prototype.forEach.call(svg.querySelectorAll(".pulse"),function(c,i){c.style.animationDelay=(i*1.1)+"s"});
 setTimeout(function(){svg.classList.remove("booting")},2100)}
/* ---------- view ---------- */
function size(){return{w:host.clientWidth||1,h:host.clientHeight||1}}
function apply(){var s=size();view.h=view.w*s.h/s.w;svg.setAttribute("viewBox",[view.x,view.y,view.w,view.h].map(function(n){return n.toFixed(2)}).join(" "))}
function clampV(v){v.w=Math.max(200,Math.min(2200,v.w));var s=size(),hh=v.w*s.h/s.w;
 v.x=Math.max(-1000-v.w/2,Math.min(1000-v.w/2,v.x));v.y=Math.max(-600-hh/2,Math.min(500-hh/2,v.y));return v}
function fit(cx,cy,w){var s=size();return clampV({x:cx-w/2,y:cy-w*s.h/s.w/2,w:w})}
function homeView(){var s=size();return fit(0,-70,Math.min(1400,s.w/.85))}
var raf=0;
function go(to,instant){cancelAnimationFrame(raf);var from={x:view.x,y:view.y,w:view.w};
 if(RM||instant){view.x=to.x;view.y=to.y;view.w=to.w;apply();return}
 var t0=performance.now(),dur=380;
 (function step(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
  view.x=from.x+(to.x-from.x)*e;view.y=from.y+(to.y-from.y)*e;view.w=from.w+(to.w-from.w)*e;apply();
  if(k<1)raf=requestAnimationFrame(step)})(t0)}
function zoomAt(f,px,py){var s=size(),wx=view.x+px/s.w*view.w,wy=view.y+py/s.w*view.w,nw=Math.max(200,Math.min(2200,view.w*f)),r=nw/view.w;
 view.x=wx-(wx-view.x)*r;view.y=wy-(wy-view.y)*r;view.w=nw;clampV(view);apply()}
function zoomC(f){var s=size();cancelAnimationFrame(raf);zoomAt(f,s.w/2,s.h/2)}
function pointers(){
 var P={},last=null,pan=null;
 host.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest(".ctl"))return;
  P[e.pointerId]={x:e.clientX,y:e.clientY};dragged=false;cancelAnimationFrame(raf);
  var ids=Object.keys(P);last=ids.length===2?dist():null;pan={x:e.clientX,y:e.clientY,sx:0}});
 function dist(){var a=Object.keys(P).map(function(k){return P[k]});return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
 host.addEventListener("pointermove",function(e){if(!P[e.pointerId])return;var ids=Object.keys(P),s=size(),old=P[e.pointerId];
  if(ids.length>=2){P[e.pointerId]={x:e.clientX,y:e.clientY};var d=dist();if(last){var a=ids.map(function(k){return P[k]}),r=host.getBoundingClientRect();
    zoomAt(last/d,(a[0].x+a[1].x)/2-r.left,(a[0].y+a[1].y)/2-r.top);dragged=true}last=d;return}
  var dx=e.clientX-old.x,dy=e.clientY-old.y;
  if(!dragged&&Math.hypot(e.clientX-pan.x,e.clientY-pan.y)<6)return;
  if(!dragged){dragged=true;try{host.setPointerCapture(e.pointerId)}catch(_){}host.classList.add("drag")}
  P[e.pointerId]={x:e.clientX,y:e.clientY};var k=view.w/s.w;view.x-=dx*k;view.y-=dy*k;clampV(view);apply()});
 function up(e){delete P[e.pointerId];last=null;if(!Object.keys(P).length)host.classList.remove("drag")}
 host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);
 host.addEventListener("wheel",function(e){e.preventDefault();var r=host.getBoundingClientRect();zoomAt(Math.exp(e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false})}
/* ---------- card ---------- */
function row(parent,k,v){var r=h("div","row");r.appendChild(h("span","k",k));r.appendChild(h("span","v",v));parent.appendChild(r)}
function showCard(p){
 card.innerHTML="";
 var b=h("button","ctl close",UI.close);b.type="button";b.setAttribute("aria-label",UI.close);b.addEventListener("click",function(){closeCard(true)});card.appendChild(b);
 var t=h("h2",null,T(p.name));t.id="card-h";card.appendChild(t);
 var st=D.stacks.filter(function(s){return s.id===p.stack})[0];
 card.appendChild(h("p","t2",st.n+" // "+st.title+" ["+p.tag+"]"));
 if(p.draft)card.appendChild(h("p","draft","[DRAFT] "+UI.draft));
 row(card,UI.status,UI.st[p.state]||p.state);
 if(p.note)row(card,"",T(p.note));
 if(p.version)row(card,UI.ver,p.version);
 if(p.tech&&p.tech.length)row(card,UI.tech,p.tech.join(", "));
 T(p.desc).split("\n\n").forEach(function(x){card.appendChild(h("p",null,x))});
 if(p.features){var f=T(p.features),ul=h("ul");f.forEach(function(x){ul.appendChild(h("li",null,x))});card.appendChild(h("h3",null,UI.feat));card.appendChild(ul)}
 if(p.avatars){var g=h("ul","avatars");p.avatars.forEach(function(v){var li=h("li"),a=h("a","av");a.href=v.url;a.target="_blank";a.rel="noopener noreferrer";var im=h("img");im.src=v.img;im.alt="";im.width=96;im.height=96;im.loading="lazy";a.appendChild(im);a.appendChild(h("span","n",v.label));a.appendChild(h("span","s",T(v.sub)));li.appendChild(a);g.appendChild(li)});card.appendChild(g)}
 if(p.notice)card.appendChild(h("p","t2",T(p.notice)));
 if(p.links&&p.links.length){var d=h("div","links");p.links.forEach(function(l){var a;if(l.action==="play-escape"){a=h("button","btn",T(l.label));a.type="button";a.addEventListener("click",function(){openGame(a)})}else{a=h("a","btn",T(l.label));a.href=l.url;a.rel="noopener noreferrer";if(/^https?:/.test(l.url))a.target="_blank"}if(a.target==="_blank")a.classList.add("ext");d.appendChild(a)});if(d.firstChild)d.firstChild.classList.add("pri");card.appendChild(d)}
 card.hidden=false;card.setAttribute("aria-labelledby","card-h");host.parentNode.classList.add("open")}
function mark(id){var a=svg.querySelector(".cube.active");if(a)a.classList.remove("active");var n=id&&svg.querySelector('.cube[data-id="'+id+'"]');if(n)n.classList.add("active");Array.prototype.forEach.call(svg.querySelectorAll(".lab[data-for]"),function(x){x.classList.toggle("on",!!id&&x.getAttribute("data-for")===id)})}
function openCard(id,push){var p=byId[id];if(!p)return;hideHint();curId=id;mark(id);showCard(p);
 var s=size(),wide=s.w>=760,w=Math.min(900,s.w/(wide?1.6:1.2)),c=POS[id],v=fit(c[0],c[1],w);
 if(wide)v.x+=w*.14;else v.y+=v.w*s.h/s.w*.3;
 go(clampV(v));
 if(push&&location.hash!=="#"+id)history.pushState(null,"","#"+id);
 var b=card.querySelector(".close");if(b)b.focus({preventScroll:true});
 host.parentNode.scrollIntoView({block:"start",behavior:RM?"auto":"smooth"})}
function showHint(){var seen=0;try{seen=localStorage.getItem("citadel-hint")}catch(x){}if(seen||document.getElementById("hint"))return;var d=h("div","hint"),b=h("button","ctl",UI.hintx);d.id="hint";d.setAttribute("role","note");d.appendChild(h("span",null,UI.hint));b.type="button";b.addEventListener("click",hideHint);d.appendChild(b);host.parentNode.appendChild(d)}
function hideHint(){var e=document.getElementById("hint");if(e)e.remove();try{localStorage.setItem("citadel-hint","1")}catch(x){}}
function closeCard(clear){var id=curId;curId=null;mark(null);card.hidden=true;host.parentNode.classList.remove("open");
 if(clear&&location.hash)history.pushState(null,"",location.pathname+location.search);
 go(homeView());var n=id&&svg.querySelector('.hit[tabindex][data-id="'+id+'"]');if(n)n.focus({preventScroll:true})}
function fromHash(){var id=decodeURIComponent(location.hash.slice(1));if(byId[id]){if(id!==curId)openCard(id,false)}else if(curId)closeCard(false)}
/* ---------- init ---------- */
function controls(wrap){var c=h("div","controls");
 [["+",UI.zin,function(){zoomC(.75)}],["\u2212",UI.zout,function(){zoomC(1.33)}],["\u25a1",UI.reset,function(){go(homeView())}]].forEach(function(b){
  var e=h("button","ctl",b[0]);e.type="button";e.setAttribute("aria-label",b[1]);e.addEventListener("click",b[2]);c.appendChild(e)});
 wrap.appendChild(c)}
/* ---------- filters, list, static strings ---------- */
function match(p){return filter==="all"||p.cat===filter}
function applyFilter(){
 Array.prototype.forEach.call(svg.querySelectorAll(".cube"),function(c){c.classList.toggle("dim",!match(byId[c.getAttribute("data-id")]))});
 Array.prototype.forEach.call(svg.querySelectorAll(".lab[data-for]"),function(n){n.classList.toggle("dim",!match(byId[n.getAttribute("data-for")]))});
 Array.prototype.forEach.call(document.querySelectorAll("#list-body li"),function(li){var p=byId[li.id.slice(2)];li.hidden=!match(p)});
 Array.prototype.forEach.call(document.querySelectorAll("#list-body .stack"),function(s){s.hidden=!s.querySelector("li:not([hidden])")});
 Array.prototype.forEach.call(document.querySelectorAll(".chip[data-filter]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-filter")===filter?"true":"false")})}
function setFilter(f){hideHint();filter=f;applyFilter()}
function renderList(){var lb=document.getElementById("list-body");lb.innerHTML="";
 D.stacks.forEach(function(st){var sec=h("div","stack");sec.appendChild(h("h3",null,st.n+" // "+st.title));var ul=h("ul");
  D.projects.filter(function(p){return p.stack===st.id}).sort(function(a,b){return a.floor-b.floor}).forEach(function(p){var li=h("li");li.id="p-"+p.id;
   var a=h("a",null,T(p.name));a.href="#"+p.id;li.appendChild(a);li.appendChild(h("span","tags"," ["+p.tag+"]"+(p.draft?" [DRAFT]":"")));
   li.appendChild(h("div",null,T(p.desc).split("\n\n")[0]));
   if(p.notice)li.appendChild(h("div","tags",T(p.notice)));
   p.links.filter(function(l){return l.url}).forEach(function(l){var x=h("a",null,T(l.label));x.href=l.url;x.rel="noopener noreferrer";li.appendChild(document.createTextNode(" "));li.appendChild(x)});
   ul.appendChild(li)});
  sec.appendChild(ul);lb.appendChild(sec)})}
function statics(){UI=UIS[lang];
 Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"),function(n){var v=UI[n.getAttribute("data-i18n")];if(v)n.textContent=v});
 Array.prototype.forEach.call(document.querySelectorAll(".lg"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-lang")===lang?"true":"false")});
 document.title=UI.title;var md=document.querySelector("meta[name=description]");if(md)md.setAttribute("content",UI.desc);host.setAttribute("aria-label",UI.map)}
function rebuild(){var keep=view;build();view=keep;apply();applyFilter();if(curId){mark(curId);showCard(byId[curId])}controls_labels()}
function controls_labels(){var b=host.parentNode.querySelectorAll(".controls .ctl");[UI.zin,UI.zout,UI.reset].forEach(function(t,i){if(b[i])b[i].setAttribute("aria-label",t)})}
function setLang(l){if(l===lang)return;I18.set(l);lang=I18.lang==="it"?"it":"en";statics();renderList();rebuild();applyFilter()}
/* ---------- game ---------- */
var gameBusy=false;
function openGame(btn){
 if(gameBusy)return;gameBusy=true;var old=btn.textContent;btn.textContent=UI.loading;
 function ready(ok){btn.textContent=old;
  if(!ok||!window.EscapeSubsector086){gameBusy=false;btn.textContent=UI.unavail;return}
  var ov=document.createElement("div");ov.className="es-overlay";ov.id="es-overlay";document.body.appendChild(ov);document.body.classList.add("es-open");
  window.EscapeSubsector086.mount(ov,{onExit:function(){if(ov.parentNode)ov.parentNode.removeChild(ov);document.body.classList.remove("es-open");gameBusy=false;btn.focus()}})}
 if(window.EscapeSubsector086)return ready(true);
 var n=2,ok=true;function one(g){if(!g)ok=false;if(--n===0)ready(ok)}
 var l=document.createElement("link");l.rel="stylesheet";l.href="games/escape-subsector-086/style.css";l.onload=function(){one(true)};l.onerror=function(){one(false)};document.head.appendChild(l);
 var sc=document.createElement("script");sc.src="games/escape-subsector-086/game.js";sc.onload=function(){one(true)};sc.onerror=function(){one(false)};document.head.appendChild(sc)}
/* ---------- console ---------- */
var out=[];
function print(a){(Array.isArray(a)?a:[a]).forEach(function(x){out.push(x)});if(out.length>40)out=out.slice(-40);var o=document.getElementById("con-out");o.textContent=out.join("\n");o.scrollTop=o.scrollHeight}
function find(q){q=q.toLowerCase();var ex=D.projects.filter(function(p){return p.id===q});if(ex.length)return ex;
 return D.projects.filter(function(p){return p.id.indexOf(q)>=0||T(p.name).toLowerCase().indexOf(q)>=0})}
function run(line){
 var tk=line.trim().split(/\s+/),c=(tk[0]||"").toLowerCase(),arg=tk.slice(1).join(" ");if(!c)return;print("> "+line.trim());
 if(c==="help"||c==="?")return print(UI.help);
 if(c==="clear"){out=[];return print([])}
 if(c==="close"){if(curId)closeCard(true);return}
 if(c==="ls"){var f=arg.toLowerCase()||"all";if(["all","apps","clients","media"].indexOf(f)<0)return print(UI.bad+arg);
  var lines=[];D.stacks.forEach(function(st){var ps=D.projects.filter(function(p){return p.stack===st.id&&(f==="all"||p.cat===f)}).sort(function(a,b){return a.floor-b.floor});
   if(!ps.length)return;lines.push(st.n+" "+st.title);ps.forEach(function(p){lines.push("  "+p.id+"  "+T(p.name)+" ["+p.tag+"]")})});return print(lines)}
 if(c==="open"){if(!arg)return print(UI.bad);var m=find(arg);if(!m.length)return print(UI.noMatch+arg);if(m.length>1)return print([UI.many].concat(m.map(function(p){return"  "+p.id})));
  print(UI.opened+m[0].id);return openCard(m[0].id,true)}
 if(c==="filter"){var f2=arg.toLowerCase();if(["all","apps","clients","media"].indexOf(f2)<0)return print(UI.bad+arg);setFilter(f2);return print(UI.filt+f2)}
 if(c==="lang"){var l=arg.toLowerCase();if(l!=="en"&&l!=="it")return print(UI.bad+arg);setLang(l);return print(UI.langset+l)}
 print(UI.unk+c)}
/* ---------- init ---------- */
function start(){
 host=document.getElementById("map");card=document.getElementById("card");
 D.projects.forEach(function(p){byId[p.id]=p});
 build();view={x:0,y:0,w:1400,h:560};view=homeView();apply();
 controls(host.parentNode);pointers();statics();renderList();controls_labels();
 host.addEventListener("click",function(e){if(dragged){dragged=false;return}var n=e.target.closest&&e.target.closest("[data-id]");if(n)openCard(n.getAttribute("data-id"),true)});
 host.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.getAttribute&&e.target.getAttribute("data-id")&&e.target.getAttribute("tabindex")!==null){e.preventDefault();openCard(e.target.getAttribute("data-id"),true)}});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&curId&&!document.getElementById("es-overlay"))closeCard(true)});
 document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href^='#']");if(a){var id=a.getAttribute("href").slice(1);if(byId[id]){e.preventDefault();openCard(id,true)}}});
 Array.prototype.forEach.call(document.querySelectorAll(".chip[data-filter]"),function(b){b.addEventListener("click",function(){setFilter(b.getAttribute("data-filter"))})});
 Array.prototype.forEach.call(document.querySelectorAll(".lg"),function(b){b.addEventListener("click",function(){setLang(b.getAttribute("data-lang"))})});
 Array.prototype.forEach.call(document.querySelectorAll(".chip[data-cmd]"),function(b){b.addEventListener("click",function(){run(b.getAttribute("data-cmd"))})});
 var form=document.getElementById("con-form"),inp=document.getElementById("con-in"),hist=[],hi=0;
 form.addEventListener("submit",function(e){e.preventDefault();var v=inp.value;if(v.trim()){hist.push(v);hi=hist.length}run(v);inp.value=""});
 inp.addEventListener("keydown",function(e){if(e.key==="ArrowUp"&&hist.length){e.preventDefault();hi=Math.max(0,hi-1);inp.value=hist[hi]}else if(e.key==="ArrowDown"&&hist.length){e.preventDefault();hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||""}});
 window.addEventListener("hashchange",fromHash);window.addEventListener("popstate",fromHash);
 var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(!curId){view=homeView()}apply()},120)});
 applyFilter();fromHash()}
fetch("data/projects.json").then(function(r){return r.json()}).then(function(d){D=d;start()}).catch(function(){var m=document.getElementById("map");if(m)m.textContent="STATUS: DATA_UNAVAILABLE [projects.json]"});
})();
