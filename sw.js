"use strict";

/* App instalável: guarda uma cópia do site para abrir sem internet.
   Com internet, a versão publicada sempre vem primeiro; a cópia só entra quando a rede falha.
   Por isso não é preciso mudar nada aqui ao editar o site.
   Se um arquivo da lista for renomeado ou apagado, ajuste a lista. */
const FILES = [
  "index.html", "pt-br.html", "style.css", "script.js", "coder.js",
  "manifest-en.webmanifest", "manifest-pt.webmanifest",
  "assets/favicon.svg", "assets/icon-192.png", "assets/icon-512.png",
  "assets/hero-illustration.jpg", "assets/guilherme-machado.jpg",
  "assets/curriculo-guilherme-machado.pdf", "assets/guilherme-machado-resume.pdf",
  "assets/projects/authflow.jpg", "assets/projects/barbearia.jpg", "assets/projects/cardapio.jpg",
  "assets/projects/clima.jpg", "assets/projects/dh.jpg", "assets/projects/ecko.jpg",
  "assets/projects/lancer.jpg", "assets/projects/servicecontrol.jpg", "assets/projects/taskflow.jpg"
];
// O nome inclui o endereço porque outros sites em devguicrm.github.io dividem o mesmo armazenamento
const PREFIX = `portfolio ${registration.scope} `;
const CACHE = `${PREFIX}v1`;
const FONTS = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];

addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => skipWaiting()));
});

addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => clients.claim()));
});

async function siteFile(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.status === 200) event.waitUntil(cache.put(request.url.split(/[?#]/)[0], response.clone()));
    return response;
  } catch (error) {
    const saved = await cache.match(request, { ignoreSearch: true })
      || (request.mode === "navigate" && await cache.match("index.html"));
    if (saved) return saved;
    throw error;
  }
}

async function font(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request);
  if (saved) return saved;
  const response = await fetch(event.request);
  if (response.ok || response.type === "opaque") event.waitUntil(cache.put(event.request, response.clone()));
  return response;
}

addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.url.startsWith(registration.scope)) event.respondWith(siteFile(event));
  else if (FONTS.includes(new URL(event.request.url).origin)) event.respondWith(font(event));
});
