const CACHE_NAME = 'webtool3-supabase-v1';

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll([
                './',
                './index.html',
                './Style.css',
                './manifest.json',
                './supabase-config.js',
                './supabase-client.js',
                './Call-Web3-Script.js',
                './Web-Tools-3-Script.js'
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
