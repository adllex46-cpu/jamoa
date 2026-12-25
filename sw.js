'use strict';
importScripts('ombor.js');
const KESH = 'jamoa-v6';
const FAYL = ['./', 'index.html', 'style.css', 'ombor.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(KESH).then((c) => c.addAll(FAYL.map((f) => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== KESH) await caches.delete(k);
  await clients.claim();
})()));
// Faqat ilovaning o'z fayllari keshlanadi. Server javoblari hech qachon saqlanmaydi.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(u.href, { cache: 'no-cache' }); // brauzer keshidagi eski fayl emas, serverdagi oxirgisi
      if (r.ok) (await caches.open(KESH)).put(e.request, r.clone());
      return r;
    } catch (x) { return (await caches.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let x = [];
  try {
    const keyin = (await ombor.ol('korildi')) || '';
    x = await sorov('push', { keyin });
    if (x.length) await ombor.qoy('korildi', x[x.length - 1].yaratilgan);
  } catch {}
  // Brauzer har push'da xabar ko'rsatishni talab qiladi.
  if (!x.length) x = [{ id: 'umumiy', sarlavha: 'JAMOA', matn: 'Yangi bildirishnoma bor.', vazifa: '' }];
  for (const b of x) await self.registration.showNotification(b.sarlavha, { body: b.matn, icon: 'icon-192.png', tag: b.id, lang: 'uz', data: { vazifa: b.vazifa } });
  for (const c of await clients.matchAll({ type: 'window' })) c.postMessage('yangila');
})()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const v = e.notification.data?.vazifa || '';
  e.waitUntil((async () => {
    for (const c of await clients.matchAll({ type: 'window' })) { await c.focus(); c.postMessage({ och: v }); return; }
    await clients.openWindow('./' + (v ? '#v-' + v : ''));
  })());
});
