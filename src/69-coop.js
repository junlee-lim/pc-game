/* =========================================================
   🤝 친구와 함께 하는 미니게임 (친구 가까이에서 E → 메뉴)
   - 🧑‍🍳 함께 아르바이트: 창구가 두 개! 왼쪽은 신청한 친구, 오른쪽은 받은 친구가 맡아요.
     내 창구가 비어 있으면 친구 창구 손님을 도와줄 수 있어요. 번 돈은 반씩 나눠요.
     (신청한 사람의 게임이 손님 줄을 정하고, 받은 사람은 그 화면을 받아서 보여 줘요)
   - 🎣 낚시 대회: 2분 동안 각자 낚시해서 점수가 높은 사람이 이겨요 (물고기 값 + 1점, 장화는 0점)
   ========================================================= */
const COOP = { out: null, in: null, game: null };
const COOP_NAME = { job: '🧑‍🍳 함께 아르바이트', fish: '🎣 낚시 대회' };
const coopBusy = () => !!(COOP.out || COOP.in || COOP.game || FC.on);
function coopItems(p) {
  return [
    { label: '🧑‍🍳 함께 아르바이트', right: '번 돈은 반씩', act: () => { coopAsk(p, 'job'); return false; } },
    { label: '🎣 낚시 대회', right: '2분 동안 누가 많이?', act: () => { coopAsk(p, 'fish'); return false; } },
  ];
}
function coopAsk(p, g) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (coopBusy()) { sfx.no(); toast('지금은 다른 놀이를 하고 있어요'); return; }
  if (g === 'job' && jobsLeft() <= 0) { sfx.no(); toast('오늘 아르바이트는 다 했어요. 내일 같이 해요!'); return; }
  const gid = 1 + Math.floor(Math.random() * 1e8);
  COOP.out = { gid, to: p.id, g, timer: setTimeout(() => { if (COOP.out && COOP.out.gid === gid) { COOP.out = null; toast(`${COOP_NAME[g]} · ${p.name}님이 대답이 없어요`, 2.5); } }, 25000) };
  netSend({ t: 'coop', to: p.id, gid, g, step: 'ask' });
  say(player, g === 'job' ? '같이 알바하자! 🧑‍🍳' : '낚시 대회 하자! 🎣', 2);
  toast(`${COOP_NAME[g]} · ${p.name}님에게 물어봤어요`, 2.5);
}
const endCoopOut = () => { if (COOP.out) clearTimeout(COOP.out.timer); COOP.out = null; };
function coopBegin(g, role, pid, gid) {
  if (state === 'menu') closeMenu();
  if (state === 'fish') endFishing();
  if (g === 'job') {
    if (S.jobDay !== S.dayCount) { S.jobDay = S.dayCount; S.jobN = 0; }
    S.jobN++; persist();
    COOP.game = coopJobGame(role, pid, gid);
    startMini(COOP.game);
  } else startFishContest(pid, gid);
}
ONPLAY.coop = (m) => {
  const p = ON.peers.get(m.from), name = peerName(m.from), g = m.g;
  const mineOut = COOP.out && COOP.out.gid === m.gid && COOP.out.to === m.from;
  const mineIn = COOP.in && COOP.in.gid === m.gid && COOP.in.from === m.from;
  const game = COOP.game && COOP.game.gid === m.gid && COOP.game.pid === m.from ? COOP.game : null;
  const reply = (step) => netSend({ t: 'coop', to: m.from, gid: m.gid, g, step });
  switch (m.step) {
    case 'ask': {
      if (!p) return;
      // 둘이 동시에 서로 신청했어요: 번호가 작은 쪽이 신청한 사람(host), 큰 쪽이 자기 신청을 거두고 받아요
      if (COOP.out && COOP.out.to === m.from && !COOP.in && !COOP.game && !FC.on) {
        if (Number(ON.id) < Number(m.from)) return; // 내 신청이 남아요 — 친구가 곧 받아 줘요
        const myG = COOP.out.g; endCoopOut();
        if (myG === g) { // 같은 놀이면 바로 같이 시작
          COOP.in = { gid: m.gid, from: m.from, g, ok: true };
          setTimeout(() => { if (COOP.in && COOP.in.gid === m.gid) COOP.in = null; }, 30000);
          reply('ok'); toast(`${COOP_NAME[g]} · ${name}님도 같이 하재요! 바로 시작해요`, 2.5);
          return;
        }
        toast(`${name}님도 동시에 신청했어요. 친구 신청을 먼저 볼게요`, 2.5); // 다른 놀이면 친구 신청 창을 띄워요
      }
      if (state !== 'play' || coopBusy()) { reply('no'); return; }
      if (g === 'job' && jobsLeft() <= 0) { reply('nojob'); toast(`${name}님이 함께 아르바이트를 하재요. 그런데 오늘 아르바이트를 다 했어요`, 3); return; }
      COOP.in = { gid: m.gid, from: m.from, g };
      setTimeout(() => { if (COOP.in && COOP.in.gid === m.gid) { COOP.in = null; } }, 30000);
      sfx.ding();
      openMenu({
        title: `${COOP_NAME[g]} · ${escHtml(name)}님이 같이 하재요!`,
        desc: () => g === 'job'
          ? `창구가 두 개예요! 왼쪽은 ${escHtml(name)}님, 오른쪽은 내 창구.<br>내 창구가 비면 친구 창구 손님을 도와줄 수 있어요. 번 돈은 반씩 나눠요.<br>(오늘 아르바이트 ${Math.max(0, jobsLeft())}번 남음 · 한 번 써요)`
          : '2분 동안 각자 낚시해서 점수가 높은 사람이 이겨요! 🏆<br>점수 = 물고기 값 + 1점 (장화는 0점) · 낚시터: 선착장 끝',
        items: () => [
          { label: '좋아요, 같이 해요!', act: () => { if (COOP.in && COOP.in.gid === m.gid) { COOP.in.ok = true; reply('ok'); toast('친구를 기다리는 중…', 2); } return false; } },
          { label: '다음에 할래요', act: () => { if (COOP.in && COOP.in.gid === m.gid) { reply('no'); COOP.in = null; } return false; } },
        ],
        onClose: () => { if (COOP.in && COOP.in.gid === m.gid && !COOP.in.ok) { reply('no'); COOP.in = null; } },
      });
      return;
    }
    case 'ok':
      if (!mineOut) return;
      endCoopOut();
      if (!['play', 'fish'].includes(state) || (g === 'job' && jobsLeft() <= 0)) { reply('no'); toast(`${COOP_NAME[g]}을(를) 그만뒀어요`, 2); return; }
      reply('start'); coopBegin(g, 'host', m.from, m.gid);
      return;
    case 'start':
      if (!mineIn || !COOP.in.ok) return;
      COOP.in = null;
      if (!['play', 'fish', 'menu'].includes(state)) { reply('quit'); toast(`${COOP_NAME[g]}을(를) 시작하지 못했어요`, 2); return; }
      coopBegin(g, 'guest', m.from, m.gid);
      return;
    case 'no': case 'nojob':
      if (mineOut) { endCoopOut(); sfx.no(); toast(m.step === 'nojob' ? `${name}님은 오늘 아르바이트를 다 했대요` : `${name}님은 지금 바빠요. 다음에 해요!`, 2.5); }
      else if (mineIn) { COOP.in = null; if (state === 'menu') closeMenu(); toast(`${name}님이 ${COOP_NAME[g]}을(를) 그만뒀어요`, 2.5); }
      return;
    case 'key': if (game && game.host) game.remoteKey(m.d); return;
    case 'snap': if (game && !game.host) game.snap(m.s); return;
    case 'end': if (game && !game.host) { game.snap(m.s); game.over(''); } return;
    case 'quit':
      if (game) game.peerQuit(`${name}님이 먼저 나갔어요`);
      if (FC.on && FC.gid === m.gid) finishContest(`${name}님이 대회를 그만뒀어요`);
      return;
    case 'pt': if (FC.on && FC.gid === m.gid) FC.them = m.d; return;
    case 'fin': if (FC.on && FC.gid === m.gid) { FC.them = m.d; FC.theirFin = true; } return;
  }
};
// 친구가 없어졌다고 서버가 알려 주면 정리해요
const gone0 = ONPLAY.gone;
ONPLAY.gone = (m) => {
  if (COOP.out && COOP.out.to === m.from) endCoopOut();
  gone0(m);
};

/* ---------- 🧑‍🍳 함께 아르바이트 ---------- */
const COOP_FACES = [{ color: 0xffd6e6, ears: 'cat', accent: 0xff8fb1 }, { color: 0xfff1c8, ears: 'bear', accent: 0xffb070 }, { color: 0xe0f0ff, ears: 'bunny', accent: 0x9fb8ff }, { color: 0xffffff, ears: 'cat', accent: 0xffb4c8 }, { color: 0xe9ffe0, ears: 'bear', accent: 0x9fe3c8 }, { color: 0xc69a6b, ears: 'bear', accent: 0xffa3b8 }];
function coopJobGame(role, pid, gid) {
  const W = 640, DUR = 60, MAX_ANGRY = 4, host = role === 'host', me = host ? 0 : 1;
  const name = peerName(pid);
  const g = {
    noGeneric: true, coopKeys: true, host, pid, gid, title: `🧑‍🍳 함께 아르바이트 · ${name}님과`, result: null,
    time: DUR, q: [[], []], served: 0, wage: 0, tips: 0, angry: 0, combo: 0, msg: ['어서 오세요~!', '어서 오세요~!'],
    spawn: 0.4, nid: 1, sendT: 0, t: 0, shake: [0, 0], view: null, lastSnap: performance.now(), prev: null,
  };
  const rush = () => 1 - g.time / DUR;
  const [art, ag] = makeCanvas(40, 44);
  const snapObj = () => ({
    t: Math.round(g.time * 10) / 10, sv: g.served, wg: g.wage, tp: g.tips, an: g.angry, m: g.msg.slice(),
    q: g.q.map((line) => line.slice(0, 3).map((c) => ({ i: c.i, w: c.w, g: c.g, p: Math.round(Math.max(0, c.p / c.max) * 100) / 100, v: c.v, f: c.f }))),
  });
  const half = (v) => Math.ceil(Math.max(0, (v.wg || 0) + (v.tp || 0)) / 2);
  g.over = (extra) => {
    if (g.result) return;
    const v = host ? snapObj() : g.view || snapObj();
    const total = Math.max(0, v.wg + v.tp), mine = half(v);
    COOP.game = null;
    g.result = {
      title: v.an >= MAX_ANGRY ? '사장님: "오늘은 여기까지…" 😿' : `둘이서 손님 ${v.sv}명! ${v.sv >= 24 ? '최고의 짝꿍 🏆' : '수고했어요~'}`,
      text: `둘이 번 돈 🪙${total} → 반씩 나눠서 🪙${mine}${extra ? ` · ${extra}` : ''}`,
      give: () => { S.coins += mine; persist(); sfx.coin(); addXP(5 + v.sv * 2, '함께 아르바이트'); daily('job'); toast(`🧑‍🍳 ${name}님과 함께 아르바이트 끝! 🪙${mine}를 받았어요`, 3); },
    };
  };
  const send = (step, extra = {}) => netSend({ t: 'coop', to: pid, gid, g: 'job', step, ...extra });
  // ---- 신청한 사람(왼쪽 창구)의 게임이 손님 줄을 정해요 ----
  const newCustomer = () => {
    const r = rush();
    const n = Math.random() < 0.15 + r * 0.5 ? (Math.random() < r * 0.6 ? 3 : 2) : 1;
    const vip = Math.random() < 0.08 + r * 0.1;
    let p = (rr(4.8, 6.3) + (n - 1) * 1.8) * (1 - r * 0.3);
    if (vip) p *= 0.65;
    return { i: g.nid++, w: Array.from({ length: n }, () => Math.floor(Math.random() * 4)), g: 0, p, max: p, v: vip, f: Math.floor(Math.random() * COOP_FACES.length) };
  };
  const leaveAngry = (w, i = 0) => {
    g.q[w].splice(i, 1); g.angry++; g.combo = 0; sfx.no();
    if (g.angry >= MAX_ANGRY) { g.msg = ['손님이 너무 많이 화났어요!', '손님이 너무 많이 화났어요!']; finishHost(''); return; }
    g.msg[w] = `손님이 화나서 가 버렸어요… 😿 (${g.angry}/${MAX_ANGRY})`;
  };
  const serve = (win, k) => {
    let w = win;
    if (!g.q[w][0]) w = 1 - w; // 내 창구가 비었으면 친구 창구를 도와줘요
    const c = g.q[w][0];
    if (!c) return;
    const food = JOB_FOODS[k];
    if (k === c.w[c.g]) {
      c.g++; if (win === 0) sfx.ding();
      if (c.g < c.w.length) { g.msg[w] = `${FOODS[food].emoji} 그리고요…?`; return; }
      g.served++; g.combo++;
      const base = (c.v ? 6 : 3) + (c.w.length - 1);
      const tip = (c.p / c.max > 0.6 ? 1 : 0) + (g.combo >= 5 ? 1 : 0);
      g.wage += base; g.tips += tip;
      g.msg[w] = `${w !== win ? '도와줘서 고마워요! ' : ''}${c.v ? '👑 ' : ''}맛있게 드세요! 🪙${base}${tip ? ` + 팁 ${tip}` : ''}${g.combo >= 3 ? ` · ${g.combo}연속!` : ''}`;
      g.q[w].shift();
    } else {
      c.p -= 2.5; c.g = 0; g.combo = 0; g.shake[w] = 0.3; g.tips = Math.max(0, g.tips - 1);
      g.msg[w] = `앗, ${FOODS[food].name}이(가) 아니에요! 처음부터 다시~ (팁 -1)`; if (win === 0) sfx.no();
      if (c.p <= 0) leaveAngry(w);
    }
  };
  const finishHost = (extra) => { if (g.result) return; send('end', { s: snapObj() }); g.over(extra); };
  g.remoteKey = (d) => { if (!g.result && d >= 1 && d <= 4) serve(1, d - 1); };
  // ---- 받은 사람(오른쪽 창구)은 화면을 받아서 보여 줘요 ----
  g.snap = (s) => {
    if (!s) return;
    const p = g.view;
    if (p) { if (s.sv > p.sv) sfx.ding(); else if (s.an > p.an) sfx.no(); }
    g.view = s; g.lastSnap = performance.now();
  };
  g.peerQuit = (why) => { if (host) finishHost(why); else g.over(why); };
  g.finish = () => { // Esc 로 그만하기
    if (host) finishHost('');
    else { send('quit'); g.over('먼저 나왔어요'); }
  };
  g.key = (code) => {
    const m = code.match(/^(Digit|Numpad)([1-4])$/);
    if (!m) return;
    if (host) serve(0, +m[2] - 1);
    else { send('key', { d: +m[2] }); sfx.select(); }
  };
  g.update = (dt) => {
    g.t += dt;
    if (!ON.peers.has(pid)) { g.peerQuit(`${name}님이 떠났어요`); return; }
    if (!host) {
      if (performance.now() - g.lastSnap > 6000) g.over(`${name}님과 연결이 끊겼어요`);
      return;
    }
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; finishHost(''); return; }
    g.shake[0] -= dt; g.shake[1] -= dt; g.spawn -= dt;
    if (g.spawn <= 0) {
      // 손님은 두 창구에 번갈아 서요 (한쪽이 꽉 차면 다른 쪽으로)
      let w = g.turn = 1 - (g.turn || 0);
      if (g.q[w].length >= 3) w = 1 - w;
      if (g.q[w].length < 3) { g.q[w].push(newCustomer()); g.spawn = rr(1.3, 2.2) * (1 - rush() * 0.4); }
      else g.spawn = 0.3;
    }
    for (const w of [0, 1]) {
      g.q[w].forEach((c, i) => { c.p -= dt * (i === 0 ? 1 : 0.35); });
      const j = g.q[w].findIndex((c) => c.p <= 0);
      if (j >= 0) { leaveAngry(w, j); if (g.result) return; }
    }
    if ((g.sendT -= dt) <= 0) { g.sendT = 0.12; send('snap', { s: snapObj() }); }
  };
  const WX = [170, 470];
  g.draw = (c) => {
    const v = host ? snapObj() : g.view;
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#ffe9c9'; c.fillRect(0, 0, W, 400);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e0435a'; c.fillRect(i * 80, 0, 80, 44); }
    c.fillStyle = '#5b2e14'; c.fillRect(0, 44, W, 6);
    c.fillStyle = '#b5652b'; c.fillRect(0, 250, W, 30); c.fillStyle = '#8a4a20'; c.fillRect(0, 280, W, 120);
    for (let x = 0; x < W; x += 32) { c.fillStyle = '#7a4320'; c.fillRect(x, 280, 2, 120); }
    c.fillStyle = '#5b2e14'; c.fillRect(318, 60, 4, 190); // 창구 사이 칸막이
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!v) { c.fillStyle = '#4a2a14'; c.font = 'bold 18px Galmuri11, monospace'; c.fillText('친구 화면을 받아 오는 중…', W / 2, 160); return; }
    for (const w of [0, 1]) {
      // 창구 이름 (내 창구는 분홍색)
      c.font = 'bold 14px Galmuri11, monospace'; c.fillStyle = w === me ? '#ffe27a' : '#fff3d6';
      c.fillText(w === me ? '▼ 내 창구' : `${name}님 창구`, WX[w], 265);
      c.font = 'bold 14px Galmuri11, monospace'; c.fillStyle = '#4a2a14';
      c.fillText(v.m[w] || '', WX[w], 70);
      v.q[w].forEach((cu, i) => {
        const front = i === 0;
        const sx = front ? WX[w] + (host && g.shake[w] > 0 ? Math.sin(g.shake[w] * 60) * 5 : 0) : w === 0 ? 70 - (i - 1) * 46 : 570 + (i - 1) * 46;
        ag.clearRect(0, 0, 40, 44); drawCritter(ag, 20, 42, COOP_FACES[cu.f] || COOP_FACES[0], 0, 0, g.t + cu.i, cu.v ? { hat: 'crown' } : {});
        if (!front) { c.globalAlpha = 0.85; c.drawImage(art, Math.round(sx - 28), 178, 56, 62); c.globalAlpha = 1; return; }
        c.drawImage(art, Math.round(sx - 40), 152, 80, 88);
        const n = cu.w.length, step = n === 1 ? 0 : n === 2 ? 36 : 30, bw = n === 1 ? 68 : n === 2 ? 104 : 120;
        c.fillStyle = '#5b2e14'; c.fillRect(sx - bw / 2 - 3, 89, bw + 6, 64);
        c.fillStyle = cu.v ? '#fff4c2' : '#ffffff'; c.fillRect(sx - bw / 2, 92, bw, 58); c.fillRect(sx - 6, 150, 12, 6);
        cu.w.forEach((k, j) => {
          const fx = sx + (j - (n - 1) / 2) * step;
          c.font = n === 1 ? '34px sans-serif' : '28px sans-serif';
          c.globalAlpha = j < cu.g ? 0.25 : 1; c.fillText(FOODS[JOB_FOODS[k]].emoji, fx, 121); c.globalAlpha = 1;
          if (j < cu.g) { c.fillStyle = '#3aa35a'; c.font = 'bold 22px sans-serif'; c.fillText('✓', fx, 121); c.fillStyle = '#ffffff'; }
        });
        c.fillStyle = '#5b2e14'; c.fillRect(sx - 36, 242, 72, 6);
        c.fillStyle = cu.p > 0.5 ? '#7fd36a' : cu.p > 0.25 ? '#ffd166' : '#ff6f6f'; c.fillRect(sx - 35, 243, 70 * cu.p, 4);
      });
    }
    JOB_FOODS.forEach((f, i) => {
      const x = 110 + i * 140;
      c.fillStyle = '#5b2e14'; c.fillRect(x - 55, 297, 110, 80);
      c.fillStyle = '#f8dfae'; c.fillRect(x - 51, 301, 102, 72);
      c.font = '34px sans-serif'; c.fillText(FOODS[f].emoji, x, 328);
      c.fillStyle = '#4a2a14'; c.font = '15px Galmuri11, monospace'; c.fillText(`${i + 1}  ${FOODS[f].name}`, x, 360);
    });
  };
  g.info = () => { const v = host ? snapObj() : g.view || { t: DUR, sv: 0, wg: 0, tp: 0, an: 0 }; return `⏱ ${Math.ceil(v.t)}초 · 둘이 손님 ${v.sv}명 · 🪙${v.wg + v.tp} (반씩) · 화난 손님 ${v.an}/${MAX_ANGRY} · <kbd>1</kbd>~<kbd>4</kbd> 내 창구 손님에게 (비면 친구 창구) · <kbd>Esc</kbd> 그만하기`; };
  return g;
}

/* ---------- 🎣 낚시 대회 ---------- */
const FC = { on: false, pid: 0, gid: 0, t: 0, me: 0, them: 0, over: false, theirFin: false, wait: 0 };
const FC_LEN = 120;
const fcHud = document.createElement('div');
fcHud.id = 'coopHud'; fcHud.className = 'panel hidden';
document.body.appendChild(fcHud);
function startFishContest(pid, gid) {
  Object.assign(FC, { on: true, pid, gid, t: FC_LEN, me: 0, them: 0, over: false, theirFin: false, wait: 0 });
  fcHud.classList.remove('hidden'); document.body.classList.add('fc'); sfx.fanfare();
  toast(`🎣 ${peerName(pid)}님과 낚시 대회 시작! 2분 동안 선착장 끝에서 많이 낚아요`, 5);
  addLog('', `🎣 ${peerName(pid)}님과 낚시 대회를 시작했어요`, true);
}
function onFishCaught(fish) {
  if (!FC.on || FC.over) return;
  const pts = fish.id === 'boot' ? 0 : fish.coins + 1;
  FC.me += pts;
  netSend({ t: 'coop', to: FC.pid, gid: FC.gid, g: 'fish', step: 'pt', d: FC.me });
  if (pts) toast(`🎣 대회 점수 +${pts}점! (나 ${FC.me} : ${FC.them} ${peerName(FC.pid)})`, 2);
}
function finishContest(why = '') {
  if (!FC.on) return;
  FC.on = false; fcHud.classList.add('hidden'); document.body.classList.remove('fc');
  const name = peerName(FC.pid), score = `나 ${FC.me}점 : ${FC.them}점 ${name}`;
  if (why) { toast(`🎣 ${why} · ${score}`, 4); return; }
  if (FC.me > FC.them) {
    sfx.fanfare(); sparkle(player.x, player.y - 26); addXP(15, '낚시 대회 우승');
    const cups = save.get('fishCups', 0) + 1; save.set('fishCups', cups);
    toast(`🏆 낚시 대회 우승! ${score} (우승 ${cups}번째)`, 5); say(player, '내가 이겼다! 🏆', 3);
  } else if (FC.me < FC.them) { sfx.no(); addXP(5, '낚시 대회'); toast(`🎣 ${name}님이 이겼어요! ${score} · 다음엔 꼭!`, 5); }
  else { sfx.ok(); addXP(8, '낚시 대회'); toast(`🎣 비겼어요! ${score}`, 5); }
  addLog('', `🎣 낚시 대회 끝: ${score}`, true);
}
function updateCoop(dt) {
  if (!FC.on) return;
  if (!ON.peers.has(FC.pid)) { finishContest('친구가 떠나서 대회가 끝났어요'); return; }
  if (!FC.over) {
    FC.t -= dt;
    if (FC.t <= 0) { FC.t = 0; FC.over = true; FC.wait = 0; netSend({ t: 'coop', to: FC.pid, gid: FC.gid, g: 'fish', step: 'fin', d: FC.me }); if (state === 'fish' && F.phase !== 'reel') endFishing(); }
  } else if (FC.theirFin || (FC.wait += dt) > 4) finishContest();
  const s = Math.ceil(FC.t), lead = FC.me > FC.them ? ' 👑' : '';
  fcHud.innerHTML = FC.over ? '🎣 낚시 대회 끝! 점수를 세는 중…' : `🎣 낚시 대회 <b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b> · 나 <b>${FC.me}</b>${lead} : <b>${FC.them}</b>${FC.them > FC.me ? ' 👑' : ''} ${escHtml(peerName(FC.pid))}`;
}
