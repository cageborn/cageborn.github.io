// Offline play. The game opens from the phone at once, with or without a connection; a newer build is
// fetched whole behind it and takes over at the next opening (or right away on the front page).
const V = '0.9.0+03279032fe';
const SHELL = ["./","./app.js?v=03279032fe","./app.css?v=03279032fe","./app.rtl.css?v=0.9.0%2B03279032fe","./app.webmanifest","./fonts/alexandria-arabic.woff2","./fonts/flex-cyrillic.woff2","./fonts/archivo.woff2","./fonts/archivo-ext.woff2","./lang/ru.json?v=0.9.0%2B03279032fe","./lang/en.json?v=0.9.0%2B03279032fe","./lang/pt.json?v=0.9.0%2B03279032fe","./lang/es.json?v=0.9.0%2B03279032fe","./lang/ar.json?v=0.9.0%2B03279032fe","./voice/tr/tko.mp3","./voice/tr/newchamp.mp3","./voice/tr/draw.mp3","./voice/tr/fightnight.mp3","./voice/tr/round1.mp3","./voice/tr/submission.mp3","./voice/tr/belt.mp3","./voice/tr/round2.mp3","./voice/tr/welcome.mp3","./voice/tr/final.mp3","./voice/tr/round4.mp3","./voice/tr/kd.mp3","./voice/tr/lastround.mp3","./voice/tr/still.mp3","./voice/tr/ko.mp3","./voice/tr/majority.mp3","./voice/tr/winner.mp3","./voice/tr/lock.mp3","./voice/tr/decision.mp3","./voice/tr/round3.mp3","./voice/tr/split.mp3","./voice/tr/unanimous.mp3","./icons/icon-192.png","./art/cageborn.webp"];
const XL = 'none'; // poster packs of this build; older packs are dropped
const NAME = 'shell-' + V;
// GitHub Pages lets browsers keep every file for ten minutes: 'reload' asks the server each time
const optional = (u) => /\/voice\//.test(u);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** one file, asked for again when a weak connection drops it */
async function bring(c, u, tries) { for (let n = 0; ; n++) { try { const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(String(r.status)); await c.put(u, r); return true; } catch (e) { if (n + 1 >= tries) return false; await wait(500 * (n + 1)); } } }
/** whatever is still missing, four at a time; the answer is how many are missing after that */
async function fill(list, tries) { const c = await caches.open(NAME); const todo = []; for (const u of list) if (!(await c.match(u))) todo.push(u); let bad = 0; await Promise.all([0, 1, 2, 3].map(async () => { for (let u = todo.shift(); u; u = todo.shift()) if (!(await bring(c, u, tries))) bad++; })); return bad; }
// the game must be whole; the announcer's recordings may come later
self.addEventListener('install', (e) => { e.waitUntil(fill(SHELL.filter((u) => !optional(u)), 5).then((bad) => { if (bad) throw new Error('incomplete'); return self.skipWaiting(); })); });
self.addEventListener('message', (e) => { if (e.data === 'fill' && e.ports[0]) e.waitUntil(fill(SHELL, 2).then((missing) => e.ports[0].postMessage({ missing, total: SHELL.length }))); });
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
