const CACHE_NAME = 'webtool4-supabase-v1';

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll([
                './',
                './index.html',
                './policy.html',
                './manifest.json',
                './theme.js',
                './auth.css',
                './auth.js',
                './supabase-config.js',
                './supabase-client.js'
            ]).catch(() => {});
        })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
});
