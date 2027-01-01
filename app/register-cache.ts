export async function registerCache() {
  if (!window.isSecureContext || !("serviceWorker" in navigator)) return;
  try {
    const firstVisit = !navigator.serviceWorker.controller;
    await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
    if (!firstVisit) return;
    const registration = await navigator.serviceWorker.ready;
    // Import resources fetched before activation from the HTTP cache, without
    // downloading the catalogue a second time.
    const seed = () => {
      const paths = new Set<string>();
      for (const entry of performance.getEntriesByType("resource")) {
        const url = new URL(entry.name, location.href);
        if (url.origin === location.origin && !url.search) paths.add(url.pathname);
      }
      registration.active?.postMessage({ seed: [...paths] });
    };
    if (document.readyState === "complete") seed();
    else window.addEventListener("load", seed, { once: true });
  } catch { /* Private browsing and restricted storage use normal HTTP caching. */ }
}
