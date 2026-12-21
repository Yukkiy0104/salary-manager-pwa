const version="2255b11ff0a813ba38a33a053fd7fd46e142ae5449a320d1594fa00c3487d25e",files=["index.html","manifest.webmanifest","ocr/jpn.traineddata.gz","ocr/licenses.txt","ocr/90ms-RKSJ-H.bcmap","ocr/90ms-RKSJ-V.bcmap","ocr/90msp-RKSJ-H.bcmap","ocr/Adobe-Japan1-UCS2.bcmap","ocr/UniJIS-UCS2-H.bcmap","ocr/UniJIS-UCS2-V.bcmap","ocr/UniJIS-UTF16-H.bcmap","ocr/UniJIS-UTF16-V.bcmap","salary-180.png","salary-192.png","salary-512.png","assets/index-BfmutLeB.js","assets/index-Bwvsi44U.css","assets/index-DgvX7Flt.js","assets/pdf-C2_sJa3b.js","assets/pdf.worker.min-Dr1KORA9.mjs","assets/tesseract-core-lstm.wasm-C0FQbkn0.js","assets/worker.min-B9Bty8gg.js"],integrity=["fa0ca4e455f1032e358ddd6778cf99fc4bc89992f9b583cbe95a492f624e40bb","0e7b798295a213250c4e522e93c93177617dc08bc17c9722c2fd2e48ceddbc84","2b63ebfbf1484de4a08ce53b29ef98a1c17658a93cbd38acb665d7d316d0be88","049e27fa301f4de978280184dbbef894eeddaf2c45b5ead250dc407a765a5519","c13e043e85ff715b75bb03801e8fd0fb8f3a75e4a48496faa6baaf92b5b48ba1","499bb916ce1adbe4289b6e5811f4dc20eb238cdc2ffad20cf26ae56716885bab","7b8b3b8bbf821702e9a4df9f3596ce292380c8c1b0925dedadbb4e4b2d80498b","66c5d0dc4964f4093e77b194023f3a0f689324028ec8330e1e1d0570bcba7c2f","ad2352f40870880fbf7f8ee5abadff743fbd025fbf9830b8ada472d1c5e4da0b","42a133d8e2ce9dd6d2288018e01592d2bf2435b326d39b94ea0b6e6a44ac33d3","f6a89c5688978548c83fcee990e205bc63c74274d5c69b49032a3bd4c49a05ee","c67126fc7c73850855186bb0d6482ac0a365057e0b58778c4ab9f234683fef53","2ef222844e07127d198c1860fe99a68c1c9a0dbdc187c42395b3214e7d265be5","0dcc21f87887bd34372b52dd600984afa3fcbc4e686e6d6d0ac35e9b1b4e90c8","2cff6abc8e6ae10279666e6ae3a61685660030019be57a77e9b6f1a47dcfd247","3f459e2b4295c14d3f0bcdb301690281d8cef2f427bfd0fe1e565d00fc815fcc","cb647666c97bb5a5267e5101b1b9026c6a6f62b540ee585fe1446e69b921164c","b929ddb6730731c69a6ac4d131bdcd6daf71f43b62252ef25f59780cd0ef68fe","eb7e8c4983fa99922eb43d4fd1adef25cd4a3e0af8ff0c1a212c473673f14918","cd10f3bdfa9bb5eb7632776675385f5948f4b09afe6b8b563b6199aa99d5da52","775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687","38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842"];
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
