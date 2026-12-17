const C = 'hesba-v4';
const ASSETS = ['./','index.html','style.css','app.js','manifest.json','icon.svg','sources.html','a-site.css?v=1'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const isDoc = e.request.mode === 'navigate' || /\.html$/.test(u.pathname) || u.pathname.endsWith('/');
  if (isDoc) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => { const cp = resp.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); return resp; }).catch(() => caches.match('index.html'))));
});
