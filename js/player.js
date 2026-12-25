(function(){
"use strict";
if(window.matchMedia&&window.matchMedia("(max-width:759px)").matches)return;
/* Mini player: playlist, 50% start volume, state kept in sessionStorage. Audio loads only when playback starts. */
var TRACKS=[{title:"Rooftops of the Subsector 086",artist:"CDAI",src:"audio/rooftops-subsector-086.mp3"},{title:"Mainframe Dojo",artist:"Cephalon Hely",src:"audio/mainframe-dojo.mp3"}];
function T(s){return window.CitadelI18n?window.CitadelI18n.t(s):s}
var KEY="citadel-player",st={i:0,t:0,paused:false,vol:.5};
try{var s=JSON.parse(sessionStorage.getItem(KEY)||"null");if(s&&typeof s==="object"){if(s.i>=0&&s.i<TRACKS.length)st.i=s.i|0;if(isFinite(s.t)&&s.t>=0)st.t=+s.t;if(typeof s.paused==="boolean")st.paused=s.paused;if(isFinite(s.vol)&&s.vol>=0&&s.vol<=1)st.vol=+s.vol}}catch(e){}
var audio=new Audio();audio.preload="none";audio.volume=st.vol;
function save(){try{st.t=audio.currentTime||0;sessionStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var box=document.createElement("div");box.id="player";box.setAttribute("role","region");
box.innerHTML='<div class="pl-in"><span class="pl-ctl"><button type="button" class="pl-b" id="pl-prev">&lt;&lt;</button><button type="button" class="pl-b" id="pl-play">&gt;</button><button type="button" class="pl-b" id="pl-next">&gt;&gt;</button></span><span class="pl-info" aria-live="polite"><span class="pl-title" id="pl-title"></span><span class="pl-art" id="pl-art"></span></span><label class="pl-vol"><span>VOL</span><input type="range" id="pl-vol" min="0" max="100" step="1"></label></div>';
document.body.appendChild(box);
var bP=box.querySelector("#pl-prev"),bPl=box.querySelector("#pl-play"),bN=box.querySelector("#pl-next"),tt=box.querySelector("#pl-title"),ta=box.querySelector("#pl-art"),vol=box.querySelector("#pl-vol");
vol.value=Math.round(st.vol*100);
function show(){var t=TRACKS[st.i],pl=!audio.paused;tt.textContent=t.title;ta.textContent=t.artist;bPl.textContent=pl?"||":">";bPl.setAttribute("aria-label",pl?T("Pause"):T("Play"));box.classList.toggle("on",pl)}
function load(i,t){st.i=(i+TRACKS.length)%TRACKS.length;audio.src=TRACKS[st.i].src;
 if(t)audio.addEventListener("loadedmetadata",function f(){audio.removeEventListener("loadedmetadata",f);try{audio.currentTime=Math.min(t,(audio.duration||t)-1)}catch(e){}});show()}
var waiting=false;
function waitGesture(){if(waiting||st.paused)return;waiting=true;box.classList.add("wait");
 function go(){["pointerdown","keydown","touchstart"].forEach(function(ev){document.removeEventListener(ev,go,true)});waiting=false;box.classList.remove("wait");if(!st.paused)play()}
 ["pointerdown","keydown","touchstart"].forEach(function(ev){document.addEventListener(ev,go,true)})}
function play(){var p=audio.play();if(p&&p.catch)p.catch(waitGesture);return p}
audio.addEventListener("play",show);audio.addEventListener("pause",show);
audio.addEventListener("ended",function(){st.t=0;load(st.i+1,0);if(!st.paused)play()});
audio.addEventListener("timeupdate",(function(){var l=0;return function(){var n=Date.now();if(n-l>1000){l=n;save()}}})());
window.addEventListener("pagehide",save);
bPl.addEventListener("click",function(){if(audio.paused){st.paused=false;box.classList.remove("wait");play()}else{st.paused=true;audio.pause()}save()});
bN.addEventListener("click",function(){load(st.i+1,0);st.paused=false;play();save()});
bP.addEventListener("click",function(){if(audio.currentTime>3)audio.currentTime=0;else load(st.i-1,0);st.paused=false;play();save()});
vol.addEventListener("input",function(){st.vol=vol.value/100;audio.volume=st.vol;save()});
var ducked=false;
window.CitadelPlayer={duck:function(){if(!audio.paused){ducked=true;audio.pause()}},release:function(){if(ducked){ducked=false;if(!st.paused)play()}}};
function labels(){box.setAttribute("aria-label",T("Music player"));bP.setAttribute("aria-label",T("Previous track"));bN.setAttribute("aria-label",T("Next track"));vol.setAttribute("aria-label",T("Volume"));box.setAttribute("data-wait",T("// press any key or tap to start"))}
document.addEventListener("citadel-lang",function(){labels();show()});
labels();load(st.i,st.t);if(!st.paused)play();show();
})();
