/* =========================================================
   🌸🌻🍁⛄ 사계절 · 계절 축제 · 🌧️ 날씨 · 🎆 불꽃축제
   3D 버전과 같은 계절 정보 · 토큰(tokens) · 눈사람(snowman) 저장을 써요.
   ========================================================= */
for (const [k, d] of [['tokens', {}], ['snowman', 0]]) if (S[k] === undefined) S[k] = save.get(k, d);
const SEASON_INFO = [
  { id: 'spring', name: '봄', emoji: '🌸', event: '벚꽃 축제', token: { name: '벚꽃잎', emoji: '🌸' }, food: 'mochi', hat: 'blossom', furn: 'sakurapot', fall: ['#ffc4d8', '#ffd6e4'] },
  { id: 'summer', name: '여름', emoji: '🌻', event: '여름 축제', token: { name: '조개껍데기', emoji: '🐚' }, food: 'hwachae', hat: 'melonhat', furn: 'fan', fall: null },
  { id: 'autumn', name: '가을', emoji: '🍁', event: '수확 축제', token: { name: '단풍잎', emoji: '🍁' }, food: 'goguma', hat: 'beret', furn: 'pumpkin', fall: ['#ff9f43', '#ffc14d', '#e8663d'] },
  { id: 'winter', name: '겨울', emoji: '⛄', event: '눈꽃 축제', token: { name: '눈꽃 결정', emoji: '❄️' }, food: 'cocoa', hat: 'knithat', furn: 'xtree', fall: ['#ffffff', '#f4f8ff'] },
];
const seasonNow = () => SEASON_INFO[S.season] || SEASON_INFO[1];
const tokenCount = () => S.tokens[seasonNow().id] || 0;
function addToken(n = 1) { const id = seasonNow().id; S.tokens[id] = (S.tokens[id] || 0) + n; persist(); }

/* ---------- 계절 풍경: 풀 색 · 나무 색을 다시 그려요 ---------- */
let artSeason = -1;
function applySeasonArt() {
  if (artSeason === S.season) return;
  artSeason = S.season;
  setSeasonPalette(S.season);
  for (const o of objects) if (o.treeKind) { seed = 1000 + Math.round(o.x * 7 + o.y); Object.assign(o, ART.tree(o.treeKind)); }
  for (let w = 0; w < 2; w++) {
    const g = GROUND[w].getContext('2d'); seed = 5;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) drawTile(g, tiles[y][x], x, y, x * T, y * T, at, w);
    for (const o of objects.filter((o) => o.flat)) g.drawImage(o.img, o.x - o.ax, o.y - o.ay);
  }
  for (const k of Object.keys(mapCache)) if (k.startsWith('out')) delete mapCache[k];
  setSeasonPalette(1); // 다른 섬은 늘 여름 풀색
}
applySeasonArt();
NEW_DAY_HOOKS.push(() => {
  if (artSeason !== S.season) {
    if (S.season === 3) S.snowman = 0;
    applySeasonArt();
    const se = seasonNow();
    setTimeout(() => { sfx.fanfare(); toast(`${se.emoji} ${se.name}이 왔어요! 광장 옆에서 ${se.event}가 열렸어요`, 4); }, 1200);
  }
});

/* ---------- 떨어지는 꽃잎 · 단풍 · 눈 (화면 위에) ---------- */
const FALL = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() * 6, Math.random() * 0.5 + 0.5]);
screenHooks.unshift((g) => {
  const se = seasonNow();
  if (!se.fall || !SC.outdoor || SC.warm || SC.sky || state === 'title' || state === 'stars' || state === 'wish') return;
  const W = cv.width, H = cv.height, s = SCALE;
  const sp = se.id === 'winter' ? 0.07 : 0.05;
  FALL.forEach(([x0, y0, o, k], i) => {
    const y = ((y0 + elapsed * sp * k) % 1) * H, x = ((x0 + Math.sin(elapsed * 0.8 + o) * 0.02 + (camX * s) / W * 0.3) % 1 + 1) % 1 * W;
    g.fillStyle = se.fall[i % se.fall.length];
    if (se.id === 'winter') g.fillRect(Math.round(x), Math.round(y), s * 1.5, s * 1.5);
    else { g.fillRect(Math.round(x), Math.round(y), s * 2, s); g.fillRect(Math.round(x + s / 2), Math.round(y - s / 2), s, s * 2); }
  });
});

/* ---------- 🗓️ 계절 축제 부스 · 토큰 · ⛄ 눈사람 ---------- */
let snowmanObj = null;
{
  const bx = 34, by = 36;
  const o = put(ART.stall('#c3a6ff', ['#ffffff', '#ffd166', '#ffc4d8']), bx, by, 8, 16); hangSign(o, () => seasonNow().event, 5, (x, y, fn) => { const a = { x, y, anim: fn }; OUTDOOR.tall.push(a); return a; }); // 여긴 지도가 다 만들어진 뒤라 바로 장면에 넣어요 block(bx - 1, by, bx + 1, by);
  OUTDOOR.tall.includes(o) || OUTDOOR.tall.push(o);
  const intr = interact({ x: bx * T + 8, y: (by + 1.6) * T, r: 20, get label() { const se = seasonNow(); return `${se.emoji} ${se.event} 부스`; }, action: () => openEventBooth() });
  zones.push({ name: '🗓️ 계절 축제', x0: bx - 2, y0: by - 2, x1: bx + 2, y1: by + 1 });
  // 눈사람 (겨울에만)
  const sx = 46, sy = 35;
  const parts = [0, 1, 2, 3].map((n) => art(24, 40, 12, 38, (g) => {
    shadow(g, 12, 38, 9);
    if (n === 0) { disc('#ffffff', 12, 32, 8, g, 0.5); disc('#e8f0fa', 14, 33, 5, g, 0.4); return; }
    disc('#e8f0fa', 12, 30, 9, g); disc('#ffffff', 11, 29, 8, g);
    if (n >= 2) { disc('#e8f0fa', 12, 15, 7, g); disc('#ffffff', 11, 14, 6, g); }
    if (n >= 3) { px('#2b1a12', 9, 12, 2, 2, g); px('#2b1a12', 13, 12, 2, 2, g); px('#ff9f43', 11, 15, 4, 2, g); px('#e0435a', 5, 20, 14, 3, g); px('#e0435a', 15, 22, 3, 6, g); px('#3b3b48', 6, 3, 12, 6, g); px('#3b3b48', 4, 8, 16, 2, g); }
  }));
  const sm = { x: sx * T + 8, y: sy * T + 14, ...parts[0] };
  OUTDOOR.tall.push(sm);
  snowmanObj = { sm, parts };
  interact({ x: sx * T + 8, y: (sy + 1.4) * T, get r() { return S.season === 3 && S.snowman < 3 ? 18 : 0; }, get label() { return ['⛄ 눈을 굴려 몸통 만들기', '⛄ 머리 올리기', '⛄ 눈 · 코 · 목도리 꾸미기'][S.snowman] || ''; }, action: () => {
    S.snowman++; sfx.ok(); persist();
    doPose('build', { at: { x: sx * T + 8, y: sy * T + 10 }, side: 15, color: '#ffffff', dur: 1.3, done: () => {
    if (S.snowman >= 3) { S.coins += 5; addToken(2); addXP(8, '눈사람'); sfx.fanfare(); say(player, '짜잔~ 눈사람 완성! ⛄', 3); toast('⛄ 눈사람 완성! 🪙5 · ❄️ 눈꽃 결정 2개', 3.4); }
    else say(player, S.snowman === 1 ? '데굴데굴~ 몸통 완성!' : '영차! 머리를 올렸다!', 2);
    } });
  } });
}
function openEventBooth() {
  const se = seasonNow(), food = FOODS[se.food], hat = SHOP_ITEMS.find((i) => i.id === se.hat), furn = FURNITURE.find((f) => f.id === se.furn);
  sfx.ok();
  openMenu({
    title: `${se.emoji} ${se.event}`,
    desc: () => `오늘은 <b>${se.name} ${S.seasonDay}일째</b> (하루가 ${SEASON_DAYS - S.seasonDay + 1}번 더 지나면 다음 계절)<br>마을에 떠 있는 ${se.token.emoji} ${se.token.name}을(를) 모아 한정 상품과 바꿔요!<br>내 ${se.token.name} ${se.token.emoji} ${tokenCount()} · 코인 🪙 ${S.coins}`,
    items: () => [
      { label: `${food.emoji} ${food.name} 사 먹기`, right: `🪙 ${food.price}`, dim: S.coins < food.price, act: () => { eatNow(se.food); return false; } },
      { label: `${food.emoji} 포장해서 가방에 넣기 🎒`, right: `🪙 ${food.price}`, dim: S.coins < food.price, act: () => { if (S.coins < food.price) { sfx.no(); return true; } S.coins -= food.price; bagAdd(se.food); renderBar(); sfx.ok(); toast(`${food.emoji} ${food.name}을(를) 포장했어요! 친구들이 아주 좋아할 거예요`); return true; } },
      { label: `${hat.emoji} ${hat.name}`, right: S.owned.includes(hat.id) ? '✅ 갖고 있어요' : `${se.token.emoji} 5`, dim: !S.owned.includes(hat.id) && tokenCount() < 5, act: () => {
        if (S.owned.includes(hat.id)) return true;
        if (tokenCount() < 5) { sfx.no(); toast(`${se.token.emoji} ${se.token.name}이(가) ${5 - tokenCount()}개 더 필요해요`); return true; }
        S.tokens[se.id] -= 5; persist(); sfx.fanfare(); gainWear(hat.id); return true; } },
      { label: `${furn.emoji} ${furn.name} (가구)`, right: S.furniture.includes(furn.id) ? '✅ 우리 집에 있어요' : `${se.token.emoji} 8`, dim: !S.furniture.includes(furn.id) && tokenCount() < 8, act: () => {
        if (S.furniture.includes(furn.id)) return true;
        if (tokenCount() < 8) { sfx.no(); toast(`${se.token.emoji} ${se.token.name}이(가) ${8 - tokenCount()}개 더 필요해요`); return true; }
        S.tokens[se.id] -= 8; S.furniture.push(furn.id); persist(); sfx.fanfare(); toast(`${furn.emoji} ${furn.name}이(가) 내 집으로 배달됐어요!`, 3); return true; } },
      { label: '⏭️ 시계탑 마법으로 다음 계절 부르기', right: `→ ${SEASON_INFO[(S.season + 1) % 4].emoji} ${SEASON_INFO[(S.season + 1) % 4].name}`, act: () => { setTimeout(() => { S.season = (S.season + 1) % 4; S.seasonDay = 1; if (S.season === 3) S.snowman = 0; persist(); applySeasonArt(); const n = seasonNow(); sfx.fanfare(); toast(`${n.emoji} ${n.name}이 왔어요! ${n.event}가 열렸어요`, 3.5); }, 200); return false; } },
      { label: '닫기', act: () => false },
    ],
  });
}
// 떠 있는 토큰 (포근섬)
const tokens = Array.from({ length: 6 }, () => ({ x: 0, y: 0, on: false, t: rr(1, 8) }));
function placeToken(tk) {
  for (let k = 0; k < 60; k++) { const x = 4 + Math.floor(Math.random() * (MW - 8)), y = 4 + Math.floor(Math.random() * (MH - 8)); if (at(x, y) !== G.GRASS || solid[y][x] || solid[y - 1]?.[x]) continue; tk.x = x * T + 8; tk.y = y * T + 8; tk.on = true; return; }
}
drawHooks.push((list) => {
  if (SC !== OUTDOOR) return;
  const se = seasonNow();
  for (const tk of tokens) if (tk.on) list.push({ y: tk.y, draw: (g) => { const y = q(tk.y - 10 + Math.sin(elapsed * 2.5 + tk.x) * 2); disc('rgba(255,255,200,.35)', q(tk.x), y, 6, g); g.font = '10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(se.token.emoji, q(tk.x), y); } });
});

/* ---------- 🌧️ 날씨 ---------- */
const W = { raining: false, rain: 0, timer: rr(70, 130), rainbowT: 0, afterRain: 0 };
const isRaining = () => W.raining;
const rainbowOn = () => W.rainbowT > 0;
function startRain() { if (W.raining) return; W.raining = true; W.timer = rr(35, 55); toast('🌧️ 소나기가 내려요! 달팽이랑 청개구리가 나올지도?', 3); }
function stopRain() { if (!W.raining) return; W.raining = false; W.timer = rr(120, 220); W.afterRain = 70; if (todNow() < 1.4) { W.rainbowT = 30; setTimeout(() => toast('🌈 비가 그치고 무지개가 떴어요!', 4), 2500); } }
// 비 오는 날 나오는 곤충 · 무지개 물고기
for (const b of BUGS) { if (b.id === 'snail') { b.when = () => isRaining() || W.afterRain > 0; b.hint = '비 오는 날이나 비 온 뒤'; } if (b.id === 'frog') { b.when = () => isRaining(); b.hint = '비 오는 날, 호숫가'; } }
const _rollFish = rollFish;
rollFish = function () { if (rainbowOn() && Math.random() < 0.08) return FISH.find((f) => f.id === 'rainbow'); return _rollFish(); };
const RAIN = Array.from({ length: 120 }, () => [Math.random(), Math.random(), Math.random() * 0.5 + 0.75]);
screenHooks.unshift((g) => {
  const Wd = cv.width, H = cv.height;
  if (W.rain > 0.02 && SC.outdoor && !SC.sky && !SC.deep && state !== 'title' && state !== 'stars' && state !== 'wish') {
    g.fillStyle = `rgba(40,60,90,${0.18 * W.rain})`; g.fillRect(0, 0, Wd, H);
    g.strokeStyle = `rgba(200,225,255,${0.55 * W.rain})`; g.lineWidth = Math.max(1, SCALE / 2);
    g.beginPath();
    for (const [x0, y0, k] of RAIN) { const y = ((y0 + elapsed * 1.6 * k) % 1) * H, x = ((x0 + elapsed * 0.08 * k) % 1) * Wd; g.moveTo(x, y); g.lineTo(x - SCALE * 2, y + SCALE * 8); }
    g.stroke();
  }
  if (W.rainbowT > 0 && SC.outdoor && !SC.sky && !SC.deep && state !== 'stars' && state !== 'wish') {
    const a = Math.min(1, W.rainbowT / 5) * 0.4, cxr = Wd * 0.55, cyr = H * 0.55, R = Math.min(Wd, H) * 0.7;
    ['#ff6f6f', '#ffb36b', '#ffe066', '#7fd36a', '#6fb8ff', '#9a7aff'].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = SCALE * 4; g.beginPath(); g.arc(cxr, cyr, R - i * SCALE * 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    g.globalAlpha = 1;
  }
});
// 비 오는 날엔 우산을 써요
overlayHooks.push((g) => {
  if (!(W.raining && W.rain > 0.3 && SC.outdoor && !SC.sky && !SC.deep && !riding && ['play', 'menu', 'talk', 'chat'].includes(state))) return;
  const x = q(player.x), y = q(player.y) - 34;
  for (let i = 0; i < 9; i++) px(i % 2 ? '#ffffff' : '#ff8fb1', x - 9 + i * 2, y - Math.abs(i - 4) * 0.8 + 2, 2, 3, g);
  px('#5b2e14', x, y + 3, 1, 12, g);
});

/* ---------- 🎆 불꽃축제 (호숫가 데크) ---------- */
const FW = { t: 0, tick: 0, rockets: [], sparks: [] };
const FW_SEATS = [[0, 0], [18, 0], [-18, 0], [36, 0], [-36, 0]]; // 데크 다섯 자리
// 🤝 불꽃은 현실 시각으로 정해진 순서대로 쏘아 올려요 → 같은 때 데크에 앉은 온라인 친구와 똑같은 불꽃이 같은 순간에 터져요
const FW_TICK = 250, FW_CYCLE = 60; // 0.25초마다 쏠지 정해요 · 60초마다 마지막 12초는 피날레
function fwRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const FW_LEN = 48, FW_COLORS = ['#ff6b9a', '#ffd166', '#7ae7ff', '#b28dff', '#8dffb0', '#ffffff', '#ff9f5a', '#ff8fe0'];
for (const it of interactables) if (it.label && it.label.startsWith('🎆 호숫가 데크')) { it.label = '🎆 데크에 앉아 불꽃놀이 보기 (밤에만)'; it.x = CX * T + 8; it.r = 30; it.action = () => startFireworks(); }
const fwNight = () => { const h = S.clock / 60; return h >= 19.5 || h < 4.5; };
// 불꽃축제는 밤(저녁 7시 반 ~ 새벽 4시 반)에만 볼 수 있어요. 낮에는 기다려서 넘길 수도 없어요
function startFireworks() {
  if (riding) riding = false;
  if (fwNight()) return freeSpot('fire', CX * T + 8, 12.2 * T, FW_SEATS) ? beginFireworks() : fullToast('🎆 데크');
  sfx.no();
  toast('🌙 불꽃놀이는 밤에만 볼 수 있어요. 밤 8시쯤 다시 와 주세요!', 3);
  say(player, '아직 밝아서 불꽃이 안 보이겠다… 밤에 다시 오자 🌇', 2.6);
}
function beginFireworks() {
  state = 'busy'; fadeDir = 1;
  fadeFn = () => {
    [player.x, player.y] = freeSpot('fire', CX * T + 8, 12.2 * T, FW_SEATS) || [CX * T + 8, 12.2 * T]; player.dir = 1; // 친구와 나란히
    FW.t = 0; FW.tick = Math.floor(Date.now() / FW_TICK); FW.rockets = []; FW.sparks = []; W.raining && stopRain();
    fadeDir = -1; state = 'fireworks';
    $('prompt').innerHTML = '🎆 밤하늘 불꽃축제 · <kbd>Esc</kbd> 그만 보기'; $('prompt').classList.remove('hidden');
    toast('🎆 밤하늘 불꽃축제가 시작돼요!', 3); say(player, '두근두근… 곧 시작한다! ✨', 3);
  };
}
function endFireworks(early) {
  state = 'play'; $('prompt').classList.add('hidden'); FW.sparks = []; FW.rockets = [];
  toast(early ? '불꽃놀이는 언제든 다시 볼 수 있어요 🎆' : '정말 예뻤다… 오늘 밤 잊지 못할 거야 ✨', 3);
  if (!early) { say(player, '최고의 밤이야! 💖', 3); addXP(5, '불꽃축제'); }
}
function launchRocket(R, wait = 0) {
  const r_ = (a, b) => a + R() * (b - a), p_ = (arr) => arr[Math.floor(R() * arr.length)];
  FW.rockets.push({ wait, x: CX * T + 8 + r_(-110, 110), y: 10.5 * T, vx: r_(-8, 8), vy: -r_(70, 88), fuse: r_(0.85, 1.1), type: p_(['peony', 'peony', 'ring', 'heart', 'willow', 'star']), c1: p_(FW_COLORS), c2: p_(FW_COLORS), seed: Math.floor(R() * 1e9) });
  if (!wait) { beep(900, 0.5, 'sine', 0.02); beep(1400, 0.4, 'sine', 0.015, 0.2); }
}
// 이번 0.25초에 쏠 불꽃 (현실 시각 → 모두에게 같아요)
function fwTick(tick) {
  const R = fwRng(tick * 2654435761), finale = (tick * FW_TICK / 1000) % FW_CYCLE > FW_CYCLE - 12;
  if (R() > (finale ? 0.5 : 0.18)) return;
  const n = finale ? 1 + Math.floor(R() * 3) : R() < 0.25 ? 2 : 1;
  for (let i = 0; i < n; i++) launchRocket(R, i * 0.14);
}
function spark(x, y, vx, vy, life, c, drag = 1.4, grav = 18) { FW.sparks.push({ x, y, vx, vy, life, max: life, c, drag, grav }); }
function explode(r) {
  const { x, y, c1, c2, type } = r;
  const R = fwRng(r.seed), rr = (a, b) => a + R() * (b - a); // 터지는 모양도 친구와 같게
  beep(80, 0.5, 'sawtooth', 0.04); beep(60, 0.6, 'triangle', 0.05);
  if (type === 'heart') for (let i = 0; i < 80; i++) { const t = (i / 80) * Math.PI * 2; spark(x, y, 16 * Math.sin(t) ** 3 * 2.4, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.4, rr(1.5, 1.9), i % 3 ? c1 : '#ff6b9a', 1.6, 10); }
  else if (type === 'ring') for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; spark(x, y, Math.cos(a) * 46, Math.sin(a) * 30, rr(1.3, 1.7), c1, 1.5, 14); }
  else if (type === 'willow') for (let i = 0; i < 100; i++) { const a = R() * Math.PI * 2, s = rr(24, 42); spark(x, y, Math.cos(a) * s, Math.sin(a) * s - 8, rr(2.4, 3.2), '#ffc65a', 0.9, 32); }
  else if (type === 'star') for (let i = 0; i < 100; i++) { const a = (i / 100) * Math.PI * 2, rad = 0.55 + 0.45 * Math.abs(Math.cos(a * 2.5)); spark(x, y, Math.cos(a) * 48 * rad, Math.sin(a) * 48 * rad, rr(1.4, 1.8), i % 2 ? c1 : c2, 1.6, 12); }
  else for (let i = 0; i < 110; i++) { const a = R() * Math.PI * 2, s = rr(34, 48); spark(x, y, Math.cos(a) * s, Math.sin(a) * s, rr(1.4, 2.0), R() < 0.7 ? c1 : c2, 1.4, 16); }
}
function updateFireworks(dt) {
  FW.t += dt;
  const now = Math.floor(Date.now() / FW_TICK);
  if (now - FW.tick > 8) FW.tick = now - 8; // 화면을 내렸다 돌아오면 밀린 불꽃은 건너뛰어요
  for (; FW.tick < now; ) { FW.tick++; if (FW.t < FW_LEN - 4) fwTick(FW.tick); }
  for (let i = FW.rockets.length - 1; i >= 0; i--) { const r = FW.rockets[i]; if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0) { beep(900, 0.5, 'sine', 0.02); beep(1400, 0.4, 'sine', 0.015, 0.2); } continue; } r.fuse -= dt; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 30 * dt; if (Math.random() < 0.8) spark(r.x, r.y + 2, rr(-4, 4), rr(6, 14), 0.4, '#ffd9a0', 2, 0); if (r.fuse <= 0) { explode(r); FW.rockets.splice(i, 1); } }
  for (let i = FW.sparks.length - 1; i >= 0; i--) { const s = FW.sparks[i]; s.life -= dt; if (s.life <= 0) { FW.sparks.splice(i, 1); continue; } const d = Math.exp(-s.drag * dt); s.vx *= d; s.vy = s.vy * d + s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
  if (FW.t > FW_LEN) endFireworks(false);
}
// 불꽃은 밤 어둠을 칠한 뒤 화면 위에 밝게 그려요
screenHooks.push((g) => {
  if (state !== 'fireworks') return;
  const s = SCALE, sz = Math.max(3, Math.round(s * 1.7));
  g.fillStyle = 'rgba(8,10,40,.35)'; g.fillRect(0, 0, cv.width, cv.height); // 불꽃이 잘 보이게 하늘을 더 어둡게
  g.globalCompositeOperation = 'lighter';
  for (const p of FW.sparks) { const a = clamp(p.life / p.max, 0, 1); g.globalAlpha = a * 0.25; g.fillStyle = p.c; g.fillRect(Math.round((p.x - camX) * s) - sz, Math.round((p.y - camY) * s) - sz, sz * 3, sz * 3); }
  g.globalCompositeOperation = 'source-over';
  for (const r of FW.rockets) { g.globalAlpha = 1; g.fillStyle = '#fff1c8'; g.fillRect(Math.round((r.x - camX) * s), Math.round((r.y - camY) * s), sz, sz); }
  for (const p of FW.sparks) { g.globalAlpha = clamp(p.life / p.max * 1.4, 0, 1); g.fillStyle = p.c; g.fillRect(Math.round((p.x - camX) * s), Math.round((p.y - camY) * s), sz, sz); }
  g.globalAlpha = 1;
});

/* ---------- 매 프레임 ---------- */
function updateSeasons(dt) {
  if (snowmanObj) { const n = S.season === 3 ? clamp(S.snowman, 0, 3) : -1; snowmanObj.sm.off = n < 0; if (n >= 0) Object.assign(snowmanObj.sm, snowmanObj.parts[n]); }
  // 토큰
  if (state !== 'title') for (const tk of tokens) {
    if (!tk.on) { tk.t -= dt; if (tk.t <= 0) placeToken(tk); continue; }
    if (SC === OUTDOOR && state === 'play' && Math.hypot(tk.x - player.x, tk.y - player.y) < 12) {
      tk.on = false; tk.t = rr(25, 45); addToken(); sfx.ding();
      const se = seasonNow(), n = tokenCount();
      if (n === 1 || n === 5 || n === 8) toast(`${se.token.emoji} ${se.token.name} ${n}개! 계절 축제 부스에서 바꿀 수 있어요`, 2.8);
    }
  }
  // 날씨 (겨울엔 비 대신 눈이 내려요)
  if (state !== 'title' && !CLOCK_PAUSED.has(state)) {
    W.timer -= dt;
    if (W.timer <= 0) (W.raining ? stopRain() : todNow() < 1.6 && S.season !== 3 && state !== 'fireworks' ? startRain() : (W.timer = 60));
  }
  W.rain = lerp(W.rain, W.raining ? 1 : 0, Math.min(1, dt * 0.7));
  W.rainbowT -= dt; W.afterRain -= dt;
}
