// Simpan app dalam telefon supaya boleh dibuka tanpa internet. Tukar nombor versi setiap kali index.html diubah.
const V = 'mtima-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mtima-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  e.respondWith(caches.open(V).then(async c => {
    const simpan = await c.match(nav ? './' : e.request, { ignoreSearch: true });
    if (!simpan) return fetch(e.request);
    if (!nav) return simpan;
    // Halaman utama: ambil versi terbaru jika ada talian; selepas 3 saat atau tanpa talian, guna salinan dalam telefon.
    const baru = fetch('./', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; c.put('./', r.clone()); return r; });
    baru.catch(() => {});
    return Promise.race([baru, new Promise(s => setTimeout(s, 3000, simpan))]).catch(() => simpan);
  }));
});
