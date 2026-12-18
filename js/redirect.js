(function(){"use strict";
/* Old URL stubs: send visitors to the new location, mapping old project anchors. */
var s=document.currentScript,to=s&&s.getAttribute("data-to")||"index.html",h=location.hash.replace("#",""),M={"seconda":"seconda","ultima-mano":"ultima-mano","dual-website":"dual-brothers","dbt-gestionale":"dual-brothers","escape-subsector-086":"escape-086","nao":"nao","black-horizon":"ashes","dual-brothers":"dual-brothers"};
var dest=to+(to==="index.html"&&h&&M[h]?"#"+M[h]:"");
location.replace(dest);})();
