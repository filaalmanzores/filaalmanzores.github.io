/* Avisos de la Filà Almanzores en el teléfono (2.28.0).
 * Recibe las notificaciones que envía Tesorería (Firebase Cloud Messaging) y las muestra.
 * No guarda datos ni intercepta la navegación (no hay evento fetch). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { notification: { body: e.data ? e.data.text() : '' } }; }
  const n = d.notification || {};
  const enlace = (d.fcmOptions && d.fcmOptions.link) || n.click_action || './';
  e.waitUntil(self.registration.showNotification(n.title || 'Filà Almanzores', {
    body: n.body || 'Hay novedades en tus cuentas. Ábrelo para ver el detalle.',
    icon: n.icon || 'icono-192.png',
    badge: 'favicon-32.png',
    tag: n.tag || 'almanzores',
    renotify: true,
    data: { enlace }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const destino = new URL((e.notification.data && e.notification.data.enlace) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ventanas => {
    for (const v of ventanas) if (v.url.startsWith(self.registration.scope) && 'focus' in v) return v.focus();
    return self.clients.openWindow ? self.clients.openWindow(destino) : null;
  }));
});
