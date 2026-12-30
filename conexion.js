/* Conexión con tu planilla (Apps Script). La clave se guarda solo en este dispositivo. */
var API_URL = "https://script.google.com/macros/s/AKfycbwVMWgW-0lRL3tC2cI55BmT_TRckTf3yBDJ-yeuYGjcqzDHHt1295TdXgni9Mb69xdZ/exec";
(function(){
  var K = "finanzas_clave";
  var m = location.hash.match(/clave=([^&]+)/);
  if (m) { try { localStorage.setItem(K, decodeURIComponent(m[1]).trim()); } catch(e){} history.replaceState(null, "", location.pathname + location.search); }
  function clave(){
    var c = null; try { c = localStorage.getItem(K); } catch(e){}
    if (!c) { c = (prompt("Escribí la clave de tu app de finanzas") || "").trim(); if (c) try { localStorage.setItem(K, c); } catch(e){} }
    return c;
  }
  function runner(ok, fail){
    return new Proxy({}, { get: function(_, fn){
      if (fn === "withSuccessHandler") return function(f){ return runner(f, fail); };
      if (fn === "withFailureHandler") return function(f){ return runner(ok, f); };
      return function(){
        var args = Array.prototype.slice.call(arguments);
        fetch(API_URL, { method: "POST", body: JSON.stringify({ clave: clave(), fn: fn, args: args }) })
          .then(function(r){ return r.json(); })
          .then(function(j){
            if (j.ok) { if (ok) ok(j.r); return; }
            if (/clave/i.test(j.error)) { try { localStorage.removeItem(K); } catch(e){} }
            if (fail) fail(new Error(j.error));
          })
          .catch(function(){ if (fail) fail(new Error("No me pude conectar con tu planilla. Revisá internet.")); });
      };
    }});
  }
  window.google = { script: { run: runner(null, null) } };

  /* Trae el diseño de la página desde Apps Script y lo muestra (así los cambios llegan solos). */
  window.abrirPagina = function(nombre, extraHead){
    var msg = document.getElementById("msg");
    google.script.run
      .withSuccessHandler(function(h){
        h = h.replace(/href="https:\/\/script\.google\.com\/macros\/s\/[^"]+\/exec\?p=dashboard"/g, 'href="index.html"')
             .replace(/href="https:\/\/script\.google\.com\/macros\/s\/[^"]+\/exec"/g, 'href="gasto.html"')
             .replace(/target="_top"/g, 'target="_self"')
             .replace(/<base target="_top">/i, "");
        h = h.replace(/<\/head>/i, extraHead + '<script src="conexion.js"><\/script></head>');
        document.open(); document.write(h); document.close();
      })
      .withFailureHandler(function(e){
        msg.innerHTML = (e && e.message ? e.message : "No pude abrir la página.") + '<br><a href="' + location.pathname + '">Probar de nuevo</a>';
      })
      .paginaApp(nombre);
  };
})();
