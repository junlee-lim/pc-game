/* =========================================================
   🚪 장면 — 바깥 마을 · 집 안처럼 따로 그려지는 공간
   SC 가 지금 보고 있는 장면이에요. (지도 · 충돌 · 물건 · 상호작용 · 구역)
   ========================================================= */
const OUTDOOR = { id: 'out', roomId: '', outdoor: true, MW, MH, solid, ground: GROUND, tall: tallObjects, inter: interactables, zones, lamps: [], bg: PAL.sea };
let SC = OUTDOOR;

/* ---------- 방 만들기 ----------
   w × d 칸 바닥, 위쪽 3칸은 벽(창문 · 벽지), 아래쪽 가운데가 문이에요.
   바닥 가운데가 (cx, cy) 이고, 가구 자리는 가운데에서 몇 칸 떨어졌는지(3D 버전과 같은 단위)로 적어요. */
// 벽지 무늬: stripe 줄무늬 · plain 민무늬 · dots 물방울 · check 체크 · heart 하트 · star 별 · flower 꽃 · wave 물결
function drawWallPattern(g, pat, col, x0, x1, y0, y1) {
  if (pat === 'stripe') { for (let x = x0 + 4; x < x1; x += 8) px(col, x, y0 + 4, 2, y1 - y0 - 8, g); return; }
  if (pat === 'check') { for (let y = y0; y < y1; y += 8) for (let x = x0; x < x1; x += 8) if (((x - x0) / 8 + (y - y0) / 8) % 2) px(col, x, y, Math.min(8, x1 - x), Math.min(8, y1 - y), g); return; }
  if (pat === 'wave') { for (let y = y0 + 8; y < y1 - 4; y += 12) for (let x = x0; x < x1; x += 2) px(col, x, y + (Math.floor((x - x0) / 4) % 2 ? 1 : 0), 2, 1, g); return; }
  for (let row = 0, y = y0 + 7; y < y1 - 5; row++, y += 12) for (let x = x0 + 5 + (row % 2) * 7; x < x1 - 4; x += 14) {
    if (pat === 'dots') { px(col, x, y, 2, 2, g); }
    else if (pat === 'heart') { px(col, x - 1, y - 1, 1, 1, g); px(col, x + 1, y - 1, 1, 1, g); px(col, x - 1, y, 3, 1, g); px(col, x, y + 1, 1, 1, g); }
    else if (pat === 'star') { px(col, x, y - 1, 1, 3, g); px(col, x - 1, y, 3, 1, g); }
    else if (pat === 'flower') { px(col, x, y - 1, 1, 1, g); px(col, x - 1, y, 1, 1, g); px(col, x + 1, y, 1, 1, g); px(col, x, y + 1, 1, 1, g); px('#fff6c8', x, y, 1, 1, g); }
  }
}
// 바닥 한 칸: wood 원목 마루 · tile 타일 · grid 줄눈 타일 · check 체크 타일 · carpet 폭신 카펫 · herring 헤링본
function drawFloorTile(g, floor, col, x, y) {
  const X = x * T, Y = y * T, n = parseInt(col.slice(1), 16);
  if (floor === 'wood') { px(col, X, Y, T, T, g); for (let i = 0; i < T; i += 4) px(shade(n, 0.88), X, Y + i + 3, T, 1, g); if ((x + y) % 3 === 0) px(shade(n, 0.75), X + 6, Y + ((x * 7) % 12), 1, 2, g); }
  else if (floor === 'check') { px((x + y) % 2 ? col : shade(n, 0.78), X, Y, T, T, g); }
  else if (floor === 'carpet') { px(col, X, Y, T, T, g); for (let i = 0; i < 5; i++) { const h = (x * 31 + y * 17 + i * 13) % 97; px(i % 2 ? shade(n, 0.92) : shade(n, 1.06), X + (h % 15), Y + ((h * 7) % 15), 1, 1, g); } }
  else if (floor === 'herring') { px(col, X, Y, T, T, g); const d = shade(n, 0.82); if ((x + y) % 2) { px(d, X, Y + 7, T, 1, g); px(d, X + 7, Y, 1, 7, g); px(d, X + 3, Y + 8, 1, 8, g); px(d, X + 11, Y + 8, 1, 8, g); } else { px(d, X + 7, Y, 1, T, g); px(d, X, Y + 3, 7, 1, g); px(d, X + 8, Y + 11, 8, 1, g); px(d, X, Y + 12, 7, 1, g); } }
  else if (floor === 'grid') { px(col, X, Y, T, T, g); px(shade(n, 0.86), X, Y, T, 1, g); px(shade(n, 0.86), X, Y, 1, T, g); px(shade(n, 1.08), X + 2, Y + 2, 3, 1, g); }
  else { px((x + y) % 2 ? col : shade(n, 0.93), X, Y, T, T, g); }
}
function buildRoom({ id, roomId = '', w, d, wall = '#fff1e6', stripe = '#ffe0ea', wallPat = 'stripe', floor = 'wood', floorColor = '#e8c49a', accent = '#ff8fb1', curtain = '', name = '', door = true }) {
  const RW = w + 2, RH = d + 5; // 양옆 벽 1칸 · 위 벽 3칸 · 아래 벽 1칸 + 문 앞 1칸
  const solidR = Array.from({ length: RH }, () => Array(RW).fill(true));
  for (let y = 3; y < 3 + d; y++) for (let x = 1; x <= w; x++) solidR[y][x] = false;
  const doorX = Math.floor(RW / 2);
  if (door) solidR[3 + d][doorX] = false; // 문 (2층처럼 문이 없는 방도 있어요)
  const [c, g] = makeCanvas(RW * T, RH * T);
  g.fillStyle = '#2b1a10'; g.fillRect(0, 0, RW * T, RH * T);
  // 벽 (위 3칸)
  px(wall, T, 0, w * T, 3 * T, g);
  drawWallPattern(g, wallPat, stripe, T, (w + 1) * T, 0, 3 * T);
  px(accent, T, 0, w * T, 4, g); px(shade(parseInt(wall.slice(1), 16), 0.85), T, 3 * T - 4, w * T, 4, g);
  for (const wx of w > 14 ? [0.2, 0.5, 0.8] : [0.25, 0.75]) {
    const X = T + Math.round(w * T * wx) - 14;
    px('#5b2e14', X - 2, 10, 32, 24, g); px('#bfe6ff', X, 12, 28, 20, g); px('#ffffff', X + 3, 14, 6, 3, g); px('#5b2e14', X + 13, 12, 2, 20, g); px('#5b2e14', X, 21, 28, 2, g);
    const cc = curtain || accent; px(cc, X - 6, 8, 6, 30, g); px(cc, X + 28, 8, 6, 30, g);
    if (curtain) { const fold = shade(parseInt(curtain.slice(1), 16), 0.82); px(fold, X - 4, 8, 1, 30, g); px(fold, X + 31, 8, 1, 30, g); px(fold, X - 6, 8, 6, 2, g); px(fold, X + 28, 8, 6, 2, g); } // 고른 커튼은 주름도 살짝
  }
  // 바닥
  for (let y = 3; y < 3 + d; y++) for (let x = 1; x <= w; x++) drawFloorTile(g, floor, floorColor, x, y);
  px('rgba(0,0,0,.12)', T, 3 * T, w * T, 4, g); // 벽 그림자
  // 양옆 · 아래 벽
  px('#8a5a3c', 0, 0, T, RH * T - T, g); px('#8a5a3c', (w + 1) * T, 0, T, RH * T - T, g);
  px('#a8754e', 0, (3 + d) * T, RW * T, 10, g); px('#6b4428', 0, (3 + d) * T + 10, RW * T, 3, g);
  // 문 (아래 가운데, 밝은 바닥으로 뚫려 있어요)
  if (door) { px(floorColor, doorX * T, (3 + d) * T, T, T, g); px('#d9b27a', doorX * T - 2, (3 + d) * T + 12, T + 4, 4, g); }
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
