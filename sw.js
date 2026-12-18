const version="975d218f1b0dc5bf189191c12fdaed017f94c2e8bb73f740b4dbea056bfa49fc",files=["index.html","manifest.webmanifest","salary-180.png","salary-192.png","salary-512.png","assets/index-7_TrToeS.js","assets/index-Ctrx7ffv.css"];
const root = self.registration.scope;
const prefix = "salary-manager@" + root + "#";
const name = prefix + version;
const urls = files.map((file) => new URL(file, root).href);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        cache.addAll(urls.map((url) => new Request(url, { cache: "reload" }))),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  url.hash = "";
  const key = r.mode === "navigate" && url.href === root ? urls[0] : url.href;
  if (!urls.includes(key)) return;
  event.respondWith(
    caches
      .open(name)
      .then(async (cache) => (await cache.match(key)) ?? fetch(r)),
  );
});
