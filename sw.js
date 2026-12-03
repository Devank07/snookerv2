// UPBSA.TV Service Worker
const CACHE = 'upbsa-tv-v38';

// Files to cache for offline use
const STATIC_FILES = [
  './index.html',
  './dashboard.html',
  './tournament.html',
  './players.html',
  './referee.html',
  './billiards-referee.html',
  './referee-hub.html',
  './scoreboard.html',
  './overlay.html',
  './builder.html',
  './intro.html',
  './bracket.html',
  './manager.html',
  './room.html',
  './settings.html',
  './studio.css',
  './studio.js',
  './schedule.html',
  './stats-overlay.html',
  './stats-control.html',
  './diagnostic.html',
  './upbsa-theme.css',
  './shootout-core.js',
  './scoreboard-live.js',
  './builder-tools.js',
  './builder-tools2.js',
  './builder-presets.js',
  './upbsa-auth.js',
  './tables.js',
  './bracket-core.js',
  './draw-import.js',
  './yt-live.js',
  './next-match.js',
  './moments.js',
  './overlay-finish.js',
  './auto-reload.js',
  './visit-stats.js',
  './tap-fullscreen.js',
  './backup.js',
  './bracket.html',
  './draw-entry.html',
  './bracket-overlay.html',
  './ref-app.js',
  './referee.webmanifest',
  './referee-192.png',
  './referee-512.png',
  './qrcode.js',
  './board-qr.js',
  './go.html',
  './control.html',
  './table-cards.html',
  './shootout-referee.html',
  './shootout-board.html',
  './shootout-overlay.html',
  './upbsa-logo.jpg',
  './share-card.js',
  './poster.html',
  './upbsa-staff.css',
  './vendor/qrcode.js',
  './fonts/space-grotesk-latin-500-normal.woff2',
  './fonts/space-grotesk-latin-700-normal.woff2',
  './manifest.json'
];

// ── INSTALL: cache all static files ──
self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return cache.addAll(STATIC_FILES);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

// ── ACTIVATE: clean old caches ──
self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE; })
            .map(function(k) { return caches.delete(k); })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// ── FETCH: network first, fallback to cache ──
self.addEventListener('fetch', function(e) {
  var url = e.request.url;

  // Let Firebase and Google Fonts go through network always
  if (url.includes('firebasedatabase') ||
      url.includes('firebaseapp') ||
      url.includes('googleapis.com') ||
      url.includes('gstatic.com')) {
    e.respondWith(fetch(e.request));
    return;
  }

  // For HTML pages and assets: network first, cache fallback
  e.respondWith(
    fetch(e.request)
      .then(function(response) {
        // Cache fresh copy
        if (response.ok) {
          var clone = response.clone();
          caches.open(CACHE).then(function(cache) {
            cache.put(e.request, clone);
          });
        }
        return response;
      })
      .catch(function() {
        // Offline — serve from cache
        return caches.match(e.request).then(function(cached) {
          return cached || caches.match('./index.html');
        });
      })
  );
});

// ── BACKGROUND SYNC: flush offline score queue ──
self.addEventListener('sync', function(e) {
  if (e.tag === 'score-sync') {
    e.waitUntil(flushScoreQueue());
  }
});

function flushScoreQueue() {
  // Notify all clients to flush their queue
  return self.clients.matchAll().then(function(clients) {
    clients.forEach(function(c) {
      c.postMessage({ type: 'FLUSH_QUEUE' });
    });
  });
}
