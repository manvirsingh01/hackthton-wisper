const cache = 'wisper-shell-v23';
const shell = ['/', '/app', '/welcome.html', '/welcome.css', '/welcome-anim.css', '/welcome.js', '/style.css', '/app.js', '/language.js', '/planner.js', '/speech.js', '/react.js', '/react-dom.js', '/vendor/leaflet/leaflet.js', '/vendor/leaflet/leaflet.css'];
self.oninstall = e => e.waitUntil(caches.open(cache).then(c => c.addAll(shell)).then(() => self.skipWaiting()));
self.onactivate = e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('wisper-shell-') && k !== cache).map(k => caches.delete(k)))).then(() => self.clients.claim()));
self.onfetch = e => { const url = new URL(e.request.url); if (e.request.method === 'GET' && url.origin === location.origin && shell.includes(url.pathname))
    e.respondWith(fetch(e.request).catch(() => caches.match(url.pathname))); };
self.onpush = e => { if (e.data) {
    const p = e.data.json();
    e.waitUntil(self.registration.showNotification('Wisper', { body: p.text, tag: p.id, data: { id: p.id } }));
} };
self.onnotificationclick = e => { e.notification.close(); e.waitUntil(self.clients.openWindow('/')); };
