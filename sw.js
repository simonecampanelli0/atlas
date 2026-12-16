// ATLAS: copia sul dispositivo per l'uso senza internet
const VERSIONE = 'atlas-7741d1a7';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'elenco.json', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('atlas-') && x !== VERSIONE && x !== 'atlas-livelli').map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/dati/')) {
    // i livelli non cambiano: prima la copia salvata, altrimenti si scarica e si salva
    e.respondWith(caches.open('atlas-livelli').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  // pagine: prima la rete (versione aggiornata), senza internet la copia salvata
  e.respondWith(fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(VERSIONE).then(x => x.put(e.request, c)); } return n; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
