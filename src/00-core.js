/* =========================================================
   포근마을 2D — 기본 도구
   한 칸(타일) = 16px. 작은 화면에 그린 뒤 정수 배율로 키워서 도트가 또렷하게 보여요.
   ========================================================= */
const T = 16;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rr = (a, b) => a + Math.random() * (b - a);
// 지도 · 그림용 고정 난수 (매번 같은 모양이 나오게)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const escHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
// 🛟 오류가 나면 게임을 멈추고, 게임과 같은 모양의 오류 화면을 보여줘요 (더 놀 수 없게 막아요)
let crashed = false;
function reportErr(where, e) {
  if (crashed) return;
  crashed = true;
  const at = ((e && e.stack) || '').split('\n').filter((l) => /:\d+:\d+/.test(l)).slice(0, 3).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')).join('\n');
  const text = `[${where}] ${(e && e.message) || e}\n${at}\n${navigator.userAgent}`;
  console.error('[포근마을]', where, e);
  try { navigator.sendBeacon && navigator.sendBeacon('/err', text.slice(0, 1500)); } catch {} // 서버 기록에도 남겨요
  try { if (actx) actx.suspend(); } catch {}
  $('crash').classList.remove('hidden'); // 오류 내용은 화면에 보이지 않아요 (서버 기록에만 남아요)
  $('crashReload').onclick = () => location.reload();
}
// 오류 화면이 떠 있으면 키 입력은 게임으로 가지 않아요 (Enter · Space 는 다시 시작)
addEventListener('keydown', (e) => {
  if (!crashed) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') location.reload();
}, true);
// 우리 게임 코드에서 난 오류만 잡아요 (브라우저 확장 프로그램 등에서 난 것은 무시)
addEventListener('error', (ev) => {
  if (!ev.error || (ev.filename && !ev.filename.startsWith(location.origin))) return;
  reportErr('event', ev.error);
});

// 3D 버전과 같은 저장 공간을 써서 코인 · 가방 · 내 모습 · 이름이 이어져요
const save = {
  get(k, d) { try { const v = localStorage.getItem('pogeun:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pogeun:' + k, JSON.stringify(v)); } catch {} },
};
const S = {
  coins: save.get('coins', 15),
  bag: save.get('bag', {}),
  owned: save.get('owned', []),
  equipped: save.get('equipped', {}),
  look: save.get('look', null),
  level: save.get('level', 1), xp: save.get('xp', 0), hp: save.get('hp', 100),
  clock: save.get('clock', 8 * 60),
  season: save.get('season', 1), seasonDay: save.get('seasonDay', 1),
  friends: save.get('friends', {}), friendDay: save.get('friendDay', {}),
  dayCount: save.get('dayCount', 1),
  quest: save.get('quest', null), questDay: save.get('questDay', -1), questsDone: save.get('questsDone', 0),
  daily: save.get('daily', null),
  garden: save.get('garden', [null, null, null, null, null, null]),
  jobDay: save.get('jobDay', -1), jobN: save.get('jobN', 0), miniLv: save.get('miniLv', {}),
  fishDex: save.get('fishDex', {}), bugDex: save.get('bugDex', {}),
  bikeRented: save.get('bikeRented', false), bikeRentDay: save.get('bikeRentDay', null), bikeFee: save.get('bikeFee', 0),
};
S.clock = ((S.clock % 1440) + 1440) % 1440; // 예전 2D 버전이 1440 을 넘겨 저장했을 수 있어요
function persist() { for (const k of Object.keys(S)) save.set(k, k === 'clock' ? Math.round(S.clock) : S[k]); }
const bagAdd = (k, n = 1) => { S.bag[k] = Math.max(0, (S.bag[k] || 0) + n); if (!S.bag[k]) delete S.bag[k]; if (S.homemade && S.homemade[k] > (S.bag[k] || 0)) S.homemade[k] = S.bag[k] || 0; persist(); }; // 직접 만든 음식 개수도 가방보다 많지 않게

// 3D 버전에서 쓰던 0xRRGGBB 숫자 색 → CSS 색, 밝게/어둡게
const css = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
function shade(n, k) {
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => clamp(Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1)), 0, 255);
  return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
}

/* ---------- 캔버스 ---------- */
const cv = $('game');
const ctx = cv.getContext('2d');
let SCALE = 3, VW = 400, VH = 260; // 도트 한 칸 = 화면 SCALE 픽셀, VW·VH = 화면에 보이는 도트 수
// 화면은 실제 픽셀 크기로 그리고, 도트를 SCALE 배로 키워 그려요.
// 그래서 카메라가 도트 1칸보다 잘게(1/SCALE 칸씩) 움직일 수 있어 화면이 부드럽게 흘러요.
// 화면 크기는 캔버스가 실제로 차지한 크기(화면 전체)로 재요.
// 휴대폰은 주소창이 숨거나 키보드가 닫힐 때 innerHeight 가 늦게 바뀌어서 아래가 비는 일이 있었어요
const screenW = () => cv.clientWidth || innerWidth, screenH = () => cv.clientHeight || innerHeight;
function resize() {
  const w = screenW(), h = screenH();
  SCALE = clamp(Math.round(Math.min(w / 420, h / 270)), 2, 5);
  VW = w / SCALE; VH = h / SCALE;
  cv.width = w; cv.height = h;
  ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', () => resize());
// 크기가 바뀌었는데 알림이 안 오는 경우도 있어서, 그릴 때마다 한 번씩 확인해요
const checkSize = () => { if ((cv.width !== screenW() || cv.height !== screenH()) && state !== 'photo') resize(); };
resize();

// 점 · 원 그리기 (도트용)
// 화면에 바로 그릴 땐 화면 픽셀(1/SCALE 칸)에, 미리 그리는 그림에선 도트 1칸에 맞춰요
const snap = (v, g) => (g === ctx ? Math.round(v * SCALE) / SCALE : Math.round(v));
const q = (v) => Math.round(v * SCALE) / SCALE;
const px = (c, x, y, w = 1, h = 1, g = ctx) => { g.fillStyle = c; g.fillRect(snap(x, g), snap(y, g), w, h); };
function disc(c, cx, cy, r, g = ctx, sy = 1) {
  g.fillStyle = c;
  for (let y = -Math.ceil(r * sy); y <= Math.ceil(r * sy); y++) {
    const w = Math.floor(Math.sqrt(Math.max(0, r * r + r * 0.6 - (y / sy) * (y / sy))));
    if (w > 0 || y === 0) g.fillRect(snap(cx - w, g), snap(cy + y, g), w * 2 + 1, 1);
  }
}
const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

/* ---------- 키보드 ---------- */
const keys = new Set();
const down = (...c) => c.some((k) => keys.has(k));
const keyHooks = []; // (code, e) → true 면 처리됨 (위에서부터)

/* ---------- 알림 ---------- */
let toastTimer = 0;
function toast(text, dur = 2.4) {
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), dur * 1000);
}

/* ---------- 소리 (작고 귀여운 효과음) ---------- */
let actx = null, soundOn = save.get('sound', true);
function beep(f, d = 0.08, type = 'square', vol = 0.04, when = 0) {
  if (!soundOn) return;
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator(), gn = actx.createGain(), t = actx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
  } catch {}
}
const sfx = {
  select: () => beep(880, 0.05),
  ok: () => { beep(660, 0.06); beep(990, 0.08, 'square', 0.04, 0.06); },
  no: () => beep(180, 0.15, 'square', 0.05),
  coin: () => { beep(988, 0.06, 'square', 0.04); beep(1319, 0.12, 'square', 0.04, 0.06); },
  talk: () => beep(520 + Math.random() * 120, 0.03, 'triangle', 0.05),
  step: () => beep(110, 0.03, 'triangle', 0.025),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.12, 'square', 0.04, i * 0.09)),
  ding: () => beep(1568, 0.15, 'triangle', 0.05),
  pop: () => beep(880, 0.05, 'triangle', 0.06),
  splash: () => { beep(300, 0.1, 'triangle', 0.05); beep(180, 0.15, 'sine', 0.04, 0.05); },
};
