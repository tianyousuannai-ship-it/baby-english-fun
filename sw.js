const CACHE_NAME = "baby-english-shell-v20261229-2";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=20261221-1",
  "./app.js?v=20261229-2",
  "./data/vocabulary.js?v=20261221-4",
  "./data/phrases.js?v=20261221-2",
  "./data/word-icons.js?v=20261221-4",
  "./data/icon-fixes.js?v=20261221-4",
  "./data/drawn-icons.js?v=20261221-4",
  "./data/sentences.js?v=20261221-2",
  "./play.css?v=20261229-2",
  "./audio.js?v=20261221-3",
  "./review.js?v=20261221-2",
  "./data/plan.js?v=20261221-4",
  "./data/songs.js?v=20261221-2",
  "./data/stories.js?v=20261221-4",
  "./data/extra-vocabulary.js",
  "./data/extra-word-icons.js",
  "./data/word-translations.js",
  "./manifest.webmanifest?v=20260912-1",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (!response || !response.ok) return response;
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
