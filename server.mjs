// 🌐 포근마을 온라인 서버
// - 게임 화면(index.html, 글꼴)을 보여 주고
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
};
// 예전 주소(옛 3D 버전 · 도트 버전 미리보기)는 첫 화면으로 보내요
const REDIRECTS = { '/pixel': '/', '/pixel/': '/', '/pixel/index.html': '/', '/classic': '/', '/classic/': '/', '/classic/index.html': '/' };

const http = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (REDIRECTS[path]) { res.writeHead(301, { location: REDIRECTS[path] }); res.end(); return; }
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

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 2048 });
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
  ears: ['bear', 'cat', 'bunny'].includes(l.ears) ? l.ears : 'bear',
  accent: Number.isInteger(l.accent) && l.accent >= 0 && l.accent <= 0xffffff ? l.accent : 0xffa3b8,
} : null);
const ACTS = ['bike', 'jump', 'fish', 'ride', 'bath', 'rest', 'mini', 'photo', 'star', 'fire', 'follow'];
const cleanState = (m) => ({
  x: num(m.x), y: num(m.y), z: num(m.z), r: num(m.r, 100),
  mv: !!m.mv, run: !!m.run, isl: str(m.isl, 20), hid: !!m.hid, room: str(m.room, 20), eq: cleanEq(m.eq), look: cleanLook(m.look),
  act: ACTS.includes(m.act) ? m.act : '', // 지금 하는 놀이 (자전거 · 낚시 · 온천 …)
});
// 선물 · 집 방문: 한 사람에게만 전하는 메시지 (값은 받는 쪽 게임이 한 번 더 검사해요)
const id20 = (v) => { const s = str(v, 20); return /^[a-z0-9_]+$/i.test(s) ? s : ''; };
const cleanHouse = (h) => {
  if (!h || typeof h !== 'object') return null;
  const layout = {};
  if (h.layout && typeof h.layout === 'object') for (const [k, v] of Object.entries(h.layout).slice(0, 40)) {
    if (id20(k) && Array.isArray(v)) layout[k] = [num(v[0], 50), num(v[1], 50), num(v[2], 20), !!v[3]];
  }
  return {
    houseLv: Math.max(1, Math.min(3, Math.round(num(h.houseLv, 3)) || 1)),
    furniture: Array.isArray(h.furniture) ? h.furniture.slice(0, 40).map(id20).filter(Boolean) : [],
    layout,
  };
};
const DIRECT = {
  gift: (m) => ({ gid: Math.round(num(m.gid, 1e9)), kind: m.kind === 'item' ? 'item' : 'bag', key: id20(m.key) }),
  giftres: (m) => ({ gid: Math.round(num(m.gid, 1e9)), ok: !!m.ok, why: str(m.why, 40) }),
  visit: () => ({}),
  whisper: (m) => ({ text: str(m.text, 60) }),
  visitres: (m) => ({ ok: !!m.ok, why: str(m.why, 40), house: m.ok ? cleanHouse(m.house) : null }),
  // 🙌 하이파이브 · ✊ 가위바위보
  hi5: () => ({}),
  hi5res: (m) => ({ ok: !!m.ok }),
  rps: (m) => ({ gid: Math.round(num(m.gid, 1e9)), step: ['ask', 'pick', 'res', 'no'].includes(m.step) ? m.step : 'no', c: ['r', 'p', 's'].includes(m.c) ? m.c : '' }),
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
      // 1초에 6번까지
      me.direct = (me.direct || []).filter((t) => now - t < 1000);
      if (me.direct.length >= 6) return;
      me.direct.push(now);
      const target = [...players.entries()].find(([, p]) => p.id === m.to);
      if (!target) {
        // 받을 사람이 없으면 바로 실패로 알려 줘요
        if (m.t === 'gift') send(ws, { t: 'giftres', from: m.to, gid: DIRECT.gift(m).gid, ok: false, why: 'gone' });
        if (m.t === 'visit') send(ws, { t: 'visitres', from: m.to, ok: false, why: 'gone' });
        if (m.t === 'whisper') send(ws, { t: 'whisperfail', from: m.to });
        if (m.t === 'rps' || m.t === 'hi5') send(ws, { t: 'gone', from: m.to });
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
