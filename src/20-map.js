/* =========================================================
   🗺️ 포근섬 지도
   바다로 둘러싸인 섬 · 가운데 광장(분수) · 길 네 갈래
   북: 불꽃 호숫가   동: 먹자골목 · 잡화점   서: 낮잠 언덕 · 해바라기 밭
   남서: 내 집 · 텃밭 · 온천   남동: 축제 놀이터   남: 선착장
   ========================================================= */
const MW = 80, MH = 60;
const CX = 40, CY = 30; // 광장 가운데
const tiles = Array.from({ length: MH }, () => Array(MW).fill(G.GRASS));
const solid = Array.from({ length: MH }, () => Array(MW).fill(false));
const taken = Array.from({ length: MH }, () => Array(MW).fill(false)); // 나무를 심지 않을 곳
const at = (x, y) => (tiles[y] && tiles[y][x] !== undefined ? tiles[y][x] : G.SEA);
const setT = (x, y, k) => { if (tiles[y] && x >= 0 && x < MW) tiles[y][x] = k; };
const rect = (x0, y0, x1, y1, fn) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < MH && x >= 0 && x < MW) fn(x, y); };
const reserve = (x0, y0, x1, y1) => rect(x0, y0, x1, y1, (x, y) => (taken[y][x] = true));

/* ---------- 섬 모양 · 바다 · 모래 ---------- */
seed = 11;
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const a = Math.atan2(y - CY, x - CX);
  const wob = 0.05 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5 + 2) + 0.025 * Math.sin(a * 9);
  const d = Math.hypot((x - CX) / 37, (y - CY) / 27);
  if (d > 1 + wob) setT(x, y, G.SEA);
  else if (d > 0.9 + wob) setT(x, y, G.SAND);
}
/* ---------- 광장 · 길 ---------- */
rect(CX - 7, CY - 7, CX + 7, CY + 7, (x, y) => { if (Math.hypot(x - CX + 0.5, (y - CY + 0.5) * 1.1) < 6.5) setT(x, y, G.STONE); });
const road = (x0, y0, x1, y1) => rect(x0, y0, x1, y1, (x, y) => { if (at(x, y) === G.GRASS || at(x, y) === G.SAND) setT(x, y, G.DIRT); taken[y][x] = true; });
road(CX - 1, 13, CX + 1, CY - 6);   // 북쪽 (호숫가)
road(CX - 1, CY + 6, CX + 1, 52);   // 남쪽 (선착장)
road(CX + 6, CY - 1, 68, CY + 1);   // 동쪽 (먹자골목)
road(10, CY - 1, CX - 6, CY + 1);   // 서쪽 (낮잠 언덕)
road(57, 20, 58, CY - 2);           // 잡화점 가는 길
road(24, CY + 2, 25, 40);           // 내 집 가는 길
road(CX + 2, 44, 56, 45);           // 놀이터 가는 길
reserve(CX - 7, CY - 7, CX + 7, CY + 7);
/* ---------- 불꽃 호숫가 (북) ---------- */
rect(28, 3, 52, 12, (x, y) => { if (Math.hypot((x - CX + 0.5) / 10, (y - 7.5) / 4.6) < 1) setT(x, y, G.LAKE); });
rect(CX - 4, 11, CX + 4, 12, (x, y) => setT(x, y, G.DECK));
reserve(27, 2, 53, 13);
/* ---------- 선착장 (남) ---------- */
rect(CX - 1, 53, CX + 1, MH - 2, (x, y) => setT(x, y, G.DECK));
reserve(CX - 3, 50, CX + 6, MH - 1);
/* ---------- 텃밭 · 온천 ---------- */
rect(28, 40, 34, 43, (x, y) => setT(x, y, G.GRASS)); reserve(27, 39, 35, 44);
rect(13, 43, 17, 46, (x, y) => { if (Math.hypot((x - 15) / 2.6, (y - 44.5) / 2) < 1) setT(x, y, G.SPRING); }); reserve(11, 41, 19, 48);
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const k = at(x, y);
  if (k === G.SEA || k === G.LAKE || k === G.SPRING) solid[y][x] = true;
}

/* ---------- 물건 · 상호작용 · 구역 ---------- */
const objects = [];   // { x, y, img, ax, ay } 또는 { x, y, anim(g, sx, sy, t) }
const interactables = []; // { x, y, r, label, action }
const zones = [];     // { name, x0, y0, x1, y1 } (타일)
const interact = (o) => (interactables.push(o), o);
const block = (x0, y0, x1, y1) => rect(x0, y0, x1, y1, (x, y) => { solid[y][x] = true; taken[y][x] = true; });
// 타일 (tx, ty) 의 아래쪽 가운데에 물건을 세워요
function put(a, tx, ty, dx = 8, dy = 14) { const o = { x: tx * T + dx, y: ty * T + dy, ...a }; objects.push(o); return o; }
function putAnim(x, y, fn) { const o = { x, y, anim: fn }; objects.push(o); return o; }
// 🪧 가게 지붕 위 간판 (o = 가게 그림, top = 그림 맨 위에서 간판 아래쪽까지)
const hangSign = (o, text, top, add = putAnim) => add(o.x, o.y + 0.5, (g) => drawSign(g, o.x, o.y - o.ay + top, typeof text === 'function' ? text() : text));

// 분수
block(CX - 2, CY, CX + 1, CY + 1); // 분수 그림(물통)이 있는 두 줄만 막아요 (위쪽은 걸어 다닐 수 있어요)
putAnim(CX * T, (CY + 2) * T - 2, (g, sx, sy, t) => drawFountain(g, sx, sy, t));
put(ART.bench(), CX - 4, CY + 4); block(CX - 5, CY + 4, CX - 4, CY + 4);
put(ART.bench(), CX + 3, CY + 4); block(CX + 3, CY + 4, CX + 4, CY + 4);
put(ART.lamp(), CX - 5, CY - 4); block(CX - 5, CY - 4, CX - 5, CY - 4);
put(ART.lamp(), CX + 5, CY - 4); block(CX + 5, CY - 4, CX + 5, CY - 4);
put(ART.lamp(), CX - 5, CY + 5); put(ART.lamp(), CX + 5, CY + 5);
put(ART.mailbox(), CX - 3, CY - 5); block(CX - 3, CY - 5, CX - 3, CY - 5);
put(ART.board(), CX + 3, CY - 5); block(CX + 2, CY - 5, CX + 3, CY - 5);
interact({ x: (CX - 3) * T + 8, y: (CY - 3.6) * T, r: 18, label: '📮 우체통 열어 보기', action: () => openMailbox() });
interact({ x: (CX + 3) * T, y: (CY - 3.6) * T, r: 20, label: '📋 오늘의 할 일 게시판', action: () => openDaily() });
// 자전거 대여소 (광장 북서쪽, 3D 버전과 같은 자리)
hangSign(put(ART.bikeStand(), 32, 25, 8, 14), '자전거 대여소', 3); block(30, 24, 33, 25); reserve(29, 22, 34, 27);
interact({ x: 32 * T + 8, y: 26.4 * T, r: 22, get label() { return bikeLabel(); }, action: () => bikeStand() });
zones.push({ name: '🚲 자전거 대여소', x0: 29, y0: 22, x1: 34, y1: 26 });
zones.push({ name: '⛲ 마을 광장', x0: CX - 7, y0: CY - 7, x1: CX + 7, y1: CY + 7 });

// 먹자골목
const STALL_FOODS = [
  ['tteok', '#e0435a', ['#e8423a', '#ff7a5a', '#e8423a']],
  ['fish', '#3f9ad9', ['#d9a066', '#c98a52', '#d9a066']],
  ['cotton', '#ff8fb1', ['#ffb4c8', '#ffffff', '#ffb4c8']],
  ['bingsu', '#7cc4ec', ['#ffffff', '#e0435a', '#ffffff']],
];
const stalls = [[50, 26], [56, 26], [62, 26], [56, 34]];
stalls.forEach(([tx, ty], i) => {
  const [food, stripe, goods] = STALL_FOODS[i];
  hangSign(put(ART.stall(stripe, goods), tx, ty, 8, 16), FOODS[food].name, 5);
  block(tx - 1, ty, tx + 1, ty);
  // 가게 앞(아래)에서 사요
  interact({ x: tx * T + 8, y: (ty + 1.6) * T, r: 22, get label() { return `${FOODS[food].emoji} ${FOODS[food].name} 사기 (🪙${FOODS[food].price})`; }, action: () => buyFood(food) });
});
put(ART.sign(), 47, 28); block(47, 28, 47, 28);
interact({ x: 47 * T + 8, y: 29.4 * T, r: 18, get label() { return `🧑‍🍳 포장마차 아르바이트 (오늘 ${Math.max(0, jobsLeft())}번 남음)`; }, action: () => askJob() });
reserve(46, 24, 66, 36);
zones.push({ name: '🍢 먹자골목', x0: 47, y0: 24, x1: 66, y1: 36 });

// 잡화점
const shopO = put(ART.shop(), 57, 17, 8, 14); block(54, 14, 61, 17);
putAnim(shopO.x, shopO.y + 0.5, (g) => { const x = shopO.x, t = shopO.y - shopO.ay + 3; px('#fff3d6', x - 24, t + 1, 48, 9, g); g.font = 'bold 7px Galmuri11, monospace'; g.fillStyle = '#5b2e14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('포근 잡화점', x, t + 6); });
interact({ x: 57.5 * T, y: 18.3 * T, r: 20, label: '🛍️ 포근 잡화점 들어가기', action: () => openShop() });
reserve(52, 11, 63, 19);
zones.push({ name: '🛍️ 포근 잡화점', x0: 52, y0: 11, x1: 63, y1: 21 });

// 불꽃 호숫가
for (let x = CX - 4; x <= CX + 4; x += 2) put(ART.lamp(), x, 13, 8, 4);
interact({ x: CX * T + 8, y: 12.5 * T, r: 22, label: '🎆 호숫가 데크 (불꽃축제는 다음 단계에서!)', action: () => toast('🎆 불꽃축제는 다음 단계에서 열려요!') });
zones.push({ name: '🎆 불꽃 호숫가', x0: 27, y0: 2, x1: 53, y1: 14 });

// 🌻 해바라기 미로 (북서) — 해바라기 벽 사이 한 칸 길, 아래쪽 가운데가 입구
// (늘 같은 모양이 나오도록 고정 난수로 길을 파요)
const MAZE = { ox: 16, oy: 14, w: 11, h: 11 };
{
  const g = Array.from({ length: MAZE.h }, () => Array(MAZE.w).fill('#'));
  const sv = seed; seed = 31;
  const dig = (c, r) => { g[r][c] = '.'; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => rnd() - 0.5)) { const nc = c + dx, nr = r + dy; if (nc > 0 && nr > 0 && nc < MAZE.w - 1 && nr < MAZE.h - 1 && g[nr][nc] === '#') { g[r + dy / 2][c + dx / 2] = '.'; dig(nc, nr); } } };
  dig(5, 9);
  g[MAZE.h - 1][5] = '.'; // 입구
  MAZE.rows = g.map((r) => r.join(''));
  seed = sv;
}
MAZE.rows.forEach((row, r) => [...row].forEach((ch, c) => {
  const x = MAZE.ox + c, y = MAZE.oy + r;
  if (ch === '#') { put(ART.sunflower(), x, y); solid[y][x] = true; } else setT(x, y, G.DIRT);
}));
road(MAZE.ox + 5, MAZE.oy + MAZE.h, MAZE.ox + 5, CY - 2); // 입구에서 서쪽 길까지
reserve(MAZE.ox - 1, MAZE.oy - 1, MAZE.ox + MAZE.w, MAZE.oy + MAZE.h);
// 막다른 길 중 하루 하나에 수박이 숨어 있어요
const MELON_SPOTS = [];
MAZE.rows.forEach((row, r) => [...row].forEach((ch, c) => {
  if (ch !== '.' || r === MAZE.h - 1) return;
  const open = [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([dx, dy]) => (MAZE.rows[r + dy] || '')[c + dx] === '.').length;
  if (open === 1) MELON_SPOTS.push([MAZE.ox + c, MAZE.oy + r]);
}));
for (const [mx, my] of MELON_SPOTS) {
  // 아래쪽 해바라기에 가려지지 않게, 그 해바라기보다 앞 순서로 그려요 (자리는 그대로)
  const o = putAnim(mx * T + 8, (my + 1) * T + 15, (g, sx, sy, t) => { if (melonSpot() === o.spot) drawMelon(g, sx, sy - T - 1, t); });
  o.spot = MELON_SPOTS.indexOf(MELON_SPOTS.find((s) => s[0] === mx && s[1] === my));
  interact({ x: mx * T + 8, y: my * T + 12, get r() { return melonSpot() === o.spot ? 14 : 0; }, label: '🍉 숨어 있는 수박 줍기', action: () => pickMelon() });
}
zones.push({ name: '🌻 해바라기 미로', x0: MAZE.ox, y0: MAZE.oy, x1: MAZE.ox + MAZE.w - 1, y1: MAZE.oy + MAZE.h - 1 });

// 낮잠 언덕 (서)
put(ART.hammock(), 14, 27, 8, 14); block(11, 27, 11, 27); block(17, 27, 17, 27);
interact({ x: 14 * T + 8, y: 28 * T, r: 22, label: '😴 해먹에서 낮잠 자기', action: () => napHammock() });
reserve(9, 24, 20, 29);
zones.push({ name: '😴 낮잠 언덕', x0: 8, y0: 23, x1: 20, y1: 33 });

// 내 집 · 텃밭 (남서)
put(ART.house({ roof: 0xe0607e, sign: true }), 24, 38, 8, 14); block(21, 35, 26, 38);
interact({ x: 24.5 * T, y: 39.3 * T, r: 18, label: '🏠 내 집 (실내는 2단계에서 열려요)', action: () => toast('🏠 집 안 꾸미기는 다음 단계에서 열려요!') });
// 텃밭 6칸 (3D 버전과 같은 순서: 윗줄 0~2, 아랫줄 3~5) — 2×2 타일마다 한 칸
const PLOTS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
  const i = r * 3 + c, px0 = (28 + c * 2.3) * T + 4, py0 = (40 + r * 2) * T + 2;
  PLOTS.push({ i, x: px0 + 14, y: py0 + 26 });
  // 흙은 맨 위 줄 높이로 그려서 밭 위에 선 캐릭터가 흙 위에 보이고, 작물은 줄마다 따로 (캐릭터 앞뒤가 자연스럽게)
  putAnim(px0 + 14, py0, (g, sx, sy, t) => drawPlot(g, i, sx - 14, sy, t, null));
  for (const oy of [9, 20]) putAnim(px0 + 14, py0 + oy + 1, (g, sx, sy, t) => drawPlot(g, i, sx - 14, sy - oy - 1, t, oy));
  interact({ x: px0 + 14, y: py0 + 30, r: 15, get label() { return plotLabel(i); }, action: () => plotAction(i) });
}
put(ART.fence(false), 27, 39); for (let x = 28; x <= 35; x++) put(ART.fence(false), x, 39);
reserve(20, 33, 36, 45);
zones.push({ name: '🏠 내 집 · 텃밭', x0: 20, y0: 33, x1: 36, y1: 45 });

// 온천
putAnim(15 * T, 44 * T, (g, sx, sy, t) => drawSteam(g, sx, sy, t));
for (const [x, y] of [[12, 42], [18, 42], [12, 47], [18, 47]]) { put(ART.rock(), x, y); solid[y][x] = true; }
interact({ x: 15 * T, y: 47.6 * T, r: 24, label: '♨️ 온천에 몸 담그기', action: () => startBath() });
zones.push({ name: '♨️ 포근 온천', x0: 10, y0: 40, x1: 20, y1: 49 });

// 축제 놀이터 (남동)
hangSign(put(ART.tent('#e0435a'), 54, 41, 8, 14), '금붕어 뜨기', 12); block(53, 40, 55, 41);
hangSign(put(ART.tent('#8f6bd6'), 63, 41, 8, 14), '코르크 사격', 12); block(62, 40, 64, 41);
put(ART.balloons(), 52, 46); put(ART.balloons(), 65, 45);
interact({ x: 54 * T + 8, y: 42.6 * T, r: 20, label: '🐠 금붕어 뜨기 한 판 (🪙4)', action: () => askMini('goldfish') });
interact({ x: 63 * T + 8, y: 42.6 * T, r: 20, label: '🎯 코르크 사격 한 판 (🪙4)', action: () => askMini('shooting') });
// 회전목마
const CAROUSEL = { x: 58.5 * T, y: 44 * T };
putAnim(CAROUSEL.x, CAROUSEL.y + 18, (g, x, y, t) => drawCarousel(g, x, y - 18, t)); block(57, 42, 60, 45);
interact({ x: CAROUSEL.x, y: CAROUSEL.y + 34, r: 18, label: '🎠 회전목마 타기 (🪙3)', action: () => startRide() });
reserve(51, 38, 66, 48);
zones.push({ name: '🎠 축제 놀이터', x0: 51, y0: 38, x1: 66, y1: 48 });

// 선착장
const boat = putAnim((CX + 4) * T, 56 * T, (g, sx, sy, t) => { const a = BOAT_ART; g.drawImage(a.img, Math.round(sx - a.ax), q(sy - a.ay + Math.sin(t * 2) * 1.2)); });
const BOAT_ART = ART.boat();
put(ART.crate(), CX + 2, 52); put(ART.crate(), CX - 2, 51); block(CX + 2, 52, CX + 2, 52); block(CX - 2, 51, CX - 2, 51);
interact({ x: (CX + 2) * T, y: 55 * T, r: 24, label: '🚤 통통배 (다른 섬은 다음 단계에서!)', action: () => toast('🚤 야자수섬 · 버섯숲섬 · 별빛섬 · 딸기섬은 다음 단계에서 갈 수 있어요!') });
hangSign(put(ART.stall('#3fbfaa', ['#8a5530', '#ff6b8a', '#ffd84a']), 36, 48, 8, 16), '특산물 가게', 5); block(35, 48, 37, 48);
interact({ x: 36 * T + 8, y: 49.4 * T, r: 20, label: '🧺 섬 특산물 가게 (수확물 팔기)', action: () => openMarket() });
zones.push({ name: '🚤 바닷가 선착장', x0: CX - 4, y0: 50, x1: CX + 6, y1: MH - 1 });

// 🚲 자전거 점프대 (3D 버전처럼 광장 동 · 서 · 남쪽 길 위)
const RAMPS = [{ tx: CX + 8, ty: CY, dx: 1, dy: 0 }, { tx: CX - 9, ty: CY, dx: -1, dy: 0 }, { tx: CX, ty: 46, dx: 0, dy: 1 }];
for (const r of RAMPS) { r.x = r.tx * T + 8; r.y = r.ty * T + 8; const o = put(ART.ramp(r.dx, r.dy), r.tx, r.ty, 8, 14); o.flat = true; }

// 동물 친구들 집
const FRIEND_HOUSES = [
  ['모모', 0xff8fb1, 30, 20], ['콩이', 0xe08a3c, 48, 20], ['보리', 0x7a9fe0, 13, 37], ['솜이', 0xb48cff, 48, 40], ['두부', 0x6fbf6a, 68, 22],
];
for (const [name, roof, tx, ty] of FRIEND_HOUSES) {
  put(ART.house({ roof, w: 64 }), tx, ty, 8, 14); block(tx - 2, ty - 3, tx + 2, ty);
  reserve(tx - 3, ty - 4, tx + 3, ty + 2);
  interact({ x: tx * T + 8, y: (ty + 1.3) * T, r: 18, label: `🏡 ${name}네 집`, action: () => toast(`🏡 ${name}네 집에 놀러 가기는 다음 단계에서 열려요!`) });
}

/* ---------- 자연: 나무 · 덤불 · 꽃 ---------- */
seed = 23;
for (let i = 0; i < 900; i++) {
  const x = 2 + Math.floor(rnd() * (MW - 4)), y = 2 + Math.floor(rnd() * (MH - 4));
  if (at(x, y) !== G.GRASS || taken[y][x] || solid[y][x]) continue;
  const r = rnd();
  const nearRoad = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => at(x + dx, y + dy) === G.DIRT || at(x + dx, y + dy) === G.STONE);
  if (r < 0.16 && !nearRoad && !taken[y + 1]?.[x] && !taken[y - 1]?.[x]) {
    const edge = Math.hypot((x - CX) / 37, (y - CY) / 27) > 0.75;
    const kind = edge && rnd() < 0.5 ? 'pine' : rnd() < 0.2 ? 'cherry' : rnd() < 0.15 ? 'orange' : 'apple';
    put(ART.tree(kind), x, y).treeKind = kind;
    solid[y][x] = true; reserve(x - 1, y - 1, x + 1, y);
  } else if (r < 0.24 && !nearRoad) { put(ART.bush(), x, y); solid[y][x] = true; taken[y][x] = true; }
  else if (r < 0.42) { put(ART.flower(pick(['#ff6b8a', '#ffd84a', '#ffffff', '#b48cff', '#ff9f43'])), x, y); taken[y][x] = true; objects[objects.length - 1].flat = true; }
}
// 섬 가장자리 바다는 지나갈 수 없어요
for (let x = 0; x < MW; x++) solid[0][x] = solid[MH - 1][x] = true;
for (let y = 0; y < MH; y++) solid[y][0] = solid[y][MW - 1] = true;

/* ---------- 바닥을 미리 그려 둬요 (물결 두 장) ---------- */
const GROUND = [0, 1].map((wave) => {
  const [c, g] = makeCanvas(MW * T, MH * T);
  seed = 5;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) drawTile(g, tiles[y][x], x, y, x * T, y * T, at, wave);
  return c;
});
// 꽃처럼 납작한 건 바닥에 붙여 그려요 (정렬할 필요 없음)
for (const o of objects.filter((o) => o.flat)) for (const c of GROUND) c.getContext('2d').drawImage(o.img, o.x - o.ax, o.y - o.ay);
const tallObjects = objects.filter((o) => !o.flat);
const startPos = { x: CX * T + 8, y: (CY + 8) * T };
