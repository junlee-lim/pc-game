// 🌐 포근마을 온라인 서버
// - 게임 화면(index.html, 글꼴, 앱 아이콘)을 보여 주고
// - /ws 웹소켓으로 같은 서버에 접속한 친구들의 위치·옷차림·채팅을 서로 전해 줘요.
// 사용법: npm install && npm start  (기본 포트 8080, 환경변수 PORT 로 바꿀 수 있어요)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { WebSocketServer } from 'ws';

const PORT = +process.env.PORT || 8080;
const MAX_PLAYERS = 60;
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/fonts/Galmuri11.woff2': ['fonts/Galmuri11.woff2', 'font/woff2'],
  '/fonts/Galmuri11-Bold.woff2': ['fonts/Galmuri11-Bold.woff2', 'font/woff2'],
  // 📲 홈 화면에 추가 (앱처럼 쓰기)
  '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json; charset=utf-8'],
  '/sw.js': ['sw.js', 'text/javascript; charset=utf-8'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
  '/apple-touch-icon.png': ['icon-180.png', 'image/png'],
};
// 예전 주소(옛 3D 버전 · 도트 버전 미리보기)는 첫 화면으로 보내요
const REDIRECTS = { '/pixel': '/', '/pixel/': '/', '/pixel/index.html': '/', '/classic': '/', '/classic/': '/', '/classic/index.html': '/' };

const http = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (REDIRECTS[path]) { res.writeHead(301, { location: REDIRECTS[path] }); res.end(); return; }
  // 🛟 게임에서 난 오류를 서버 기록(Logs)에 남겨요
  if (path === '/err' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { if (body.length < 2000) body += c; });
    req.on('end', () => { console.log('[게임 오류]', body.slice(0, 2000).replace(/\s+/g, ' ')); res.writeHead(204); res.end(); });
    return;
  }
  if (path === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); res.end('ok'); return; }
  const f = FILES[path];
  if (!f || req.method !== 'GET') { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('없는 페이지예요'); return; }
  try {
    const body = await readFile(new URL(f[0], import.meta.url));
    res.writeHead(200, { 'content-type': f[1], 'cache-control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(500); res.end();
  }
});

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 16384 }); // ☁️ 하늘섬 구경 답장에 그림(20×20)이 들어가서 16KB까지
const players = new Map(); // ws → { id, name, st, lastChat }
let nextId = 1;

// ---------- 들어온 값 다듬기 (믿을 수 없는 값이라 꼭 검사해요) ----------
const num = (v, lim = 1e4) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, Math.round(v * 100) / 100)) : 0);
const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max) : '');
const cleanName = (v) => str(v, 12) || '포근이';
const cleanEq = (eq) => {
  const out = {};
  if (eq && typeof eq === 'object') for (const s of ['hat', 'face', 'hand']) { const id = str(eq[s], 20); if (/^[a-z0-9_]+$/i.test(id)) out[s] = id; }
  return out;
};
// 내 모습: 색은 0xRRGGBB 숫자, 귀는 정해진 것 중 하나 (자세한 검사는 게임 쪽에서 한 번 더 해요)
const cleanLook = (l) => (l && typeof l === 'object' ? {
  color: Number.isInteger(l.color) && l.color >= 0 && l.color <= 0xffffff ? l.color : 0xfff1df,
  ears: ['bear', 'cat', 'bunny', 'none'].includes(l.ears) ? l.ears : 'bear',
  accent: Number.isInteger(l.accent) && l.accent >= 0 && l.accent <= 0xffffff ? l.accent : 0xffa3b8,
  face: str(l.face, 12) || 'basic', // 표정 · 안경 (자세한 검사는 게임 쪽에서)
  glasses: str(l.glasses, 12) || 'none',
} : null);
const PET_IDS = ['dog', 'cat', 'chick', 'hamster', 'bunny', 'fox', 'penguin', 'dragon', 'unicorn'];
const petItem = (v) => { const id = str(v, 12); return /^p[a-z]+$/.test(id) ? id : ''; };
const cleanPet = (p) => (p && typeof p === 'object' && PET_IDS.includes(p.k) ? { k: p.k, n: str(p.n, 8), c: Math.max(0, Math.min(4, Math.round(num(p.c, 9)))), h: petItem(p.h), nk: petItem(p.nk) } : null);
const ACTS = ['hop', 'bike', 'jump', 'fish', 'ride', 'bath', 'rest', 'mini', 'photo', 'star', 'fire', 'follow', 'sleep', 'tea', 'snack', 'board', 'sing', 'nap'];
const POSE_KINDS = ['rod', 'pick', 'give', 'dig', 'water', 'cook', 'craft', 'eat', 'drink', 'milk', 'shear', 'build', 'flute', 'read', 'raise', 'throw', 'look', 'inside', 'dance', 'float', 'zen', 'play'];
const cleanPose = (p) => {
  if (!p || typeof p !== 'object' || !POSE_KINDS.includes(p.k)) return null;
  const o = { k: p.k, i: str(p.i, 8), c: /^#[0-9a-f]{3,6}$/i.test(p.c) ? p.c : '', ok: p.ok !== false, d: Math.max(0, Math.min(99, num(p.d, 99))) };
  if (typeof p.ax === 'number' && typeof p.ay === 'number') { o.ax = num(p.ax); o.ay = num(p.ay); }
  return o;
};
const cleanState = (m) => ({
  x: num(m.x), y: num(m.y), z: num(m.z), r: num(m.r, 100),
  mv: !!m.mv, run: !!m.run, isl: str(m.isl, 20), hid: !!m.hid, room: str(m.room, 20), eq: cleanEq(m.eq), look: cleanLook(m.look), pet: cleanPet(m.pet), team: Array.isArray(m.team) ? m.team.slice(0, 8).map(cleanPet).filter(Boolean) : [], // 🐾🐾 같이 다니는 펫들
  act: ACTS.includes(m.act) ? m.act : '', // 지금 하는 놀이 (자전거 · 낚시 · 온천 …)
  po: cleanPose(m.po), // 🙆 활동 모습 (낚싯대 · 물뿌리개 · 요리 …)
});
// 함께 아르바이트 화면 (신청한 사람 → 받은 사람)
const COOP_STEPS = ['ask', 'ok', 'no', 'nojob', 'start', 'key', 'snap', 'end', 'quit', 'pt', 'fin'];
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(v, 1e6))));
const cleanSnap = (s) => {
  if (!s || typeof s !== 'object') return null;
  const line = (l) => (Array.isArray(l) ? l.slice(0, 3).map((c) => ({
    i: int(c && c.i, 0, 1e6), w: Array.isArray(c && c.w) ? c.w.slice(0, 3).map((k) => int(k, 0, 3)) : [0],
    g: int(c && c.g, 0, 3), p: Math.max(0, Math.min(1, num(c && c.p, 1))), v: !!(c && c.v), f: int(c && c.f, 0, 5),
  })) : []);
  return { t: Math.max(0, Math.min(120, num(s.t, 200))), sv: int(s.sv, 0, 999), wg: int(s.wg, 0, 9999), tp: int(s.tp, 0, 999), an: int(s.an, 0, 9),
    m: Array.isArray(s.m) ? [str(s.m[0], 50), str(s.m[1], 50)] : ['', ''], q: Array.isArray(s.q) ? [line(s.q[0]), line(s.q[1])] : [[], []] };
};
// 선물 · 집 방문: 한 사람에게만 전하는 메시지 (값은 받는 쪽 게임이 한 번 더 검사해요)
const id20 = (v) => { const s = str(v, 20); return /^[a-z0-9_]+$/i.test(s) ? s : ''; };
const cleanHouse = (h) => {
  if (!h || typeof h !== 'object') return null;
  const layout = {};
  if (h.layout && typeof h.layout === 'object') for (const [k, v] of Object.entries(h.layout).slice(0, 80)) {
    if (id20(k) && Array.isArray(v)) layout[k] = [num(v[0], 50), num(v[1], 50), num(v[2], 20), !!v[3], v[4] ? 1 : 0];
  }
  return {
    houseLv: Math.max(1, Math.min(3, Math.round(num(h.houseLv, 3)) || 1)),
    furniture: Array.isArray(h.furniture) ? h.furniture.slice(0, 80).map(id20).filter(Boolean) : [],
    layout,
    f2: !!h.f2, // 🪜 2층이 있어요
    style: cleanStyle(h.style), // 🎨 벽지 · 바닥 · 침대 · 옷장 · 탁자
  };
};
// ☁️ 하늘섬 구경: 기념품 이름 · 자리 · 내가 그린 그림(20×20칸 = 16색 글자 400개)
const cleanSky = (h) => {
  if (!h || typeof h !== 'object') return null;
  const layout = {};
  if (h.layout && typeof h.layout === 'object') for (const [k, v] of Object.entries(h.layout).slice(0, 60)) {
    if (id20(k) && Array.isArray(v)) layout[k] = [num(v[0], 30), num(v[1], 30), num(v[2], 20), !!v[3]];
  }
  return {
    items: Array.isArray(h.items) ? h.items.slice(0, 60).map(id20).filter(Boolean) : [],
    layout,
    art: Array.isArray(h.art) ? h.art.slice(0, 24).filter((a) => a && typeof a === 'object' && id20(a.id) && typeof a.px === 'string' && /^[0-9a-f]{400}$/i.test(a.px)).map((a) => ({ id: id20(a.id), name: str(a.name, 10), px: a.px })) : [],
  };
};
// 🎨 집 꾸미기: 정해진 이름만 짧게 (자세한 검사는 게임 쪽에서 한 번 더 해요)
const STYLE_KEYS = ['wall', 'wallPat', 'floor', 'floorCol', 'bed', 'bedPat', 'frame', 'wardrobe', 'table', 'curtain'];
const STYLE_ROOM_KEYS = ['wall', 'wallPat', 'floor', 'floorCol', 'curtain']; // 층마다 따로
function cleanStyle(st) {
  if (!st || typeof st !== 'object') return null;
  const out = {};
  for (const k of STYLE_KEYS) if (id20(st[k])) out[k] = id20(st[k]);
  if (st.up && typeof st.up === 'object') { out.up = {}; for (const k of STYLE_ROOM_KEYS) if (id20(st.up[k])) out.up[k] = id20(st.up[k]); }
  return out;
}
const DIRECT = {
  gift: (m) => ({ gid: Math.round(num(m.gid, 1e9)), kind: m.kind === 'item' ? 'item' : 'bag', key: id20(m.key) }),
  giftres: (m) => ({ gid: Math.round(num(m.gid, 1e9)), ok: !!m.ok, why: str(m.why, 40) }),
  visit: () => ({}),
  whisper: (m) => ({ text: str(m.text, 60) }),
  visitres: (m) => ({ ok: !!m.ok, why: str(m.why, 40), house: m.ok ? cleanHouse(m.house) : null }),
  skyvisit: () => ({}),
  skyres: (m) => ({ ok: !!m.ok, why: str(m.why, 40), sky: m.ok ? cleanSky(m.sky) : null }),
  // ✊ 가위바위보
  // 🤝 함께 하는 미니게임 (함께 아르바이트 · 낚시 대회)
  coop: (m) => ({ gid: Math.round(num(m.gid, 1e9)), g: m.g === 'fish' ? 'fish' : 'job', step: COOP_STEPS.includes(m.step) ? m.step : 'no', d: Math.round(num(m.d, 9999)), s: m.step === 'snap' || m.step === 'end' ? cleanSnap(m.s) : undefined }),
  rps: (m) => ({ gid: Math.round(num(m.gid, 1e9)), step: ['ask', 'ok', 'pick', 'no', 'poor', 'busy'].includes(m.step) ? m.step : 'no', c: ['r', 'p', 's'].includes(m.c) ? m.c : '' }),
  // 🏡 집에서 같이 놀기 (차 · 간식 · 말판 놀이 · 노래)
  hang: (m) => ({ gid: Math.round(num(m.gid, 1e9)), step: ['ask', 'ok', 'no', 'busy', 'roll', 'quit'].includes(m.step) ? m.step : 'no', a: ['tea', 'snack', 'board', 'sing'].includes(m.a) ? m.a : '', v: Math.max(1, Math.min(6, Math.round(num(m.v, 6)) || 1)) }),
};
const pub = (p) => ({ id: p.id, name: p.name, ...p.st });

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(msg, except) {
  const s = JSON.stringify(msg);
  for (const ws of players.keys()) if (ws !== except && ws.readyState === 1) ws.send(s);
}

wss.on('connection', (ws) => {
  if (players.size >= MAX_PLAYERS) { send(ws, { t: 'full' }); ws.close(); return; }
  ws.alive = true;
  ws.on('pong', () => (ws.alive = true));
  let me = null;

  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (!me) {
      if (m.t !== 'hello') return;
      me = { id: nextId++, name: cleanName(m.name), st: cleanState(m.st || {}), lastChat: 0, lastSt: 0 };
      players.set(ws, me);
      send(ws, { t: 'welcome', id: me.id, players: [...players.values()].filter((p) => p !== me).map(pub) });
      broadcast({ t: 'join', ...pub(me) }, ws);
      return;
    }
    const now = Date.now();
    if (m.t === 'st') {
      if (now - me.lastSt < 50) return; // 너무 잦은 위치는 버려요 (초당 20번까지)
      me.lastSt = now;
      me.st = cleanState(m);
      broadcast({ t: 'st', id: me.id, ...me.st }, ws);
    } else if (m.t === 'chat') {
      const text = str(m.text, 60);
      if (!text || now - me.lastChat < 800) return;
      me.lastChat = now;
      broadcast({ t: 'chat', id: me.id, text }, ws);
    } else if (m.t === 'emo') {
      const e = str(m.e, 8);
      if (!e || now - me.lastChat < 400) return;
      me.lastChat = now;
      broadcast({ t: 'emo', id: me.id, e }, ws);
    } else if (DIRECT[m.t]) {
      // 1초에 6번까지 (함께 아르바이트 화면은 초당 8번 보내서 따로 16번까지)
      const bucket = m.t === 'coop' ? 'coopT' : 'direct', lim = m.t === 'coop' ? 16 : 6;
      me[bucket] = (me[bucket] || []).filter((t) => now - t < 1000);
      if (me[bucket].length >= lim) return;
      me[bucket].push(now);
      const target = [...players.entries()].find(([, p]) => p.id === m.to);
      if (!target) {
        // 받을 사람이 없으면 바로 실패로 알려 줘요
        if (m.t === 'gift') send(ws, { t: 'giftres', from: m.to, gid: DIRECT.gift(m).gid, ok: false, why: 'gone' });
        if (m.t === 'visit') send(ws, { t: 'visitres', from: m.to, ok: false, why: 'gone' });
        if (m.t === 'skyvisit') send(ws, { t: 'skyres', from: m.to, ok: false, why: 'gone' });
        if (m.t === 'whisper') send(ws, { t: 'whisperfail', from: m.to });
        if (m.t === 'rps' || m.t === 'coop' || m.t === 'hang') send(ws, { t: 'gone', from: m.to });
        return;
      }
      const out = DIRECT[m.t](m);
      if (m.t === 'whisper' && !out.text) return;
      send(target[0], { t: m.t, from: me.id, ...out });
    } else if (m.t === 'name') {
      me.name = cleanName(m.name);
      broadcast({ t: 'name', id: me.id, name: me.name });
    }
  });

  ws.on('close', () => {
    if (!me) return;
    players.delete(ws);
    broadcast({ t: 'leave', id: me.id });
  });
});

// 연결이 끊긴 채 남아 있는 손님 정리
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 20000);

http.listen(PORT, () => console.log(`🌐 포근마을 서버: http://localhost:${PORT}`));
