const NOMBRE_CACHE = "rutinas-gym-v4";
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
        const respuestaCache = await caches.match(evento.request);
        if (respuestaCache) {
          return respuestaCache;
        }
        return await fetch(evento.request);
      } catch (error) {
        // Si falla la red y no está en caché, devolvemos el index como respaldo
        return caches.match("./index.html");
      }
    })()
  );
});
