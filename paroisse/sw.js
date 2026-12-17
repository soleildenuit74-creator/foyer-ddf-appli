// Garde l'appli de la paroisse sur le téléphone pour qu'elle s'ouvre même sans réseau.
const V = 'paroisse-v408';
const FICHIERS = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('paroisse-') === 0 && k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/paroisse/') < 0) return;
  // Vérification de version : on laisse passer directement, sans la copie du téléphone.
  if (u.searchParams.has('v')) return;
  // Réseau d'abord, mais si le réseau traîne plus de 3 s, on ouvre la copie gardée sur le téléphone.
  const key = u.origin + u.pathname.replace(/\/index\.html$/, '/');
  const cache = () => caches.match(key).then(r => r || caches.match(u.origin + u.pathname.replace(/[^/]*$/, '')));
  const net = fetch(u.origin + u.pathname, { cache: 'no-store' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(key, c)); } return r; });
  e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 3000)).then(() => cache().then(r => r || net))]).catch(() => cache()));
});
