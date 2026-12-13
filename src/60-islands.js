/* =========================================================
   🚤 다른 섬들 — 🌴 야자수섬 · 🍄 버섯숲섬 · 🔭 별빛섬 · 🍓 딸기섬 · ☁️ 하늘섬
   섬마다 따로 그린 지도(장면)예요. 선착장 통통배 · 별빛섬 우주선으로 오가요.
   3D 버전과 같은 주민 · 가게 · 값 · 요리 · 저장(sandDay · stars · wishDay · skyItems · skyLayout)을 써요.
   ========================================================= */
for (const [k, d] of [['sandDay', ''], ['sandStage', 0], ['stars', {}], ['wishDay', ''], ['wishN', 0], ['skyItems', []], ['skyLayout', {}]]) if (S[k] === undefined) S[k] = save.get(k, d);
const IW = 52, IH = 40; // 섬 지도 크기 (칸)

/* ---------- 섬 지도 만들기 ---------- */
function makeIsland(def) {
  const tilesI = Array.from({ length: IH }, () => Array(IW).fill(def.sky ? G.VOID : G.SEA));
  const solidI = Array.from({ length: IH }, () => Array(IW).fill(true));
  const takenI = Array.from({ length: IH }, () => Array(IW).fill(false));
  const cx = IW / 2, cy = IH / 2 - 1;
  const atI = (x, y) => (tilesI[y] && tilesI[y][x] !== undefined ? tilesI[y][x] : def.sky ? G.VOID : G.SEA);
  seed = def.seed;
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const a = Math.atan2(y - cy, x - cx);
    const wob = 0.06 * Math.sin(a * 3 + def.seed) + 0.04 * Math.sin(a * 5 + 1);
    const d = Math.hypot((x - cx) / 20, (y - cy) / 14.5);
    if (d > 1 + wob) continue;
    tilesI[y][x] = def.sky ? G.CLOUD : d > 0.86 + wob ? G.SAND : def.ground;
    solidI[y][x] = false;
  }
  const sc = { id: def.id, islId: 'px:' + def.id, roomId: '', outdoor: true, island: true, sky: !!def.sky, warm: !!def.warm, name: `${def.emoji} ${def.name}`, MW: IW, MH: IH, solid: solidI, tiles: tilesI, ground: null, tall: [], inter: [], zones: [], lamps: [], objs: [], bg: def.sky ? '#9fd6ff' : PAL.sea, cx, cy };
  if (def.grass) sc.mapGrass = def.grass[0][0]; // 미니맵 땅 색
  const ctxI = {
    sc, atI,
    setT: (x, y, k) => { if (tilesI[y]) tilesI[y][x] = k; },
    free: (x, y) => tilesI[y] && !solidI[y][x] && !takenI[y][x] && (tilesI[y][x] === def.ground || tilesI[y][x] === G.CLOUD || tilesI[y][x] === G.SAND),
    block: (x0, y0, x1 = x0, y1 = y0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (solidI[y]) { solidI[y][x] = true; takenI[y][x] = true; } },
    reserve: (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (takenI[y]) takenI[y][x] = true; },
    put: (a, tx, ty, dx = 8, dy = 14) => { const o = { x: tx * T + dx, y: ty * T + dy, ...a }; sc.tall.push(o); sc.objs.push(o); return o; },
    anim: (x, y, fn) => { const o = { x, y, anim: fn }; sc.tall.push(o); return o; },
    act: (o) => (sc.inter.push(o), o),
    zone: (name, x0, y0, x1, y1) => sc.zones.push({ name, x0, y0, x1, y1 }),
    rand: (fn, n, tries = 300) => { let made = 0; for (let i = 0; i < tries && made < n; i++) { const x = 3 + Math.floor(rnd() * (IW - 6)), y = 3 + Math.floor(rnd() * (IH - 6)); if (ctxI.free(x, y) && ctxI.free(x, y - 1)) { fn(x, y); made++; } } },
  };
  // 배 닿는 곳 (아래쪽) 또는 하늘섬 우주선 자리
  const dockX = Math.round(cx), dockY = Math.round(cy + 14.5 * 0.86) - 1;
  if (!def.sky) {
    for (let y = dockY; y < IH - 1; y++) { tilesI[y][dockX - 1] = tilesI[y][dockX] = tilesI[y][dockX + 1] = G.DECK; solidI[y][dockX - 1] = solidI[y][dockX] = solidI[y][dockX + 1] = false; }
    ctxI.reserve(dockX - 3, dockY - 3, dockX + 3, IH - 1);
    const BO = def.sub ? ART.sub() : ART.boat(); // 바닷속 섬은 노란 잠수함
    ctxI.anim((dockX + 3) * T, (IH - 3) * T, (g, x, y, t) => g.drawImage(BO.img, Math.round(x - BO.ax), q(y - BO.ay + Math.sin(t * 2 + def.seed) * 1.2)));
    ctxI.act({ x: dockX * T + 8, y: (IH - 3) * T, r: 22, label: def.sub ? '🟡 잠수함 타기 (다른 섬 · 포근섬으로)' : '🚤 배 타기 (다른 섬 · 포근섬으로)', action: () => openFerry(def.id) });
    sc.arrive = { x: dockX * T + 8, y: (dockY + 1) * T };
  }
  ctxI.dockX = dockX; ctxI.dockY = dockY;
  def.build(ctxI, def);
  // 나머지 자리에 꾸밈 (나무 · 덤불 · 꽃)
  if (def.fill) def.fill(ctxI);
  // 바닥 그리기
  const save1 = PAL.grass, save2 = PAL.grassDark, save3 = PAL.grassLight;
  if (def.grass) { PAL.grass = def.grass[0]; PAL.grassDark = def.grass[1]; PAL.grassLight = def.grass[2]; }
  sc.ground = [0, 1].map((wave) => { const [c, g] = makeCanvas(IW * T, IH * T); seed = 5 + def.seed; for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) drawTile(g, tilesI[y][x], x, y, x * T, y * T, atI, wave); return c; });
  PAL.grass = save1; PAL.grassDark = save2; PAL.grassLight = save3;
  for (const o of sc.tall.filter((o) => o.flat)) for (const c of sc.ground) c.getContext('2d').drawImage(o.img, o.x - o.ax, o.y - o.ay);
  sc.tall = sc.tall.filter((o) => !o.flat);
  if (def.after) def.after(sc);
  return sc;
}

/* ---------- 주민 · 가게 · 줍기 · 요리 ---------- */
function resident(I, tx, ty, look, name, lines, menuFn, eq = {}) {
  const x = tx * T + 8, y = ty * T + 12;
  I.block(tx, ty);
  I.sc.tall.push({ x, y, draw: (g) => drawCritter(g, q(x), q(y), look, 0, 0, elapsed, eq) });
  const who = { x, y, name };
  I.act({ x, y: y + 16, r: 18, label: `💬 ${name}에게 말 걸기`, action: () => { sfx.talk(); say(who, pick(lines), 3.2, name); if (menuFn) setTimeout(menuFn, 700); } });
}
function eatNow(key) {
  const f = FOODS[key];
  if (S.coins < f.price) { sfx.no(); toast(`코인이 ${f.price - S.coins}개 더 필요해요 🪙`); return; }
  S.coins -= f.price; persist(); eatHP(key); sfx.coin(); daily('eat'); say(player, f.line || `${f.emoji} 냠냠!`, 2.6);
}
const foodItem = (key) => ({ label: `${FOODS[key].emoji} ${FOODS[key].name} 사 먹기`, right: `🪙 ${FOODS[key].price}`, dim: S.coins < FOODS[key].price, act: () => { eatNow(key); return false; } });
const packItem = (key) => ({ label: `${FOODS[key].emoji} 포장해서 가방에 넣기 🎒`, right: `🪙 ${FOODS[key].price}`, dim: S.coins < FOODS[key].price, act: () => { if (S.coins < FOODS[key].price) { sfx.no(); return true; } S.coins -= FOODS[key].price; bagAdd(key); renderBar(); sfx.ok(); toast(`${FOODS[key].emoji} ${FOODS[key].name}을(를) 포장했어요!`); return true; } });
const sellItem = (key, price) => ({ label: `${EXTRA_BAG[key].emoji} ${EXTRA_BAG[key].name} 팔기`, right: `개당 🪙 ${price}`, dim: !(S.bag[key] > 0), act: () => { if (!(S.bag[key] > 0)) { sfx.no(); toast(`가방에 ${EXTRA_BAG[key].name}이(가) 없어요`); return true; } bagAdd(key, -1); S.coins += price; persist(); sfx.coin(); daily('sell'); renderBar(); return true; } });
function sellMenu(title, desc, extra) {
  openMenu({ title, desc: () => `${desc}<br>내 코인 🪙 ${S.coins} · 가방 ${Object.entries(S.bag).filter(([k, n]) => EXTRA_BAG[k] && n).map(([k, n]) => `${EXTRA_BAG[k].emoji}×${n}`).join(' ') || '비어 있음'}`, items: () => [...extra(), { label: '그만두기', act: () => false }] });
}
const hasAll = (needs) => Object.entries(needs).every(([k, n]) => (S.bag[k] || 0) >= n);
const needsText = (needs) => Object.entries(needs).map(([k, n]) => `${EXTRA_BAG[k].emoji}${n}`).join(' · ');
function craftMenu(title, needs, foodKey, kind = 'cook') {
  const f = FOODS[foodKey];
  openMenu({
    title, desc: () => `재료: ${needsText(needs)} · 가방: ${Object.keys(needs).map((k) => `${EXTRA_BAG[k].emoji}×${S.bag[k] || 0}`).join(' ')}<br>${f.emoji} ${f.name} · 직접 만들면 체력이 더 차요 (❤️ +${HOMEMADE_HP})`,
    items: () => [
      { label: '만들어서 바로 먹기', dim: !hasAll(needs), act: () => { if (!hasAll(needs)) { sfx.no(); toast(`재료가 모자라요 (${needsText(needs)})`); return true; } for (const [k, n] of Object.entries(needs)) bagAdd(k, -n); renderBar(); doPose(kind, { item: f.emoji, done: () => { eatHP(foodKey, true); sfx.coin(); say(player, f.line || `${f.emoji} 냠냠!`, 2.6); daily('eat'); daily('craft'); addXP(3, '요리'); renderBar(); } }); return false; } },
      { label: '만들어서 가방에 담기 🎒', dim: !hasAll(needs), act: () => { if (!hasAll(needs)) { sfx.no(); toast(`재료가 모자라요 (${needsText(needs)})`); return true; } for (const [k, n] of Object.entries(needs)) bagAdd(k, -n); S.homemade[foodKey] = homemadeN(foodKey) + 1; renderBar(); doPose(kind, { item: f.emoji, done: () => { bagAdd(foodKey); sfx.ok(); toast(`${f.emoji} 손수 만든 ${f.name}을(를) 가방에 담았어요 (먹으면 체력 +${HOMEMADE_HP} 더)`); daily('craft'); addXP(3, '요리'); renderBar(); } }); return false; } },
      { label: '그만두기', act: () => false },
    ],
  });
}
// 줍는 곳: 다시 생길 때까지 숨어 있어요 (art 두 개: 있을 때 · 없을 때(선택))
// 🌱 섬 특산물이 다시 자라는 시간은 GROW_MUL 배 (예: 버섯 45초 × 6 = 4분 30초)
const GROW_MUL = 6;
const waitText = (t) => { t = Math.ceil(t); return t >= 60 ? `${Math.floor(t / 60)}분${t % 60 ? ` ${t % 60}초` : ''}` : `${t}초`; };
function pickSpot(I, a, tx, ty, key, label, respawn = 40, amount = () => 1, emptyArt = null) {
  respawn *= GROW_MUL;
  const o = I.put(a, tx, ty); I.block(tx, ty);
  const st = { t: 0 };
  if (emptyArt) { o.full = a; o.empty = emptyArt; }
  I.act({ x: o.x, y: o.y + 6, get r() { return st.t <= 0 ? 16 : 0; }, label, action: () => {
    const n = amount(); st.t = respawn; const e = EXTRA_BAG[key].emoji;
    doPose(PICK_POSE[key] || 'pick', { at: { x: o.x, y: o.y - 2 }, item: e, color: PICK_COLOR[key], done: () => { bagAdd(key, n); daily('g_' + key, n); renderBar(); sfx.ding(); say(player, `${e} ${EXTRA_BAG[key].name} ${n}개 획득!`, 1.8); } });
  } });
  pickTimers.push({ st, o });
}
const pickTimers = [];
const PICK_POSE = { shoot: 'dig' }, PICK_COLOR = { berry: '#ff6b8a', icyberry: '#bfe8ff', petal: '#ffb4c8', honey: '#ffc21c', candy: '#ff8fb1', moonberry: '#8f8fff', conch: '#f4d6b8', shoot: '#8a5a2b', coco: '#a8744a', cactus: '#ff6b8a' };
function updatePicks(dt) { for (const p of pickTimers) { if (p.st.t > 0) p.st.t -= dt; const on = p.st.t <= 0; if (p.o.empty) Object.assign(p.o, on ? p.o.full : p.o.empty); else p.o.off = !on; } }

/* ---------- 섬 정의 ---------- */
const ISL_DEFS = {
  palm: { id: 'palm', name: '야자수섬', emoji: '🌴', warm: true, seed: 3, ground: G.SAND, desc: '야자수 그늘, 모래성, 비치볼, 코코넛', build(I) {
    const { sc } = I;
    // 야자수 · 코코넛
    const palms = []; seed = 41;
    I.rand((x, y) => { I.put(ART.palm(), x, y); I.block(x, y); I.reserve(x - 1, y - 2, x + 1, y); palms.push([x, y]); }, 12);
    palms.slice(0, 6).forEach(([x, y]) => { if (!sc.solid[y][x + 1] && I.atI(x + 1, y) !== G.SEA) pickSpot(I, art(10, 10, 5, 9, (g) => { disc('#7a4a20', 5, 5, 4, g); px('#a8744a', 3, 3, 2, 2, g); }), x + 1, y, 'coco', '🥥 코코넛 줍기', 45); });
    // 비치 타월 · 의자
    [['#ff8fb1', 15, 25], ['#8fd3ff', 33, 26], ['#ffd166', 22, 28]].forEach(([c, x, y]) => { const o = I.put(ART.towel(c), x, y, 8, 16); o.flat = true; I.reserve(x - 1, y - 1, x + 1, y + 1); });
    I.put(ART.chair(), 12, 19); I.put(ART.chair(), 14, 19); I.block(12, 19, 14, 19);
    I.act({ x: 13 * T + 8, y: 20.4 * T, r: 20, label: '🏖️ 해변 의자에서 쉬기', action: () => startRest() });
    // 모래성 (하루에 4단계)
    const today = () => `${S.season}-${S.seasonDay}`, sandStage = () => (S.sandDay === today() ? S.sandStage || 0 : 0);
    const castles = [0, 1, 2, 3, 4].map((s) => ART.castle(s));
    I.block(31, 17, 33, 18); I.reserve(30, 15, 34, 20);
    I.anim(32 * T + 8, 18 * T + 14, (g, x, y) => { const a = castles[sandStage()]; g.drawImage(a.img, Math.round(x - a.ax), Math.round(y - a.ay)); });
    I.act({ x: 32 * T + 8, y: 19.6 * T, get r() { return sandStage() < 4 ? 20 : 0; }, get label() { return ['🏰 모래성 기초 다지기', '🏰 2층 쌓기', '🏰 탑 세우기', '🏰 깃발 꽂고 조개로 꾸미기'][sandStage()] || ''; }, action: () => {
      if (S.sandDay !== today()) { S.sandDay = today(); S.sandStage = 0; }
      S.sandStage++; sfx.ok(); persist(); doPose('build', { at: { x: 32 * T + 8, y: 18 * T + 12 }, side: 28, color: '#e8c98a', done: () => {
      if (S.sandStage >= 4) { S.coins += 4; addXP(8, '모래성'); sfx.fanfare(); say(player, '짜잔~ 멋진 모래성 완성! 🏰', 3); toast('🏰 모래성 완성! 🪙4개 (파도가 밤새 쓸어 가서 내일 또 쌓을 수 있어요)', 3.6); }
      else say(player, pick(['토닥토닥~', '영차영차!', '조심조심…']), 1.6);
      } });
    } });
    // 코코의 주스 가게 · 코코넛 바위 · 비치볼
    hangSign(I.put(ART.stall('#ffd166', ['#7a4a20', '#ffffff', '#7a4a20']), 20, 15, 8, 16), '코코 주스', 5, I.anim); I.block(19, 15, 21, 15); I.reserve(18, 13, 22, 17);
    // 코코는 가게 옆에 서 있어요 (뒤에 있으면 지붕에 얼굴이 가려져요)
    resident(I, 22, 15, { color: 0xffe0b8, ears: 'bunny', accent: 0xff9f8f }, '코코', ['어서 와~ 여긴 언제나 따뜻한 섬이야! 🌴', '야자수 아래 떨어진 코코넛은 마음껏 주워 가!', '모래성은 파도가 밤마다 쓸어 가. 매일 새로 쌓아 봐!'],
      () => sellMenu('🥥 코코의 주스 가게', '갓 딴 코코넛으로 만든 주스예요!', () => [foodItem('coconut'), packItem('coconut'), sellItem('coco', 2)]), { hat: 'flower' });
    I.put(ART.rockBig(), 28, 26); I.block(28, 26); I.reserve(27, 25, 29, 27);
    I.act({ x: 28 * T + 8, y: 27.4 * T, r: 18, label: '🥥 코코넛 깨서 주스 만들기 (🥥1)', action: () => craftMenu('🥥 코코넛 깨기', { coco: 1 }, 'coconut', 'craft') });
    I.put(ART.net(), 30, 10, 8, 14); I.reserve(27, 8, 33, 12);
    I.act({ x: 30 * T + 8, y: 11.2 * T, r: 24, label: '🏐 비치볼 통통 튕기기', action: () => { sfx.ok(); startMini(ballGame()); } });
    I.zone('🥥 코코의 주스 가게', 17, 12, 23, 17); I.zone('🏰 모래성', 30, 15, 34, 20); I.zone('🏐 비치볼', 27, 8, 33, 12); I.zone('🏖️ 해변 의자', 10, 17, 16, 21);
  }, fill(I) { seed = 9; I.rand((x, y) => { I.put(ART.rock(), x, y); I.block(x, y); }, 5); I.rand((x, y) => { const o = I.put(ART.flower('#ffffff'), x, y); o.flat = true; I.reserve(x, y, x, y); }, 10); } },

  mush: { id: 'mush', name: '버섯숲섬', emoji: '🍄', seed: 7, ground: G.GRASS, grass: [['#5fa84a', '#58a044', '#66b04f'], '#3f7a30', '#7fc060'], desc: '거대한 버섯 숲과 부엉 할머니 (밤엔 버섯이 반짝)', build(I) {
    const { sc } = I;
    // 부엉 할머니네 (빨간 버섯 지붕) · 큰 솥
    hangSign(I.put(ART.hut(0xe8423a), 26, 17, 8, 14), '부엉 할머니네', 20, I.anim); I.block(24, 14, 28, 17); I.reserve(22, 12, 30, 20);
    resident(I, 29, 19, { color: 0xc69a6b, ears: 'bear', accent: 0xffd6b0 }, '부엉 할머니', ['호호, 버섯숲에 온 걸 환영한단다 🍄', '밤이 되면 버섯들이 반짝반짝 빛나지~', '작은 버섯을 따 오면 내가 사 주마. 수프도 끓여 줄게!'],
      () => sellMenu('🍲 부엉 할머니의 오두막', '"따끈한 수프 한 그릇 하고 가렴~"', () => [foodItem('soup'), packItem('soup'), sellItem('mushroom', 2)]), { face: 'glasses' });
    sc.lamps.push([26 * T + 8, 17 * T - 10]);
    I.act({ x: 26 * T + 8, y: 18.3 * T, r: 14, label: '🚪 부엉 할머니네 들어가기', action: () => enterOwlHut() }); // 60b-owl.js
    I.put(ART.cauldron(), 22, 20); I.block(22, 20);
    I.anim(22 * T + 8, 20 * T + 6, (g, x, y, t) => { for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; g.globalAlpha = 0.6 * (1 - p); disc('#ffffff', x + Math.sin(t * 2 + i) * 3, y - 12 - p * 16, 2 + p * 2, g); } g.globalAlpha = 1; });
    I.act({ x: 22 * T + 8, y: 21.4 * T, r: 18, label: '🍲 버섯 수프 끓이기 (🍄3)', action: () => craftMenu('🍲 큰 솥에 버섯 수프 끓이기', { mushroom: 3 }, 'soup') });
    // 통통 버섯 (밟으면 높이 뛰고, 반짝 포자를 잡으면 코인)
    seed = 13; let made = 0;
    for (const [x, y, c] of [[14, 13, '#ff8fb1'], [37, 24, '#7fd3c8'], [16, 26, '#c3a6ff']]) {
      I.put(ART.pad(c), x, y); I.reserve(x - 2, y - 3, x + 2, y + 1);
      const sp = { t: 0 };
      I.anim(x * T + 8, y * T + 14, (g, px0, py0, t) => { if (sp.t <= 0) { const b = Math.sin(t * 2 + x) * 1.5; disc('rgba(255,255,160,.5)', px0, py0 - 40 + b, 5, g); disc('#fff8a0', px0, py0 - 40 + b, 2, g); } });
      I.act({ x: x * T + 8, y: y * T + 10, r: 16, label: '🌀 통통 버섯에서 뛰기', action: () => bounce(sp, x * T + 8, y * T + 14) });
      padTimers.push(sp); made++;
    }
    // 큰 버섯 · 버섯 따기
    seed = 17;
    I.rand((x, y) => { const cap = pick([0xff6f6f, 0xc3a6ff, 0x8fb8ff, 0xffb36b, 0xff8fb1]); I.put(ART.shroom(cap, 14 + Math.floor(rnd() * 18)), x, y); I.block(x - 1, y, x + 1, y); I.reserve(x - 2, y - 3, x + 2, y + 1); sc.lamps.push([x * T + 8, y * T - 10]); }, 12);
    I.rand((x, y) => pickSpot(I, ART.smallShrooms(), x, y, 'mushroom', '🍄 버섯 따기', 45, () => (Math.random() < 0.3 ? 2 : 1)), 7);
    I.zone('🍲 부엉 할머니네', 22, 12, 30, 21); I.zone('🌀 통통 버섯', 12, 11, 16, 15);
    sc.shroomGlow = true;
  }, fill(I) { seed = 19; I.rand((x, y) => { I.put(ART.tree('pine'), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 7); I.rand((x, y) => { I.put(ART.bush('#3f8f3a'), x, y); I.block(x, y); }, 8); } },

  star: { id: 'star', name: '별빛섬', emoji: '🔭', seed: 5, ground: G.GRASS, grass: [['#9fd890', '#98d088', '#a6de96'], '#78b86a', '#c0ecb0'], desc: '언덕 위 천문대에서 별자리 찾기 · 우주선', build(I) {
    const { sc } = I;
    // 언덕(밝은 풀밭) 위 천문대
    for (let y = 5; y <= 16; y++) for (let x = 18; x <= 34; x++) if (Math.hypot((x - 26) / 8.5, (y - 11) / 6) < 1 && I.atI(x, y) !== G.SEA) I.setT(x, y, G.MEADOW);
    I.put(ART.observatory(), 26, 10, 8, 14); I.block(24, 7, 28, 10); I.reserve(21, 4, 31, 13);
    resident(I, 29, 12, { color: 0xd8d8e8, ears: 'cat', accent: 0xc3a6ff }, '별님 박사', ['밤하늘엔 우리 마을을 닮은 별자리가 숨어 있단다 ✨', '천문대 망원경은 밤에만 별이 보여요. 해가 지면 다시 오렴~', '별자리를 모두 찾으면… 하늘이 친구가 된 기분일 거야.'], null, { face: 'glasses' });
    I.act({ x: 26 * T + 8, y: 11.6 * T, r: 20, label: '🔭 망원경으로 별자리 찾기', action: () => startStargaze() });
    // 소원 벤치 · 기념품 가게 · 우주선
    I.put(ART.bench(), 35, 22); I.block(34, 22, 35, 22); I.reserve(33, 20, 37, 24);
    I.act({ x: 35 * T, y: 23.4 * T, r: 20, label: '🌠 언덕 벤치에서 별똥별에 소원 빌기', action: () => startWish() });
    hangSign(I.put(ART.stall('#c3a6ff', ['#ffd34d', '#e8b46a', '#ffffff']), 15, 22, 8, 16), '별빛 기념품', 5, I.anim); I.block(14, 22, 16, 22); I.reserve(12, 20, 18, 25);
    I.act({ x: 15 * T + 8, y: 23.6 * T, r: 20, label: '🎁 별빛 기념품 가게 둘러보기', action: () => openSouvenirShop() });
    I.put(ART.rocket(), 38, 13, 8, 14); I.block(37, 12, 39, 13); I.reserve(35, 8, 41, 16);
    I.act({ x: 38 * T + 8, y: 14.6 * T, r: 22, label: `🚀 우주선 타고 하늘섬 가기 (🪙${fareOf('sky')})`, action: () => flyRocket('sky') });
    I.zone('🔭 별빛 천문대', 20, 4, 32, 14); I.zone('🌠 소원 벤치', 33, 20, 37, 24); I.zone('🎁 기념품 가게', 12, 20, 18, 25); I.zone('🚀 우주선 발사대', 35, 8, 41, 16);
  }, fill(I) { seed = 23; I.rand((x, y) => { I.put(ART.tree(rnd() < 0.5 ? 'pine' : 'apple'), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 9); I.rand((x, y) => { const o = I.put(ART.flower(pick(['#ffffff', '#b48cff', '#ffd84a'])), x, y); o.flat = true; I.reserve(x, y, x, y); }, 14); } },

  berry: { id: 'berry', name: '딸기섬', emoji: '🍓', seed: 11, ground: G.GRASS, grass: [['#8ed46e', '#86cc66', '#96da76'], '#5fa845', '#b0e488'], desc: '딸기 농장, 풍차, 젖소, 딸기 카페', build(I) {
    const { sc } = I;
    // 딸기밭 (10그루, 따면 꽃이 피었다가 다시 열려요)
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const x = 20 + c * 3, y = 20 + r * 3; pickSpot(I, ART.berryBush(true), x, y, 'berry', '🍓 딸기 따기', 35, () => (Math.random() < 0.35 ? 2 : 1), ART.berryBush(false)); }
    for (let x = 18; x <= 34; x++) { I.put(ART.fence(false), x, 18); I.block(x, 18); }
    I.reserve(17, 17, 35, 25);
    // 헛간 · 풍차 · 젖소 · 딸기 아저씨
    I.put(ART.barn(), 13, 12, 8, 14); I.block(11, 9, 15, 12); I.reserve(9, 7, 17, 14);
    I.anim(37 * T + 8, 12 * T + 14, (g, x, y, t) => drawWindmill(g, q(x), q(y), t)); I.block(37, 11, 37, 12); I.reserve(35, 8, 39, 14);
    let milkT = 0; milkTimers.push(() => milkT);
    I.put(ART.cow(), 17, 14); I.block(16, 14, 18, 14);
    I.act({ x: 17 * T + 8, y: 15.4 * T, r: 20, get label() { return milkT > 0 ? `🐮 음매가 쉬는 중이에요 (${waitText(milkT)})` : '🐮 젖소 음매에게서 우유 짜기'; }, action: () => {
      if (milkT > 0) { say(player, '음매가 조금 쉬어야 한대~ 🐮', 1.8); return; }
      milkT = 30 * GROW_MUL; doPose('milk', { at: { x: 17 * T + 8, y: 14 * T + 12 }, side: 28, item: '🥛', done: () => { bagAdd('milk'); daily('g_milk'); renderBar(); beep(180, 0.6, 'sawtooth', 0.04); say(player, '🥛 신선한 우유 한 병! "음매~"', 2); } });
    } });
    milkTick.push((dt) => { milkT = Math.max(0, milkT - dt); });
    resident(I, 30, 14, { color: 0xffe0b8, ears: 'bear', accent: 0xff8fb1 }, '딸기 아저씨', ['허허, 딸기섬에 잘 왔구나! 🍓', '밭에서 빨갛게 익은 딸기는 마음대로 따 가렴. 금방 또 열려!', '딸기 3개를 가져오면 달콤한 잼을 만들어 주마~'],
      () => sellMenu('🍓 딸기 아저씨의 농장 가게', '"딸기는 사랑이란다~"', () => [
        foodItem('berrymilk'), packItem('berrymilk'),
        { label: '🫙 딸기 잼 만들기', right: '🍓 3개', dim: !((S.bag.berry || 0) >= 3), act: () => { if ((S.bag.berry || 0) < 3) { sfx.no(); toast('딸기가 3개 필요해요 🍓'); return true; } bagAdd('berry', -3); renderBar(); doPose('cook', { item: '🫙', color: '#e8233a', done: () => { bagAdd('jam'); renderBar(); sfx.fanfare(); daily('craft'); toast('🫙 달콤한 딸기 잼 완성! 포근섬 특산물 가게에서 비싸게 팔 수 있어요'); } }); return false; } },
        { label: '🍼 딸기 우유 직접 만들기', right: '🍓1 · 🥛1', dim: !hasAll({ berry: 1, milk: 1 }), act: () => { setTimeout(() => craftMenu('🍼 딸기 우유 만들기', { berry: 1, milk: 1 }, 'berrymilk'), 0); return false; } },
        { label: '🍰 딸기 케이크 굽기', right: '🍓2 · 🥛1 · 🫙1', dim: !hasAll({ berry: 2, milk: 1, jam: 1 }), act: () => {
          if (!hasAll({ berry: 2, milk: 1, jam: 1 })) { sfx.no(); toast('딸기 2개, 우유 1개, 딸기 잼 1개가 필요해요 (우유는 젖소 음매에게서!)', 3.2); return true; }
          bagAdd('berry', -2); bagAdd('milk', -1); bagAdd('jam', -1); renderBar(); doPose('cook', { item: '🍰', color: '#fff0f4', done: () => { bagAdd('cake'); renderBar(); sfx.fanfare(); daily('craft'); toast('🍰 폭신폭신 딸기 케이크 완성! 포근섬 특산물 가게에서 비싸게 팔거나 친구에게 선물해요', 4); } }); return false;
        } },
        sellItem('berry', 2), sellItem('jam', 9),
      ]), { hat: 'straw' });
    I.reserve(28, 12, 32, 16);
    // 딸기 카페 · 바구니 받기
    hangSign(I.put(ART.stall('#ff8fb1', ['#e8233a', '#ffffff', '#ffc4d8']), 12, 27, 8, 16), '딸기 카페', 5, I.anim); I.block(11, 27, 13, 27); I.reserve(9, 25, 15, 30);
    I.act({ x: 12 * T + 8, y: 28.6 * T, r: 20, label: '🍰 딸기 카페에서 사 먹기', action: () => { sfx.ok(); sellMenu('🍰 딸기 카페', '"갓 딴 딸기로 만들었어요~ 🍓"', () => [foodItem('tanghulu'), packItem('tanghulu'), foodItem('parfait'), packItem('parfait'), foodItem('berrymilk')]); } });
    I.put(ART.sign(), 36, 27); I.block(36, 27); I.reserve(34, 25, 38, 29);
    I.act({ x: 36 * T + 8, y: 28.4 * T, r: 18, label: '🧺 딸기 바구니 받기 게임', action: () => { sfx.ok(); startMini(basketGame()); } });
    I.zone('🍓 딸기밭', 17, 17, 35, 25); I.zone('🐮 젖소 음매 · 헛간', 9, 7, 19, 16); I.zone('🍰 딸기 카페', 9, 25, 15, 30); I.zone('🧺 바구니 받기', 34, 25, 38, 29);
  }, fill(I) { seed = 29; I.rand((x, y) => { I.put(ART.tree('apple'), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 6); I.rand((x, y) => { const o = I.put(ART.flower(pick(['#ff6b8a', '#ffffff', '#ffd84a'])), x, y); o.flat = true; I.reserve(x, y, x, y); }, 16); } },

  sky: { id: 'sky', name: '하늘섬', emoji: '☁️', sky: true, seed: 2, desc: '별빛섬 우주선을 타야만 갈 수 있는 구름 위 섬', build(I) {
    const { sc } = I;
    // 우주선 (돌아가기)
    I.put(ART.rocket(), 26, 30, 8, 14); I.block(25, 29, 27, 30); I.reserve(23, 26, 29, 33);
    sc.arrive = { x: 26 * T + 8, y: 27.6 * T };
    I.act({ x: 26 * T + 8, y: 28.2 * T, r: 22, label: '🚀 우주선 타고 별빛섬으로 돌아가기', action: () => flyRocket('star') });
    // 기념품 꾸미기 · 몽글이 · 솜사탕 기계 · 연날리기
    I.put(ART.sign(), 31, 27); I.block(31, 27);
    I.act({ x: 31 * T + 8, y: 28.4 * T, r: 18, label: '🛠️ 기념품으로 하늘섬 꾸미기 (F)', action: () => startSkyDeco() });
    let sheepT = 0; milkTick.push((dt) => { sheepT = Math.max(0, sheepT - dt); });
    const sh = I.put(ART.sheep(), 18, 9); I.block(17, 9, 19, 9); I.reserve(15, 7, 21, 11);
    I.act({ x: 18 * T + 8, y: 10.4 * T, r: 20, get label() { return sheepT > 0 ? `🐑 몽글이 털이 다시 자라는 중 (${waitText(sheepT)})` : '🐑 구름 양 몽글이 털 깎기'; }, action: () => {
      if (sheepT > 0) { say(player, '털이 아직 덜 자랐어~ 조금만 기다리자 🐑', 2); return; }
      sheepT = 40 * GROW_MUL; doPose('shear', { at: { x: 18 * T + 8, y: 9 * T + 12 }, side: 28, item: '☁️', done: () => { bagAdd('fluff', 2); daily('g_fluff'); renderBar(); beep(330, 0.3, 'triangle', 0.06); say(player, '☁️ 몽실몽실 구름 솜 2개! "메에~"', 2.2); } });
    } });
    I.put(ART.candyMachine(), 33, 10); I.block(33, 10); I.reserve(31, 8, 35, 12);
    I.act({ x: 33 * T + 8, y: 11.4 * T, r: 18, label: '🍭 구름 솜사탕 만들기 (☁️2)', action: () => craftMenu('🍭 구름 솜사탕 기계', { fluff: 2 }, 'cloudcandy', 'craft') });
    I.put(ART.kitePost(), 24, 15); I.block(24, 15); I.reserve(22, 13, 27, 17);
    I.act({ x: 24 * T + 8, y: 16.4 * T, r: 18, label: '🪁 연날리기', action: () => { sfx.ok(); startMini(kiteGame()); } });
    I.zone('🐑 구름 양 몽글이', 15, 7, 21, 11); I.zone('🍭 솜사탕 기계', 31, 8, 35, 12); I.zone('🪁 연날리기', 22, 13, 27, 17);
    // 기념품 자리 (하늘섬 가운데에서 몇 칸, 3D 버전과 같은 기본 자리)
    for (const v of skyAll()) {
      const o = { souvenir: v.id, x: 0, y: 0, ...(v.custom ? myArtArt(v.id) : ART.souvenir(v.id)) };
      sc.tall.push(o); skyObjs[v.id] = o;
    }
    refreshSky(sc);
  } },
};
const padTimers = [], milkTick = [], milkTimers = [];
const SOUVENIRS = [
  { id: 'starStatue', name: '별 조각상', emoji: '⭐', price: 30 }, { id: 'moonLamp', name: '초승달 램프', emoji: '🌙', price: 25 },
  { id: 'planet', name: '토성 장식', emoji: '🪐', price: 35 }, { id: 'cloudSofa', name: '구름 소파', emoji: '☁️', price: 30 },
  { id: 'miniRocket', name: '미니 로켓', emoji: '🚀', price: 40 }, { id: 'chime', name: '별빛 풍경', emoji: '🎐', price: 18 },
  { id: 'galaxyTree', name: '은하수 나무', emoji: '🌌', price: 50 }, { id: 'scope', name: '작은 망원경', emoji: '🔭', price: 25 },
];
const SKY_SLOTS = [[-8, -4], [8, -4], [-12, 4], [12, 4], [-7, 9], [7, 9], [0, 2], [-14, -6]];
SOUVENIRS.forEach((v, i) => (v.slot = SKY_SLOTS[i % SKY_SLOTS.length]));
const skyObjs = {};
const skyAll = () => [...SOUVENIRS, ...myArtSouvenirs()]; // 가게 기념품 + 내가 그린 기념품 (60c-myart.js)
const skyLayout = (id) => S.skyLayout[id] || [...(skyAll().find((v) => v.id === id) || { slot: [0, 0] }).slot, 0, 0];
let SKYV = null; // ☁️ 친구 하늘섬 구경 중이면 친구 기념품 · 그림으로 보여요 (67h-skyvisit.js)
const skyPlace = (o, sc, L) => { o.x = (sc.cx + clamp(+L[0] || 0, -17, 17)) * T; o.y = (sc.cy + clamp(+L[1] || 0, -11, 11)) * T + 8; };
function refreshSky(sc = ISL_SCENES.sky) {
  if (!sc) return;
  const V = SKYV;
  for (const v of skyAll()) {
    const o = skyObjs[v.id]; if (!o) continue;
    const L = V ? V.layout[v.id] || [...v.slot, 0, 0] : skyLayout(v.id);
    skyPlace(o, sc, L);
    o.off = V ? v.custom || !V.items.includes(v.id) || !!L[3] : !S.skyItems.includes(v.id) || !!L[3]; // 구경 중엔 내 그림은 숨겨요
  }
  if (V) for (const o of V.objs) { const L = V.layout[o.vid] || [...o.slot, 0, 0]; skyPlace(o, sc, L); o.off = !V.items.includes(o.vid) || !!L[3]; }
}

/* ---------- 섬 장면 만들기 (처음 갈 때 지어요) ---------- */
const ISL_SCENES = {};
const islandScene = (id) => ISL_SCENES[id] || (ISL_SCENES[id] = makeIsland(ISL_DEFS[id]));
OUTDOOR.islId = 'px:main'; OUTDOOR.name = '🌼 포근섬'; OUTDOOR.tiles = tiles; OUTDOOR.objs = objects;
OUTDOOR.arrive = { x: CX * T + 8, y: 54 * T };
const curIslId = () => (SC.outdoor ? SC.islId : 'px:main');

/* ---------- 🚤 통통배 ---------- */
// 다른 섬으로 가는 뱃삯이에요. 포근섬(집)으로 돌아가는 배는 공짜라 어디서든 집에 갈 수 있어요
const FARE = { palm: 5, mush: 5, berry: 6, star: 8, sea: 10, sky: 12, garden: 6, light: 6, bamboo: 7, candy: 7, fossil: 8, oasis: 8, snow: 9, ghost: 9 };
const fareOf = (id) => (id === 'main' ? 0 : FARE[id] || 5);
function openFerry(fromId) {
  sfx.ok();
  const dests = [['main', '🌼', '포근섬', '집이 있는 섬'], ...Object.keys(ISL_DEFS).filter((id) => !ISL_DEFS[id].sky).map((id) => [id, ISL_DEFS[id].emoji, ISL_DEFS[id].name, ISL_DEFS[id].desc])].filter((d) => d[0] !== fromId);
  openMenu({
    title: '🚤 통통배 선착장',
    desc: () => `어느 섬으로 갈까요? 다른 섬은 뱃삯을 내요. 포근섬으로 돌아가는 배는 공짜예요!<br>내 코인 🪙 ${S.coins}`,
    items: () => [...dests.map(([id, e, n]) => {
      const f = fareOf(id);
      return { label: `${e} ${n}`, right: f ? `🪙${f}` : '공짜', dim: S.coins < f, act: () => {
        if (S.coins < f) { sfx.no(); toast(`🪙 뱃삯 ${f}개가 모자라요`); return true; }
        if (f) { S.coins -= f; persist(); renderBar(); sfx.coin(); }
        setTimeout(() => travelTo(id), 0); return false;
      } };
    }), { label: '그만두기', act: () => false }],
  });
}
function travelTo(id, how = 'boat') {
  if (riding) riding = false;
  if (follower) { say(follower, '나는 여기서 기다릴게~ 잘 다녀와! 👋', 2.4, follower.name); setFollower(null); }
  const sc = id === 'main' ? OUTDOOR : islandScene(id);
  if (how === 'boat' && id === 'sea') { for (let i = 0; i < 6; i++) beep(400 + i * 120, 0.12, 'sine', 0.05, i * 0.12); } // 보글보글 잠수
  else if (how === 'boat') { beep(220, 0.5, 'triangle', 0.08); beep(220, 0.6, 'triangle', 0.08, 0.6); }
  const a = sc.arrive;
  goScene(sc, a.x, a.y, how === 'rocket' ? 0 : 1, () => {
    toast(how === 'rocket' ? `🚀 슈웅~ ${sc.name}에 도착했어요!` : id === 'sea' ? `🟡 보글보글~ 잠수함을 타고 ${sc.name}에 도착했어요!` : `🚤 통통통~ ${sc.name}에 도착했어요!`, 3);
    if (id !== 'main') daily('island');
  });
}
// 포근섬 선착장 통통배를 진짜 배로
for (const it of interactables) if (it.label && it.label.startsWith('🚤 통통배')) { it.label = '🚤 배 타고 다른 섬 가기'; it.action = () => openFerry('main'); }

/* ---------- 🚀 우주선 ---------- */
function flyRocket(to) {
  const f = to === 'sky' ? fareOf('sky') : 0; // 하늘섬에서 돌아오는 길은 공짜 (갇히지 않게)
  if (f) {
    if (S.coins < f) { sfx.no(); toast(`🪙 우주선 연료비 ${f}개가 모자라요`); return; }
    S.coins -= f; persist(); renderBar(); toast(`🚀 연료비 🪙${f}을 냈어요`, 1.6);
  }
  sfx.ok(); state = 'busy';
  let n = 3;
  const tick = () => { if (n > 0) { toast(`🚀 ${n}…`, 0.9); beep(440, 0.12, 'square', 0.05); n--; setTimeout(tick, 700); } else { toast('🚀 발사!', 1.2); for (let i = 0; i < 6; i++) beep(120 + i * 60, 0.25, 'sawtooth', 0.04, i * 0.12); state = 'play'; travelTo(to, 'rocket'); } };
  tick();
}
function openSouvenirShop() {
  sfx.ok();
  openMenu({
    title: '🎁 별빛 기념품 가게', desc: () => `산 기념품은 하늘섬에 놓여요. 하늘섬 안내판(또는 F)에서 자리를 옮길 수 있어요.<br>내 코인 🪙 ${S.coins}`,
    items: () => [
      ...SOUVENIRS.map((v) => { const owned = S.skyItems.includes(v.id); return { label: `${v.emoji} ${v.name}`, right: owned ? '✅ 하늘섬에 있어요' : `🪙 ${v.price}`, dim: !owned && S.coins < v.price, act: () => {
        if (owned) return true; if (S.coins < v.price) { sfx.no(); toast(`코인이 ${v.price - S.coins}개 더 필요해요 🪙`); return true; }
        S.coins -= v.price; S.skyItems.push(v.id); persist(); refreshSky(); sfx.fanfare(); toast(`${v.emoji} ${v.name}을(를) 샀어요! 하늘섬에 놓였어요 ☁️`, 3); return true; } }; }),
      ...myArtShopItems(),
      { label: '🧑‍🚀 반짝 우주 헬멧 (쓰는 기념품)', right: S.owned.includes('helmet') ? '✅ 갖고 있어요' : '🪙 45', dim: !S.owned.includes('helmet') && S.coins < 45, act: () => {
        if (S.owned.includes('helmet')) return true; if (S.coins < 45) { sfx.no(); toast('코인이 모자라요 🪙'); return true; }
        S.coins -= 45; persist(); sfx.fanfare(); gainWear('helmet'); return true; } },
      { label: '그만두기', act: () => false },
    ],
  });
}
/* ---------- 🛠️ 하늘섬 꾸미기 ---------- */
const SD = { idx: 0, list: [] };
function startSkyDeco() {
  if (SC.id !== 'sky') return;
  if (SKYV) { sfx.no(); toast(`☁️ ${SKYV.name}님의 하늘섬은 구경만 할 수 있어요`, 2.6); return; }
  SD.list = skyAll().filter((v) => S.skyItems.includes(v.id));
  if (!SD.list.length) { sfx.no(); toast('아직 기념품이 없어요. 별빛섬 기념품 가게에서 사 보세요 🎁', 3); return; }
  for (const v of SD.list) if (!S.skyLayout[v.id]) S.skyLayout[v.id] = skyLayout(v.id);
  state = 'skydeco'; sfx.ok(); skyDecoMsg();
}
function skyDecoMsg() { const v = SD.list[SD.idx], L = S.skyLayout[v.id]; $('prompt').innerHTML = `🛠️ <b>${v.emoji} ${v.name}</b> (${SD.idx + 1}/${SD.list.length})${L[3] ? ' · 📦 보관 중' : ''}${TOUCH ? ' · 조이스틱으로 옮기고 오른쪽 버튼으로 다음 · 넣기 · ✔ 저장' : ` · <kbd>←↑↓→</kbd> 옮기기 · <kbd>Tab</kbd> 다음 · <kbd>P</kbd> ${L[3] ? '꺼내기' : '넣기'} · <kbd>Enter</kbd> 끝`}`; $('prompt').classList.remove('hidden'); }
function skyDecoKey(code) {
  const v = SD.list[SD.idx], L = S.skyLayout[v.id];
  if (code === 'Tab') SD.idx = (SD.idx + 1) % SD.list.length;
  else if (code === 'KeyP') L[3] = L[3] ? 0 : 1;
  else if (['Enter', 'Escape', 'KeyF'].includes(code)) { state = 'play'; persist(); refreshSky(); toast('☁️ 하늘섬 꾸미기를 저장했어요!'); return; }
  else return;
  sfx.select(); refreshSky(); skyDecoMsg();
}
function updateSkyDeco(dt) {
  const v = SD.list[SD.idx], L = S.skyLayout[v.id];
  let dx = 0, dy = 0;
  if (down('ArrowLeft')) dx -= 1; if (down('ArrowRight')) dx += 1; if (down('ArrowUp')) dy -= 1; if (down('ArrowDown')) dy += 1;
  if (dx || dy) { L[0] = clamp(L[0] + dx * 4 * dt, -17, 17); L[1] = clamp(L[1] + dy * 4 * dt, -11, 11); refreshSky(); }
}
overlayHooks.push((g) => { if (state !== 'skydeco') return; const o = skyObjs[SD.list[SD.idx].id]; g.strokeStyle = '#ff6f91'; g.lineWidth = 1; g.beginPath(); g.ellipse(o.x, o.y - 2, 12 + Math.sin(elapsed * 6) * 1.5, 6, 0, 0, Math.PI * 2); g.stroke(); });
keyHooks.unshift((code) => { if (code === 'KeyF' && SC.id === 'sky') { startSkyDeco(); return true; } return false; });

/* ---------- 🌀 통통 버섯 · 🏖️ 쉬기 ---------- */
let bounceT = 0;
// 진짜로 위에 올라가서 통통 튀어요: (x, y) = 그 물건이 선 자리, top(t) = 윗면 높이, n = 튀는 횟수
const PB = { on: false, t: 0, x: 0, y: 0, top: () => 0, n: 3, ox: 0, oy: 0 };
const PB_HOP = 0.8; // 한 번 튀는 시간 (높이 뛰니까 조금 길게)
const PB_H = 48; // 튀는 높이: 걷다가 하는 점프(10)나 예전 통통(24)보다 2배쯤 높이
function padBounce(x, y, top, n = 3) {
  if (riding) riding = false;
  Object.assign(PB, { on: true, t: 0, x, y: y + 1, top, n, ox: player.x, oy: player.y });
  state = 'bounce'; player.dir = 0; player.step = 0;
}
function padLift() {
  const t = PB.t, up = PB.n * PB_HOP;
  if (t < 0.25) return lerp(0, PB.top(), t / 0.25) + Math.sin((t / 0.25) * Math.PI) * 10; // 폴짝 올라타기
  if (t < 0.25 + up) { const k = ((t - 0.25) % PB_HOP) / PB_HOP; return PB.top() + Math.sin(k * Math.PI) * PB_H; }
  const k = Math.min(1, (t - 0.25 - up) / 0.35); return lerp(PB.top(), 0, k) + Math.sin(k * Math.PI) * 12; // 내려오기
}
function updatePadBounce(dt) {
  const t0 = PB.t; PB.t += dt;
  const up = PB.n * PB_HOP, end = 0.25 + up + 0.35;
  if (PB.t < 0.25) { const k = PB.t / 0.25; player.x = lerp(PB.ox, PB.x, k); player.y = lerp(PB.oy, PB.y, k); }
  else if (PB.t < 0.25 + up) { player.x = PB.x; player.y = PB.y; const h0 = Math.floor((t0 - 0.25) / PB_HOP), h1 = Math.floor((PB.t - 0.25) / PB_HOP); if (h1 > h0 || t0 < 0.25) beep(420 + h1 * 120, 0.12, 'sine', 0.05); }
  else { const k = Math.min(1, (PB.t - 0.25 - up) / 0.35); player.y = PB.y + k * 16; }
  if (PB.t >= end) { PB.on = false; state = 'play'; player.y = PB.y + 16; }
}
function bounce(sp, x, y) {
  padBounce(x, y, () => 11); beep(300, 0.15, 'sine', 0.06);
  if (sp.t <= 0) { sp.t = 20; S.coins += 1; persist(); setTimeout(() => { sfx.coin(); say(player, '반짝 포자 잡았다! ✨', 1.5); }, 350); }
  else setTimeout(() => say(player, '통~ 통~ 재밌다!', 1.2), 300);
}
// 🏖️ 해변 의자: 가까운 의자에 앉아 쉬어요 (의자 앞쪽에서 그려요)
const REST = { x: 0, y: 0, sc: null };
const CHAIRS = [[12, 19], [14, 19]];
function startRest() {
  if (riding) riding = false;
  // 가까운 의자부터, 온라인 친구가 앉은 의자는 빼고 골라요
  const free = CHAIRS.filter(([cx, cy]) => !mateBusy('rest', cx * T + 8, cy * T + 14));
  if (!free.length) { sfx.no(); toast('🏖️ 의자가 다 찼어요. 친구가 일어나면 앉아요!'); return; }
  const [cx, cy] = free.reduce((a, c) => (Math.abs(c[0] * T + 8 - player.x) < Math.abs(a[0] * T + 8 - player.x) ? c : a));
  Object.assign(REST, { x: cx * T + 8, y: cy * T + 14, sc: SC });
  player.hide = true; player.dir = 0; player.x = REST.x; player.y = REST.y; // 앉은 자리를 친구에게도 알려요
  state = 'rest'; say(player, '파도 소리… 스르르 💤', 2.5); $('prompt').innerHTML = '철썩철썩~ 파도 소리를 들으며 쉬는 중 · 아무 키나 누르면 일어나요'; $('prompt').classList.remove('hidden'); restT = 0; }
let restT = 0;
function endRest() {
  state = 'play'; player.hide = false; $('prompt').classList.add('hidden');
  player.x = REST.x; player.y = REST.y + 14; player.dir = 0;
  toast('🏖️ 푹 쉬었더니 기분이 상쾌해요!');
}
// 해변 의자에 앉아 쉬는 모습 (나 · 온라인 친구). (x, y) = 의자 자리
function drawRester(g, x, y, lk, eq) {
  const br = Math.sin(elapsed * 1.6 + x * 0.1) > 0 ? 0 : 1; // 숨 쉬듯 살짝
  g.save(); g.beginPath(); g.rect(x - 20, y - 60, 40, 55); g.clip(); // 의자 앉은 자리 위만
  drawCritter(g, x, y + 2 + br * 0.5, lk, 0, 0, elapsed, eq);
  g.restore();
  // 앉는 판 · 다리 (몸 앞쪽)
  px('#3fb8d8', x - 9, y - 6, 18, 3, g); for (let i = -7; i < 9; i += 4) px('#ffffff', x + i, y - 6, 2, 3, g);
  px('#2a8aa8', x - 9, y - 3, 18, 1, g);
  px('#8a5a3c', x - 8, y - 3, 2, 4, g); px('#8a5a3c', x + 6, y - 3, 2, 4, g);
  // 쿨쿨
  const z = (elapsed * 0.7) % 1; g.globalAlpha = 1 - z; g.fillStyle = '#ffffff'; g.font = '7px Galmuri11, monospace'; g.textAlign = 'left'; g.fillText('z', x + 8 + z * 4, y - 30 - z * 10); g.globalAlpha = 1;
}
drawHooks.push((list) => {
  if (state === 'rest' && SC === REST.sc) list.push({ y: REST.y + 1, draw: (g) => drawRester(g, REST.x, REST.y, look, myEq()) });
  for (const p of ON.peers.values()) if (peerVisible(p) && p.act === 'rest') list.push({ y: p.y + 1, draw: (g) => drawRester(g, p.x, p.y, p.look, p.eq) });
});
function updateIslands(dt) {
  updatePicks(dt); for (const f of milkTick) f(dt); for (const p of padTimers) if (p.t > 0) p.t -= dt;
  if (bounceT > 0) bounceT = Math.max(0, bounceT - dt);
  if (PB.on && state === 'bounce') updatePadBounce(dt);
  if (state === 'rest') { restT += dt; if (Math.random() < dt * 0.4) beep(200 + Math.random() * 60, 0.6, 'sine', 0.015); }
}
const bounceLift = () => (PB.on ? padLift() : 0) + (bounceT > 0 ? Math.sin((1 - bounceT / 0.9) * Math.PI) * 26 : 0) + jumpLift();

/* ---------- 🔭 별자리 · 🌠 소원 (밤하늘 화면) ---------- */
const CONSTELLATIONS = [
  { id: 'cat', name: '고양이자리', emoji: '🐱', lines: [[[-0.6, -0.4], [-0.6, 0.3], [-0.45, 0.8], [-0.15, 0.4], [0.15, 0.4], [0.45, 0.8], [0.6, 0.3], [0.6, -0.4], [-0.6, -0.4]]] },
  { id: 'fish', name: '붕어빵자리', emoji: '🐟', lines: [[[-0.9, 0], [-0.4, 0.4], [0.3, 0.35], [0.7, 0], [0.3, -0.35], [-0.4, -0.4], [-0.9, 0]], [[0.7, 0], [1.0, 0.35], [1.0, -0.35], [0.7, 0]]] },
  { id: 'heart', name: '하트자리', emoji: '💗', lines: [Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return [(16 * Math.sin(t) ** 3) / 18, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 18]; })] },
  { id: 'crown', name: '왕관자리', emoji: '👑', lines: [[[-0.8, -0.4], [-0.8, 0.4], [-0.4, 0], [0, 0.65], [0.4, 0], [0.8, 0.4], [0.8, -0.4], [-0.8, -0.4]]] },
  { id: 'bunny', name: '토끼자리', emoji: '🐰', lines: [[[-0.35, -0.6], [-0.45, 0.05], [-0.4, 0.9], [-0.15, 0.15], [0.15, 0.15], [0.4, 0.9], [0.45, 0.05], [0.35, -0.6], [-0.35, -0.6]]] },
  { id: 'umbrella', name: '우산자리', emoji: '☂️', lines: [[[-0.8, 0.1], [-0.55, 0.5], [0, 0.7], [0.55, 0.5], [0.8, 0.1], [-0.8, 0.1]], [[0, 0.1], [0, -0.6], [0.2, -0.75]]] },
  { id: 'melon', name: '수박자리', emoji: '🍉', lines: [[[-0.8, 0.3], [0.8, 0.3], [0, -0.7], [-0.8, 0.3]], [[-0.25, 0.05], [0.25, 0.05]]] },
  { id: 'hammock', name: '해먹자리', emoji: '😴', lines: [[[-0.9, -0.6], [-0.9, 0.5]], [[-0.9, 0.4], [-0.4, 0.05], [0.4, 0.05], [0.9, 0.4]], [[0.9, 0.5], [0.9, -0.6]]] },
];
const SKYSTARS = Array.from({ length: 140 }, () => [Math.random(), Math.random() * 0.8, Math.random() * 1.5 + 0.5, Math.random() * 6]);
const SG = { c: null, t: 0, announced: false };
// 🔭 별자리는 진짜 밤에만 (기다리기로 건너뛸 수 없어요)
function needNight() {
  if (todNow() >= 1.5) return false;
  sfx.no(); openMenu({ title: '🌙 아직 밤이 아니에요', desc: () => `별은 밤하늘에서만 보여요. 지금은 ${clockText()}이에요.<br>밤(저녁 7시쯤부터)이 되면 다시 와서 별자리를 찾아요 🔭`, items: () => [{ label: '알겠어요', act: () => false }] });
  return true;
}
function startStargaze(now) {
  if (needNight()) return;
  if (!now) { doPose('look', { dir: 1, dur: 0.9, done: () => startStargaze(true) }); return; } // 🔭 망원경을 들여다본 다음 밤하늘로
  state = 'stars'; nextConstellation(); sfx.ok();
  $('prompt').innerHTML = '🔭 반짝이는 별을 이어 보는 중… · <kbd>Space</kbd> 다른 별자리 찾기 · <kbd>Esc</kbd> 그만 보기'; $('prompt').classList.remove('hidden');
}
function nextConstellation() { const todo = CONSTELLATIONS.filter((c) => !S.stars[c.id] && c !== SG.c); SG.c = pick(todo.length ? todo : CONSTELLATIONS.filter((c) => c !== SG.c)); SG.t = 0; SG.announced = false; }
function starsKey(code) {
  if (code === 'Escape' || code === 'KeyE') { state = 'play'; $('prompt').classList.add('hidden'); toast(`✨ 지금까지 찾은 별자리 ${CONSTELLATIONS.filter((c) => S.stars[c.id]).length}/${CONSTELLATIONS.length}개 (도감 G에서 볼 수 있어요)`, 3); }
  else if ((code === 'Space' || code === 'Enter') && SG.announced) { sfx.select(); nextConstellation(); }
}
function updateStars(dt) {
  SG.t += dt;
  if (!SG.announced && SG.t > 2.4) {
    SG.announced = true; const c = SG.c;
    if (!S.stars[c.id]) { S.stars[c.id] = 1; persist(); addXP(10, '별자리'); sfx.fanfare(); toast(`✨ 새 별자리 발견! ${c.emoji} ${c.name}`, 3.4); }
    else { sfx.ding(); toast(`${c.emoji} ${c.name}… 또 만났네! 반가워`, 2.6); }
  }
}
function drawNightSky(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b0f30'); gr.addColorStop(1, '#2a2a6a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const s = Math.max(2, Math.round(SCALE * 0.7));
  for (const [x, y, r, o] of SKYSTARS) { g.globalAlpha = 0.5 + Math.sin(elapsed * r * 2 + o) * 0.4; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x * W), Math.round(y * H), s, s); }
  g.globalAlpha = 1;
  g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(W * 0.85, H * 0.15, 26 * SCALE / 3, 0, 7); g.fill(); g.fillStyle = '#0b0f30'; g.beginPath(); g.arc(W * 0.85 + 10 * SCALE / 3, H * 0.13, 22 * SCALE / 3, 0, 7); g.fill();
}
const screenHooks = [];
screenHooks.push((g) => {
  const sky = state === 'stars' || state === 'wish', lb = $('labels').style, hideL = sky || state === 'scope' || LOOK.on; // 밤하늘 · 망원경 볼 땐 이름표 · 말풍선을 숨겨요
  if (lb.visibility !== (hideL ? 'hidden' : '')) lb.visibility = hideL ? 'hidden' : '';
  if (!sky) return;
  const W = cv.width, H = cv.height;
  drawNightSky(g, W, H);
  if (state === 'stars' && SG.c) {
    // 위 안내(토스트)와 아래 안내창 사이에 별자리와 이름이 다 들어가게 크기를 맞춰요
    const k = cv.width / cv.clientWidth, fs = 8 * SCALE, pr = $('prompt'), ts = $('toast');
    const bottom = (pr.classList.contains('hidden') ? H : pr.getBoundingClientRect().top * k) - fs * 2.6;
    const top = Math.max(H * 0.1, ts.classList.contains('show') ? ts.getBoundingClientRect().bottom * k + fs * 0.5 : 0);
    const uy = SG.c.lines.flat().map((p) => p[1]), hi = Math.max(...uy), lo = Math.min(...uy);
    const R = Math.max(20, Math.min(Math.min(W, H) * 0.28, W * 0.3, (bottom - top) / Math.max(0.5, hi - lo)));
    const cxs = W / 2, cys = top + hi * R + Math.max(0, (bottom - top - (hi - lo) * R) / 2);
    const P = ([x, y]) => [cxs + x * R, cys - y * R];
    const a1 = clamp(SG.t / 0.8, 0, 1), a2 = clamp((SG.t - 0.8) / 1.5, 0, 0.9);
    g.strokeStyle = `rgba(255,241,168,${a2})`; g.lineWidth = Math.max(2, SCALE * 0.8);
    for (const pl of SG.c.lines) { const k = Math.max(2, Math.ceil(pl.length * clamp((SG.t - 0.8) / 1.5, 0, 1))); g.beginPath(); pl.slice(0, k).forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    g.fillStyle = `rgba(255,255,255,${a1})`;
    for (const pl of SG.c.lines) for (const p of pl) { const [x, y] = P(p); g.fillRect(x - SCALE, y - SCALE, SCALE * 2.5, SCALE * 2.5); }
    if (SG.announced) { // 별자리 이름: 그림 바로 아래
      const y = cys - lo * R + fs * 1.5;
      const text = `${SG.c.emoji} ${SG.c.name}`;
      g.font = `${fs}px Galmuri11, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(text).width + fs * 1.4;
      g.fillStyle = 'rgba(10,12,40,.55)'; g.fillRect(cxs - w / 2, y - fs * 0.85, w, fs * 1.7);
      g.fillStyle = '#fff1a8'; g.fillText(text, cxs, y); g.textBaseline = 'alphabetic';
    }
  }
  if (state === 'wish') for (const s of WISH.stars) { g.strokeStyle = `rgba(255,246,200,${clamp(s.life / s.max, 0, 1) * (s.caught ? 0.4 : 1)})`; g.lineWidth = Math.max(2, SCALE); g.beginPath(); g.moveTo(s.x * W, s.y * H); g.lineTo((s.x - s.vx * 0.12) * W, (s.y - s.vy * 0.12) * H); g.stroke(); }
});
const WISH_MAX = 3, WISH = { next: 1.2, stars: [] };
const wishToday = () => (S.wishDay === dayKey() ? S.wishN : 0);
function startWish() {
  // 🌠 소원은 진짜 밤에만 (기다리기로 건너뛸 수 없어요)
  if (todNow() < 1.5) { sfx.no(); openMenu({ title: '🌙 아직 밤이 아니에요', desc: () => `별똥별은 밤에만 떨어져요. 지금은 ${clockText()}이에요.<br>밤(저녁 7시쯤부터)이 되면 다시 와서 소원을 빌어요 🌠`, items: () => [{ label: '알겠어요', act: () => false }] }); return; }
  state = 'wish'; WISH.next = 1.2; WISH.stars = [];
  wishMsg();
}
const wishMsg = () => { $('prompt').innerHTML = `🌠 별똥별이 지나갈 때 <kbd>Space</kbd>! 오늘 밤 남은 소원 ${WISH_MAX - wishToday()}개 · <kbd>Esc</kbd> 그만하기`; $('prompt').classList.remove('hidden'); };
function wishKey(code) {
  if (code === 'Escape' || code === 'KeyE') { state = 'play'; $('prompt').classList.add('hidden'); return; }
  if (code !== 'Space' && code !== 'Enter') return;
  const live = WISH.stars.find((s) => s.life > 0.15 && !s.caught);
  if (!live) { say(player, pick(['앗, 아직이야…', '하늘을 잘 보자!']), 1.2); return; }
  live.caught = true;
  if (wishToday() >= WISH_MAX) { say(player, '오늘 밤 소원은 다 빌었어. 내일 또 오자 🌙', 2.4); return; }
  if (S.wishDay !== dayKey()) { S.wishDay = dayKey(); S.wishN = 0; }
  S.wishN++;
  const gifts = [
    () => { S.coins += 4; return '🪙 코인 4개가 하늘에서 떨어졌어요!'; },
    () => { S.coins += 2; addXP(8, '소원'); return '⭐ 별빛을 받아 경험치가 반짝 올랐어요!'; },
    () => { addToken(2); return `${SEASON_INFO[S.season].token.emoji} ${SEASON_INFO[S.season].token.name} 2개가 반짝 나타났어요!`; },
    () => { const n = pick(npcs); addFriendship(n, 3, true); return `💗 ${n.name}와(과) 더 친해지는 소원이 이루어졌어요!`; },
  ];
  const msg = pick(gifts)(); addXP(3, '소원'); persist(); sfx.fanfare();
  toast(`🌠 소원을 빌었어요… ${msg}`, 3.6); wishMsg();
}
function updateWish(dt) {
  WISH.next -= dt;
  if (WISH.next <= 0 && wishToday() < WISH_MAX) { WISH.next = rr(1.8, 4); WISH.stars.push({ x: rr(0.3, 0.9), y: rr(0.05, 0.3), vx: -rr(0.35, 0.55), vy: rr(0.12, 0.22), life: 1.3, max: 1.3, caught: false }); beep(2093, 0.4, 'sine', 0.02); }
  for (let i = WISH.stars.length - 1; i >= 0; i--) { const s = WISH.stars[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.life <= 0) WISH.stars.splice(i, 1); }
}
