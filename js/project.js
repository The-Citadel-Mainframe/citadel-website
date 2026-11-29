/* Project explorer: expand / collapse every folder and file. */
(function(){
  "use strict";
  document.querySelectorAll("[data-ex]").forEach(function(b){
    b.addEventListener("click", function(){
      var open = b.getAttribute("data-ex") === "open";
      document.querySelectorAll(".explorer details").forEach(function(d){ d.open = open; });
    });
  });
})();
