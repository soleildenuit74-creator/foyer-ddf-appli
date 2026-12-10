// Notifications (OneSignal) : le même service worker les reçoit.
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}
// Garde l'appli sur le téléphone pour qu'elle s'ouvre même sans réseau.
const V = 'ddf-v71';
const FICHIERS = ['./', 'index.html', 'manifest.json', 'logo.png', 'icon-192.png', 'icon-512.png', 'Vicasso.ttf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('version.json')) return; // toujours le vrai réseau // les échanges avec Google passent directement
  // Réseau d'abord, mais si le réseau traîne plus de 4 s, on ouvre la copie gardée sur le téléphone.
  const key = u.origin + u.pathname;
  const cache = () => caches.match(key).then(r => r || caches.match('index.html'));
  const net = fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(key, c)); return r; });
  if (u.searchParams.has('r')) { e.respondWith(net.catch(() => cache())); return; } // Actualiser : toujours le réseau
  e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 4000)).then(() => cache().then(r => r || net))]).catch(() => cache()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
