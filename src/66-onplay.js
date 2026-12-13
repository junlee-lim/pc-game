/* =========================================================
   🌐 온라인 친구와 같이 놀기
   - 친구가 지금 뭐 하는지 보여요 (자전거 · 낚시 · 회전목마 · 온천 …): 이름표 옆 그림 · 친구 목록
   - ✊✌️🖐️ 가위바위보: 진 사람의 🪙1 이 이긴 사람에게 가요 (둘 다 코인이 있어야 해요)
   - 🚶 따라가기: 친구 뒤를 졸졸 따라 걸어요 (움직이면 멈춰요)
   ========================================================= */
const ACT_ICON = { sleep: '💤', bike: '🚲', jump: '🚲', fish: '🎣', ride: '🎠', bath: '♨️', rest: '💤', mini: '🎮', photo: '📸', star: '🔭', fire: '🎆', follow: '🚶', nap: '😴' };
const ACT_NAME = { sleep: '자는 중', bike: '자전거 타는 중', jump: '점프 중', fish: '낚시 중', ride: '회전목마 타는 중', bath: '온천욕 중', rest: '쉬는 중', mini: '미니게임 중', photo: '사진 찍는 중', star: '밤하늘 보는 중', fire: '불꽃 구경 중', follow: '친구 따라가는 중', nap: '해먹에서 낮잠 중' };
function myAct() {
  if (state === 'fish') return 'fish';
  if (state === 'ride') return 'ride';
  if (state === 'bath') return 'bath';
  if (state === 'rest') return 'rest';
  if (state === 'sleep') return 'sleep';
  if (napping) return 'nap';
  if (state === 'bounce') return 'hop';
  if (state === 'mini') return 'mini';
  if (state === 'photo') return 'photo';
  if (state === 'stars' || state === 'wish') return 'star';
  if (state === 'fireworks') return 'fire';
  if (riding) return JUMP.t > 0 ? 'jump' : 'bike';
  if (JUMP.t > 0) return 'hop';
  if (FOLLOW.id) return 'follow';
  return '';
}
const ONPLAY = {}; // 서버에서 온 메시지 → 처리 함수
const playDay = () => S.dayCount;
const peerName = (id) => (ON.peers.get(id) || {}).name || '친구';

/* ---------- 친구 메뉴에 들어가는 놀이 ---------- */
function peerPlayItems(p) {
  return [
    { label: '✊ 가위바위보', right: '진 사람 🪙1 → 이긴 사람', act: () => { setTimeout(() => openRpsPick(p), 0); return false; } },
    ...(typeof coopItems === 'function' ? coopItems(p) : []),
    { follow: true, label: FOLLOW.id === p.id ? '🛑 그만 따라가기' : '🚶 따라가기', right: '움직이면 멈춰요', act: () => { if (FOLLOW.id === p.id) stopFollow(); else startFollow(p); return false; } },
  ];
}

ONPLAY.gone = (m) => { if (rpsOut && rpsOut.to === m.from) endRpsOut(); if (rpsGame && rpsGame.with === m.from) { endRpsGame(); if (menu && menu.title.startsWith('✊')) closeMenu(); } toast('친구가 떠났어요', 2); };

/* ---------- ✊✌️🖐️ 가위바위보 ----------
   신청 → 친구가 받으면 두 사람 화면에 동시에 고르는 창이 떠요 (10초)
   둘 다 고르면 "가위, 바위, 보!" 하고 같이 내요. 서로 동시에 신청해도 한 판으로 합쳐져요 */
const RPS = { r: ['✊', '바위'], s: ['✌️', '가위'], p: ['🖐️', '보'] };
const rpsWin = (a, b) => (a === b ? 0 : (a === 'r' && b === 's') || (a === 's' && b === 'p') || (a === 'p' && b === 'r') ? 1 : -1);
const RPS_PICK_SEC = 10;
let rpsOut = null, rpsIn = null, rpsGame = null, rpsSeq = 1;
// rpsOut: 내가 보낸 신청 { gid, to, timer } · rpsIn: 받은 신청 { gid, from } · rpsGame: 진행 중인 판 { gid, with, mine, theirs, timer }
function openRpsPick(p) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (rpsOut || rpsGame) { toast('✊ 이미 가위바위보 중이에요'); return; }
  if (S.coins < 1) { sfx.no(); toast('✊ 가위바위보는 🪙1 이 있어야 할 수 있어요'); return; }
  const gid = rpsSeq++ * 1000 + Math.floor(Math.random() * 1000);
  rpsOut = { gid, to: p.id, timer: setTimeout(() => { if (rpsOut && rpsOut.gid === gid) { rpsOut = null; toast(`✊ ${p.name}님이 대답이 없어요`, 2.5); } }, 20000) };
  netSend({ t: 'rps', to: p.id, gid, step: 'ask' });
  say(player, '가위바위보 하자! ✊', 2); toast(`✊ ${p.name}님에게 가위바위보를 신청했어요. 받으면 같이 골라요!`, 2.6);
}
function endRpsOut() { if (rpsOut) clearTimeout(rpsOut.timer); rpsOut = null; }
function endRpsGame() { if (rpsGame) clearTimeout(rpsGame.timer); rpsGame = null; }
// 판 시작: 두 사람 다 같은 때에 고르는 창을 열어요
function startRpsGame(gid, peerId) {
  endRpsOut(); rpsIn = null; endRpsGame();
  const p = ON.peers.get(peerId); if (!p) return;
  rpsGame = { gid, with: peerId, mine: '', theirs: '', timer: setTimeout(() => rpsTimeout(gid), (RPS_PICK_SEC + 2) * 1000) };
  sfx.ding(); say(player, '좋아, 간다! ✊', 1.6);
  if (menu) closeMenu();
  const until = performance.now() + RPS_PICK_SEC * 1000;
  openMenu({
    title: `✊ ${escHtml(p.name)}님과 가위바위보!`,
    desc: () => { const left = Math.max(0, Math.ceil((until - performance.now()) / 1000)); return rpsGame && rpsGame.mine ? `${RPS[rpsGame.mine][0]} 골랐어요! ${escHtml(p.name)}님을 기다리는 중… ⏳` : `친구도 지금 고르고 있어요. <b>${left}초</b> 안에 골라요!<br>진 사람의 🪙1 이 이긴 사람에게 가요`; },
    items: () => rpsGame && rpsGame.mine ? [{ label: '⏳ 기다리는 중…', act: () => true }] : [...Object.entries(RPS).map(([c, [e, n]]) => ({ label: `${e} ${n}`, act: () => { rpsPick(c); return true; } })), { label: '그만할래요', act: () => { netSend({ t: 'rps', to: peerId, gid, step: 'no' }); endRpsGame(); return false; } }],
    onClose: () => { if (rpsGame && rpsGame.gid === gid && !rpsGame.mine) { netSend({ t: 'rps', to: peerId, gid, step: 'no' }); endRpsGame(); } },
  });
  const tick = setInterval(() => { if (!rpsGame || rpsGame.gid !== gid) { clearInterval(tick); return; } if (menu && menu.title.startsWith('✊')) renderMenu(); }, 500);
}
function rpsPick(c) {
  const g = rpsGame; if (!g || g.mine) return;
  if (S.coins < 1) { netSend({ t: 'rps', to: g.with, gid: g.gid, step: 'poor' }); endRpsGame(); closeMenu(); toast('✊ 코인이 없어서 가위바위보를 못 해요'); return; }
  g.mine = c; sfx.select(); say(player, '골랐어! 🤫', 1.4);
  netSend({ t: 'rps', to: g.with, gid: g.gid, step: 'pick', c });
  renderMenu(); rpsCheck();
}
function rpsCheck() {
  const g = rpsGame; if (!g || !g.mine || !g.theirs) return;
  const p = ON.peers.get(g.with), name = peerName(g.with), mine = g.mine, theirs = g.theirs;
  endRpsGame(); if (menu) closeMenu();
  // 가위 → 바위 → 보! 를 두 사람이 같이 외쳐요
  const shout = ['가위…', '바위…', '보!'];
  shout.forEach((t, i) => setTimeout(() => { say(player, t, 0.5); if (p && !p.hidden) say(p, t, 0.5); beep(520 + i * 160, 0.1, 'square', 0.04); }, i * 450));
  setTimeout(() => rpsResult(mine, theirs, name, p), shout.length * 450);
}
function rpsTimeout(gid) {
  const g = rpsGame; if (!g || g.gid !== gid) return;
  netSend({ t: 'rps', to: g.with, gid, step: 'no' });
  endRpsGame(); if (menu && menu.title.startsWith('✊')) closeMenu();
  toast(g.mine ? `✊ ${peerName(g.with)}님이 시간 안에 못 골랐어요` : '✊ 시간이 다 됐어요. 다음에 또 해요!', 2.6);
}
function rpsResult(mine, theirs, name, peer) {
  say(player, `${RPS[mine][0]}!`, 2.4); if (peer && !peer.hidden) say(peer, `${RPS[theirs][0]}!`, 2.4);
  const w = rpsWin(mine, theirs);
  setTimeout(() => {
    if (w === 0) { sfx.select(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} 비겼어요! 한 번 더?`, 2.6); return; }
    if (w < 0) { S.coins = Math.max(0, S.coins - 1); persist(); sfx.no(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} ${name}님이 이겼어요! 😆 🪙1 을 줬어요`, 2.8); return; }
    S.coins += 1; persist(); sfx.coin(); toast(`${RPS[mine][0]} vs ${RPS[theirs][0]} 내가 이겼어요! ${name}님의 🪙1 을 받았어요`, 2.8);
    sparkle(player.x, player.y - 26);
  }, 700);
  addLog('', `✊ ${name}님과 가위바위보: ${RPS[mine][0]} vs ${RPS[theirs][0]}`, true);
}
ONPLAY.rps = (m) => {
  const p = ON.peers.get(m.from);
  if (m.step === 'ask') {
    if (!p) return;
    // 서로 동시에 신청했어요 → 둘 다 같은 규칙(번호가 작은 쪽 신청)으로 한 판만 해요
    if (rpsOut && rpsOut.to === m.from) {
      const gid = Math.min(rpsOut.gid, m.gid);
      netSend({ t: 'rps', to: m.from, gid, step: 'ok' }); startRpsGame(gid, m.from); return;
    }
    if (rpsGame || rpsOut || rpsIn || !['play', 'chat'].includes(state)) { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'busy' }); toast(`✊ ${p.name}님이 가위바위보를 신청했어요. 지금 하던 걸 마치고 다시 신청해 봐요`, 3); return; }
    if (S.coins < 1) { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'poor' }); toast(`✊ ${p.name}님이 가위바위보를 신청했는데 코인이 없어서 못 했어요`, 3); return; }
    rpsIn = { gid: m.gid, from: m.from };
    sfx.ding(); if (state === 'chat') closeChat();
    openMenu({
      title: `✊ ${escHtml(p.name)}님이 가위바위보 하재요!`, desc: () => '받으면 두 사람이 동시에 골라요. 진 사람의 🪙1 이 이긴 사람에게 가요.',
      items: () => [
        { label: '👍 좋아! 하자', act: () => { const g = rpsIn; if (!g) return false; rpsIn = null; netSend({ t: 'rps', to: g.from, gid: g.gid, step: 'ok' }); setTimeout(() => startRpsGame(g.gid, g.from), 0); return false; } },
        { label: '다음에 할래요', act: () => { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'no' }); rpsIn = null; return false; } },
      ],
      onClose: () => { if (rpsIn && rpsIn.gid === m.gid && !rpsGame) { netSend({ t: 'rps', to: m.from, gid: m.gid, step: 'no' }); rpsIn = null; } },
    });
    setTimeout(() => { if (rpsIn && rpsIn.gid === m.gid && !rpsGame) { rpsIn = null; if (menu && menu.title.includes('가위바위보 하재요')) closeMenu(); } }, 20000);
  } else if (m.step === 'ok') { // 친구가 받았어요 (또는 동시 신청)
    if (rpsGame && rpsGame.with === m.from && rpsGame.gid === m.gid) return; // 이미 시작
    if (rpsOut && rpsOut.to === m.from) startRpsGame(m.gid, m.from);
  } else if (m.step === 'pick') {
    if (!rpsGame || rpsGame.with !== m.from || rpsGame.gid !== m.gid || !RPS[m.c]) return;
    rpsGame.theirs = m.c; rpsCheck();
  } else if (m.step === 'no' || m.step === 'poor' || m.step === 'busy') {
    const name = peerName(m.from);
    if (rpsOut && rpsOut.to === m.from) { endRpsOut(); sfx.no(); toast(m.step === 'poor' ? `✊ ${name}님은 코인이 없어서 못 한대요` : m.step === 'busy' ? `✊ ${name}님은 지금 다른 걸 하는 중이에요. 조금 뒤에 다시 신청해 봐요!` : `✊ ${name}님은 다음에 한대요`, 2.8); }
    else if (rpsGame && rpsGame.with === m.from) { endRpsGame(); if (menu && menu.title.startsWith('✊')) closeMenu(); toast(`✊ ${name}님이 가위바위보를 그만뒀어요`, 2.5); }
    else if (rpsIn && rpsIn.from === m.from) { rpsIn = null; if (menu && menu.title.includes('가위바위보 하재요')) closeMenu(); }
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
  if (typeof updateCoop === 'function') updateCoop(dt);
  for (let i = SPARKS.length - 1; i >= 0; i--) { const s = SPARKS[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; if (s.t <= 0) SPARKS.splice(i, 1); }
}

/* ---------- 🤝 같이 하는 모습 ----------
   온천 · 해변 의자 · 회전목마 · 불꽃놀이 · 낚시 · 침대: 친구와 같이 하면 나란히 / 같이 하는 모습으로 보여요 */
// 그 자리에 같은 놀이 중인 온라인 친구가 있나요?
const mateBusy = (act, x, y, r = 8) => [...ON.peers.values()].some((p) => peerVisible(p) && p.act === act && Math.hypot(p.tx - x, p.ty - y) < r);
// 친구가 없는 첫 자리 (offs = 기본 자리에서 얼마나 옆인지)
function freeSpot(act, x, y, offs) { for (const [dx, dy] of offs) if (!mateBusy(act, x + dx, y + dy)) return [x + dx, y + dy]; return null; } // 자리가 다 찼으면 null
// 🙅 자리가 다 찼을 때 알려 줘요
function fullToast(what) { sfx.no(); toast(`${what} 자리가 다 찼어요. 친구가 일어나면 해요!`, 2.8); }
// 🎣 낚시: 같은 자리면 옆으로 비켜 앉아요 (네 자리까지)
const FISH_OFFS = [[0, 0], [0, -16], [0, 16], [0, -32]];
// 🎣 낚시: 같은 자리면 옆으로 비켜 앉고, 친구도 낚싯대를 든 모습으로 보여요
const _startFishing = startFishing;
startFishing = function (sp) { const at = freeSpot('fish', sp.x, sp.y, FISH_OFFS); if (!at) return fullToast('🎣 낚시'); _startFishing(sp); [player.x, player.y] = at; };
overlayHooks.push((g) => {
  for (const p of ON.peers.values()) {
    if (!peerVisible(p) || p.act !== 'fish') continue;
    const [vx, vy] = [[0, 1], [0, -1], [-1, 0], [1, 0]][p.dir] || [1, 0];
    const hx = p.x + (vx ? vx * 4 : 4), hy = p.y - 14, tx = p.x + vx * 18 + (vx ? 0 : 6), ty = p.y - 26 + vy * 4;
    const bx = p.x + vx * 70, by = p.y - 4 + vy * 46, bob = Math.sin(elapsed * 3 + p.x) > 0.6 ? 1 : 0;
    g.strokeStyle = '#6b3d1e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + bx) / 2, Math.max(ty, by) + 6, bx, by); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(bx, by + 1, 5, 2, 0, 0, Math.PI * 2); g.stroke();
    px('#e0435a', bx - 2, by - 3 + bob, 5, 3, g); px('#ffffff', bx - 2, by + bob, 5, 2, g);
  }
});

/* ---------- 🛏️ 침대에서 자기 (내 집 · 온라인 친구 집) ----------
   누우면 아무 키나 누를 때까지 쿨쿨 자요. 일어나면 다음 때(밤 → 아침 …)로 시간이 흘러요.
   친구가 자고 있으면 옆자리에 같이 누워요 */
const SLEEP = { t: 0, back: null };
const BED_SPOTS = [[-7, 0], [7, 0]];
const sleepMate = () => [...ON.peers.values()].find((p) => peerVisible(p) && p.act === 'sleep');
function sleepInBed() {
  const bed = SC.bed; if (!bed) return;
  const free = BED_SPOTS.filter(([dx, dy]) => !mateBusy('sleep', bed.x + dx, bed.y + dy));
  if (!free.length) { sfx.no(); toast('🛏️ 침대가 꽉 찼어요!'); return; }
  if (riding) riding = false;
  const mate = sleepMate();
  state = 'sleep'; SLEEP.t = 0; SLEEP.back = { x: player.x, y: player.y };
  player.hide = true; player.dir = 0; player.x = bed.x + free[0][0]; player.y = bed.y + free[0][1];
  sfx.ok(); say(player, mate ? `${mate.name}님, 잘 자~ 💤` : '잘 자~ 💤', 2);
  $('prompt').innerHTML = `🛏️ ${mate ? `${escHtml(mate.name)}님 옆에서 ` : ''}쿨쿨… 아무 키나 누르면 일어나요`; $('prompt').classList.remove('hidden');
}
function wakeUp() {
  $('prompt').classList.add('hidden');
  state = 'busy'; fadeDir = 1;
  fadeFn = () => {
    const h = S.clock / 60, night = h >= 19.5 || h < 4.5;
    advanceClockTo(night ? 7 * 60 : h < 16.5 ? 17 * 60 + 15 : 20 * 60);
    gainHP(100, '푹 잤어요'); persist();
    player.hide = false; if (SLEEP.back) { player.x = SLEEP.back.x; player.y = SLEEP.back.y; } player.dir = 0;
    fadeDir = -1; state = 'play';
    toast(night ? '☀️ 좋은 아침! 새로운 하루가 밝았어요' : h < 16.5 ? '🌇 한숨 자고 나니 노을이 지고 있어요' : '🌙 푹 자고 일어나니 밤이 되었어요', 3.2);
    setTimeout(() => say(player, '으~ 개운하다! 🙆', 2.5), 400);
  };
}
// 침대에 누운 모습: 머리만 베개 위로, 몸은 이불 속
function drawSleeper(g, x, y, lk, eq) {
  const br = Math.sin(elapsed * 1.4 + x) > 0 ? 0 : 1;
  g.save(); g.beginPath(); g.rect(x - 12, y - 52, 24, 22); g.clip();
  drawCritter(g, x, y - 14 + br * 0.5, lk, 0, 0, 0, { ...eq, hat: undefined });
  g.restore();
  const bc = SC.bedCols || ['#8fcff5', '#b8e6ff']; px(bc[0], x - 7, y - 31, 14, 2, g); px(bc[1], x - 7, y - 29, 14, 3, g); // 이불 끝 (이불 색 그대로)
  const z = (elapsed * 0.6 + x * 0.01) % 1; g.globalAlpha = 1 - z; g.fillStyle = '#5b6bb0'; g.font = '7px Galmuri11, monospace'; g.textAlign = 'left'; g.fillText('z', x + 6 + z * 4, y - 44 - z * 10); g.globalAlpha = 1;
}
drawHooks.push((list) => {
  if (state === 'sleep') list.push({ y: player.y + 1, draw: (g) => drawSleeper(g, player.x, player.y, look, myEq()) });
  for (const p of ON.peers.values()) if (peerVisible(p) && p.act === 'sleep') list.push({ y: p.y + 1, draw: (g) => drawSleeper(g, p.x, p.y, p.look, p.eq) });
});
