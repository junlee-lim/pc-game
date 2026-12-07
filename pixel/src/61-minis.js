/* =========================================================
   🎮 섬 미니게임 — 비치볼 · 딸기 바구니 받기 · 연날리기
   3D 버전과 같은 규칙 · 같은 보상 (화면은 2D 캔버스라 그대로 옮겼어요)
   ========================================================= */

function ballGame() {
  const W = 640, H = 400, GY = 330;
  const g = { title: '🏐 비치볼 통통 튕기기', x: W / 2, bx: W / 2, by: 60, vx: rr(-80, 80), vy: 0, hits: 0, result: null, msg: '방향키로 움직여서 공을 머리로 튕겨요!' };
  g.finish = () => {
    const n = g.hits;
    if (n >= 20) g.result = { title: `${n}번! 비치볼 챔피언 🏆`, text: '보상: 코인 8개', give: () => { S.coins += 8; persist(); sfx.coin(); toast('🎁 코인 8개를 받았어요!'); } };
    else if (n >= 10) g.result = { title: `${n}번! 대단해요`, text: '보상: 코인 4개', give: () => { S.coins += 4; persist(); sfx.coin(); toast('🎁 코인 4개를 받았어요!'); } };
    else if (n >= 5) g.result = { title: `${n}번 튕겼어요!`, text: '보상: 코인 2개', give: () => { S.coins += 2; persist(); sfx.coin(); toast('🎁 코인 2개를 받았어요!'); } };
    else g.result = { title: `${n}번… 🥲`, text: '참가상: 코코넛 하나', give: () => { bagAdd('coco'); toast('🥥 코코가 코코넛 하나를 줬어요'); } };
  };
  g.key = () => {};
  g.update = (dt) => {
    const sp = 400;
    if (down('ArrowLeft', 'KeyA')) g.x -= sp * dt;
    if (down('ArrowRight', 'KeyD')) g.x += sp * dt;
    g.x = clamp(g.x, 40, W - 40);
    g.vy += 520 * dt;
    g.bx += g.vx * dt; g.by += g.vy * dt;
    if (g.bx < 20 || g.bx > W - 20) { g.vx *= -1; g.bx = clamp(g.bx, 20, W - 20); }
    if (g.vy > 0 && g.by > GY - 62 && g.by < GY - 30 && Math.abs(g.bx - g.x) < 46) {
      g.vy = -rr(440, 520);
      g.vx = clamp((g.bx - g.x) * 5 + rr(-70, 70), -260, 260);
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
  const g = { title: '🧺 딸기 바구니 받기', x: W / 2, items: [], spawn: 0.3, time: 30, score: 0, result: null, msg: '←→ 로 바구니를 움직여요. 🐛 애벌레는 피해요!', flash: 0 };
  g.finish = () => {
    const n = g.score;
    const reward = n >= 25 ? [6, 3] : n >= 15 ? [4, 2] : n >= 6 ? [2, 1] : [0, 1];
    g.result = {
      title: n >= 25 ? `${n}점! 딸기 수확왕 👑` : `${n}점!`,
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
      g.spawn = rr(0.35, 0.7) * (1 - hurry * 0.4);
      const r = Math.random();
      g.items.push({ x: rr(30, W - 30), y: -20, vy: rr(150, 210) * (1 + hurry * 0.6), type: r < 0.12 ? 'gold' : r < 0.3 ? 'bug' : 'berry', rot: rr(-0.4, 0.4) });
    }
    for (let i = g.items.length - 1; i >= 0; i--) {
      const it = g.items[i];
      it.y += it.vy * dt;
      if (it.y > BY - 24 && it.y < BY + 10 && Math.abs(it.x - g.x) < 56) {
        if (it.type === 'bug') { g.score = Math.max(0, g.score - 2); g.flash = 0.3; g.msg = '으악, 애벌레! (-2)'; sfx.no(); }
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
  const g = { title: '🪁 구름 위 연날리기', y: 250, vy: 0, band: 180, bandV: 0, time: 30, score: 0, gust: 0, result: null, msg: '반짝이는 바람 길 안에 연을 두세요! ↑ 당기기 · ↓ 풀기' };
  g.finish = () => {
    const n = Math.floor(g.score);
    const reward = n >= 22 ? 12 : n >= 15 ? 7 : n >= 8 ? 3 : 0;
    g.result = {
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
    g.bandV += rr(-140, 140) * dt;
    g.bandV = clamp(g.bandV * 0.99, -70, 70);
    g.band = clamp(g.band + g.bandV * dt, 90, 300);
    if (g.band <= 90 || g.band >= 300) g.bandV *= -1;
    // 가끔 돌풍
    g.gust -= dt;
    if (g.gust <= 0) { g.gust = rr(2.5, 5); g.vy += rr(-160, 160); g.msg = '휘잉~ 돌풍이다!'; }
    if (down('ArrowUp', 'KeyW')) g.vy -= 340 * dt;
    if (down('ArrowDown', 'KeyS')) g.vy += 340 * dt;
    g.vy += 40 * dt; // 연은 살짝씩 내려와요
    g.vy *= 0.97;
    g.y = clamp(g.y + g.vy * dt, 40, 360);
    const inBand = Math.abs(g.y - g.band) < 36;
    if (inBand) { g.score += dt; if (Math.random() < dt * 2) g.msg = '좋아요~ 바람을 탔어요!'; }
  };
  g.draw = (c) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7ec8ff'); sky.addColorStop(1, '#e6f5ff');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) { const x = ((i * 140 + elapsed * 30) % (W + 120)) - 60; c.beginPath(); c.ellipse(x, 60 + (i % 3) * 110, 50, 18, 0, 0, 7); c.fill(); }
    // 바람 길
    const inBand = Math.abs(g.y - g.band) < 36;
    c.fillStyle = inBand ? 'rgba(159, 227, 200, 0.45)' : 'rgba(255, 241, 168, 0.35)';
    c.fillRect(0, g.band - 36, W, 72);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.setLineDash([10, 10]); c.lineWidth = 2;
    for (const dy of [-36, 36]) { c.beginPath(); c.moveTo(0, g.band + dy); c.lineTo(W, g.band + dy); c.stroke(); }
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
