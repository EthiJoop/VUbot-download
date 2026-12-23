// Service worker van de iPhone-app (gemaakt door maak_ios.py): schermen uit de cache en pushmeldingen.
const CACHE = 'vubot-scherm';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const url = new URL(e.request.url);
  if (url.searchParams.has('schoon')) {          // noodknop: ...?schoon=1 laadt de meegeleverde schermen
    e.respondWith(caches.delete(CACHE).then(() => fetch(e.request)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match('scherm')).then(r => r || fetch(e.request)).catch(() => fetch(e.request)));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { titel: e.data ? e.data.text() : '' }; }
  // iOS eist dat elke push direct een zichtbare melding geeft
  e.waitUntil(self.registration.showNotification(d.titel || 'VUbot Odds', {
    body: d.tekst || '', tag: d.tag || undefined, data: d, icon: 'icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  const q = d.w ? '?c=' + encodeURIComponent(d.c || '') + '&w=' + encodeURIComponent(d.w) : d.lijst ? '?lijst=1' : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lijst => {
    for (const c of lijst) if ('focus' in c) { c.postMessage({ open: d }); return c.focus(); }
    return self.clients.openWindow('./' + q);
  }));
});
