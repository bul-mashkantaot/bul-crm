// שומר את קבצי המערכת בטלפון, כדי שהיא תיפתח מהר גם עם קליטה חלשה.
// הנתונים עצמם תמיד מגיעים מהענן.
// בנוסף: מקבל הקלטה ששותפה מהטלפון ("שיתוף" > בול לידים) ומעביר אותה למסך העלאת הקלטה.
const CACHE = 'bul-crm-v4';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'blueprint.js', 'config.js', 'custom.js', 'calls.js', 'agents.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'logo.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'share-inbox').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // הקלטה ששותפה מהטלפון
  if (e.request.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const form = await e.request.formData();
        const files = form.getAll('audio').filter(f => f && typeof f !== 'string');
        const inbox = await caches.open('share-inbox');
        let i = 0;
        for (const f of files) {
          await inbox.put(new Request(`./shared/${Date.now()}-${i++}`), new Response(f, {
            headers: { 'content-type': f.type || 'audio/mp4', 'x-file-name': encodeURIComponent(f.name || 'הקלטה.m4a'), 'x-file-date': String(f.lastModified || Date.now()) }
          }));
        }
      } catch (err) { /* נמשיך למסך ההעלאה בכל מקרה */ }
      return Response.redirect('./index.html#/x/upload?shared=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // קודם הרשת, ואם אין קליטה, מהזיכרון
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request)));
});
