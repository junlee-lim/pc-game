/* =========================================================
   🌐 온라인 친구와 같이 놀기
   - 친구가 지금 뭐 하는지 보여요 (자전거 · 낚시 · 회전목마 · 온천 …): 이름표 옆 그림 · 친구 목록
   - 🙌 하이파이브: 친구마다 하루 한 번 둘 다 🪙2
   - ✊✌️🖐️ 가위바위보: 이기면 🪙1 (하루 5번까지)
   - 🚶 따라가기: 친구 뒤를 졸졸 따라 걸어요 (움직이면 멈춰요)
   ========================================================= */
const ACT_ICON = { bike: '🚲', jump: '🚲', fish: '🎣', ride: '🎠', bath: '♨️', rest: '💤', mini: '🎮', photo: '📸', star: '🔭', fire: '🎆', follow: '🚶' };
const ACT_NAME = { bike: '자전거 타는 중', jump: '점프 중', fish: '낚시 중', ride: '회전목마 타는 중', bath: '온천욕 중', rest: '쉬는 중', mini: '미니게임 중', photo: '사진 찍는 중', star: '밤하늘 보는 중', fire: '불꽃 구경 중', follow: '친구 따라가는 중' };
function myAct() {
  if (state === 'fish') return 'fish';
  if (state === 'ride') return 'ride';
  if (state === 'bath') return 'bath';
  if (state === 'rest') return 'rest';
  if (state === 'mini') return 'mini';
  if (state === 'photo') return 'photo';
  if (state === 'stars' || state === 'wish') return 'star';
  if (state === 'fireworks') return 'fire';
  if (riding) return JUMP.t > 0 ? 'jump' : 'bike';
  if (FOLLOW.id) return 'follow';
  return '';
}
const ONPLAY = {}; // 서버에서 온 메시지 → 처리 함수
const playDay = () => S.dayCount;
const peerName = (id) => (ON.peers.get(id) || {}).name || '친구';

/* ---------- 친구 메뉴에 들어가는 놀이 ---------- */
function peerPlayItems(p) {
  return [
    { label: '🙌 하이파이브', right: hi5Done(p.name) ? '오늘 했어요' : '둘 다 🪙2', act: () => { sendHi5(p); return false; } },
    { label: '✊ 가위바위보', right: '이기면 🪙1', act: () => { setTimeout(() => openRpsPick(p), 0); return false; } },
    { label: FOLLOW.id === p.id ? '🛑 그만 따라가기' : '🚶 따라가기', right: '움직이면 멈춰요', act: () => { if (FOLLOW.id === p.id) stopFollow(); else startFollow(p); return false; } },
  ];
}

/* ---------- 🙌 하이파이브 ---------- */
const hi5Done = (name) => (save.get('hi5', {})[name] === playDay());
let hi5Wait = null;
function sendHi5(p) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (hi5Wait) return;
  hi5Wait = { id: p.id, timer: setTimeout(() => { hi5Wait = null; toast(`🙌 ${p.name}님이 대답이 없어요`, 2.5); }, 6000) };
  netSend({ t: 'hi5', to: p.id });
  say(player, '하이파이브! 🙌', 1.6);
}
function hi5Reward(name, peer) {
  sfx.fanfare(); sparkle(player.x, player.y - 26);
  if (peer && !peer.hidden) { say(peer, '짝! 🙌', 1.8); sparkle(peer.x, peer.y - 26); }
  if (!hi5Done(name)) {
    const h = save.get('hi5', {}); h[name] = playDay(); save.set('hi5', h);
    S.coins += 2; persist(); addXP(2, '하이파이브');
    toast(`🙌 ${name}님과 하이파이브! 🪙2 (오늘은 이 친구와 한 번만 받아요)`, 3);
  } else toast(`🙌 ${name}님과 하이파이브!`, 2);
  addLog('', `🙌 ${name}님과 하이파이브했어요`, true);
}
ONPLAY.hi5 = (m) => {
  const p = ON.peers.get(m.from); if (!p) return;
  netSend({ t: 'hi5res', to: m.from, ok: true });
  setTimeout(() => { say(player, '짝! 🙌', 1.8); hi5Reward(p.name, p); }, 150);
};
ONPLAY.hi5res = (m) => {
  if (!hi5Wait || hi5Wait.id !== m.from) return;
  clearTimeout(hi5Wait.timer); hi5Wait = null;
  const p = ON.peers.get(m.from); if (!p) return;
  say(player, '짝! 🙌', 1.8); hi5Reward(p.name, p);
};
ONPLAY.gone = (m) => { if (hi5Wait && hi5Wait.id === m.from) { clearTimeout(hi5Wait.timer); hi5Wait = null; } if (rpsOut && rpsOut.to === m.from) endRpsOut(); toast('친구가 떠났어요', 2); };

/* ---------- ✊✌️🖐️ 가위바위보 ---------- */
const RPS = { r: ['✊', '바위'], s: ['✌️', '가위'], p: ['🖐️', '보'] };
const rpsWin = (a, b) => (a === b ? 0 : (a === 'r' && b === 's') || (a === 's' && b === 'p') || (a === 'p' && b === 'r') ? 1 : -1);
let rpsOut = null, rpsIn = null, rpsSeq = 1;
const rpsChoices = (fn) => Object.entries(RPS).map(([c, [e, n]]) => ({ label: `${e} ${n}`, act: () => { fn(c); return false; } }));
function openRpsPick(p) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (rpsOut) { toast('✊ 친구 대답을 기다리는 중이에요'); return; }
  openMenu({ title: `✊ ${escHtml(p.name)}님과 가위바위보`, desc: () => '먼저 낼 걸 골라요. 친구는 내 걸 모르고 골라요!', items: () => [...rpsChoices((c) => sendRps(p, c)), { label: '닫기', act: () => false }] });
}
function sendRps(p, c) {
  const gid = rpsSeq++;
  rpsOut = { gid, to: p.id, c, timer: setTimeout(() => { if (rpsOut && rpsOut.gid === gid) { rpsOut = null; toast(`✊ ${p.name}님이 대답이 없어요`, 2.5); } }, 20000) };
  netSend({ t: 'rps', to: p.id, gid, step: 'ask' });
  say(player, '가위바위보 하자! ✊', 2); toast(`✊ ${p.name}님에게 가위바위보를 신청했어요`, 2);
}
function endRpsOut() { if (rpsOut) clearTimeout(rpsOut.timer); rpsOut = null; }
function rpsResult(mine, theirs, name, peer) {
  say(player, `${RPS[mine][0]}!`, 2.4); if (peer && !peer.hidden) say(peer, `${RPS[theirs][0]}!`, 2.4);
  const w = rpsWin(mine, theirs);
  setTimeout(() => {
    if (w === 0) { sfx.select(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} 비겼어요! 한 번 더?`, 2.6); return; }
    if (w < 0) { sfx.no(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} ${name}님이 이겼어요! 😆`, 2.6); return; }
    const rw = save.get('rpsWins', { d: -1, n: 0 }); if (rw.d !== playDay()) { rw.d = playDay(); rw.n = 0; }
    if (rw.n < 5) { rw.n++; save.set('rpsWins', rw); S.coins += 1; persist(); sfx.coin(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} 내가 이겼어요! 🪙1 (오늘 ${rw.n}/5)`, 2.8); }
    else { sfx.ok(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} 내가 이겼어요! 🎉`, 2.6); }
    sparkle(player.x, player.y - 26);
  }, 700);
  addLog('', `✊ ${name}님과 가위바위보: ${RPS[mine][0]} vs ${RPS[theirs][0]}`, true);
}
ONPLAY.rps = (m) => {
  const p = ON.peers.get(m.from);
  if (m.step === 'ask') {
    if (!p) return;
    if (state !== 'play' || rpsIn) { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'no' }); return; }
    rpsIn = { gid: m.gid, from: m.from };
    sfx.ding();
    openMenu({
      title: `✊ ${escHtml(p.name)}님이 가위바위보 하재요!`, desc: () => '낼 걸 골라 주세요.',
      items: () => [...rpsChoices((c) => { rpsIn.c = c; netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'pick', c }); say(player, '골랐어! 🤫', 1.5); }), { label: '다음에 할래요', act: () => { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'no' }); return false; } }],
      onClose: () => { if (rpsIn && !rpsIn.c) { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'no' }); rpsIn = null; } },
    });
    setTimeout(() => { if (rpsIn && rpsIn.gid === m.gid) rpsIn = null; }, 25000);
  } else if (m.step === 'pick') { // 내가 신청한 판: 친구가 골랐어요 → 내 것을 알려 주고 결과
    if (!rpsOut || rpsOut.gid !== m.gid || rpsOut.to !== m.from || !RPS[m.c]) return;
    const mine = rpsOut.c; endRpsOut();
    netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'res', c: mine });
    rpsResult(mine, m.c, peerName(m.from), p);
  } else if (m.step === 'res') { // 친구가 신청한 판의 결과
    if (!rpsIn || rpsIn.gid !== m.gid || rpsIn.from !== m.from || !rpsIn.c || !RPS[m.c]) return;
    const mine = rpsIn.c; rpsIn = null;
    rpsResult(mine, m.c, peerName(m.from), p);
  } else if (m.step === 'no') {
    if (rpsOut && rpsOut.gid === m.gid && rpsOut.to === m.from) { endRpsOut(); sfx.no(); toast(`✊ ${peerName(m.from)}님은 지금 바빠요. 다음에 해요!`, 2.5); }
  }
};

/* ---------- 🚶 따라가기 ---------- */
const FOLLOW = { id: 0, lost: 0 };
function startFollow(p) { FOLLOW.id = p.id; FOLLOW.lost = 0; toast(`🚶 ${p.name}님을 따라가요 · 방향키(조이스틱)를 움직이면 멈춰요`, 3); say(player, '같이 가자~ 🚶', 1.8); }
function stopFollow(why) { if (!FOLLOW.id) return; FOLLOW.id = 0; if (why) toast(why, 2.4); }
function updateFollow(dt) {
  if (!FOLLOW.id) return;
  const p = ON.peers.get(FOLLOW.id);
  if (!p) { stopFollow('🚶 친구가 떠났어요'); return; }
  if (state !== 'play') return;
  if (player.moving) { stopFollow('🚶 따라가기를 멈췄어요'); return; }
  if (!peerVisible(p)) { if ((FOLLOW.lost += dt) > 1.5) stopFollow(`🚶 ${p.name}님이 다른 곳으로 갔어요`); return; }
  FOLLOW.lost = 0;
  const dx = p.x - player.x, dy = p.y - player.y, d = Math.hypot(dx, dy);
  if (d > 200) { player.x = p.x - 14; player.y = p.y; return; } // 너무 멀어지면 바로 옆으로
  if (d < 22) { player.step = 0; player.st = 0; return; }
  const sp = riding ? 130 : d > 70 ? 92 : 62;
  player.dir = dirOf(dx, dy);
  move(player, dx / d, dy / d, sp, dt);
}

/* ---------- 반짝 효과 ---------- */
const SPARKS = [];
function sparkle(x, y) { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; SPARKS.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 20, t: 0.7, c: ['#ffd84a', '#ff8fb1', '#8fd3ff', '#ffffff'][i % 4] }); } }
overlayHooks.push((g) => {
  for (const s of SPARKS) { g.globalAlpha = Math.min(1, s.t * 2); px(s.c, s.x - 1, s.y - 1, 2, 2, g); }
  g.globalAlpha = 1;
});
function updateOnPlay(dt) {
  updateFollow(dt);
  for (let i = SPARKS.length - 1; i >= 0; i--) { const s = SPARKS[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; if (s.t <= 0) SPARKS.splice(i, 1); }
}
