(function(){"use strict";
var I=window.CitadelI18n;if(!I)return;
function sync(){var t=document.querySelector("title[data-en]");if(t)document.title=t.getAttribute(I.lang==="it"?"data-it":"data-en")||document.title;
 var d=document.querySelector("meta[name=description][data-en]");if(d)d.setAttribute("content",d.getAttribute(I.lang==="it"?"data-it":"data-en")||d.content);
 Array.prototype.forEach.call(document.querySelectorAll(".lg"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-lang")===I.lang?"true":"false")})}
Array.prototype.forEach.call(document.querySelectorAll(".lg"),function(b){b.addEventListener("click",function(){I.set(b.getAttribute("data-lang"));sync()})});
sync();
})();
