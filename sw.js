// 📲 포근마을 서비스 워커
// - 게임 화면 · 글꼴 · 아이콘을 휴대폰(브라우저)에 저장해 둬요
// - 무료 서버가 잠들어 있어도, 저장해 둔 화면으로 바로 열려요 (그동안 서버는 깨어나고, 온라인은 자동으로 연결돼요)
// - 서버가 깨어 있으면 늘 새 화면을 받아서 저장해 둬요
const CACHE = 'pogeun-v2';
const SHELL = ['/', '/fonts/Galmuri11.woff2', '/fonts/Galmuri11-Bold.woff2', '/icon-192.png', '/icon-512.png', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// 화면: 새로 받아 보되, 4초 안에 안 오면(서버가 자는 중) 저장해 둔 것으로 열어요
async function page(req) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match('/');
  let usedSaved = false;
  const net = fetch(req, { cache: 'no-store' }).then(async (res) => {
    if (res.ok) {
      const fresh = res.clone();
      await cache.put('/', res.clone());
      // 옛 화면으로 열렸는데 새 화면이 달라졌으면 → 게임에 "새 버전이 나왔어요" 알려요
      if (usedSaved && saved && (await saved.clone().text()) !== (await fresh.text())) {
        for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage('pogeun-updated');
      }
    }
    return res;
  });
  net.catch(() => {});
  if (!saved) return net;
  const late = new Promise((r) => setTimeout(() => r(null), 4000));
  let res = null;
  try { res = await Promise.race([net, late]); } catch {}
  if (res) return res;
  usedSaved = true; return saved.clone();
}
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname === '/ws' || url.pathname === '/healthz') return;
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') { e.respondWith(page(req)); return; }
  // 글꼴 · 아이콘: 저장해 둔 게 있으면 그걸로
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())); return res; })));
});
