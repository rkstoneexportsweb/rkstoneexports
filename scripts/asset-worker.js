// export-assets.mjs prepends the allowlist of public files and their content revisions.
const cacheName = "rk-static-v1";
const keyFor = path => path + "?revision=" + assets[path];

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    try {
      const cache = await caches.open(cacheName);
      for (const request of await cache.keys()) {
        const url = new URL(request.url);
        if (!assets[url.pathname] || url.pathname + url.search !== keyFor(url.pathname)) {
          await cache.delete(request);
        }
      }
    } catch { /* Storage may be disabled. */ }
  })());
});

function cacheable(response) {
  return response.status === 200 && response.type === "basic" && !response.redirected &&
    !/no-store|private/i.test(response.headers.get("cache-control") || "");
}

self.addEventListener("message", event => {
  if (!Array.isArray(event.data?.seed)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    for (const path of event.data.seed) {
      if (!Object.hasOwn(assets, path)) continue;
      try {
        const key = keyFor(path);
        if (await cache.match(key)) continue;
        const response = await fetch(path, { mode: "same-origin", cache: "only-if-cached" });
        if (cacheable(response)) await cache.put(key, response);
      } catch { /* A miss is filled on the next real request. */ }
    }
  })().catch(() => {}));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search ||
      !Object.hasOwn(assets, url.pathname) || request.headers.has("range") ||
      request.mode === "navigate" || request.cache === "no-store") return;

  const key = keyFor(url.pathname);
  const result = (async () => {
    let cache;
    try {
      cache = await caches.open(cacheName);
      const hit = await cache.match(key);
      if (hit) return { response: hit };
    } catch { /* Use the network if the browser refuses storage. */ }
    const response = await fetch(request, { cache: "no-cache" });
    // Return immediately and let the worker finish the cache write separately.
    const write = cache && cacheable(response)
      ? cache.put(key, response.clone()).catch(() => {}) : undefined;
    return { response, write };
  })();
  event.respondWith(result.then(value => value.response));
  event.waitUntil(result.then(value => value.write, () => {}));
});
