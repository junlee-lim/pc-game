/* =========================================================
   👻 유령섬 밤 술래잡기
   숨은 유령을 찾으면 "놀랐지?" 하고 도망가요 → 쫓아가 잡으면
   같이 춤추고 기념사진 📸 → 유령성 앨범에 모아요.
   다섯 장을 다 모으면 👻 꼬마 유령 모자 선물!
   ========================================================= */
if (!S.isle.album || typeof S.isle.album !== 'object') S.isle.album = {};
const GHOST_PALS = [
  { name: '뽀야', acc: 'ribbon', c: '#ff8fb1', line: '뽀야는 리본이 제일 좋아! 🎀' },
  { name: '두리', acc: 'bow', c: '#5d8fd6', line: '두리는 나비넥타이 신사야 🎩' },
  { name: '몽실', acc: 'leaf', c: '#5fb06a', line: '몽실이는 나뭇잎 모자를 써 🍃' },
  { name: '반짝', acc: 'star', c: '#ffd84a', line: '반짝이는 별처럼 반짝반짝 ⭐' },
  { name: '꼬미', acc: 'witch', c: '#8a5aaa', line: '꼬미는 마녀 모자를 좋아해 🧙' },
];
SHOP_ITEMS.push({ id: 'ghosthat', name: '꼬마 유령 모자', emoji: '👻', price: 0, slot: 'hat' });
// 유령 친구마다 다른 장신구
function drawGhostPal(g, x, y, t, i, a = 1, sleepy = false) {
  drawGhost(g, x, y, t, a, sleepy);
  const P = GHOST_PALS[i]; if (!P) return;
  const b = Math.sin(t * 2.4 + x) * 2; g.globalAlpha = a;
  if (P.acc === 'ribbon') { px(P.c, x + 2, y - 23 + b, 3, 3, g); px(P.c, x + 6, y - 23 + b, 3, 3, g); px('#d9455f', x + 5, y - 22 + b, 1, 1, g); }
  else if (P.acc === 'bow') { px(P.c, x - 4, y - 9 + b, 3, 3, g); px(P.c, x + 2, y - 9 + b, 3, 3, g); px('#2b3a6a', x - 1, y - 8 + b, 3, 1, g); }
  else if (P.acc === 'leaf') { px(P.c, x - 3, y - 23 + b, 6, 2, g); px('#3f8a4a', x - 1, y - 25 + b, 2, 2, g); }
  else if (P.acc === 'star') { px(P.c, x - 1, y - 26 + b, 3, 5, g); px(P.c, x - 3, y - 24 + b, 7, 1, g); }
  else if (P.acc === 'witch') { px(P.c, x - 6, y - 21 + b, 12, 1, g); for (let r = 0; r < 6; r++) px(P.c, x - 3 + Math.floor(r / 2), y - 22 - r + b, 6 - r, 1, g); }
  g.globalAlpha = 1;
}
// 술래잡기 상태 (화면 하나에 한 마리만)
const GTAG = { on: false, i: -1, x: 0, y: 0, phase: '', t: 0, home: null, say: 0 };
const GTAG_BOX = [10 * T, 12 * T, 41 * T, 28 * T]; // 이 안에서만 도망가요
const GTAG_TIME = 15; // 15초 안에 잡아요
function ghostFound(i, gx, gy) {
  if (GTAG.on) return;
  Object.assign(GTAG, { on: true, i, x: gx, y: gy - 4, phase: 'boo', t: 0, home: { x: gx, y: gy }, say: 2.5 });
  beep(220, 0.25, 'square', 0.05); beep(880, 0.2, 'sine', 0.06, 0.15);
  say(GTAG, pick(['놀랐지? 👻 잡아 봐라~!', '부우~! 놀랐지? 헤헤, 날 잡아 봐!', '들켰다! 하지만 잡히진 않을걸~ 👻']), 2.4, `꼬마 유령 ${GHOST_PALS[i].name}`);
  toast('👻 유령이 도망가요! 쫓아가서 잡아요 (Shift: 달리기)', 3);
}
function updateGhostTag(dt) {
  if (!GTAG.on) return;
  if (SC.id !== 'ghost' || !isNight()) { GTAG.on = false; return; }
  GTAG.t += dt; GTAG.say -= dt;
  if (GTAG.phase === 'boo') { if (GTAG.t > 0.8) { GTAG.phase = 'run'; GTAG.t = 0; } return; }
  if (GTAG.phase === 'run') {
    const dx = GTAG.x - player.x, dy = GTAG.y - (player.y - 6), d = Math.hypot(dx, dy) || 1;
    if (d < 15 && state === 'play') { catchGhost(); return; }
    if (GTAG.t > GTAG_TIME) { // 놓쳤어요: 원래 자리로 숨어요
      say(GTAG, '헤헤, 다음에 또 놀자~ 👻', 2, `꼬마 유령 ${GHOST_PALS[GTAG.i].name}`); toast('👻 유령이 다시 숨어 버렸어요… 숨은 곳을 또 찾아봐요', 3); GTAG.on = false; return;
    }
    const tired = clamp(GTAG.t / 10, 0, 1); // 오래 도망가면 지쳐요
    let sp, vx, vy;
    if (d < 95) { sp = 70 - tired * 34; vx = dx / d; vy = dy / d; const w = Math.sin(GTAG.t * 3.1 + GTAG.i) * 0.7; const ox = -vy * w, oy = vx * w; vx += ox; vy += oy; }
    else { sp = 14; vx = Math.sin(GTAG.t * 0.9); vy = Math.cos(GTAG.t * 1.3); if (GTAG.say <= 0) { GTAG.say = 4; say(GTAG, pick(['여기야 여기~ 👻', '느림보~ 헤헤', '부우~ 못 잡지?']), 1.6); } }
    const l = Math.hypot(vx, vy) || 1;
    // 땅 위로만 다녀요 (바다·나무엔 못 가서 몰리면 잡혀요). 처음 숨은 자리처럼 막힌 곳에선 그냥 빠져나와요
    const okG = (x, y) => free(x - 4, y) && free(x + 4, y) && free(x, y - 3);
    const stuck = !okG(GTAG.x, GTAG.y);
    const nx = clamp(GTAG.x + (vx / l) * sp * dt, GTAG_BOX[0], GTAG_BOX[2]), ny = clamp(GTAG.y + (vy / l) * sp * dt, GTAG_BOX[1], GTAG_BOX[3]);
    if (stuck || okG(nx, GTAG.y)) GTAG.x = nx;
    if (stuck || okG(GTAG.x, ny)) GTAG.y = ny;
  } else if (GTAG.phase === 'dance') {
    GTAG.x = player.x + 20; GTAG.y = player.y;
    if (POSE.kind === 'dance') player.dir = [0, 3, 1, 2][Math.floor(POSE.t / 0.4) % 4];
  } else if (GTAG.phase === 'bye') {
    GTAG.y -= 30 * dt; if (GTAG.t > 1.4) GTAG.on = false;
  }
}
function catchGhost() {
  const i = GTAG.i, P = GHOST_PALS[i];
  GTAG.phase = 'dance'; GTAG.t = 0; sfx.fanfare();
  if (S.isle.ghostKey !== dayKey()) { S.isle.ghostKey = dayKey(); S.isle.ghosts = []; }
  if (!S.isle.ghosts.includes(i)) S.isle.ghosts.push(i);
  persist();
  say(GTAG, pick(['으앗, 잡혔다! 헤헤 같이 춤추자~ 💃', '부우~ 졌다! 신나게 춤추자! 🎶']), 2.4, `꼬마 유령 ${P.name}`);
  // 같이 춤추는 동안 으스스 신나는 노래
  [0, 4, 7, 12, 7, 4, 0, 7].forEach((n, k) => beep(330 * Math.pow(2, n / 12), 0.18, 'triangle', 0.04, k * 0.32));
  doPose('dance', { dur: 2.8, dir: 0, done: () => takeGhostPhoto(i) });
}
let ghostFlash = 0;
function takeGhostPhoto(i) {
  const P = GHOST_PALS[i], first = !S.isle.album[i];
  player.dir = 0; ghostFlash = 1; beep(1400, 0.05, 'square', 0.04); beep(900, 0.08, 'square', 0.03, 0.06);
  S.isle.album[i] = { d: `${SEASONS[S.season][0]} ${S.seasonDay}일째`, look: { ...look }, eq: { ...myEq() } };
  delete ALBUM_IMG[i];
  GTAG.phase = 'bye'; GTAG.t = 0;
  const n = Object.keys(S.isle.album).length;
  addXP(first ? 6 : 2, '유령 술래잡기'); persist(); renderBar();
  say(GTAG, `찰칵! 📸 ${P.line}`, 2.4, `꼬마 유령 ${P.name}`);
  toast(first ? `📸 ${P.name}와(과) 기념사진! 유령성 앨범에 붙였어요 (${n}/${GHOST_PALS.length})` : `📸 ${P.name}와(과) 새 기념사진으로 바꿔 붙였어요`, 3.2);
  const found = ghostsFound().length;
  if (found >= GHOST_SPOTS.length && S.isle.ghostDone !== dayKey()) { S.isle.ghostDone = dayKey(); S.coins += 10; persist(); renderBar(); addXP(10, '유령 술래잡기'); setTimeout(() => { sfx.fanfare(); toast('👻 오늘 밤 유령 다섯을 모두 잡았어요! 부우가 🪙10을 줬어요 (다음 밤에 또 숨어요)', 4); }, 2600); }
  if (n >= GHOST_PALS.length && !S.owned.includes('ghosthat')) setTimeout(() => { sfx.fanfare(); gainWear('ghosthat', '📸 유령 앨범 완성! 유령 친구들이 '); }, found >= GHOST_SPOTS.length ? 5600 : 2600);
}
milkTick.push(updateGhostTag);
drawHooks.push((list) => { if (GTAG.on && SC.id === 'ghost') list.push({ y: GTAG.y + 6, draw: (g) => {
  const up = GTAG.phase === 'dance' ? Math.abs(Math.sin(POSE.t * 9)) * 4 : 0;
  drawGhostPal(g, q(GTAG.x), q(GTAG.y - up), elapsed * (GTAG.phase === 'run' ? 3 : 1), GTAG.i, GTAG.phase === 'bye' ? Math.max(0, 1 - GTAG.t / 1.4) : 0.95);
  if (GTAG.phase === 'boo') { g.fillStyle = '#ffffff'; g.font = '10px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText('!!', q(GTAG.x), q(GTAG.y - 30)); }
  if (GTAG.phase === 'run') { const left = Math.ceil(GTAG_TIME - GTAG.t); g.fillStyle = 'rgba(43,26,64,0.75)'; g.fillRect(q(GTAG.x) - 8, q(GTAG.y) - 38, 16, 8); g.fillStyle = '#fff'; g.font = '7px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText(left, q(GTAG.x), q(GTAG.y) - 31); }
} }); });
screenHooks.push((g) => { if (ghostFlash > 0) { g.fillStyle = `rgba(255,255,255,${ghostFlash})`; g.fillRect(0, 0, cv.width, cv.height); ghostFlash = Math.max(0, ghostFlash - 0.05); } });

/* ---------- 📸 앨범 ---------- */
const ALBUM_IMG = {};
function ghostPhotoCanvas(i) {
  const p = S.isle.album[i], c = document.createElement('canvas'); c.width = 80; c.height = 60;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 60); sky.addColorStop(0, '#2a2250'); sky.addColorStop(1, '#5a4a8a'); g.fillStyle = sky; g.fillRect(0, 0, 80, 60);
  disc('#fff6c8', 66, 11, 6, g); disc('#2a2250', 69, 9, 5, g);
  for (const [sx, sy] of [[8, 8], [22, 14], [40, 6], [52, 18]]) px('#ffffff', sx, sy, 1, 1, g);
  px('#4a6a5a', 0, 46, 80, 14, g); px('#3a5a4a', 0, 46, 80, 2, g);
  px('#8a8aa0', 6, 34, 9, 12, g); disc('#8a8aa0', 10, 34, 4, g); px('#6a6a80', 9, 37, 3, 1, g); px('#6a6a80', 10, 36, 1, 4, g);
  if (p) {
    drawCritter(g, 34, 54, validLook(p.look), 0, 0, 0.3, p.eq || {});
    drawGhostPal(g, 54, 52, 0.6, i, 0.95);
    g.fillStyle = '#ffd84a'; g.font = '6px Galmuri11, monospace'; g.textAlign = 'left'; g.fillText('♥', 44, 22);
  } else { g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '20px Galmuri11, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 40, 32); }
  return c;
}
const ghostPhotoURL = (i) => ALBUM_IMG[i] || (ALBUM_IMG[i] = ghostPhotoCanvas(i).toDataURL());
function openGhostAlbum() {
  sfx.ok();
  const n = Object.keys(S.isle.album).length;
  openMenu({
    title: `📸 유령 앨범 (${n}/${GHOST_PALS.length})`,
    desc: () => `<span style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${GHOST_PALS.map((P, i) => `<span style="text-align:center;font-size:12px"><img src="${ghostPhotoURL(i)}" width="120" height="90" style="image-rendering:pixelated;border:3px solid ${S.isle.album[i] ? P.c : '#6a5a7a'};border-radius:4px;display:block"><span>${S.isle.album[i] ? `${P.name} · ${S.isle.album[i].d}` : '아직 못 찍었어요'}</span></span>`).join('')}</span>`
      + (n >= GHOST_PALS.length ? '<br>👻 앨범 완성! 꼬마 유령 모자를 받았어요' : '<br>밤에 유령섬에 숨은 유령을 찾아 잡으면 같이 사진을 찍어요'),
    items: () => [{ label: '앨범 덮기', act: () => false }],
  });
}
function drawGhostAlbumWall(g, x, y, t) {
  // 벽에 걸린 사진 다섯 장
  for (let k = 0; k < GHOST_PALS.length; k++) {
    const fx = x - 22 + k * 9, fy = y - 30 + (k % 2) * 7, has = !!S.isle.album[k];
    px('#2b2240', fx - 1, fy - 1, 9, 8, g); px(has ? GHOST_PALS[k].c : '#4a3a5a', fx, fy, 7, 6, g);
    if (has) { px('#3a3070', fx + 1, fy + 1, 5, 4, g); px('#f4f0ff', fx + 3, fy + 2, 2, 2, g); px('#ffd6a0', fx + 1, fy + 3, 2, 2, g); }
    else { px('#6a5a7a', fx + 3, fy + 2, 1, 2, g); }
  }
  px('#ffd84a', x - 1, y - 36 + Math.sin(t * 3), 2, 2, g);
}
