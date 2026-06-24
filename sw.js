const CACHE_NAME = 'menti-professional-v18';
const APP_SHELL = [
    './',
    './index.html',
    './manifest.json',
    './src/assets/menti-logo.svg',
    './src/assets/icon-192.png',
    './src/assets/icon-512.png',
    './src/styles/main.css',
    './src/styles/components.css',
    './src/js/app.js',
    './src/js/store.js',
    './src/js/cloud.js',
    './src/js/ai.js',
    './src/js/icons.js',
    './src/js/gamification.js',
    './src/js/notifications.js',
    './src/js/components/CalendarHeader.js',
    './src/js/components/Confetti.js',
    './src/js/components/HabitCard.js',
    './src/assets/avatars/buddy.svg',
    './src/assets/avatars/wise.svg',
    './src/assets/avatars/elder.svg',
    './src/assets/avatars/lady.svg',
    './src/assets/avatars/master.svg',
    './src/assets/avatars/zen.svg',
    './src/assets/avatars/executive.svg',
    './src/assets/avatars/coach.svg',
    './src/assets/avatars/gender-male.svg',
    './src/assets/avatars/gender-female.svg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

// Network-first: always try fresh content; fall back to cache when offline.
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    if (!event.request.url.startsWith('http')) return;
    event.respondWith(
        fetch(event.request)
            .then(response => {
                const copy = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
                return response;
            })
            .catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html')))
    );
});

self.addEventListener('message', (event) => {
    if (event.data.type === 'SEND_NOTIFICATION') {
        self.registration.showNotification(event.data.title, event.data.options);
    }
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
            const existing = clients.find(client => client.url.includes('index.html') || client.url.endsWith('/'));
            if (existing) {
                existing.focus();
                existing.postMessage({ type: 'NOTIFICATION_CLICKED', data: event.notification.data });
            } else {
                return self.clients.openWindow('./index.html');
            }
        })
    );
});
