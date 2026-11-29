// VIRA — Service Worker (بيخلي السيستم يتثبت كتطبيق). مش بيخزن أي بيانات حجوزات.
var CACHE = 'vira-shell-v2';
var SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './favicon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // الـ API والبيانات دايماً من النت
  // الصفحة: النسخة الجديدة الأول (علشان التحديثات توصل على طول)، ولو مفيش نت يفتح آخر نسخة
  e.respondWith(fetch(req).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res; })
    .catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./index.html'); }); }));
});
