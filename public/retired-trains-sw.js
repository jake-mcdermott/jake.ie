// Served as www.jake.ie/trains/sw.js only (see next.config.ts). Browsers that
// installed the train map on www.jake.ie, before www started redirecting to
// jake.ie, keep showing their saved copy of the map there, and its data requests
// then fail (they're redirected to another origin). This replaces that worker:
// it deletes the saved copies, removes itself and sends open tabs to jake.ie.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('tt-')) await caches.delete(name);
  await self.registration.unregister();
  for (const win of await self.clients.matchAll({ type: 'window' })) {
    const url = new URL(win.url);
    win.navigate(`https://jake.ie${url.pathname}${url.search}${url.hash}`).catch(() => {});
  }
})()));
