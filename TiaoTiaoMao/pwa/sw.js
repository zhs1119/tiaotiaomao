const CACHE_NAME = 'tiaotiaomao-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/api/health',
  '/api/products',
  '/api/brands',
  '/api/categories/stats'
];

// 安装事件：缓存资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Service Worker: 缓存核心资源');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// 激活事件：清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Service Worker: 删除旧缓存', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 拦截请求：优先使用缓存（离线优先策略）
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 如果缓存中有，直接返回
        if (response) {
          // 同时在后台更新缓存（ stale-while-revalidate）
          fetchAndCache(event.request);
          return response;
        }

        // 缓存中没有，从网络获取
        return fetchAndCache(event.request);
      })
      .catch(() => {
        // 离线且缓存也没有：返回离线页面
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('/index.html');
        }
      })
  );
});

// 从网络获取并更新缓存
function fetchAndCache(request) {
  return fetch(request).then(response => {
    // 只缓存成功的响应
    if (response && response.status === 200) {
      const responseClone = response.clone();
      caches.open(CACHE_NAME).then(cache => {
        cache.put(request, responseClone);
      });
    }
    return response;
  }).catch(() => {
    // 网络失败，尝试从缓存获取
    return caches.match(request);
  });
}

console.log('🐱 挑挑猫 Service Worker 已加载 v1.0.0');
