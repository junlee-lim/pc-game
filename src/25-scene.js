/* =========================================================
   🚪 장면 — 바깥 마을 · 집 안처럼 따로 그려지는 공간
   SC 가 지금 보고 있는 장면이에요. (지도 · 충돌 · 물건 · 상호작용 · 구역)
   ========================================================= */
const OUTDOOR = { id: 'out', roomId: '', outdoor: true, MW, MH, solid, ground: GROUND, tall: tallObjects, inter: interactables, zones, lamps: [], bg: PAL.sea };
let SC = OUTDOOR;

/* ---------- 방 만들기 ----------
   w × d 칸 바닥, 위쪽 3칸은 벽(창문 · 벽지), 아래쪽 가운데가 문이에요.
   바닥 가운데가 (cx, cy) 이고, 가구 자리는 가운데에서 몇 칸 떨어졌는지(3D 버전과 같은 단위)로 적어요. */
function buildRoom({ id, roomId = '', w, d, wall = '#fff1e6', stripe = '#ffe0ea', floor = 'wood', floorColor = '#e8c49a', accent = '#ff8fb1', name = '' }) {
  const RW = w + 2, RH = d + 5; // 양옆 벽 1칸 · 위 벽 3칸 · 아래 벽 1칸 + 문 앞 1칸
  const solidR = Array.from({ length: RH }, () => Array(RW).fill(true));
  for (let y = 3; y < 3 + d; y++) for (let x = 1; x <= w; x++) solidR[y][x] = false;
  const doorX = Math.floor(RW / 2);
  solidR[3 + d][doorX] = false; // 문
  const [c, g] = makeCanvas(RW * T, RH * T);
  g.fillStyle = '#2b1a10'; g.fillRect(0, 0, RW * T, RH * T);
  // 벽 (위 3칸)
  px(wall, T, 0, w * T, 3 * T, g);
  for (let x = T + 4; x < (w + 1) * T; x += 8) px(stripe, x, 4, 2, 3 * T - 8, g);
  px(accent, T, 0, w * T, 4, g); px(shade(parseInt(wall.slice(1), 16), 0.85), T, 3 * T - 4, w * T, 4, g);
  for (const wx of w > 14 ? [0.2, 0.5, 0.8] : [0.25, 0.75]) {
    const X = T + Math.round(w * T * wx) - 14;
    px('#5b2e14', X - 2, 10, 32, 24, g); px('#bfe6ff', X, 12, 28, 20, g); px('#ffffff', X + 3, 14, 6, 3, g); px('#5b2e14', X + 13, 12, 2, 20, g); px('#5b2e14', X, 21, 28, 2, g);
    px(accent, X - 6, 8, 6, 30, g); px(accent, X + 28, 8, 6, 30, g);
  }
  // 바닥
  for (let y = 3; y < 3 + d; y++) for (let x = 1; x <= w; x++) {
    const X = x * T, Y = y * T;
    if (floor === 'wood') { px(floorColor, X, Y, T, T, g); for (let i = 0; i < T; i += 4) px(shade(parseInt(floorColor.slice(1), 16), 0.88), X, Y + i + 3, T, 1, g); if ((x + y) % 3 === 0) px(shade(parseInt(floorColor.slice(1), 16), 0.75), X + 6, Y + ((x * 7) % 12), 1, 2, g); }
    else { px((x + y) % 2 ? floorColor : shade(parseInt(floorColor.slice(1), 16), 0.93), X, Y, T, T, g); }
  }
  px('rgba(0,0,0,.12)', T, 3 * T, w * T, 4, g); // 벽 그림자
  // 양옆 · 아래 벽
  px('#8a5a3c', 0, 0, T, RH * T - T, g); px('#8a5a3c', (w + 1) * T, 0, T, RH * T - T, g);
  px('#a8754e', 0, (3 + d) * T, RW * T, 10, g); px('#6b4428', 0, (3 + d) * T + 10, RW * T, 3, g);
  // 문 (아래 가운데, 밝은 바닥으로 뚫려 있어요)
  px(floorColor, doorX * T, (3 + d) * T, T, T, g); px('#d9b27a', doorX * T - 2, (3 + d) * T + 12, T + 4, 4, g);
  const sc = { id, roomId, outdoor: false, name, MW: RW, MH: RH, solid: solidR, ground: [c, c], tall: [], inter: [], zones: [], lamps: [], bg: '#2b1a10', w, d, cx: 1 + w / 2, cy: 3 + d / 2, door: { x: doorX * T + 8, y: (3 + d) * T + 12 } };
  return sc;
}
// 방 안 좌표 (가운데에서 lx, ly 칸) → 지도 좌표(px)
const roomPos = (sc, lx, ly) => ({ x: (sc.cx + lx) * T, y: (sc.cy + ly) * T });
// 방 안에 물건 놓기 (a: art, 가운데 기준 칸 위치)
function roomPut(sc, a, lx, ly, solidW = 0, solidH = 0) {
  const p = roomPos(sc, lx, ly);
  const o = { x: p.x, y: p.y, ...a };
  sc.tall.push(o);
  if (solidW) { const tx0 = Math.floor(p.x / T - solidW / 2 + 0.01), ty0 = Math.floor(p.y / T) - solidH + 1; for (let y = ty0; y < ty0 + solidH; y++) for (let x = tx0; x < tx0 + solidW; x++) if (sc.solid[y] && x > 0 && x <= sc.w) sc.solid[y][x] = true; }
  return o;
}

/* ---------- 장면 바꾸기 (화면이 잠깐 어두워졌다가) ---------- */
let fadeA = 0, fadeDir = 0, fadeFn = null;
function goScene(sc, x, y, dir = 1, then = null) {
  if (fadeDir) return;
  const prev = state; state = 'busy'; fadeDir = 1;
  fadeFn = () => {
    if (SC.onLeave) SC.onLeave();
    SC = sc; player.x = x; player.y = y; player.dir = dir;
    if (sc.onEnter) sc.onEnter();
    if (then) then();
    fadeDir = -1; state = prev === 'busy' ? 'play' : prev === 'title' ? 'title' : 'play';
  };
  sfx.ok();
}
function updateFade(dt) {
  if (!fadeDir) return;
  fadeA = clamp(fadeA + fadeDir * dt * 4, 0, 1);
  if (fadeDir > 0 && fadeA >= 1) { const f = fadeFn; fadeFn = null; f && f(); }
  else if (fadeDir < 0 && fadeA <= 0) fadeDir = 0;
}
