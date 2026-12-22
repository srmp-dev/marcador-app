/* Marcador sin conexión. La página se pide siempre primero a la red, para que las
   versiones nuevas lleguen solas; si no hay red en 3 segundos, se abre la guardada. */
var C = "marcador-v3d";
self.addEventListener("install", function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(["./","manifest.webmanifest","icon-192.png","icon-512.png"].map(function(u){ return new Request(u,{ cache:"reload" }); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(k){ return Promise.all(k.filter(function(n){ return n.indexOf("marcador-")===0 && n!==C; }).map(function(n){ return caches.delete(n); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch", function(e){
  var u = new URL(e.request.url); if(e.request.method!=="GET") return;
  if(e.request.mode==="navigate"){
    e.respondWith(caches.open(C).then(function(c){
      var net = fetch(e.request.url,{ cache:"no-cache" }).then( // sin esto, el navegador puede dar su copia de hace 10 minutos
        function(r){ if(r.ok) c.put("./",r.clone()); return r; });
      var late = new Promise(function(ok){ setTimeout(ok,3000); }).then(function(){ return c.match("./"); }).then(function(r){ return r || net; });
      return Promise.race([net,late]).catch(function(){ return c.match("./"); });
    })); return;
  }
  var own = u.origin===location.origin && /(manifest\.webmanifest|icon-\d+\.png)$/.test(u.pathname), lib = /(^|\.)(gstatic\.com|fonts\.googleapis\.com)$/.test(u.hostname) && !/firestore/.test(u.hostname);
  if(own || lib) e.respondWith(caches.open(C).then(function(c){ return c.match(e.request).then(function(h){ return h || fetch(e.request).then(function(r){ if(r.ok || r.type==="opaque") c.put(e.request,r.clone()); return r; }); }); }));
});
