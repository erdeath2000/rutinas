const NOMBRE_CACHE = "rutinas-gym-v10";
const ARCHIVOS_ESTATICOS = [
  "./",
  "./index.html",
  "./estilos.css",
  "./almacenamiento.js",
  "./logicaRutinas.js",
  "./interfaz.js",
  "./manifest.json",
  "./icono.svg"
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(NOMBRE_CACHE);
        await cache.addAll(ARCHIVOS_ESTATICOS);
        self.skipWaiting();
      } catch (error) {
        console.error("Error al cachear archivos en Service Worker:", error);
      }
    })()
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      try {
        const claves = await caches.keys();
        await Promise.all(
          claves
            .filter((clave) => clave !== NOMBRE_CACHE)
            .map((clave) => caches.delete(clave))
        );
        await self.clients.claim();
      } catch (error) {
        console.error("Error al limpiar cachés antiguas:", error);
      }
    })()
  );
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") {
    return;
  }

  evento.respondWith(
    (async () => {
      try {
        // Red primero: si hay internet siempre descarga la última versión y actualiza caché
        const respuestaRed = await fetch(evento.request, { cache: "no-cache" });
        if (respuestaRed && respuestaRed.ok) {
          const cache = await caches.open(NOMBRE_CACHE);
          cache.put(evento.request, respuestaRed.clone());
        }
        return respuestaRed;
      } catch (error) {
        // Sin conexión: responde desde la caché local
        const respuestaCache = await caches.match(evento.request);
        if (respuestaCache) {
          return respuestaCache;
        }
        return caches.match("./index.html");
      }
    })()
  );
});
