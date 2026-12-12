/* =========================================================
   🏡 동물 친구 집에서 같이 놀기
   차 마시기 · 간식 · 주사위 말판 놀이 · 옛날이야기 · 노래 — 친구가 진짜로 옆에 같이 앉아서 해요
   (식탁 양쪽 방석에 마주 앉거나, 바닥에 나란히 앉거나, 나란히 서서 노래해요)
   아무 키(📱 화면 버튼)나 누르면 중간에 그만할 수 있어요. 끝까지 하면 호감도가 올라요
   ========================================================= */
const HANG = { on: false, act: null, n: null, name: '', sc: null, t: 0, lines: [], li: 0, me: null, fr: null, back: null, frBack: null, win: false };
const HANG_STORY = {
  모모: ['옛날 옛적에, 생선을 너무 좋아하는 고양이가 살았대.', '그 고양이는 매일 밤 몰래 연못에 갔는데…', '알고 보니 물고기랑 친구가 돼서 같이 놀았던 거래! …바로 나야 😸'],
  콩이: ['내가 처음 떡볶이를 먹은 날 얘기 해 줄까?', '너무 매워서 눈물이 났는데, 그래도 숟가락을 못 놓겠더라~', '그날부터 매운 거 마니아가 됐지! 헤헤 🌶️'],
  보리: ['저기… 별 이야기 들어 볼래?', '밤하늘의 별은 다 누군가의 소원이래.', '그래서 나도 매일 하나씩 빌어… 너랑 계속 친구 하게 해 달라고 ⭐'],
  솜이: ['…특별히 들려줄게. 겨울 왕국 이야기야.', '눈으로 된 성에 새하얀 고양이 공주가 살았는데,', '공주는 차가워 보여도 사실 따뜻한 친구가 갖고 싶었대. …흠, 그냥 이야기야 ❄️'],
  두부: ['우리 할머니가 들려주신 이야기야.', '수박씨를 심으면, 정성만큼 큰 수박이 열린대.', '그래서 나는 매일 밭에 가서 "잘 자라라~" 해 줘 🍉'],
};
// 할 수 있는 놀이: seat = table(식탁에 마주 앉기) · floor(바닥 방석에 나란히) · stand(나란히 서기)
const HANG_ACTS = [
  { id: 'tea', label: '🍵 같이 차 마시기', seat: 'table', dur: 9, xp: 2,
    lines: (nm) => [[0.6, 'me', '후~ 따뜻하다… 🍵'], [2.6, 'fr', pick(['같이 마시니까 더 맛있다!', '이 차는 내가 제일 아끼는 거야~', '향이 참 좋지?'])], [5, 'me', '홀짝… 마음까지 따뜻해져'], [7, 'fr', pick(['다음에도 또 놀러 와 💕', '이렇게 앉아 있으니까 좋다~'])]],
    done: '🍵 따뜻한 차를 나눠 마셨어요' },
  { id: 'snack', label: '🍪 간식 나눠 먹기', seat: 'table', dur: 8, xp: 2, hp: 15,
    lines: (nm) => [[0.6, 'fr', pick(['짠~ 내가 직접 구운 쿠키야!', '내가 아끼는 간식 꺼내 왔어~'])], [2.6, 'me', '와, 맛있겠다! 잘 먹을게 🍪'], [4.8, 'fr', '어때? 맛있지? 헤헤'], [6.6, 'me', '냠냠… 최고야!']],
    done: '🍪 간식을 나눠 먹었어요 · 💪 체력 +15' },
  { id: 'game', label: '🎲 주사위 말판 놀이', seat: 'table', dur: 999, xp: 3, board: true, lines: () => [], // 직접 주사위를 굴려요 (아래 boardGame)
    done: () => (HANG.win ? '🎲 말판 놀이에서 이겼어요!' : '🎲 아깝게 졌어요. 그래도 재밌었어요!') },
  { id: 'story', label: '📖 옛날이야기 듣기', seat: 'floor', dur: 11, xp: 2,
    lines: (nm) => { const s = HANG_STORY[nm] || HANG_STORY.모모; return [[0.6, 'fr', s[0]], [3.8, 'fr', s[1]], [7, 'fr', s[2]], [9.6, 'me', '우와… 재밌다! 👏']]; },
    done: '📖 재미있는 이야기를 들었어요' },
  { id: 'sing', label: '🎵 같이 노래 부르기', seat: 'stand', dur: 8, xp: 2, song: true,
    lines: (nm) => [[0.4, 'fr', '하나, 둘, 셋~ 🎵'], [2.2, 'me', '♪ 랄랄라~'], [4.2, 'fr', '♪ 룰루~ 랄라~'], [6.4, 'me', '우리 화음 완벽했어! 🎶']],
    done: '🎵 신나게 노래를 불렀어요' },
];
// 친구 집 식탁: 방 가운데에서 (-0.5, 1.6)
const hangSeats = (sc, seat) => {
  const tb = roomPos(sc, -0.5, 1.6);
  if (seat === 'table') return { me: { x: tb.x - 24, y: tb.y + 1, dir: 3 }, fr: { x: tb.x + 24, y: tb.y + 1, dir: 2 }, tb };
  if (seat === 'floor') { const p = roomPos(sc, 1.6, 3.4); return { me: { x: p.x - 11, y: p.y, dir: 0 }, fr: { x: p.x + 11, y: p.y, dir: 0 }, tb }; }
  const p = roomPos(sc, 1.6, 3.2); return { me: { x: p.x - 12, y: p.y, dir: 0 }, fr: { x: p.x + 12, y: p.y, dir: 0 }, tb };
};
const hangDone = (name, id) => S.visited[`${name}_${id}`] === dayKey();
function openHangout(name) {
  const n = npcByName(name);
  if (!n || n.sc !== SC) return;
  sfx.ok();
  openMenu({
    title: `🏡 ${name}와(과) 같이 놀기`,
    desc: () => '뭐 하고 놀까? 친구가 옆에 앉아서 같이 해요.<br>끝까지 하면 친해져요 (놀이마다 하루 한 번)',
    items: () => [
      ...HANG_ACTS.map((a) => ({ label: a.label, right: hangDone(name, a.id) ? '✅ 오늘 했어요' : '', act: () => { setTimeout(() => startHangout(name, a), 0); return false; } })),
      { label: '그만두기', act: () => false },
    ],
  });
}
function startHangout(name, a) {
  const n = npcByName(name);
  if (!n || n.sc !== SC || state !== 'play') return;
  if (riding) riding = false;
  const st = hangSeats(SC, a.seat);
  Object.assign(HANG, { on: true, act: a, n, name, sc: SC, t: 0, li: 0, me: st.me, fr: st.fr, tb: st.tb, back: { x: player.x, y: player.y }, frBack: { x: n.x, y: n.y }, win: false, noteT: 0 });
  HANG.lines = a.lines(name);
  state = 'busy'; fadeDir = 1;
  fadeFn = () => {
    player.hide = true; player.x = st.me.x; player.y = st.me.y; player.dir = st.me.dir; // 앉은 자리를 친구에게도 알려요
    n.hide = true; n.x = st.fr.x; n.y = st.fr.y; n.dir = st.fr.dir; n.step = 0;
    fadeDir = -1; state = 'hangout';
    if (a.board) { startMini(boardGame(name)); return; } // 식탁에 마주 앉은 채로 말판 창이 열려요
    $('prompt').innerHTML = `${a.label} · 아무 키나 누르면 그만해요`; $('prompt').classList.remove('hidden');
  };
}
function endHangout(early) {
  if (!HANG.on) return;
  const { n, name, act: a } = HANG;
  HANG.on = false; state = 'play'; player.hide = false; $('prompt').classList.add('hidden');
  player.x = HANG.back.x; player.y = HANG.back.y; player.dir = 1;
  if (n) { n.hide = false; n.x = HANG.frBack.x; n.y = HANG.frBack.y; }
  if (early) { if (n) say(n, '벌써 가? 다음에 또 하자~', 2.2, name); return; }
  const key = `${name}_${a.id}`, first = S.visited[key] !== dayKey();
  S.visited[key] = dayKey();
  if (a.hp) gainHP(a.hp, a.label.slice(0, 2));
  if (first) { if (n) addFriendship(n, 2); addXP(a.xp, a.label.slice(2).trim()); }
  daily('hangout'); if (a.board && HANG.win) daily('boardwin');
  persist(); sfx.fanfare();
  toast(`${typeof a.done === 'function' ? a.done() : a.done}${first ? ` · 💗 ${name}와(과) 더 친해졌어요` : ''}`, 3);
  if (a.board) { // 이기면 내가 신나서 한마디 · 지면 친구가 신나서 한마디
    if (HANG.win) { say(player, HANG.joy || pick(BOARD_JOY), 3); if (n) setTimeout(() => say(n, pick(['으~ 다음엔 안 져!', '와, 너 진짜 잘한다!', '한 판 더 하자! 복수할 거야 😤']), 2.6, name), 1600); }
    else if (n) { say(n, pick(['내가 이겼다~ 다음엔 봐줄게 😝', '헤헤, 주사위가 내 편이었어!']), 3, name); setTimeout(() => say(player, '다음엔 꼭 이길 거야! 😆', 2.4), 1600); }
  }
}
const BOARD_JOY = ['야호~! 내가 이겼다! 🎉', '주사위 신이 내 편이었어! 😆', '헤헤, 오늘 운이 최고야! ✨', '이겼다 이겼다~ 너무 신나! 💃'];

/* ---------- 🎲 주사위 말판 놀이 (미니게임 창) ----------
   출발 → 🏁 도착(12칸). 친구와 번갈아 주사위를 굴려요. 먼저 도착하면 이겨요
   ⭐ 한 번 더 · 🍯 두 칸 앞으로 · 💤 한 번 쉬기 · 🌀 상대와 자리 바꾸기 */
const BOARD_GOAL = 12;
const BOARD_CELLS = { 2: 'star', 4: 'honey', 6: 'sleep', 8: 'swap', 10: 'honey', 11: 'sleep' };
const BOARD_ICON = { star: '⭐', honey: '🍯', sleep: '💤', swap: '🌀' };
const boardXY = (i) => (i <= 6 ? [80 + i * 80, 150] : [560 - (i - 7) * 80, 290]); // 위 줄 → 오른쪽 끝에서 내려와 아래 줄
// o (🌐 온라인 친구와 할 때): { peer, first(0 나 · 1 친구), queue(친구가 굴린 눈), onRoll(v), end(win, early) }
function boardGame(name, o = {}) {
  const n = o.peer ? null : npcByName(name), who = ['나', name];
  const frLook = o.peer ? o.peer.look : n.look, frEq = o.peer ? o.peer.eq : FRIEND_INFO[name] ? npcEq(n) : {};
  const tokens = [look, frLook].map((lk, k) => { const [cv2, g2] = makeCanvas(40, 44); drawCritter(g2, 20, 42, lk, 0, 0, 0, k ? frEq : S.equipped); return cv2; });
  const first = o.first || 0, queue = o.queue || [];
  const g = { title: `🎲 ${name}${o.peer ? '님' : '와(과)'}${o.peer ? '과 ' : ' '}주사위 말판 놀이`, noGeneric: true, pos: [0, 0], turn: first, skip: [false, false], phase: 'wait', wt: 0, t: 0, dice: 1, final: 1, rollT: 0, left: 0, moveT: 0, extra: false, hop: [0, 0], msg: first ? `${name}${o.peer ? '님' : ''}이 먼저 굴려요…` : '내가 먼저! 주사위를 굴려요 🎲', result: null };
  const win = (k) => {
    if (o.end) {
      const joy = pick(BOARD_JOY); sfx.fanfare();
      g.result = k === 0 ? { title: '🎉 내가 이겼다!', text: `"${joy}"`, give: () => setTimeout(() => o.end(true, false, joy), 0) }
        : { title: `${name}님 승리!`, text: '아깝다! 다음엔 꼭 이길 거야 😆', give: () => setTimeout(() => o.end(false, false), 0) };
      return;
    }
    HANG.win = k === 0; HANG.joy = pick(BOARD_JOY); sfx.fanfare();
    g.result = k === 0
      ? { title: '🎉 내가 이겼다!', text: `"${HANG.joy}"`, give: () => setTimeout(() => endHangout(false), 0) }
      : { title: `${name} 승리!`, text: `${name}: "헤헤, 재밌었다! 다음에 또 하자~"`, give: () => setTimeout(() => endHangout(false), 0) };
  };
  g.finish = () => { g.result = { title: '그만할까?', text: '다음에 마저 하자~', give: () => setTimeout(() => (o.end ? o.end(false, true) : endHangout(true)), 0) }; };
  g.partnerQuit = () => { if (g.result) return; g.result = { title: `${name}님이 그만뒀어요`, text: '다음에 마저 하자~', give: () => setTimeout(() => o.end(false, true, '', true), 0) }; };
  const roll = (v) => { g.phase = 'roll'; g.rollT = 0.8; g.final = v || 1 + Math.floor(Math.random() * 6); beep(600, 0.08, 'square', 0.03); };
  const nextTurn = () => {
    g.phase = 'wait'; g.wt = 0;
    if (g.extra) { g.extra = false; g.msg = `⭐ ${who[g.turn]} 한 번 더!`; return; }
    g.turn = 1 - g.turn;
    if (g.skip[g.turn]) { g.skip[g.turn] = false; g.msg = `💤 ${who[g.turn]}은(는) 쿨쿨… 이번 차례는 쉬어요`; g.turn = 1 - g.turn; return; }
    g.msg = g.turn === 0 ? '내 차례! 주사위를 굴려요 🎲' : `${name}${o.peer ? '님' : ''}의 차례…`;
  };
  const land = () => {
    const k = g.turn;
    if (g.pos[k] >= BOARD_GOAL) { g.pos[k] = BOARD_GOAL; win(k); return; }
    const cell = BOARD_CELLS[g.pos[k]];
    if (cell === 'star') { g.extra = true; g.msg = `⭐ ${who[k]} 한 번 더 굴려요!`; sfx.ding(); }
    else if (cell === 'honey') { g.pos[k] = Math.min(BOARD_GOAL, g.pos[k] + 2); g.hop[k] = 0.3; g.msg = `🍯 꿀 냠냠! ${who[k]} 두 칸 앞으로~`; sfx.ding(); if (g.pos[k] >= BOARD_GOAL) { win(k); return; } }
    else if (cell === 'sleep') { g.skip[k] = true; g.msg = `💤 ${who[k]} 졸려서 한 번 쉬어요`; beep(220, 0.3, 'sine', 0.04); }
    else if (cell === 'swap') { if (g.pos[0] !== g.pos[1]) { g.pos = [g.pos[1], g.pos[0]]; g.hop = [0.3, 0.3]; g.msg = '🌀 빙글빙글~ 둘이 자리를 바꿔요!'; } else g.msg = '🌀 빙글… 같은 칸이라 그대로!'; beep(500, 0.3, 'triangle', 0.04); }
    else g.msg = k === 0 ? `${g.final} 칸 이동!` : `${name}이(가) ${g.final} 칸 이동!`;
    g.phase = 'after'; g.wt = 0;
  };
  g.key = (code) => { if (g.phase === 'wait' && g.turn === 0 && ['Space', 'Enter', 'KeyE'].includes(code)) { roll(); if (o.onRoll) o.onRoll(g.final); } };
  g.update = (dt) => {
    g.t += dt; g.hop = g.hop.map((h) => Math.max(0, h - dt));
    if (g.phase === 'wait' && g.turn === 1) { if (o.peer) { if (queue.length) roll(queue.shift()); } else if ((g.wt += dt) > 1) roll(); } // 🌐 친구가 굴린 눈이 오면 굴려요
    else if (g.phase === 'roll') { g.rollT -= dt; if (Math.floor(g.rollT * 14) !== Math.floor((g.rollT + dt) * 14)) g.dice = 1 + Math.floor(Math.random() * 6); if (g.rollT <= 0) { g.dice = g.final; g.left = g.final; g.phase = 'move'; g.moveT = 0.35; beep(900, 0.1, 'triangle', 0.04); } }
    else if (g.phase === 'move' && (g.moveT -= dt) <= 0) {
      if (g.left > 0 && g.pos[g.turn] < BOARD_GOAL) { g.pos[g.turn]++; g.left--; g.hop[g.turn] = 0.2; beep(500 + g.pos[g.turn] * 40, 0.06, 'square', 0.025); }
      g.moveT = 0.26;
      if (g.left === 0 || g.pos[g.turn] >= BOARD_GOAL) land();
    } else if (g.phase === 'after' && (g.wt += dt) > 1) nextTurn();
  };
  g.draw = (c) => {
    c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#c98a52'; c.fillRect(0, 0, 640, 400); c.fillStyle = '#b5762f'; for (let y = 0; y < 400; y += 40) c.fillRect(0, y, 640, 2); // 나무 식탁
    c.fillStyle = '#4a7a3a'; c.fillRect(30, 90, 580, 270); c.fillStyle = '#7fcf6b'; c.fillRect(36, 96, 568, 258); // 말판
    c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.beginPath(); // 길
    for (let i = 0; i <= BOARD_GOAL; i++) { const [x, y] = boardXY(i); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    for (let i = 0; i <= BOARD_GOAL; i++) {
      const [x, y] = boardXY(i), cell = BOARD_CELLS[i];
      c.fillStyle = '#5b2e14'; c.fillRect(x - 30, y - 30, 60, 60);
      c.fillStyle = i === 0 ? '#ffd6e2' : i === BOARD_GOAL ? '#ffd166' : cell ? '#fff4c2' : '#ffffff'; c.fillRect(x - 27, y - 27, 54, 54);
      c.font = '26px sans-serif';
      if (i === BOARD_GOAL) c.fillText('🏁', x, y); else if (cell) c.fillText(BOARD_ICON[cell], x, y);
      else { c.fillStyle = '#c8a888'; c.font = '14px Galmuri11, monospace'; c.fillText(i === 0 ? '출발' : String(i), x, y); }
    }
    // 말 (나는 왼쪽 · 친구는 오른쪽에 살짝 비켜 서요)
    for (const k of [0, 1]) {
      const [x, y] = boardXY(g.pos[k]), same = g.pos[0] === g.pos[1], ox = same ? (k ? 14 : -14) : 0, up = g.hop[k] > 0 ? 8 : 0;
      if (g.turn === k && !g.result) { c.fillStyle = k ? 'rgba(90,140,220,.35)' : 'rgba(255,107,154,.35)'; c.beginPath(); c.ellipse(x + ox, y + 22, 22, 7, 0, 0, Math.PI * 2); c.fill(); }
      c.drawImage(tokens[k], Math.round(x + ox - 30), Math.round(y - 56 - up), 60, 66);
    }
    // 주사위
    const dx = 320, dy = 222, shake = g.phase === 'roll' ? Math.sin(g.t * 50) * 4 : 0;
    c.fillStyle = '#5b2e14'; c.fillRect(dx - 30 + shake, dy - 30, 60, 60); c.fillStyle = '#ffffff'; c.fillRect(dx - 26 + shake, dy - 26, 52, 52);
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[g.dice];
    c.fillStyle = g.dice === 1 ? '#e0435a' : '#2b1a12'; for (const [a, b] of P) c.fillRect(dx + shake + a * 14 - 5, dy + b * 14 - 5, 10, 10);
    // 위쪽 안내
    c.fillStyle = '#4a2a14'; c.font = 'bold 18px Galmuri11, monospace'; c.fillText(g.msg, 320, 45);
    c.font = '14px Galmuri11, monospace'; c.fillStyle = '#ffe9c9';
    c.fillText(`⭐ 한 번 더 · 🍯 두 칸 앞으로 · 💤 한 번 쉬기 · 🌀 자리 바꾸기`, 320, 382);
  };
  g.info = () => (g.turn === 0 && g.phase === 'wait' ? '내 차례! <kbd>Space</kbd> 또는 <kbd>E</kbd> 로 주사위 굴리기 · <kbd>Esc</kbd> 그만하기' : `${g.turn === 0 ? '나' : name}의 차례 · 먼저 🏁 에 도착하면 이겨요 · <kbd>Esc</kbd> 그만하기`);
  return g;
}
function hangKey(code) { if (HANG.t > 0.8 || code === 'Escape') endHangout(true); }
function updateHangout(dt) {
  if (state !== 'hangout' || !HANG.on) return;
  if (SC !== HANG.sc) { endHangout(true); return; }
  HANG.t += dt;
  while (HANG.li < HANG.lines.length && HANG.t >= HANG.lines[HANG.li][0]) {
    const [, who, text] = HANG.lines[HANG.li++];
    if (who === 'me') say(player, text, 2.4); else say(HANG.n, text, 2.6, HANG.name);
  }
  if (HANG.act.song && (HANG.noteT -= dt) <= 0) { HANG.noteT = 0.32; beep(pick([523, 587, 659, 784, 880]), 0.25, 'triangle', 0.04); }
  if (HANG.t >= HANG.act.dur) endHangout(false);
}

/* ---------- 그리기: 앉은 모습 · 식탁 위 소품 ---------- */
// 방석에 앉은 모습 (다리는 방석에 가려지고 몸이 살짝 내려가요)
function drawSitter(g, x, y, lk, dir, eq, cushion) {
  x = q(x); y = q(y);
  disc('#8a4a5a', x, y - 1, 7, g, 0.45); disc(cushion, x, y - 2, 6, g, 0.42); px('#ffffff', x - 3, y - 4, 2, 1, g); // 방석
  const br = Math.sin(elapsed * 1.8 + x * 0.1) > 0 ? 0 : 1; // 숨 쉬듯 살짝
  g.save(); g.beginPath(); g.rect(x - 24, y - 70, 48, 66); g.clip();
  drawCritter(g, x, y + 3 + br * 0.5, lk, dir, 0, elapsed, eq);
  g.restore();
}
// 나란히 서서 노래: 박자에 맞춰 통통
function drawSinger(g, x, y, lk, dir, eq, ph) {
  const hop = Math.sin(elapsed * 7 + ph) > 0.3 ? 1 : 0;
  drawCritter(g, q(x), q(y) - hop, lk, dir, hop ? 1 : 3, elapsed, eq);
  const k = (elapsed * 0.9 + ph * 0.3) % 1; g.globalAlpha = 1 - k; g.fillStyle = ph ? '#ff6b9a' : '#7a5ad6'; g.font = '8px Galmuri11, monospace'; g.textAlign = 'center';
  g.fillText(ph ? '♫' : '♪', q(x) + (ph ? 8 : -8) + Math.sin(k * 6) * 2, q(y) - 34 - k * 14); g.globalAlpha = 1;
}
// 식탁 위: 찻잔 · 쿠키 · 보드게임 (마시는 동안 찻잔을 들어 올려요)
function drawTableProps(g, id = HANG.act.id, tb = HANG.tb, t = HANG.t) {
  const tx = q(tb.x), ty = q(tb.y) - 14;
  if (id === 'tea') {
    for (const [s, sipAt] of [[-1, 4.6], [1, 2.2]]) {
      const sip = t > sipAt && t < sipAt + 1.4, cx = sip ? tx + s * 17 : tx + s * 7, cy = sip ? ty - 6 : ty;
      const mug = s < 0 ? ['#ff8fb1', '#c95a7a'] : ['#8fb8ff', '#4a6fb0']; // 내 컵 · 친구 컵
      px(mug[1], cx - 3, cy - 3, 7, 6, g); px(mug[0], cx - 2, cy - 2, 5, 4, g); px('#8a5a3c', cx - 2, cy - 2, 5, 1, g); px(mug[1], cx + (s < 0 ? 4 : -4), cy - 1, 1, 2, g);
      if (!sip) { const k = (elapsed * 0.8 + s) % 1; g.globalAlpha = 0.6 * (1 - k); px('#ffffff', cx + Math.round(Math.sin(k * 6 + s)), cy - 4 - k * 6, 1, 2, g); g.globalAlpha = 1; }
    }
    disc('#c98a52', tx, ty - 1, 3.4, g, 0.8); disc('#ffd166', tx, ty - 1, 2.6, g, 0.75); px('#c98a52', tx - 1, ty - 5, 2, 1, g); px('#c98a52', tx + 3, ty - 2, 2, 1, g); // 찻주전자
  } else if (id === 'snack') {
    disc('#d8c8b0', tx, ty, 7, g, 0.45); disc('#ffffff', tx, ty - 1, 6, g, 0.42); // 접시
    const left = Math.max(0, 5 - Math.floor(t / 1.4)); // 하나씩 줄어들어요
    for (let i = 0; i < left; i++) { const cx = tx - 4 + (i % 3) * 4, cy = ty - 2 + Math.floor(i / 3) * 2; disc('#c98a52', cx, cy, 1.6, g); px('#5b2e14', cx, cy - 1, 1, 1, g); }
  } else if (id === 'game') {
    px('#5b8f4a', tx - 9, ty - 4, 18, 8, g); px('#7fcf6b', tx - 8, ty - 3, 16, 6, g);
    for (let i = 0; i < 4; i++) px(i % 2 ? '#ffd166' : '#ffffff', tx - 7 + i * 4, ty - 1, 2, 2, g); // 칸
    const step = Math.floor(t / 1.2);
    px('#ff6b9a', tx - 7 + (step % 4) * 4, ty - 3, 2, 3, g); px('#5d8fd6', tx - 7 + ((step + 2) % 4) * 4, ty, 2, 3, g); // 말
    const roll = Math.floor(elapsed * 10) % 6; px('#ffffff', tx + 10, ty - 1, 3, 3, g); px('#2b1a12', tx + 11, ty, 1, 1, g); if (roll > 2) px('#2b1a12', tx + 10, ty - 1, 1, 1, g); // 주사위
  }
}
drawHooks.push((list) => {
  if (!HANG.on || !['hangout', 'mini'].includes(state) || SC !== HANG.sc) return;
  const a = HANG.act, n = HANG.n, nEq = FRIEND_INFO[n.name] ? npcEq(n) : {};
  const accent = FRIEND_ROOMS[HANG.name] ? FRIEND_ROOMS[HANG.name].accent : '#ff8fb1';
  if (a.seat === 'stand') {
    list.push({ y: HANG.me.y, draw: (g) => drawSinger(g, HANG.me.x, HANG.me.y, look, 0, S.equipped, 0) });
    list.push({ y: HANG.fr.y, draw: (g) => drawSinger(g, HANG.fr.x, HANG.fr.y, n.look, 0, nEq, 1) });
    return;
  }
  list.push({ y: HANG.me.y, draw: (g) => drawSitter(g, HANG.me.x, HANG.me.y, look, HANG.me.dir, S.equipped, '#ffd6e2') });
  list.push({ y: HANG.fr.y, draw: (g) => drawSitter(g, HANG.fr.x, HANG.fr.y, n.look, HANG.fr.dir, nEq, accent) });
  if (a.seat === 'table') list.push({ y: HANG.tb.y + 2, draw: (g) => drawTableProps(g) });
});
