/* =========================================================
   🎮 미니게임 틀 + 🧑‍🍳 포장마차 아르바이트 (3D 버전과 같은 규칙)
   손님이 말한 음식의 숫자 키(1~4)를 눌러 내주세요!
   ========================================================= */
const miniBox = document.createElement('div');
miniBox.id = 'mini'; miniBox.className = 'panel hidden';
miniBox.innerHTML = '<h2 id="miniTitle"></h2><canvas id="miniCanvas" width="640" height="400"></canvas><div id="miniInfo"></div>';
document.body.appendChild(miniBox);
const mctx = $('miniCanvas').getContext('2d');
let mini = null;
/* 미니게임 레벨: 게임마다 따로 올라가요. 최고 등급을 받으면 다음 판부터 Lv+1 (더 어렵고 보상도 커져요) */
const MINI_MAX = 5;
const miniLv = (id) => clamp(S.miniLv[id] || 1, 1, MINI_MAX);
const lvPay = (id, n) => Math.round(n * (1 + (miniLv(id) - 1) * 0.3)); // 레벨이 높을수록 코인을 더 줘요
function startMini(game) {
  mini = game; state = 'mini';
  $('miniTitle').textContent = game.title + (game.lvId ? ` · Lv.${miniLv(game.lvId)}${miniLv(game.lvId) >= MINI_MAX ? ' (최고)' : ''}` : '');
  miniBox.classList.remove('hidden');
  ['prompt', 'talk'].forEach((id) => $(id).classList.add('hidden'));
}
function endMini() { mini = null; miniBox.classList.add('hidden'); state = 'play'; renderBar(); }
function miniKey(code) {
  if (mini.result) {
    if (!['Space', 'Enter', 'Escape', 'KeyE'].includes(code)) return;
    const g = mini; g.result.give(); if (!g.noGeneric) { addXP(5, '미니게임'); daily('mini'); }
    endMini();
    if (g.lvId && g.result.up && miniLv(g.lvId) < MINI_MAX) {
      S.miniLv = { ...S.miniLv, [g.lvId]: miniLv(g.lvId) + 1 }; persist();
      setTimeout(() => { sfx.fanfare(); toast(`📈 ${g.title} Lv.${miniLv(g.lvId)}! 다음 판은 더 어렵지만 보상도 커져요`, 3.5); }, 900);
    }
    return;
  }
  if (code === 'Escape') { mini.finish(); return; }
  mini.key(code);
}
function updateMini(dt) {
  if (!mini) return;
  if (!mini.result) mini.update(dt);
  mini.draw(mctx);
  if (mini.result) {
    const c = mctx;
    c.fillStyle = 'rgba(43,26,16,.55)'; c.fillRect(0, 0, 640, 400);
    c.fillStyle = '#f8dfae'; c.fillRect(70, 110, 500, 180); c.strokeStyle = '#5b2e14'; c.lineWidth = 6; c.strokeRect(70, 110, 500, 180);
    c.fillStyle = '#4a2a14'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 22px Galmuri11, monospace'; c.fillText(mini.result.title, 320, 165);
    c.font = '18px Galmuri11, monospace'; c.fillText(mini.result.text, 320, 210);
    c.font = '14px Galmuri11, monospace'; c.fillStyle = '#8a5a33';
    c.fillText(mini.result.up && mini.lvId && miniLv(mini.lvId) < MINI_MAX ? `📈 레벨 업! · ${TOUCH ? 'A 버튼으로' : 'Enter 로'} 마치기` : `${TOUCH ? 'A 버튼으로' : 'Enter 로'} 마치기`, 320, 255);
  }
  $('miniInfo').innerHTML = mini.result ? '' : mini.info();
}

/* ---------- 🧑‍🍳 아르바이트 ---------- */
const JOB_FOODS = ['tteok', 'fish', 'cotton', 'bingsu'];
const jobLimit = () => (S.level >= 5 ? 3 : 2);
const jobsLeft = () => jobLimit() - (S.jobDay === S.dayCount ? S.jobN : 0);
function askJob() {
  sfx.ok();
  openMenu({
    title: '🧑‍🍳 포장마차 아르바이트',
    desc: () => `손님이 원하는 음식 번호를 눌러 내주세요!<br><kbd>1</kbd> 🌶️ 떡볶이 · <kbd>2</kbd> 🐟 붕어빵 · <kbd>3</kbd> 🍭 솜사탕 · <kbd>4</kbd> 🍧 빙수<br>묶음 주문은 <b>왼쪽부터 순서대로</b>! 틀리면 처음부터 다시 + 팁 -1<br>줄 선 손님도 지쳐요. 화난 손님이 3명이면 그날은 끝! 👑 VIP는 급하지만 두 배를 줘요<br>(하루 ${jobLimit()}번까지 · 오늘 ${Math.max(0, jobsLeft())}번 남음)`,
    items: () => [
      { label: '일 시작하기!', dim: jobsLeft() <= 0, act: () => {
        if (jobsLeft() <= 0) { sfx.no(); toast('오늘 아르바이트는 끝났어요. 내일 또 와 주세요!'); return true; }
        if (S.jobDay !== S.dayCount) { S.jobDay = S.dayCount; S.jobN = 0; }
        S.jobN++; persist();
        setTimeout(() => startMini(jobGame()), 0);
        return false;
      } },
      { label: '다음에 할게요', act: () => false },
    ],
  });
}
function jobGame() {
  const W = 640, H = 400, DUR = 45, MAX_ANGRY = 3;
  const faces = [{ color: 0xffd6e6, ears: 'cat', accent: 0xff8fb1 }, { color: 0xfff1c8, ears: 'bear', accent: 0xffb070 }, { color: 0xe0f0ff, ears: 'bunny', accent: 0x9fb8ff }, { color: 0xffffff, ears: 'cat', accent: 0xffb4c8 }, { color: 0xe9ffe0, ears: 'bear', accent: 0x9fe3c8 }, { color: 0xc69a6b, ears: 'bear', accent: 0xffa3b8 }];
  const L = miniLv('job');
  const g = { lvId: 'job', noGeneric: true, title: '🧑‍🍳 포장마차 아르바이트', time: DUR, queue: [], served: 0, wage: 0, tips: 0, miss: 0, angry: 0, combo: 0, fired: false, result: null, msg: '어서 오세요~! 오늘은 손님이 많아요!', spawn: 0.4, shake: 0, t: 0 };
  const rush = () => 1 - g.time / DUR;
  const [art, ag] = makeCanvas(40, 44); // 손님 한 명을 그릴 작은 캔버스 (크게 키워서 붙여요)
  const newCustomer = () => {
    const r = rush();
    const n = Math.random() < 0.2 + r * 0.55 + (L - 1) * 0.05 ? (Math.random() < r * 0.6 + (L - 1) * 0.08 ? 3 : 2) : 1;
    const want = Array.from({ length: n }, () => pick(JOB_FOODS));
    const vip = Math.random() < 0.08 + r * 0.12;
    let patience = (rr(4, 5.4) + (n - 1) * 1.6) * (1 - r * 0.3) * (1 - (L - 1) * 0.08);
    if (vip) patience *= 0.65;
    return { look: pick(faces), vip, want, got: 0, patience, max: patience, x: W + 60 };
  };
  g.finish = () => {
    const pay = lvPay('job', Math.max(0, g.wage + g.tips));
    const title = g.fired ? '사장님: "오늘은 그만 들어가 봐요…" 😿' : g.served >= 18 ? `손님 ${g.served}명! 전설의 알바생 🏆` : g.served >= 12 ? `손님 ${g.served}명! 수고했어요~` : `손님 ${g.served}명… 내일은 더 잘할 거예요`;
    g.result = {
      up: !g.fired && g.served >= 18, title, text: `일당 🪙${g.wage} + 팁 🪙${g.tips}${L > 1 ? ` · Lv 보너스` : ''} = 🪙${pay}${g.angry ? ` (화난 손님 ${g.angry}명)` : ''}`,
      give: () => { S.coins += pay; persist(); sfx.coin(); addXP(5 + g.served * 2, '아르바이트'); daily('job'); toast(`🧑‍🍳 아르바이트 끝! 🪙${pay}를 받았어요`, 3); },
    };
  };
  const leaveAngry = () => {
    g.queue.shift(); g.angry++; g.combo = 0; sfx.no();
    if (g.angry >= MAX_ANGRY) { g.fired = true; g.msg = '손님이 너무 많이 화났어요!'; g.finish(); return; }
    g.msg = `손님이 화나서 가 버렸어요… 😿 (${g.angry}/${MAX_ANGRY})`;
  };
  g.key = (code) => {
    const m = code.match(/^(Digit|Numpad)([1-4])$/);
    if (!m) return;
    const c = g.queue[0];
    if (!c || c.x > 140) return;
    const food = JOB_FOODS[+m[2] - 1];
    if (food === c.want[c.got]) {
      c.got++; sfx.ding();
      if (c.got < c.want.length) { g.msg = `${FOODS[food].emoji} 그리고요…?`; return; }
      g.served++; g.combo++;
      const base = (c.vip ? 6 : 3) + (c.want.length - 1);
      const k = c.patience / c.max;
      const tip = (k > 0.6 ? 1 : 0) + (g.combo >= 5 ? 1 : 0);
      g.wage += base; g.tips += tip;
      g.msg = `${c.vip ? '👑 ' : ''}맛있게 드세요! 🪙${base}${tip ? ` + 팁 ${tip}` : ''}${g.combo >= 3 ? ` · ${g.combo}연속!` : ''}`;
      g.queue.shift();
    } else {
      c.patience -= 2.5; c.got = 0; g.miss++; g.combo = 0; g.shake = 0.3;
      g.tips = Math.max(0, g.tips - 1);
      g.msg = `앗, ${FOODS[food].name}이(가) 아니에요! 처음부터 다시~ (팁 -1)`; sfx.no();
      if (c.patience <= 0) leaveAngry();
    }
  };
  g.update = (dt) => {
    g.time -= dt; g.t += dt;
    if (g.time <= 0) { g.time = 0; g.finish(); return; }
    g.shake -= dt; g.spawn -= dt;
    if (g.spawn <= 0 && g.queue.length < 5) { g.queue.push(newCustomer()); g.spawn = rr(1.7, 2.7) * (1 - rush() * 0.4) * (1 - (L - 1) * 0.07); }
    g.queue.forEach((c, i) => {
      c.x += (90 + i * 130 - c.x) * Math.min(1, dt * 4);
      if (c.x < 600) c.patience -= dt * (i === 0 ? 1 : 0.35);
    });
    if (g.queue[0] && g.queue[0].patience <= 0) leaveAngry();
    else { const j = g.queue.findIndex((c, i) => i > 0 && c.patience <= 0); if (j > 0) { g.queue.splice(j, 1); g.queue.unshift({ patience: 0 }); leaveAngry(); } }
  };
  g.draw = (c) => {
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#ffe9c9'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e0435a'; c.fillRect(i * 80, 0, 80, 44); }
    c.fillStyle = '#5b2e14'; c.fillRect(0, 44, W, 6);
    c.fillStyle = '#b5652b'; c.fillRect(0, 250, W, 30); c.fillStyle = '#8a4a20'; c.fillRect(0, 280, W, 120);
    for (let x = 0; x < W; x += 32) { c.fillStyle = '#7a4320'; c.fillRect(x, 280, 2, 120); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    g.queue.forEach((cu, i) => {
      if (!cu.look) return;
      const sx = cu.x + (i === 0 && g.shake > 0 ? Math.sin(g.shake * 60) * 5 : 0);
      ag.clearRect(0, 0, 40, 44); drawCritter(ag, 20, 42, cu.look, 0, 0, g.t, cu.vip ? { hat: 'crown' } : {});
      c.drawImage(art, Math.round(sx - 40), 152, 80, 88);
      const n = cu.want.length, step = n === 1 ? 0 : n === 2 ? 36 : 30, bw = n === 1 ? 68 : n === 2 ? 104 : 120;
      c.fillStyle = '#5b2e14'; c.fillRect(sx - bw / 2 - 3, 89, bw + 6, 64);
      c.fillStyle = cu.vip ? '#fff4c2' : '#ffffff'; c.fillRect(sx - bw / 2, 92, bw, 58);
      c.fillRect(sx - 6, 150, 12, 6);
      c.font = n === 1 ? '34px sans-serif' : '28px sans-serif';
      cu.want.forEach((f, k) => {
        const fx = sx + (k - (n - 1) / 2) * step;
        c.globalAlpha = k < cu.got ? 0.25 : 1; c.fillText(FOODS[f].emoji, fx, 121); c.globalAlpha = 1;
        if (k < cu.got) { c.fillStyle = '#3aa35a'; c.font = 'bold 22px sans-serif'; c.fillText('✓', fx, 121); c.font = '28px sans-serif'; c.fillStyle = '#ffffff'; }
      });
      const k = Math.max(0, cu.patience / cu.max);
      c.fillStyle = '#5b2e14'; c.fillRect(sx - 36, 242, 72, 10);
      c.fillStyle = k > 0.5 ? '#7fd36a' : k > 0.25 ? '#ffd166' : '#ff6f6f'; c.fillRect(sx - 34, 244, 68 * k, 6);
    });
    JOB_FOODS.forEach((f, i) => {
      const x = 110 + i * 140;
      c.fillStyle = '#5b2e14'; c.fillRect(x - 55, 297, 110, 80);
      c.fillStyle = '#f8dfae'; c.fillRect(x - 51, 301, 102, 72);
      c.font = '34px sans-serif'; c.fillText(FOODS[f].emoji, x, 328);
      c.fillStyle = '#4a2a14'; c.font = '15px Galmuri11, monospace'; c.fillText(`${i + 1}  ${FOODS[f].name}`, x, 360);
    });
    c.fillStyle = '#4a2a14'; c.font = 'bold 18px Galmuri11, monospace'; c.fillText(g.msg, W / 2, 70);
    c.font = '22px sans-serif'; c.textAlign = 'right';
    c.fillText('😡'.repeat(g.angry) + '·'.repeat(MAX_ANGRY - g.angry), W - 14, 268);
    c.textAlign = 'center';
  };
  g.info = () => `⏱ ${Math.ceil(g.time)}초 · 손님 ${g.served}명 · 🪙${g.wage + g.tips} · 화난 손님 ${g.angry}/${MAX_ANGRY} · <kbd>1</kbd>~<kbd>4</kbd> 음식 내주기 · <kbd>Esc</kbd> 그만하기`;
  return g;
}
