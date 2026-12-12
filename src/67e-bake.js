/* =========================================================
   🧁 과자 집 베이킹 미니게임
   1) 레시피 순서대로 재료 넣기 (←→ 고르고 Space)
   2) 오븐 타이밍 (바늘이 황금 구간에 올 때 Space)
   섬 재료로 굽고, 잘 구우면 가방에 쏙!
   ========================================================= */
const BAKE = { on: false, phase: '' };
Object.assign(FOODS, {
  cupcake: { name: '딸기 컵케이크', emoji: '🧁', price: 14, hp: 36, line: '폭신폭신~ 딸기 크림이 듬뿍! 🍓' },
  castella: { name: '꿀 카스텔라', emoji: '🍰', price: 14, hp: 36, line: '촉촉하고 달콤해~ 꿀 향이 솔솔 🍯' },
  macaron: { name: '알사탕 마카롱', emoji: '🍬', price: 12, hp: 30, line: '겉은 바삭, 속은 쫀득! 🍬' },
  muffin: { name: '블루베리 머핀', emoji: '🫐', price: 14, hp: 36, line: '보랏빛 머핀… 한 입에 기분이 몽글몽글 🫐' },
});
for (const k of ['cupcake', 'castella', 'macaron', 'muffin']) WHERE[k] = WHERE[k] || ['🍭 과자 집 오븐에서 굽기', '🍭 과자섬'];
// 오븐 선반: 늘 있는 기본 재료 + 섬 재료
const PANTRY = [
  { k: 'flour', e: '🌾', n: '밀가루' }, { k: 'sugar', e: '🧂', n: '설탕' }, { k: 'butter', e: '🧈', n: '버터' },
  { k: 'egg', e: '🥚', n: '달걀' }, { k: 'milk', e: '🥛', n: '우유' }, { k: 'berry', e: '🍓', n: '딸기' },
  { k: 'honey', e: '🍯', n: '꿀' }, { k: 'candy', e: '🍬', n: '알사탕' }, { k: 'moonberry', e: '🫐', n: '블루베리' },
];
const BAKE_RECIPES = [
  { food: 'macaron', needs: { candy: 3 }, steps: ['sugar', 'egg', 'candy', 'sugar'] },
  { food: 'cupcake', needs: { berry: 1, milk: 1, egg: 1 }, steps: ['flour', 'butter', 'egg', 'milk', 'berry'] },
  { food: 'castella', needs: { honey: 1, egg: 1 }, steps: ['egg', 'sugar', 'honey', 'flour', 'butter'] },
  { food: 'muffin', needs: { moonberry: 2, milk: 1 }, steps: ['butter', 'sugar', 'flour', 'milk', 'moonberry', 'moonberry'] },
];
const pantryOf = (k) => PANTRY.find((p) => p.k === k);
function openBaking() {
  sfx.ok();
  openMenu({
    title: '🧁 과자 집 오븐',
    desc: () => `레시피 순서대로 재료를 넣고, 오븐 바늘이 ✨황금 구간에 올 때 꺼내요!<br>밀가루·설탕·버터·달걀은 과자 집에 있어요. 섬 재료만 챙겨 오세요.`,
    items: () => [
      ...BAKE_RECIPES.map((r) => {
        const f = FOODS[r.food], ok = hasAll(r.needs);
        return { label: `${f.emoji} ${f.name} 굽기`, right: needsText(r.needs), dim: !ok, act: () => {
          if (!hasAll(r.needs)) { sfx.no(); toast(`재료가 모자라요 (${needsText(r.needs)})`); return true; }
          for (const [k, n] of Object.entries(r.needs)) bagAdd(k, -n); renderBar();
          setTimeout(() => startMini(bakeGame(r)), 50);
          return false;
        } };
      }),
      { label: '그만두기', act: () => false },
    ],
  });
}
function bakeGame(r) {
  const W = 640, H = 400, L = miniLv('bake'), f = FOODS[r.food];
  // 레벨이 높으면 선반 순서가 섞이고 바늘이 빨라져요
  const shelf = PANTRY.slice();
  if (L >= 2) for (let i = shelf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shelf[i], shelf[j]] = [shelf[j], shelf[i]]; }
  const g = { lvId: 'bake', title: `🧁 ${f.name} 굽기`, phase: 'order', sel: 0, step: 0, miss: 0, bowl: [], shake: 0, needle: 0, dir: 1, speed: 0.55 + (L - 1) * 0.12, zone: 0.12 - (L - 1) * 0.012, gold: rr(0.55, 0.8), cook: -1, wait: 0, msg: '레시피 순서대로 재료를 넣어요!', result: null, t: 0, poured: [] };
  BAKE.on = true; BAKE.phase = 'mix';
  g.finish = () => {
    BAKE.on = false; BAKE.phase = '';
    const quit = g.phase !== 'done';
    // 굽기 점수: 황금 구간 정중앙일수록 좋아요
    const d = quit ? 1 : Math.abs(g.cook - g.gold);
    const ovenStar = d <= g.zone * 0.35 ? 2 : d <= g.zone ? 1 : 0;
    const orderStar = g.miss === 0 ? 1 : 0;
    const stars = quit ? 0 : ovenStar + orderStar; // 0~3
    const burnt = !quit && g.cook > g.gold + g.zone, raw = !quit && g.cook < g.gold - g.zone;
    const n = stars >= 3 ? 2 : stars >= 1 ? 1 : 0;
    const coin = stars >= 3 ? lvPay('bake', 4) : 0;
    g.result = {
      up: stars >= 3,
      title: quit ? '굽기를 그만뒀어요…' : stars >= 3 ? `⭐⭐⭐ 완벽한 ${f.name}!` : stars === 2 ? `⭐⭐ 맛있게 구워졌어요!` : stars === 1 ? `⭐ 그럭저럭 구워졌어요` : burnt ? '앗, 까맣게 타 버렸어요… 🔥' : raw ? '아직 덜 익었어요… 🥣' : '흐음, 실패예요…',
      text: n ? `${f.emoji} ${f.name} ${n}개를 가방에${coin ? ` + 코인 ${coin}개` : ''} · 직접 구운 과자는 체력 +${HOMEMADE_HP}` : quit ? '재료는 이미 반죽에 넣어 버렸어요' : '다음엔 황금 구간을 노려 봐요!',
      give: () => {
        if (n) { bagAdd(r.food, n); S.homemade[r.food] = homemadeN(r.food) + n; daily('craft'); popItem(f.emoji); }
        if (coin) S.coins += coin;
        if (n) { sfx.coin(); toast(`${f.emoji} 직접 구운 ${f.name} ${n}개를 가방에 담았어요!`); say(player, stars >= 3 ? '와아, 빵집 차려도 되겠어! 🧁' : '음~ 고소한 냄새! 🍪', 2.4); }
        else say(player, '다음엔 더 잘 구울 수 있을 거야… 🥲', 2.2);
        persist(); renderBar();
      },
    };
  };
  const add = () => {
    const p = shelf[g.sel], want = r.steps[g.step];
    if (p.k === want) {
      g.step++; g.bowl.push(p.e); g.poured.push({ e: p.e, x: 120 + g.sel * 50, y: 150, t: 0 }); sfx.pop();
      g.msg = pick(['쏙!', '좋아요!', '촤르르~', '잘하고 있어요!']);
      if (g.step >= r.steps.length) { g.phase = 'mix'; g.wait = 1.1; g.msg = '휘휘~ 반죽을 섞는 중…'; beep(330, 0.1, 'triangle', 0.04); beep(392, 0.1, 'triangle', 0.04, 0.12); beep(523, 0.18, 'triangle', 0.04, 0.24); }
    } else {
      g.miss++; g.shake = 0.35; sfx.no(); g.msg = `앗, 그건 ${p.n}이에요! 다음은 ${pantryOf(want).n}…?`;
    }
  };
  g.key = (code) => {
    const ok = code === 'Space' || code === 'Enter' || code === 'KeyE';
    if (g.phase === 'order') {
      if (code === 'ArrowLeft') { g.sel = (g.sel + shelf.length - 1) % shelf.length; sfx.tick && sfx.tick(); }
      else if (code === 'ArrowRight') { g.sel = (g.sel + 1) % shelf.length; sfx.tick && sfx.tick(); }
      else if (/^Digit[1-9]$/.test(code)) { g.sel = +code.slice(5) - 1; add(); }
      else if (ok) add();
    } else if (g.phase === 'oven' && ok) {
      g.cook = g.needle; g.phase = 'done'; g.wait = 0.9; BAKE.phase = 'mix';
      const d = Math.abs(g.cook - g.gold);
      if (d <= g.zone) { sfx.ding(); g.msg = d <= g.zone * 0.35 ? '✨ 딱 좋은 순간!' : '좋아요, 노릇노릇!'; }
      else { sfx.no(); g.msg = g.cook > g.gold ? '앗, 너무 오래 구웠어요!' : '앗, 너무 빨리 꺼냈어요!'; }
    }
  };
  g.update = (dt) => {
    g.t += dt; g.shake = Math.max(0, g.shake - dt);
    for (const p of g.poured) p.t += dt;
    g.poured = g.poured.filter((p) => p.t < 0.6);
    if (g.phase === 'mix') { g.wait -= dt; if (g.wait <= 0) { g.phase = 'oven'; BAKE.phase = 'oven'; g.needle = 0; g.msg = '바늘이 ✨황금 구간에 오면 Space!'; } }
    else if (g.phase === 'oven') {
      g.needle += g.speed * dt * (0.8 + g.needle * 0.6); // 갈수록 빨리 익어요
      if (g.needle >= 1) { g.needle = 1; g.cook = 1.2; g.phase = 'done'; g.wait = 0.9; sfx.no(); g.msg = '앗, 새카맣게 타 버렸어요! 🔥'; }
    } else if (g.phase === 'done') { g.wait -= dt; if (g.wait <= 0) g.finish(); }
  };
  g.draw = (c) => {
    // 부엌 벽 · 바닥
    c.fillStyle = '#ffe4ee'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffc8da'; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 20, 220);
    c.fillStyle = '#f4c890'; c.fillRect(0, 300, W, 100); c.fillStyle = '#e0b070'; for (let x = 0; x < W; x += 64) c.fillRect(x + ((x / 64) % 2) * 32, 300, 32, 100);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // 레시피 카드
    c.fillStyle = '#fffaf0'; c.fillRect(20, 16, 600, 64); c.strokeStyle = '#c98a52'; c.lineWidth = 3; c.strokeRect(20, 16, 600, 64);
    c.fillStyle = '#6a4c3f'; c.font = '15px Galmuri11, monospace'; c.fillText(`📜 ${f.emoji} ${f.name} 레시피`, 120, 34);
    const sx = 320 - (r.steps.length - 1) * 30 + 70;
    r.steps.forEach((k, i) => {
      const x = sx + i * 60 - 80, y = 52;
      c.fillStyle = i < g.step ? '#c8f0c0' : i === g.step && g.phase === 'order' ? '#fff0a0' : '#f4e8dc'; c.fillRect(x - 22, y - 14, 44, 36);
      c.font = '22px sans-serif'; c.fillText(pantryOf(k).e, x, y + 4);
      c.font = '11px Galmuri11, monospace'; c.fillStyle = '#8a6a5a'; c.fillText(i < g.step ? '✔' : `${i + 1}`, x + 16, y - 8);
      if (i < r.steps.length - 1) { c.fillStyle = '#c98a52'; c.fillText('▶', x + 30, y + 4); }
    });
    // 선반
    c.fillStyle = '#a86a3a'; c.fillRect(80, 168, 480, 10);
    shelf.forEach((p, i) => {
      const x = 120 + i * 50, y = 140 + (g.shake > 0 && i === g.sel ? Math.sin(g.t * 60) * 3 : 0);
      if (i === g.sel && g.phase === 'order') { c.fillStyle = 'rgba(255,214,90,0.7)'; c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x - 17, y - 20, 34, 40); c.strokeStyle = '#b88a6a'; c.lineWidth = 2; c.strokeRect(x - 17, y - 20, 34, 40);
      c.font = '24px sans-serif'; c.fillStyle = '#000'; c.fillText(p.e, x, y + 2);
      c.font = '10px Galmuri11, monospace'; c.fillStyle = '#6a4c3f'; c.fillText(`${i + 1}`, x, y + 28 + 6);
    });
    if (g.phase === 'order') { const x = 120 + g.sel * 50; c.fillStyle = '#ff6f91'; c.font = '16px sans-serif'; c.fillText('▼', x, 106); }
    // 그릇 · 떨어지는 재료
    for (const p of g.poured) { const k = Math.min(1, p.t / 0.5); c.font = '22px sans-serif'; c.globalAlpha = 1 - k * 0.6; c.fillText(p.e, p.x + (180 - p.x) * k, p.y + (270 - p.y) * k - Math.sin(k * Math.PI) * 40); c.globalAlpha = 1; }
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(180, 284, 66, 18, 0, 0, 7); c.fill();
    c.fillStyle = '#9fd0f0'; c.beginPath(); c.moveTo(114, 284); c.quadraticCurveTo(180, 350, 246, 284); c.fill();
    c.fillStyle = g.step ? '#f8e0b0' : '#e8f4fa'; c.beginPath(); c.ellipse(180, 284, 58, 13, 0, 0, 7); c.fill();
    if (g.phase === 'mix') { c.strokeStyle = '#d8b880'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(180, 284, 12 + i * 14, g.t * 8 + i, g.t * 8 + i + 2); c.stroke(); } }
    c.font = '14px sans-serif'; g.bowl.slice(-6).forEach((e, i) => c.fillText(e, 150 + i * 12, 282 + (i % 2) * 3));
    // 오븐
    const hot = g.phase === 'oven' || g.phase === 'done';
    c.fillStyle = '#c98a52'; c.fillRect(330, 200, 200, 120); c.fillStyle = '#a86a3a'; c.fillRect(330, 200, 200, 10);
    c.fillStyle = '#2b1a12'; c.fillRect(350, 222, 160, 76);
    c.fillStyle = hot ? `rgb(255,${140 + Math.round(Math.sin(g.t * 9) * 20)},60)` : '#5a3a2a'; c.fillRect(358, 230, 144, 60);
    if (hot) { // 오븐 속 과자: 익을수록 노릇 → 까맣게
      const v = g.phase === 'done' ? g.cook : g.needle;
      const col = v < g.gold - g.zone ? '#f8e8c0' : v <= g.gold + g.zone ? '#e0a050' : '#4a2a1a';
      for (let i = 0; i < 3; i++) { c.fillStyle = col; c.beginPath(); c.ellipse(390 + i * 40, 270, 14, 9, 0, 0, 7); c.fill(); }
    }
    // 오븐 타이밍 막대
    if (g.phase === 'oven' || g.phase === 'done') {
      const bx = 60, by = 360, bw = 520;
      c.fillStyle = '#fff'; c.fillRect(bx, by - 10, bw, 20);
      const gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#f8f0d8'); gr.addColorStop(g.gold, '#e0a050'); gr.addColorStop(1, '#3a1a0a');
      c.fillStyle = gr; c.fillRect(bx, by - 8, bw, 16);
      c.fillStyle = 'rgba(255,220,80,0.85)'; c.fillRect(bx + (g.gold - g.zone) * bw, by - 12, g.zone * 2 * bw, 24);
      c.fillStyle = '#fff6b0'; c.fillRect(bx + (g.gold - g.zone * 0.35) * bw, by - 12, g.zone * 0.7 * bw, 24);
      const nx = bx + Math.min(1, g.phase === 'done' ? g.cook : g.needle) * bw;
      c.fillStyle = '#ff4d6d'; c.fillRect(nx - 2, by - 18, 4, 36);
      c.font = '12px Galmuri11, monospace'; c.fillStyle = '#6a4c3f'; c.fillText('덜 익음', bx + 30, by + 24); c.fillText('✨', bx + g.gold * bw, by + 24); c.fillText('탐 🔥', bx + bw - 24, by + 24);
    }
    c.fillStyle = '#6a4c3f'; c.font = '18px Galmuri11, monospace'; c.fillText(g.msg, 430, g.phase === 'oven' || g.phase === 'done' ? 334 : 350);
  };
  g.info = () => g.phase === 'order' ? `←→ 재료 고르기 · Space 넣기 (숫자 키로 바로 넣어도 돼요) · 실수 ${g.miss}번` : g.phase === 'oven' ? 'Space: 지금 꺼내기!' : '';
  return g;
}
