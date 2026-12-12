/* =========================================================
   🎮 섬 미니게임 — 비치볼 · 딸기 바구니 받기 · 연날리기
   3D 버전과 같은 규칙 · 같은 보상 (화면은 2D 캔버스라 그대로 옮겼어요)
   ========================================================= */

function ballGame() {
  const W = 640, H = 400, GY = 330;
  const L = miniLv('ball'), coin = (n) => { const c = lvPay('ball', n); return { text: `보상: 코인 ${c}개`, give: () => { S.coins += c; persist(); sfx.coin(); toast(`🎁 코인 ${c}개를 받았어요!`); } }; };
  const g = { lvId: 'ball', title: '🏐 비치볼 통통 튕기기', x: W / 2, bx: W / 2, by: 60, vx: rr(-80, 80), vy: 0, hits: 0, result: null, msg: '방향키로 움직여서 공을 머리로 튕겨요!' };
  const grav = () => (560 + (L - 1) * 50) * (1 + Math.floor(g.hits / 8) * 0.06); // 레벨 · 튕긴 횟수만큼 공이 빨라져요
  const wide = 42 - (L - 1) * 3; // 머리로 받을 수 있는 폭
  g.finish = () => {
    const n = g.hits;
    if (n >= 25) g.result = { title: `${n}번! 비치볼 챔피언 🏆`, ...coin(8), up: true };
    else if (n >= 12) g.result = { title: `${n}번! 대단해요`, ...coin(4) };
    else if (n >= 6) g.result = { title: `${n}번 튕겼어요!`, ...coin(2) };
    else g.result = { title: `${n}번… 🥲`, text: '참가상: 코코넛 하나', give: () => { bagAdd('coco'); toast('🥥 코코가 코코넛 하나를 줬어요'); } };
  };
  g.key = () => {};
  g.update = (dt) => {
    const sp = 400;
    if (down('ArrowLeft', 'KeyA')) g.x -= sp * dt;
    if (down('ArrowRight', 'KeyD')) g.x += sp * dt;
    g.x = clamp(g.x, 40, W - 40);
    g.vy += grav() * dt;
    if (L >= 3) g.vx += Math.sin(elapsed * 0.8) * (L - 2) * 40 * dt; // 바닷바람이 공을 밀어요
    g.bx += g.vx * dt; g.by += g.vy * dt;
    if (g.bx < 20 || g.bx > W - 20) { g.vx *= -1; g.bx = clamp(g.bx, 20, W - 20); }
    if (g.vy > 0 && g.by > GY - 62 && g.by < GY - 30 && Math.abs(g.bx - g.x) < wide) {
      g.vy = -rr(450, 530) * Math.sqrt(grav() / 560);
      g.vx = clamp((g.bx - g.x) * 5 + rr(-90, 90) * (1 + (L - 1) * 0.25), -260 - L * 30, 260 + L * 30);
      g.by = GY - 62;
      g.hits++;
      sfx.pop();
      g.msg = g.hits % 5 === 0 ? `${g.hits}번째! 코코: "멋져~!" 🐰` : '통!';
    }
    if (g.by > H + 20) { sfx.no(); g.finish(); }
  };
  g.draw = (c) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#dff4ff');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = '#5fc3e4'; c.fillRect(0, 230, W, 50);
    c.fillStyle = '#f2dca0'; c.fillRect(0, 280, W, 120);
    c.font = '46px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🌴', 60, 220); c.fillText('🌴', 590, 210); c.fillText('🐰', 560, 300);
    // 나 (동글 곰돌이)
    c.fillStyle = '#fff1df'; c.strokeStyle = '#5a3e34'; c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(g.x + s * 22, GY - 48, 10, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(g.x, GY - 22, 30, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#3b2a25'; for (const s of [-1, 1]) { c.beginPath(); c.arc(g.x + s * 10, GY - 24, 3.5, 0, 7); c.fill(); }
    c.fillStyle = '#ffa3b8'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(g.x + s * 18, GY - 15, 6, 4, 0, 0, 7); c.fill(); }
    // 공
    c.save(); c.translate(g.bx, g.by); c.rotate(g.bx / 30);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff6f91'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 18, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(g.bx, GY + 8, 16, 5, 0, 0, 7); c.fill();
    c.fillStyle = '#6a4c3f'; c.font = '22px Galmuri11, monospace'; c.fillText(g.msg, W / 2, 30);
  };
  g.info = () => `🏐 ${g.hits}번 · <kbd>←</kbd><kbd>→</kbd> 움직이기 · <kbd>Esc</kbd> 그만하기`;
  return g;
}

function basketGame() {
  const W = 640, H = 400, BY = 340;
  const L = miniLv('basket'), wide = 50 - (L - 1) * 3;
  const g = { lvId: 'basket', title: '🧺 딸기 바구니 받기', x: W / 2, items: [], spawn: 0.3, time: 30, score: 0, result: null, msg: '←→ 로 바구니를 움직여요. 🐛 애벌레는 피해요!', flash: 0 };
  g.finish = () => {
    const n = g.score;
    const reward = n >= 30 ? [lvPay('basket', 6), 3] : n >= 18 ? [lvPay('basket', 4), 2] : n >= 8 ? [lvPay('basket', 2), 1] : [0, 1];
    g.result = {
      up: n >= 30,
      title: n >= 30 ? `${n}점! 딸기 수확왕 👑` : `${n}점!`,
      text: `보상: ${reward[0] ? `코인 ${reward[0]}개 + ` : ''}딸기 ${reward[1]}개`,
      give: () => { S.coins += reward[0]; bagAdd('berry', reward[1]); persist(); sfx.coin(); toast(`🎁 ${reward[0] ? `코인 ${reward[0]}개와 ` : ''}딸기 ${reward[1]}개를 받았어요!`); },
    };
  };
  g.key = () => {};
  g.update = (dt) => {
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; g.finish(); return; }
    const sp = 460;
    if (down('ArrowLeft', 'KeyA')) g.x -= sp * dt;
    if (down('ArrowRight', 'KeyD')) g.x += sp * dt;
    g.x = clamp(g.x, 50, W - 50);
    g.flash -= dt;
    g.spawn -= dt;
    if (g.spawn <= 0) {
      // 시간이 갈수록 빨라져요
      const hurry = 1 - g.time / 30;
      g.spawn = rr(0.32, 0.62) * (1 - hurry * 0.45) / (1 + (L - 1) * 0.1);
      const r = Math.random();
      g.items.push({ x: rr(30, W - 30), y: -20, vy: rr(180, 240) * (1 + (L - 1) * 0.12) * (1 + hurry * 0.7), sway: L >= 3 ? rr(-1, 1) * (L - 2) * 30 : 0, type: r < 0.1 ? 'gold' : r < 0.32 + (L - 1) * 0.04 ? 'bug' : 'berry', rot: rr(-0.4, 0.4) });
    }
    for (let i = g.items.length - 1; i >= 0; i--) {
      const it = g.items[i];
      it.y += it.vy * dt; it.x = clamp(it.x + Math.sin(it.y / 40) * it.sway * dt, 20, W - 20); // 높은 레벨에선 바람에 흔들려요
      if (it.y > BY - 24 && it.y < BY + 10 && Math.abs(it.x - g.x) < wide) {
        if (it.type === 'bug') { g.score = Math.max(0, g.score - 3); g.flash = 0.3; g.msg = '으악, 애벌레! (-3)'; sfx.no(); }
        else { const p = it.type === 'gold' ? 3 : 1; g.score += p; g.msg = it.type === 'gold' ? '✨ 황금 딸기! (+3)' : '쏙! (+1)'; sfx.pop(); }
        g.items.splice(i, 1);
      } else if (it.y > H + 30) g.items.splice(i, 1);
    }
  };
  g.draw = (c) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#bfe6ff'); sky.addColorStop(1, '#fff0f5');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = '#9fd87a'; c.fillRect(0, 300, W, 100);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#5fbf4a'; c.beginPath(); c.ellipse(40 + i * 80, 320, 28, 12, 0, 0, 7); c.fill(); }
    if (g.flash > 0) { c.fillStyle = 'rgba(255,90,110,0.18)'; c.fillRect(0, 0, W, H); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const it of g.items) {
      c.save(); c.translate(it.x, it.y); c.rotate(it.rot);
      if (it.type === 'gold') { c.fillStyle = 'rgba(255,214,90,0.55)'; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill(); }
      c.font = '34px sans-serif'; c.fillText(it.type === 'bug' ? '🐛' : '🍓', 0, 0);
      c.restore();
    }
    // 바구니
    c.fillStyle = '#d69a6a'; c.strokeStyle = '#8a5a3c'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(g.x - 52, BY - 20); c.lineTo(g.x + 52, BY - 20); c.lineTo(g.x + 40, BY + 22); c.lineTo(g.x - 40, BY + 22); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(138,90,60,0.5)'; c.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(g.x + i * 18, BY - 20); c.lineTo(g.x + i * 14, BY + 22); c.stroke(); }
    c.fillStyle = '#6a4c3f'; c.font = '22px Galmuri11, monospace'; c.fillText(g.msg, W / 2, 28);
  };
  g.info = () => `⏱ ${Math.ceil(g.time)}초 · 🍓 ${g.score}점 · <kbd>←</kbd><kbd>→</kbd> 움직이기 · <kbd>Esc</kbd> 그만하기`;
  return g;
}

function kiteGame() {
  const W = 640, H = 400;
  const L = miniLv('kite'), HB = 32 - (L - 1) * 3; // 바람 길 반쪽 두께
  const g = { lvId: 'kite', title: '🪁 구름 위 연날리기', y: 250, vy: 0, band: 180, bandV: 0, time: 30, score: 0, gust: 0, result: null, msg: '반짝이는 바람 길 안에 연을 두세요! ↑ 당기기 · ↓ 풀기' };
  g.finish = () => {
    const n = Math.floor(g.score);
    const reward = lvPay('kite', n >= 22 ? 12 : n >= 15 ? 7 : n >= 8 ? 3 : 0);
    g.result = {
      up: n >= 22,
      title: n >= 22 ? `${n}점! 바람의 친구 🌬️` : `${n}점!`,
      text: reward ? `보상: 코인 ${reward}개 + 구름 솜 1개` : '참가상: 구름 솜 1개',
      give: () => { S.coins += reward; bagAdd('fluff', 1); persist(); sfx.coin(); toast(reward ? `🎁 코인 ${reward}개와 구름 솜을 받았어요!` : '☁️ 구름 솜 1개를 받았어요'); },
    };
  };
  g.key = () => {};
  g.update = (dt) => {
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; g.finish(); return; }
    // 바람 길은 천천히 오르내려요
    g.bandV += rr(-170, 170) * (1 + (L - 1) * 0.2) * dt;
    g.bandV = clamp(g.bandV * 0.99, -85 - L * 15, 85 + L * 15);
    g.band = clamp(g.band + g.bandV * dt, 90, 300);
    if (g.band <= 90 || g.band >= 300) g.bandV *= -1;
    // 가끔 돌풍
    g.gust -= dt;
    if (g.gust <= 0) { g.gust = rr(2, 4.2) / (1 + (L - 1) * 0.12); g.vy += (Math.random() < 0.5 ? -1 : 1) * rr(120, 200 + L * 30); g.msg = '휘잉~ 돌풍이다!'; }
    if (down('ArrowUp', 'KeyW')) g.vy -= 340 * dt;
    if (down('ArrowDown', 'KeyS')) g.vy += 340 * dt;
    g.vy += 40 * dt; // 연은 살짝씩 내려와요
    g.vy *= 0.97;
    g.y = clamp(g.y + g.vy * dt, 40, 360);
    const inBand = Math.abs(g.y - g.band) < HB;
    if (inBand) { g.score += dt; if (Math.random() < dt * 2) g.msg = '좋아요~ 바람을 탔어요!'; }
  };
  g.draw = (c) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7ec8ff'); sky.addColorStop(1, '#e6f5ff');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) { const x = ((i * 140 + elapsed * 30) % (W + 120)) - 60; c.beginPath(); c.ellipse(x, 60 + (i % 3) * 110, 50, 18, 0, 0, 7); c.fill(); }
    // 바람 길
    const inBand = Math.abs(g.y - g.band) < HB;
    c.fillStyle = inBand ? 'rgba(159, 227, 200, 0.45)' : 'rgba(255, 241, 168, 0.35)';
    c.fillRect(0, g.band - HB, W, HB * 2);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.setLineDash([10, 10]); c.lineWidth = 2;
    for (const dy of [-HB, HB]) { c.beginPath(); c.moveTo(0, g.band + dy); c.lineTo(W, g.band + dy); c.stroke(); }
    c.setLineDash([]);
    // 연줄과 연
    const kx = 420, ky = g.y;
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(120, 390); c.quadraticCurveTo(260, 300, kx, ky); c.stroke();
    c.save(); c.translate(kx, ky); c.rotate(Math.sin(elapsed * 3) * 0.2);
    c.fillStyle = '#ff8fb1'; c.beginPath(); c.moveTo(0, -30); c.lineTo(22, 0); c.lineTo(0, 34); c.lineTo(-22, 0); c.closePath(); c.fill();
    c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 34); c.moveTo(-22, 0); c.lineTo(22, 0); c.stroke();
    c.restore();
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#ffd166', '#9fd6ff', '#c3a6ff', '#ffd166'][i]; c.fillRect(kx - 6 + Math.sin(elapsed * 4 + i) * 6, ky + 40 + i * 14, 12, 6); }
    c.font = '40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐻', 110, 370);
    c.fillStyle = '#6a4c3f'; c.font = '22px Galmuri11, monospace'; c.fillText(g.msg, W / 2, 28);
  };
  g.info = () => `⏱ ${Math.ceil(g.time)}초 · 🌬️ ${Math.floor(g.score)}점 · <kbd>↑</kbd> 당기기 <kbd>↓</kbd> 풀기 · <kbd>Esc</kbd> 그만하기`;
  return g;
}

/* ---------- 🎠 축제 놀이터: 금붕어 뜨기 · 코르크 사격 (3D 버전 그대로) ---------- */
function givePrize(itemId, fallbackCoins) {
  const it = SHOP_ITEMS.find((i) => i.id === itemId);
  if (it && !S.owned.includes(itemId)) { sfx.fanfare(); gainWear(itemId, '🎁 특별 경품! '); return; }
  S.coins += fallbackCoins; persist(); sfx.coin(); toast(`🎁 경품으로 코인 ${fallbackCoins}개를 받았어요!`);
}
function candyPrize() { toast('🍬 참가상 사탕을 받았어요! 다음엔 더 잘할 수 있어요'); }
function askMini(kind) {
  const info = kind === 'goldfish'
    ? { title: '🐠 금붕어 뜨기', desc: '방향키로 뜰채를 움직이고 <kbd>Space</kbd>로 떠요.<br>종이가 찢어지기 전에 많이 떠 보세요! (5마리 이상이면 특별 경품)' }
    : { title: '🎯 코르크 사격', desc: '방향키로 조준하고 <kbd>Space</kbd>로 쏴요. 코르크는 8발!<br>🦆 1점 · 🧸 2점 · ⭐ 3점 (12점 이상이면 특별 경품)' };
  sfx.ok();
  openMenu({ title: info.title, desc: () => `${info.desc}<br>내 코인 🪙 ${S.coins}`, items: () => [
    { label: '한 판 할게요!', right: '🪙 4', dim: S.coins < 4, act: () => { if (S.coins < 4) { sfx.no(); toast('코인이 모자라요 🪙'); return true; } S.coins -= 4; persist(); setTimeout(() => startMini(kind === 'goldfish' ? goldfishGame() : shootingGame()), 0); return false; } },
    { label: '구경만 할래요', act: () => false },
  ] });
}
function goldfishGame() {
  const W = 640, H = 400, cx = 320, cy = 205, rx = 285, ry = 170;
  const L = miniLv('goldfish');
  const fish = Array.from({ length: 9 }, (_, i) => {
    const a = rr(0, 6.3), d = rr(0, 0.7);
    return { x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, a: rr(0, 6.3), sp: rr(50, 80) * (1 + (L - 1) * 0.12), big: i < 2, col: i < 2 ? '#3b2a3f' : pick(['#ff7a3d', '#ff5a4a', '#ff9f5a', '#ffffff']), turn: 0, alive: true, flee: 0 };
  });
  const coin = (n) => { const c = lvPay('goldfish', n); return { text: `경품: 코인 ${c}개`, give: () => { S.coins += c; persist(); sfx.coin(); toast(`🎁 코인 ${c}개를 받았어요!`); } }; };
  const g = { lvId: 'goldfish', title: '🐠 금붕어 뜨기', x: cx, y: cy, paper: 100, caught: 0, points: 0, time: 25, scoop: 0, result: null, msg: '' };
  g.finish = () => {
    const n = g.points;
    if (n >= 5) g.result = { title: `${g.caught}마리 성공! 🎉`, text: '특별 경품: 금붕어 봉지', give: () => givePrize('fishbag', lvPay('goldfish', 7)), up: true };
    else if (n >= 3) g.result = { title: `${g.caught}마리 성공!`, ...coin(4) };
    else if (n >= 1) g.result = { title: `${g.caught}마리 성공!`, ...coin(2) };
    else g.result = { title: '아쉬워요… 🥲', text: '참가상: 달콤한 사탕', give: candyPrize };
  };
  g.key = (code) => {
    if ((code === 'Space' || code === 'KeyE' || code === 'Enter') && g.scoop <= 0) {
      g.scoop = 0.35;
      sfx.splash();
      let target = null;
      for (const f of fish) if (f.alive && Math.hypot(f.x - g.x, f.y - g.y) < (f.big ? 26 : 31) - (L - 1) * 1.5) { target = f; break; }
      g.paper -= (target ? (target.big ? rr(34, 46) : rr(22, 32)) : rr(10, 16)) + (L - 1) * 3;
      if (target) {
        target.alive = false;
        g.caught++;
        g.points += target.big ? 2 : 1;
        sfx.ding();
        g.msg = target.big ? '까만 데메킨! (2점)' : '퐁! 금붕어를 떴어요';
      } else g.msg = '첨벙… 놓쳤어요';
      if (g.paper <= 0) { g.paper = 0; g.msg = '앗, 종이가 찢어졌어요!'; setTimeout(() => !g.result && g.finish(), 500); }
      if (fish.every((f) => !f.alive)) setTimeout(() => !g.result && g.finish(), 500);
    }
  };
  g.update = (dt) => {
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; g.finish(); return; }
    g.scoop -= dt;
    const sp = 330;
    if (down('ArrowLeft', 'KeyA')) g.x -= sp * dt;
    if (down('ArrowRight', 'KeyD')) g.x += sp * dt;
    if (down('ArrowUp', 'KeyW')) g.y -= sp * dt;
    if (down('ArrowDown', 'KeyS')) g.y += sp * dt;
    g.x = clamp(g.x, 50, W - 50); g.y = clamp(g.y, 50, H - 40);
    for (const f of fish) {
      if (!f.alive) continue;
      const d = Math.hypot(f.x - g.x, f.y - g.y);
      if (d < 95 && f.flee <= 0 && Math.random() < dt * (2 + L * 0.4)) { f.flee = 0.6; f.a = Math.atan2(f.y - g.y, f.x - g.x) + rr(-0.5, 0.5); }
      f.flee -= dt;
      f.turn += rr(-3, 3) * dt;
      f.turn *= 0.97;
      f.a += f.turn * dt;
      const v = f.flee > 0 ? f.sp * 3 : f.sp;
      f.x += Math.cos(f.a) * v * dt;
      f.y += Math.sin(f.a) * v * dt;
      const ex = (f.x - cx) / (rx - 30), ey = (f.y - cy) / (ry - 25);
      if (ex * ex + ey * ey > 1) { f.a = Math.atan2(cy - f.y, cx - f.x) + rr(-0.6, 0.6); f.x -= Math.cos(f.a) * -4; f.y -= Math.sin(f.a) * -4; }
    }
  };
  g.draw = (c) => {
    c.fillStyle = '#ffe7c2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#4fa8e0'; c.beginPath(); c.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, 7); c.fill();
    const gr = c.createRadialGradient(cx, cy - 40, 20, cx, cy, rx);
    gr.addColorStop(0, '#d7f4ff'); gr.addColorStop(1, '#8fd3ff');
    c.fillStyle = gr; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
    for (const f of fish) {
      if (!f.alive) continue;
      c.save(); c.translate(f.x, f.y); c.rotate(f.a);
      const s = f.big ? 1.35 : 1;
      c.fillStyle = f.col;
      c.beginPath(); c.moveTo(-14 * s, 0); c.lineTo(-28 * s, -10 * s + Math.sin(elapsed * 14) * 3); c.lineTo(-28 * s, 10 * s + Math.sin(elapsed * 14) * 3); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(0, 0, 17 * s, 9 * s, 0, 0, 7); c.fill();
      c.fillStyle = f.big ? '#fff' : '#3b2a25'; c.beginPath(); c.arc(9 * s, -3 * s, 2.4 * s, 0, 7); c.fill();
      c.restore();
    }
    // 뜰채
    const lift = g.scoop > 0 ? Math.sin((g.scoop / 0.35) * Math.PI) * 10 : 0;
    c.save(); c.translate(g.x, g.y - lift);
    c.strokeStyle = '#ff8fb1'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(30, 26); c.lineTo(80, 80); c.stroke();
    c.fillStyle = `rgba(255,255,255,${0.25 + (g.paper / 100) * 0.45})`;
    c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill();
    c.strokeStyle = '#ff6f91'; c.lineWidth = 6; c.stroke();
    if (g.paper < 50) { c.strokeStyle = 'rgba(106,76,63,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -10); c.lineTo(5, 8); c.lineTo(18, -4); c.stroke(); }
    c.restore();
    c.fillStyle = '#6a4c3f'; c.font = '22px Galmuri11, monospace'; c.textAlign = 'center';
    if (g.msg) c.fillText(g.msg, cx, 32);
  };
  g.info = () => `⏱ ${Math.ceil(g.time)}초 · 🐠 ${g.caught}마리 · 종이 ${'▮'.repeat(Math.ceil(g.paper / 20))}${'▯'.repeat(5 - Math.ceil(g.paper / 20))} · <kbd>Esc</kbd> 그만하기`;
  return g;
}

function shootingGame() {
  const W = 640, H = 400;
  const rows = [
    { y: 110, dir: 1, sp: 90, kind: '🦆', pts: 1, r: 30 },
    { y: 210, dir: -1, sp: 130, kind: '🧸', pts: 2, r: 28 },
    { y: 300, dir: 1, sp: 190, kind: '⭐', pts: 3, r: 22 },
  ];
  const L = miniLv('shoot');
  rows.forEach((row) => { row.sp *= 1.25 * (1 + (L - 1) * 0.15); row.r -= (L - 1) * 1.5; });
  const targets = [];
  rows.forEach((row, ri) => { for (let i = 0; i < 3; i++) targets.push({ row: ri, x: i * 227 + ri * 60, down: 0 }); });
  const g = { lvId: 'shoot', title: '🎯 코르크 사격', x: W / 2, y: H / 2, corks: 8, score: 0, result: null, flash: 0, shots: [], msg: '', endT: -1 };
  g.finish = () => {
    const n = g.score;
    if (n >= 12) g.result = { title: `${n}점! 명사수 🎉`, text: '특별 경품: 별 머리띠', give: () => givePrize('starband', lvPay('shoot', 7)), up: true };
    else if (n >= 8) g.result = { title: `${n}점! 잘했어요`, text: '경품: 고양이 가면', give: () => givePrize('catmask', lvPay('shoot', 4)) };
    else if (n >= 4) { const c = lvPay('shoot', 3); g.result = { title: `${n}점!`, text: `경품: 코인 ${c}개`, give: () => { S.coins += c; persist(); sfx.coin(); toast(`🎁 코인 ${c}개를 받았어요!`); } }; }
    else g.result = { title: `${n}점… 🥲`, text: '참가상: 달콤한 사탕', give: candyPrize };
  };
  g.key = (code) => {
    if ((code === 'Space' || code === 'KeyE' || code === 'Enter') && g.corks > 0 && g.flash <= 0) {
      g.corks--;
      g.flash = 0.18;
      sfx.pop();
      let hit = null;
      for (const t of targets) {
        const row = rows[t.row];
        if (t.down <= 0 && Math.hypot(t.x - g.x, row.y - g.y) < row.r) { hit = t; break; }
      }
      g.shots.push({ x: g.x, y: g.y, t: 0.4 });
      if (hit) {
        hit.down = 2.5;
        g.score += rows[hit.row].pts;
        g.msg = `${rows[hit.row].kind} 명중! +${rows[hit.row].pts}`;
        sfx.ding();
      } else g.msg = '빗나갔어요~';
      if (g.corks === 0) g.endT = 0.9;
    }
  };
  g.update = (dt) => {
    const sp = 420;
    if (down('ArrowLeft', 'KeyA')) g.x -= sp * dt;
    if (down('ArrowRight', 'KeyD')) g.x += sp * dt;
    if (down('ArrowUp', 'KeyW')) g.y -= sp * dt;
    if (down('ArrowDown', 'KeyS')) g.y += sp * dt;
    g.x = clamp(g.x, 10, W - 10); g.y = clamp(g.y, 10, H - 10);
    g.flash -= dt;
    for (const t of targets) {
      const row = rows[t.row];
      t.x += row.dir * row.sp * dt;
      if (t.x > W + 40) t.x -= W + 80;
      if (t.x < -40) t.x += W + 80;
      t.down -= dt;
    }
    for (const s of g.shots) s.t -= dt;
    g.shots = g.shots.filter((s) => s.t > 0);
    if (g.endT > 0) { g.endT -= dt; if (g.endT <= 0) g.finish(); }
  };
  g.draw = (c) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ff8f8f' : '#ffd6d6'; c.fillRect(i * 40, 0, 40, H); }
    rows.forEach((row) => { c.fillStyle = '#b07a56'; c.fillRect(0, row.y + row.r + 4, W, 12); });
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of targets) {
      const row = rows[t.row];
      c.save(); c.translate(t.x, row.y);
      if (t.down > 0) { c.scale(1, 0.25); c.translate(0, row.r * 2); c.globalAlpha = 0.5; }
      c.fillStyle = '#fff8ec'; c.beginPath(); c.arc(0, 0, row.r + 6, 0, 7); c.fill();
      c.strokeStyle = '#6a4c3f'; c.lineWidth = 3; c.stroke();
      c.font = `${row.r * 1.4}px sans-serif`; c.fillText(row.kind, 0, 3);
      c.restore();
    }
    for (const s of g.shots) { c.fillStyle = `rgba(255,255,255,${s.t * 2})`; c.beginPath(); c.arc(s.x, s.y, 14 - s.t * 20, 0, 7); c.fill(); }
    c.strokeStyle = g.flash > 0 ? '#ffd166' : '#3b2a25'; c.lineWidth = 3;
    c.beginPath(); c.arc(g.x, g.y, 18, 0, 7); c.moveTo(g.x - 28, g.y); c.lineTo(g.x + 28, g.y); c.moveTo(g.x, g.y - 28); c.lineTo(g.x, g.y + 28); c.stroke();
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#6a4c3f'; c.font = '22px Galmuri11, monospace';
    if (g.msg) c.fillText(g.msg, W / 2, 34);
  };
  g.info = () => `🎯 ${g.score}점 · 코르크 ${'●'.repeat(g.corks)}${'○'.repeat(8 - g.corks)} · <kbd>Esc</kbd> 그만하기`;
  return g;
}

