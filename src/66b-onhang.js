/* =========================================================
   🌐 온라인 친구와 집에서 같이 놀기
   🍵 차 마시기 · 🍪 간식 나눠 먹기 · 🎲 주사위 말판 놀이 · 🎵 노래 부르기
   - 친구 집에 놀러 가서(또는 친구가 내 집에 놀러 오면) 방 가운데 탁자 앞에서 E → 놀이 고르기
   - 신청한 사람은 식탁 왼쪽, 받은 사람은 오른쪽에 앉아요 (노래는 나란히 서요)
   - 말판 놀이는 각자 자기 차례에 주사위를 굴리고, 굴린 눈을 친구에게 보내 두 화면이 같이 움직여요
   - 아무 키나 누르면 그만해요. 끝까지 하면 놀이마다 하루 한 번 XP 를 받아요
   ========================================================= */
// 대사: [시간, 누가(0 신청한 사람 · 1 받은 사람), 할 말 (여러 개면 두 화면이 같은 걸 골라요)]
const OH_ACTS = {
  tea: { label: '🍵 같이 차 마시기', seat: 'table', dur: 9, xp: 2, done: '🍵 따뜻한 차를 나눠 마셨어요',
    lines: [[0.6, 0, ['후~ 따뜻하다… 🍵', '이 차 향 좀 맡아 봐~']], [2.6, 1, ['같이 마시니까 더 맛있다!', '음~ 향이 참 좋다!']], [5, 0, ['홀짝… 마음까지 따뜻해져', '이렇게 앉아 있으니까 좋다~']], [7, 1, ['다음에도 또 같이 마시자 💕', '최고의 티타임이야 ☕']]] },
  snack: { label: '🍪 간식 나눠 먹기', seat: 'table', dur: 8, xp: 2, hp: 15, done: '🍪 간식을 나눠 먹었어요 · 💪 체력 +15',
    lines: [[0.6, 0, ['짠~ 쿠키 꺼내 왔어!', '내가 아끼는 간식이야~']], [2.6, 1, ['와, 맛있겠다! 잘 먹을게 🍪', '우와! 하나만 먹어도 돼?']], [4.8, 0, ['어때? 맛있지? 헤헤', '많이 먹어~']], [6.6, 1, ['냠냠… 최고야!', '바삭바삭 너무 맛있어 😋']]] },
  board: { label: '🎲 주사위 말판 놀이', seat: 'table', board: true, xp: 3, done: '🎲 말판 놀이를 했어요', lines: [] },
  sing: { label: '🎵 같이 노래 부르기', seat: 'stand', dur: 8, xp: 2, song: true, done: '🎵 신나게 노래를 불렀어요',
    lines: [[0.4, 0, ['하나, 둘, 셋~ 🎵']], [2.2, 1, ['♪ 랄랄라~']], [4.2, 0, ['♪ 룰루~ 랄라~']], [6.4, 1, ['우리 화음 완벽했어! 🎶', '한 곡 더 부르고 싶다~ 🎤']]] },
};
const OH_IDS = Object.keys(OH_ACTS);
Object.assign(ACT_ICON, { tea: '🍵', snack: '🍪', board: '🎲', sing: '🎵' });
Object.assign(ACT_NAME, { tea: '차 마시는 중', snack: '간식 먹는 중', board: '말판 놀이 중', sing: '노래 부르는 중' });
POSE_ACTS.push(...OH_IDS); // 앉은 모습 · 노래하는 모습으로 따로 그려요

// 집 안 자리: 방 가운데 식탁 (양쪽 방석) · 노래는 그 앞에 나란히
function ohSpots(sc, seat) {
  const tb = roomPos(sc, 0, 0.9);
  if (seat === 'table') return { tb, at: [{ x: tb.x - 24, y: tb.y + 1, dir: 3 }, { x: tb.x + 24, y: tb.y + 1, dir: 2 }] };
  const p = roomPos(sc, 0, 2.6); return { tb, at: [{ x: p.x - 20, y: p.y, dir: 0 }, { x: p.x + 20, y: p.y, dir: 0 }] };
}
const OH = { on: false, a: '', gid: 0, peerId: 0, role: 0, t: 0, li: 0, lines: [], back: null, noteT: 0, sc: null, rolls: [], miss: 0, win: false, out: null, inc: null };
let ohSeq = 1;
const ohDone = (a) => S.visited[`on_${a}`] === dayKey();
const ohCanStart = () => ['play', 'chat'].includes(state) && SC.id === 'home' && SC.hasTable; // 탁자가 있는 1층에서

/* ---------- 신청하기 ---------- */
// list: 같은 방에 있는 친구들 (여럿이면 누구와 놀지 먼저 골라요)
function openOnHangMenu(list) {
  sfx.ok();
  if (list.length > 1) {
    openMenu({ title: '🍵 누구와 놀까요?', items: () => [...list.filter((q) => ON.peers.has(q.id)).map((q) => ({ label: `${escHtml(q.name)}님`, act: () => { setTimeout(() => openOnHangMenu([q]), 0); return false; } })), { label: '그만두기', act: () => false }] });
    return;
  }
  const p = list[0];
  openMenu({
    title: `🍵 ${escHtml(p.name)}님과 탁자에서 놀기`,
    desc: () => '뭐 하고 놀까? 친구가 받으면 식탁에 마주 앉아요.<br>끝까지 하면 ⭐ XP (놀이마다 하루 한 번)',
    items: () => [
      ...OH_IDS.map((a) => ({ label: OH_ACTS[a].label, right: ohDone(a) ? '✅ 오늘 했어요' : '', act: () => { ohAsk(p, a); return false; } })),
      { label: '그만두기', act: () => false },
    ],
  });
}
function ohAsk(p, a) {
  if (!ON.connected || !ON.peers.has(p.id)) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (OH.on || OH.out) { toast('🏡 이미 친구에게 신청했어요. 잠깐 기다려 봐요'); return; }
  if (!SC.hasTable || !peerVisible(p)) { sfx.no(); toast('🍵 친구와 같은 방의 탁자에서 할 수 있어요'); return; }
  const gid = ohSeq++ * 1000 + Math.floor(Math.random() * 1000);
  OH.out = { gid, to: p.id, a, timer: setTimeout(() => { if (OH.out && OH.out.gid === gid) { OH.out = null; toast(`🏡 ${p.name}님이 대답이 없어요`, 2.5); } }, 20000) };
  netSend({ t: 'hang', to: p.id, gid, step: 'ask', a });
  say(player, `${OH_ACTS[a].label.split(' ')[0]} 같이 할래?`, 2.4);
  toast(`🏡 ${p.name}님에게 "${OH_ACTS[a].label}"를 신청했어요`, 2.6);
}
function ohClearOut() { if (OH.out) clearTimeout(OH.out.timer); OH.out = null; }

/* ---------- 시작 · 끝 ---------- */
function ohStart(gid, peerId, a, role) {
  ohClearOut(); OH.inc = null;
  const p = ON.peers.get(peerId), A = OH_ACTS[a];
  if (!p || !A || !ohCanStart()) { netSend({ t: 'hang', to: peerId, gid, step: 'quit' }); return; }
  if (state === 'chat') closeChat();
  if (menu) closeMenu();
  if (riding) riding = false;
  const spot = ohSpots(SC, A.seat).at[role];
  Object.assign(OH, { on: true, a, gid, peerId, role, t: 0, li: 0, noteT: 0, sc: SC, rolls: [], miss: 0, win: false, back: { x: player.x, y: player.y },
    lines: A.lines.map(([t, who, opts]) => [t, who, opts[gid % opts.length]]) });
  state = 'busy'; fadeDir = 1; sfx.ding();
  fadeFn = () => {
    fadeDir = -1;
    if (!OH.on || OH.gid !== gid) return; // 화면이 어두워지는 사이에 친구가 그만뒀어요
    player.hide = true; player.x = spot.x; player.y = spot.y; player.dir = spot.dir;
    if (A.board) {
      startMini(boardGame(p.name, { peer: p, first: role, queue: OH.rolls,
        onRoll: (v) => netSend({ t: 'hang', to: peerId, gid, step: 'roll', v }),
        end: (win, early, joy, theyQuit) => { OH.win = win; OH.joy = joy; ohEnd(early, theyQuit ? '' : undefined, theyQuit); } }));
      return;
    }
    state = 'onhang';
    $('prompt').innerHTML = `${A.label} · ${escHtml(p.name)}님과 함께 · 아무 키나 누르면 그만해요`; $('prompt').classList.remove('hidden');
  };
}
// early: 중간에 그만뒀어요 · why: 화면에 띄울 말 (없으면 친구에게 그만둔다고 알려요) · quiet: 친구가 먼저 그만뒀어요
function ohEnd(early, why, quiet) {
  if (!OH.on) return;
  const A = OH_ACTS[OH.a], p = ON.peers.get(OH.peerId), name = p ? p.name : '친구';
  OH.on = false;
  if (state === 'mini') endMini();
  state = 'play'; player.hide = false; $('prompt').classList.add('hidden');
  if (OH.back) { player.x = OH.back.x; player.y = OH.back.y; } player.dir = 0;
  if (early) {
    if (why === undefined && !quiet) netSend({ t: 'hang', to: OH.peerId, gid: OH.gid, step: 'quit' });
    if (why) toast(why, 2.6);
    if (why === undefined && !quiet) say(player, '다음에 또 하자~ 👋', 2);
    return;
  }
  const key = `on_${OH.a}`, first = S.visited[key] !== dayKey();
  S.visited[key] = dayKey();
  if (A.hp) gainHP(A.hp, A.label.slice(0, 2));
  if (first) addXP(A.xp, A.label.slice(2).trim());
  daily('hangout'); if (A.board && OH.win) daily('boardwin');
  persist(); sfx.fanfare();
  const done = A.board ? (OH.win ? '🎲 말판 놀이에서 이겼어요!' : '🎲 아깝게 졌어요. 그래도 재밌었어요!') : A.done;
  toast(`${done} · 🌐 ${name}님과 함께`, 3);
  addLog('', `🏡 ${name}님과 ${A.label.slice(2).trim()}`, true);
  if (A.board) say(player, OH.win ? OH.joy || pick(BOARD_JOY) : '다음엔 꼭 이길 거야! 😆', 3);
}
function ohKey(code) { if (OH.t > 0.8 || code === 'Escape') ohEnd(true); }

function updateOnHang(dt) {
  if (!OH.on) return;
  const p = ON.peers.get(OH.peerId);
  if (!p) { if (state === 'mini' && mini && mini.partnerQuit) mini.partnerQuit(); else ohEnd(true, '🏡 친구가 떠났어요'); return; }
  if (SC !== OH.sc) { ohEnd(true); return; }
  // 친구가 말없이 그만뒀으면 (연결이 잠깐 끊겼을 때 등) 나도 그만해요
  if (state === 'onhang' || state === 'mini') {
    OH.miss = p.act === OH.a ? 0 : OH.miss + dt;
    if (OH.miss > 4) { if (state === 'mini' && mini && mini.partnerQuit) mini.partnerQuit(); else ohEnd(true, `🏡 ${p.name}님이 그만뒀어요`); return; }
  }
  if (state !== 'onhang') return;
  OH.t += dt;
  while (OH.li < OH.lines.length && OH.t >= OH.lines[OH.li][0]) {
    const [, who, text] = OH.lines[OH.li++];
    if (who === OH.role) say(player, text, 2.4); else if (!p.hidden) say(p, escHtml(text), 2.6, escHtml(p.name));
  }
  const A = OH_ACTS[OH.a];
  if (A.song && (OH.noteT -= dt) <= 0) { OH.noteT = 0.32; beep(pick([523, 587, 659, 784, 880]), 0.25, 'triangle', 0.04); }
  if (OH.t >= A.dur) ohEnd(false);
}
// 지금 하는 놀이를 친구들에게 알려요 (친구 화면에서도 앉아 있는 모습으로 보여요)
const _ohMyAct = myAct;
myAct = function () { return OH.on && ['onhang', 'mini', 'busy'].includes(state) ? OH.a : _ohMyAct(); };

/* ---------- 서버에서 온 메시지 ---------- */
ONPLAY.hang = (m) => {
  const p = ON.peers.get(m.from);
  if (m.step === 'ask') {
    if (!p || !OH_ACTS[m.a]) return;
    if (OH.out && OH.out.to === m.from) { // 서로 동시에 신청: 번호가 작은 쪽 신청으로 해요
      if (m.gid < OH.out.gid) { netSend({ t: 'hang', to: m.from, gid: m.gid, step: 'ok' }); ohStart(m.gid, m.from, m.a, 1); }
      return;
    }
    if (OH.on || OH.out || OH.inc || !ohCanStart() || !peerVisible(p)) {
      netSend({ t: 'hang', to: m.from, gid: m.gid, step: 'busy' });
      toast(`🏡 ${p.name}님이 "${OH_ACTS[m.a].label}"를 하자고 했어요. 탁자가 있는 방에서 하던 걸 마치고 다시 신청해 봐요`, 3.2);
      return;
    }
    OH.inc = { gid: m.gid, from: m.from, a: m.a };
    sfx.ding(); if (state === 'chat') closeChat();
    const A = OH_ACTS[m.a];
    openMenu({
      title: `🏡 ${escHtml(p.name)}님이 같이 놀재요!`, desc: () => `<b>${A.label}</b><br>받으면 ${A.seat === 'stand' ? '나란히 서서 노래해요' : '식탁에 마주 앉아요'}`,
      items: () => [
        { label: '👍 좋아! 하자', act: () => { const g = OH.inc; if (!g) return false; OH.inc = null; netSend({ t: 'hang', to: g.from, gid: g.gid, step: 'ok' }); setTimeout(() => ohStart(g.gid, g.from, g.a, 1), 0); return false; } },
        { label: '다음에 할래요', act: () => { netSend({ t: 'hang', to: m.from, gid: m.gid, step: 'no' }); OH.inc = null; return false; } },
      ],
      onClose: () => { if (OH.inc && OH.inc.gid === m.gid) { netSend({ t: 'hang', to: m.from, gid: m.gid, step: 'no' }); OH.inc = null; } },
    });
    setTimeout(() => { if (OH.inc && OH.inc.gid === m.gid) { OH.inc = null; if (menu && menu.title.includes('같이 놀재요')) closeMenu(); } }, 20000);
  } else if (m.step === 'ok') {
    if (OH.out && OH.out.to === m.from && OH.out.gid === m.gid) ohStart(m.gid, m.from, OH.out.a, 0);
  } else if (m.step === 'no' || m.step === 'busy') {
    if (OH.out && OH.out.to === m.from) { ohClearOut(); sfx.no(); toast(m.step === 'busy' ? `🏡 ${peerName(m.from)}님은 지금 다른 걸 하는 중이에요` : `🏡 ${peerName(m.from)}님은 다음에 한대요`, 2.8); }
  } else if (m.step === 'roll') {
    if (OH.on && OH.peerId === m.from && OH.gid === m.gid && m.v >= 1 && m.v <= 6) OH.rolls.push(m.v);
  } else if (m.step === 'quit') {
    if (OH.inc && OH.inc.from === m.from) { OH.inc = null; if (menu && menu.title.includes('같이 놀재요')) closeMenu(); }
    if (!OH.on || OH.peerId !== m.from || OH.gid !== m.gid) return;
    if (state === 'mini' && mini && mini.partnerQuit) mini.partnerQuit();
    else ohEnd(true, `🏡 ${peerName(m.from)}님이 그만뒀어요`);
  }
};
const _ohGone = ONPLAY.gone;
ONPLAY.gone = (m) => {
  if (OH.out && OH.out.to === m.from) { ohClearOut(); toast('🏡 친구가 떠났어요', 2); return; }
  if (OH.on && OH.peerId === m.from) { ohEnd(true, '🏡 친구가 떠났어요'); return; }
  _ohGone(m);
};

/* ---------- 그리기: 방석에 앉은 모습 · 노래 · 식탁 ---------- */
drawHooks.push((list) => {
  if (SC.id !== 'home') return;
  let table = '';
  const mine = OH.on && SC === OH.sc && ['onhang', 'mini', 'busy'].includes(state) && player.hide;
  if (mine) {
    const A = OH_ACTS[OH.a], x = player.x, y = player.y, dir = player.dir;
    if (A.seat === 'stand') list.push({ y, draw: (g) => drawSinger(g, x, y, look, 0, S.equipped, OH.role) });
    else { list.push({ y, draw: (g) => drawSitter(g, x, y, look, dir, S.equipped, '#ffd6e2') }); table = OH.a; }
  }
  for (const p of ON.peers.values()) {
    if (!peerVisible(p) || !OH_ACTS[p.act]) continue;
    if (OH_ACTS[p.act].seat === 'stand') { const ph = p.x > (player.x || 0) ? 1 : 0; list.push({ y: p.y, draw: (g) => drawSinger(g, p.x, p.y, p.look, 0, p.eq, ph) }); }
    else { list.push({ y: p.y, draw: (g) => drawSitter(g, p.x, p.y, p.look, p.dir, p.eq, '#cfe3ff') }); table = table || p.act; }
  }
  if (table) {
    const tb = ohSpots(SC, 'table').tb, own = SC.hasTable, id = table === 'board' ? 'game' : table, t = OH.on ? OH.t : elapsed % 8;
    if (!own) list.push({ y: tb.y, draw: (g) => { const a = ROOM_ART.table; g.drawImage(a.img, q(tb.x) - a.ax, q(tb.y) - a.ay); } }); // 앉은 친구보다 뒤에
    list.push({ y: tb.y + 2, draw: (g) => drawTableProps(g, id, tb, t) }); // 찻잔 · 쿠키 · 말판은 앞에
  }
});
