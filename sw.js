// İnternetsiz çalışma (19.12.2026): site bir kez açıldıktan sonra bağlantı kopsa da açılır.
// Önce ağ denenir (güncel sürüm gelsin), olmazsa önbellekteki kopya verilir.
// Kurulumda index.html ve onun yüklediği bütün dosyalar önbelleğe alınır; sonradan açılan
// sayfaların dosyaları (görseller, oyun verileri, 3B paketleri) açıldıkça eklenir.
const ONBELLEK = "egitmen-masasi-v10";

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(ONBELLEK);
    const yanit = await fetch("index.html", { cache: "no-store" });
    const html = await yanit.clone().text();
    await c.put("index.html", yanit);
    const adresler = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
    await Promise.all([...new Set([...adresler, "veri/ses/zil.mp3"])].map((u) => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== ONBELLEK) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || r.headers.has("range")) return;
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK);
    try {
      const yanit = await fetch(r);
      if (yanit.ok && yanit.status === 200) c.put(r, yanit.clone()).catch(() => {});
      return yanit;
    } catch (hata) {
      // sürüm eki (?v=) değişmiş olabilir: ekini yok sayarak da ara; sayfa isteği için index.html
      return (await c.match(r)) || (await c.match(r, { ignoreSearch: true })) ||
        (r.mode === "navigate" ? await c.match("index.html") : undefined) || Response.error();
    }
  })());
});
