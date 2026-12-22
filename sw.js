/* EasyRent service worker: receives Web Push even when the page is closed. */
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch (_) { payload = { body: event.data ? event.data.text() : 'You have an EasyRent update.' }; }
  event.waitUntil(self.registration.showNotification(payload.title || 'EasyRent notification', {
    body: payload.body || 'You have a new EasyRent update.',
    tag: payload.tag || 'easyrent-update',
    data: { url: payload.url || '/' },
    renotify: false
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const openClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of openClients) if (client.url.startsWith(self.location.origin) && 'focus' in client) return client.focus();
    if (clients.openWindow) return clients.openWindow(target);
  })());
});
