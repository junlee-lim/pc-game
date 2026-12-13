/* =========================================================
   🫧 바닷속 섬 — 노란 잠수함을 타고 내려가는 바다 밑 마을
   - 🦪 조개 열기 → 진주 · 🌿 미역 따기 · 🪼 해파리 통통 · 🎁 하루 한 번 보물상자
   - 🐢 거북 할아버지 가게: 해파리 젤리, 미역국 끓이기, 진주 · 미역 팔기
   - 물고기 떼가 헤엄치고, 빛줄기와 물방울이 반짝여요
   ========================================================= */
Object.assign(FOODS, {
  jelly: { name: '해파리 젤리', emoji: '🍮', price: 7, line: '말랑말랑 탱글탱글~ 바다 맛이 나! 🪼' },
  miyeok: { name: '따끈한 미역국', emoji: '🍜', price: 0, line: '후루룩~ 속이 따뜻해져! 🌿' },
});
Object.assign(EXTRA_BAG, { pearl: { name: '진주', emoji: '🫧' }, seaweed: { name: '미역', emoji: '🌿' } });
Object.assign(MARKET_PRICE, { pearl: 14, seaweed: 3 });

/* ---------- 그림 ---------- */
Object.assign(ART, {
  sub() { // 노란 잠수함
    return art(48, 30, 24, 26, (g) => {
      px('rgba(10,40,80,.3)', 6, 25, 38, 3, g);
      disc('#c99a1c', 24, 16, 18, g, 0.5); disc('#ffd84a', 24, 15, 17, g, 0.46); px('#fff3a0', 12, 9, 18, 2, g);
      px('#c99a1c', 20, 2, 10, 8, g); px('#ffd84a', 21, 3, 8, 6, g); px('#8a6a10', 26, 0, 2, 3, g); px('#8a6a10', 26, 0, 6, 1, g);
      for (const x of [12, 22, 32]) { disc('#5b2e14', x, 15, 3.4, g); disc('#9fdcff', x, 15, 2.6, g); px('#ffffff', x - 1, 14, 1, 1, g); }
      px('#c99a1c', 42, 12, 4, 8, g); px('#8a6a10', 44, 10, 2, 12, g);
    });
  },
  clam(open) {
    return art(18, 14, 9, 12, (g) => {
      px('rgba(10,40,80,.25)', 2, 11, 14, 2, g);
      if (open) { disc('#d98aa8', 9, 4, 7, g, 0.55); disc('#ffc4d8', 9, 5, 6, g, 0.45); disc('#ffffff', 9, 8, 2.4, g); px('#e8f4ff', 8, 7, 1, 1, g); }
      disc('#c97a98', 9, 10, 8, g, 0.45); disc('#ffb0c8', 9, 9.5, 7, g, 0.4); for (let i = 0; i < 4; i++) px('#e08aa8', 4 + i * 3, 9, 1, 3, g);
    });
  },
  coral(c) {
    return art(20, 22, 10, 20, (g) => {
      const d = shade(parseInt(c.slice(1), 16), 0.72);
      px(d, 9, 8, 3, 12, g); px(c, 9, 8, 2, 12, g);
      for (const [x, y, h] of [[4, 6, 8], [15, 4, 10], [7, 2, 6], [12, 9, 5]]) { px(d, x, y, 2, h, g); px(c, x, y, 1, h, g); disc(c, x + 1, y, 1.6, g); }
      px(d, 4, 13, 12, 2, g);
    });
  },
  rockSea() { return art(18, 12, 9, 11, (g) => { disc('#4f6a80', 9, 7, 7, g, 0.65); disc('#6f8aa0', 8, 6, 6, g, 0.55); px('#8fb0c4', 5, 4, 3, 1, g); px('#6fbf6a', 11, 3, 2, 2, g); }); },
  chest(open) {
    return art(22, 18, 11, 16, (g) => {
      px('rgba(10,40,80,.3)', 2, 15, 18, 2, g);
      px('#5b2e14', 2, 7, 18, 9, g); px('#a8693a', 3, 8, 16, 7, g); px('#ffd84a', 3, 10, 16, 1, g); px('#ffd84a', 10, 9, 2, 4, g);
      if (open) { px('#5b2e14', 2, 1, 18, 5, g); px('#7a4320', 3, 2, 16, 3, g); for (let i = 0; i < 5; i++) px(['#ffd84a', '#ffffff', '#ff8fb1'][i % 3], 5 + i * 3, 6, 2, 2, g); }
      else { px('#5b2e14', 2, 3, 18, 5, g); px('#a8693a', 3, 4, 16, 3, g); px('#ffd84a', 3, 5, 16, 1, g); }
    });
  },
  wreck() { // 가라앉은 배
    return art(96, 60, 48, 56, (g) => {
      px('rgba(10,40,80,.3)', 6, 52, 84, 5, g);
      for (let i = 0; i < 22; i++) { const w = 80 - Math.abs(i - 6) * 2.2; px(i % 4 ? '#6a4630' : '#54361f', 48 - w / 2 + i * 0.6, 30 + i, w, 1, g); }
      px('#7a5236', 14, 30, 66, 3, g); for (let x = 18; x < 76; x += 9) px('#3a2414', x, 36, 4, 4, g);
      px('#5a3a22', 52, 2, 4, 30, g); px('#e8e0c8', 56, 6, 18, 14, g); px('#c8c0a8', 56, 18, 18, 2, g); px('#3a2414', 63, 10, 4, 4, g); // 찢어진 돛
      px('#5f9a5a', 20, 26, 2, 6, g); px('#5f9a5a', 70, 24, 2, 8, g); px('#ffb0c8', 40, 46, 3, 3, g);
    });
  },
  turtleSign() { return art(24, 26, 12, 24, (g) => { px('#5b2e14', 11, 10, 3, 14, g); px('#5b2e14', 2, 2, 20, 10, g); px('#9fe0d0', 3, 3, 18, 8, g); disc('#4f9a5a', 12, 7, 3, g); px('#4f9a5a', 7, 6, 3, 2, g); px('#4f9a5a', 15, 6, 3, 2, g); }); },
});
function drawSeaweed(g, x, y, t, h = 22, c = '#3f9a5a') {
  for (let i = 0; i < h; i += 2) { const sw = Math.sin(t * 1.6 + i * 0.25 + x) * (i / h) * 4; px(i % 4 ? c : '#5fbf6a', x + sw, y - i, 3, 2, g); }
}
function drawJelly(g, x, y, t) {
  const b = Math.sin(t * 2) * 3;
  g.globalAlpha = 0.85; disc('#ffb0e0', x, y - 18 + b, 8, g, 0.7); disc('#ffd6ef', x - 2, y - 20 + b, 4, g, 0.6); g.globalAlpha = 1;
  for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k += 2) px('#ff8fd0', x - 5 + i * 3 + Math.sin(t * 3 + k + i) * 1, y - 13 + b + k, 1, 2, g);
  px('#5b2e14', x - 3, y - 19 + b, 1, 1, g); px('#5b2e14', x + 2, y - 19 + b, 1, 1, g);
}
// 물고기 떼: 섬 위를 천천히 오가요
const SEA_FISH = Array.from({ length: 9 }, (_, i) => ({ y: 60 + i * 64, sp: 14 + (i % 3) * 7, ph: i * 97, c: ['#ffb347', '#7fd0ff', '#ff8fb1', '#ffd84a'][i % 4], n: 1 + (i % 3) }));
function drawSeaFish(g, t) {
  for (const f of SEA_FISH) {
    const W = IW * T + 80, x = ((f.ph + t * f.sp) % W) - 40, dir = 1;
    for (let k = 0; k < f.n; k++) {
      const fx = x - k * 14, fy = f.y + Math.sin(t * 1.3 + f.ph + k) * 4 + k * 5;
      px(f.c, fx - 4, fy - 2, 8, 4, g); px(f.c, fx - 7 * dir, fy - 3, 3, 6, g); px('#2b1a10', fx + 2, fy - 1, 1, 1, g);
    }
  }
}

/* ---------- 섬 ---------- */
ISL_DEFS.sea = { id: 'sea', name: '바닷속 섬', emoji: '🫧', seed: 17, ground: G.SAND, warm: true, deep: true, sub: true, grass: null, desc: '노란 잠수함을 타고 바닷속 마을로', build(I) {
  const { sc } = I;
  sc.deep = true; sc.bg = '#1f5f9a';
  // 🐢 거북 할아버지 가게
  I.put(ART.turtleSign(), 22, 12); I.block(22, 12);
  resident(I, 25, 12, { color: 0x7fc08a, ears: 'bear', accent: 0xffd6a8 }, '거북 할아버지', ['허허, 바닷속 섬에 잘 왔구먼 🐢', '조개를 살살 열면 반짝이는 진주가 나온단다.', '미역 두 줄기만 있으면 따끈한 미역국을 끓일 수 있지!', '저 난파선 근처 보물상자는 하루에 한 번 열린단다~'],
    () => sellMenu('🐢 거북 할아버지의 바다 가게', '"천천히, 느긋하게 골라 보렴~"', () => [
      foodItem('jelly'), packItem('jelly'),
      { label: '🍜 미역국 끓이기', right: '🌿 2개', dim: !hasAll({ seaweed: 2 }), act: () => { setTimeout(() => craftMenu('🍜 따끈한 미역국', { seaweed: 2 }, 'miyeok'), 0); return false; } },
      sellItem('pearl', 12), sellItem('seaweed', 2),
    ]));
  I.reserve(20, 10, 28, 15);
  // 🦪 조개 (진주)
  for (const [x, y] of [[13, 16], [11, 21], [34, 22], [38, 15], [29, 27]]) pickSpot(I, ART.clam(true), x, y, 'pearl', '🦪 조개 살살 열기', 45, () => (Math.random() < 0.15 ? 2 : 1), ART.clam(false));
  // 🌿 미역 (흔들흔들)
  for (const [x, y] of [[9, 18], [10, 18], [25, 29], [40, 19], [41, 20], [33, 11]]) {
    const st = { t: 0 };
    I.block(x, y);
    I.anim(x * T + 8, y * T + 15, (g, sx, sy, t) => drawSeaweed(g, sx - 1, sy, t, st.t > 0 ? 8 : 22));
    I.act({ x: x * T + 8, y: y * T + 18, get r() { return st.t <= 0 ? 16 : 0; }, label: '🌿 미역 따기', action: () => { st.t = 30 * GROW_MUL; doPose('pick', { at: { x: x * T + 8, y: y * T + 10 }, item: '🌿', color: '#5fb85a', done: () => { daily('g_seaweed'); bagAdd('seaweed', 1 + (Math.random() < 0.3 ? 1 : 0)); renderBar(); sfx.ding(); say(player, '🌿 싱싱한 미역 획득!', 1.6); } }); } });
    seaTimers.push(st);
  }
  // 🪼 해파리 통통 (밟으면 높이 튀어 올라요)
  for (const [x, y] of [[31, 17], [17, 13]]) {
    I.anim(x * T + 8, y * T + 14, (g, sx, sy, t) => drawJelly(g, sx, sy, t + x));
    sc.lamps.push([x * T + 8, y * T - 4]); // 밤에는 해파리가 은은하게 빛나요
    I.block(x, y);
    I.act({ x: x * T + 8, y: y * T + 18, r: 18, label: '🪼 해파리 위에서 통통 튀기', action: () => { padBounce(x * T + 8, y * T + 14, () => 24 - Math.sin((elapsed + x) * 2) * 3); beep(500, 0.12, 'sine', 0.06); setTimeout(() => say(player, pick(['말랑말랑~ 통통! 🪼', '우와 높이 뛰었다!', '해파리야 고마워~']), 1.4), 300); } });
  }
  // 🚢 난파선 · 🎁 보물상자 (하루 한 번)
  I.put(ART.wreck(), 17, 26, 8, 14); I.block(14, 23, 20, 26); I.reserve(12, 21, 23, 28);
  const chestDay = () => save.get('seaChest', -1) === S.dayCount;
  const chest = I.put(ART.chest(false), 22, 27); I.block(22, 27);
  const openA = ART.chest(true), closeA = ART.chest(false);
  seaTimers.push({ get t() { Object.assign(chest, chestDay() ? openA : closeA); return 0; } });
  I.act({ x: 22 * T + 8, y: 28.4 * T, r: 18, get label() { return chestDay() ? '🎁 보물상자 (내일 또 열려요)' : '🎁 보물상자 열기'; }, action: () => {
    if (chestDay()) { say(player, '오늘은 텅 비었어~ 내일 또 와야지!', 2); return; }
    save.set('seaChest', S.dayCount);
    const coins = 8 + Math.floor(Math.random() * 13), pearl = Math.random() < 0.5;
    doPose('pick', { at: { x: 22 * T + 8, y: 27 * T + 10 }, side: 15, color: '#ffd84a', dur: 1, item: pearl ? '🫧' : '🪙', done: () => {
      S.coins += coins; if (pearl) bagAdd('pearl'); persist(); renderBar(); sfx.fanfare(); addXP(4, '보물상자');
      toast(`🎁 보물상자에서 🪙${coins}${pearl ? ' 과 🫧 진주' : ''}을(를) 찾았어요!`, 3);
    } });
  } });
  // 바위 · 산호 꾸밈
  for (const [x, y, c] of [[8, 14, '#ff8fb1'], [43, 23, '#ffb347'], [36, 28, '#c38fff'], [27, 8, '#ff8fb1'], [11, 25, '#ffb347'], [44, 15, '#7fd0ff']]) { I.put(ART.coral(c), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }
  I.zone('🐢 거북 할아버지 가게', 20, 10, 28, 15); I.zone('🚢 가라앉은 배', 12, 21, 23, 28); I.zone('🪼 해파리 놀이터', 29, 15, 33, 19);
}, after(sc) { // 바닥 모래를 물속 빛깔로 (캐릭터 · 물건 색은 그대로)
  for (const c of sc.ground) {
    const g = c.getContext('2d');
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a8dcf0'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(120, 210, 230, .12)'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
  }
}, fill(I) {
  seed = 61;
  I.rand((x, y) => { I.put(ART.coral(pick(['#ff8fb1', '#ffb347', '#c38fff', '#7fd0ff'])), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 10);
  I.rand((x, y) => { I.put(ART.rockSea(), x, y); I.block(x, y); I.reserve(x, y, x, y); }, 8);
  I.rand((x, y) => { I.anim(x * T + 8, y * T + 15, (g, sx, sy, t) => drawSeaweed(g, sx, sy, t, 14, '#4f8a5a')); I.reserve(x, y, x, y); }, 14);
} };
const seaTimers = [];
milkTick.push((dt) => { for (const s of seaTimers) if (s.t > 0) s.t -= dt; });

/* ---------- 바닷속 화면: 푸른빛 · 빛줄기 · 물방울 · 물고기 ---------- */
const SEA_BUBBLES = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: 0.04 + Math.random() * 0.06, r: 1 + Math.random() * 2.5 }));
overlayHooks.push((g) => { if (SC.deep) drawSeaFish(g, elapsed); });
screenHooks.unshift((g) => {
  if (!SC.deep || state === 'title') return;
  const W = cv.width, H = cv.height;
  g.fillStyle = 'rgba(40, 140, 230, 0.10)'; g.fillRect(0, 0, W, H); // 살짝 푸른 물빛
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { // 빛줄기
    const x = ((i * 0.27 + elapsed * 0.012) % 1.2 - 0.1) * W;
    g.fillStyle = `rgba(180, 230, 255, ${0.05 + 0.03 * Math.sin(elapsed + i)})`;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * 0.06, 0); g.lineTo(x - W * 0.08, H); g.lineTo(x - W * 0.16, H); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  for (const b of SEA_BUBBLES) { // 물방울
    b.y -= b.s * 0.016; if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
    const x = (b.x + Math.sin(elapsed + b.r * 3) * 0.01) * W, y = b.y * H, r = b.r * SCALE;
    g.strokeStyle = 'rgba(220, 245, 255, .7)'; g.lineWidth = Math.max(1, SCALE / 2); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  }
});
