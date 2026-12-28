// Offline play. The game opens from the phone at once, with or without a connection; a newer build is
// fetched whole behind it and takes over at the next opening (or right away on the front page).
const V = '0.9.0+9c9f1bd851';
const SHELL = ["./","./app.js?v=9c9f1bd851","./app.css?v=9c9f1bd850","./app.rtl.css?v=0.9.0%2B9c9f1bd850","./app.webmanifest","./fonts/alexandria-arabic.woff2","./fonts/flex-cyrillic.woff2","./fonts/archivo.woff2","./fonts/archivo-ext.woff2","./lang/ru.json?v=0.9.0%2B9c9f1bd850","./lang/en.json?v=0.9.0%2B9c9f1bd850","./lang/pt.json?v=0.9.0%2B9c9f1bd850","./lang/es.json?v=0.9.0%2B9c9f1bd850","./lang/ar.json?v=0.9.0%2B9c9f1bd850","./voice/tr/tko.mp3","./voice/tr/newchamp.mp3","./voice/tr/draw.mp3","./voice/tr/fightnight.mp3","./voice/tr/round1.mp3","./voice/tr/submission.mp3","./voice/tr/belt.mp3","./voice/tr/round2.mp3","./voice/tr/welcome.mp3","./voice/tr/final.mp3","./voice/tr/round4.mp3","./voice/tr/kd.mp3","./voice/tr/lastround.mp3","./voice/tr/still.mp3","./voice/tr/ko.mp3","./voice/tr/majority.mp3","./voice/tr/winner.mp3","./voice/tr/lock.mp3","./voice/tr/decision.mp3","./voice/tr/round3.mp3","./voice/tr/split.mp3","./voice/tr/unanimous.mp3","./icons/icon-192.png","./art/cageborn.webp"];
const XL = 'none'; // poster packs of this build; older packs are dropped
const NAME = 'shell-' + V;
// GitHub Pages lets browsers keep every file for ten minutes: 'reload' asks the server each time
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('shell-') && x !== NAME).map((x) => caches.delete(x)))).then(() => caches.open('art-1')).then((c) => c.keys().then((k) => Promise.all(k.filter((x) => x.url.includes('/portraits/xl-') && !x.url.includes(XL)).map((x) => c.delete(x))))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  if (/\/(portraits|flags)\//.test(u.pathname)) { e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open('art-1').then((c) => c.put(e.request, k))); } return r; }))); return; }
  if (u.pathname.endsWith('/manifest.json')) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME); const hit = await c.match(key); if (hit) return hit;
    try { return await fetch(e.request); } catch { return (await c.match(key, { ignoreSearch: true })) || (await caches.match(key, { ignoreSearch: true })) || Response.error(); }
  })());
});
