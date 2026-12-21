const version="d5520b0ec73691a69ed4de0932a3345be192189c5e122d72af52ff5e587a351d",files=["index.html","manifest.webmanifest","ocr/jpn.traineddata.gz","ocr/licenses.txt","ocr/90ms-RKSJ-H.bcmap","ocr/90ms-RKSJ-V.bcmap","ocr/90msp-RKSJ-H.bcmap","ocr/Adobe-Japan1-UCS2.bcmap","ocr/UniJIS-UCS2-H.bcmap","ocr/UniJIS-UCS2-V.bcmap","ocr/UniJIS-UTF16-H.bcmap","ocr/UniJIS-UTF16-V.bcmap","salary-180.png","salary-192.png","salary-512.png","assets/index-Bo-Jsrhd.js","assets/index-Bt_2CS0N.css","assets/index-DgvX7Flt.js","assets/pdf-C2_sJa3b.js","assets/pdf.worker.min-Dr1KORA9.mjs","assets/tesseract-core-lstm.wasm-C0FQbkn0.js","assets/worker.min-B9Bty8gg.js"],integrity=["2754ed472535ad6cfc5d639f41285f5750103742bbab4afb41baf268fd4a65d0","0e7b798295a213250c4e522e93c93177617dc08bc17c9722c2fd2e48ceddbc84","2b63ebfbf1484de4a08ce53b29ef98a1c17658a93cbd38acb665d7d316d0be88","049e27fa301f4de978280184dbbef894eeddaf2c45b5ead250dc407a765a5519","c13e043e85ff715b75bb03801e8fd0fb8f3a75e4a48496faa6baaf92b5b48ba1","499bb916ce1adbe4289b6e5811f4dc20eb238cdc2ffad20cf26ae56716885bab","7b8b3b8bbf821702e9a4df9f3596ce292380c8c1b0925dedadbb4e4b2d80498b","66c5d0dc4964f4093e77b194023f3a0f689324028ec8330e1e1d0570bcba7c2f","ad2352f40870880fbf7f8ee5abadff743fbd025fbf9830b8ada472d1c5e4da0b","42a133d8e2ce9dd6d2288018e01592d2bf2435b326d39b94ea0b6e6a44ac33d3","f6a89c5688978548c83fcee990e205bc63c74274d5c69b49032a3bd4c49a05ee","c67126fc7c73850855186bb0d6482ac0a365057e0b58778c4ab9f234683fef53","2ef222844e07127d198c1860fe99a68c1c9a0dbdc187c42395b3214e7d265be5","0dcc21f87887bd34372b52dd600984afa3fcbc4e686e6d6d0ac35e9b1b4e90c8","2cff6abc8e6ae10279666e6ae3a61685660030019be57a77e9b6f1a47dcfd247","e199e61eb73903731c7203d84fb243ab59503a805c130e006e56c42373426d16","6b9622ad2a0f9e2d033fdfa8f43797d4cc9f11c692e4fc2c10de537145c2d2af","b929ddb6730731c69a6ac4d131bdcd6daf71f43b62252ef25f59780cd0ef68fe","eb7e8c4983fa99922eb43d4fd1adef25cd4a3e0af8ff0c1a212c473673f14918","cd10f3bdfa9bb5eb7632776675385f5948f4b09afe6b8b563b6199aa99d5da52","775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687","38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842"];
const root = self.registration.scope;
const prefix = "salary-manager@" + root + "#";
const name = prefix + version;
const urls = files.map((file) => new URL(file, root).href);
async function download(key) {
  const res = await fetch(key, { cache: "no-store", redirect: "error" });
  if (!res.ok) throw Error("Missing asset");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await res.clone().arrayBuffer(),
  );
  const hex = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  if (hex !== integrity[urls.indexOf(key)]) throw Error("Version mismatch");
  return res;
}
async function ensure(cache, key) {
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await download(key);
  await cache.put(key, response.clone());
  return response;
}
async function prepare() {
  const cache = await caches.open(name);
  await Promise.all(urls.map((key) => ensure(cache, key)));
}
self.addEventListener("install", (event) =>
  event.waitUntil(prepare().then(() => self.skipWaiting())),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    })(),
  ),
);
self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") return event.waitUntil(self.skipWaiting());
  if (event.data !== "offline-check" || !event.ports[0]) return;
  const reply = (ok) => event.ports[0].postMessage(ok);
  event.waitUntil(
    prepare().then(
      () => reply(true),
      () => reply(false),
    ),
  );
});
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  url.hash = "";
  if (r.mode === "navigate") url.search = "";
  const key = r.mode === "navigate" && url.href === root ? urls[0] : url.href;
  if (!urls.includes(key)) return;
  event.respondWith(
    caches
      .open(name)
      .then((cache) => ensure(cache, key))
      .catch(() => fetch(r)),
  );
});
