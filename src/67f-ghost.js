/* =========================================================
   👻 유령섬 밤 술래잡기
   숨은 유령을 찾으면 "놀랐지?" 하고 도망가요 → 쫓아가 잡으면
   같이 춤추고 기념사진 📸 → 유령성 앨범에 모아요.
   다섯 장을 다 모으면 👻 꼬마 유령 모자 선물!
   그다음엔 계절마다 유령들이 계절 옷을 입고 나와서 🌸🌻🍁⛄ 계절 앨범을 새로 모아요 (완성하면 유령 가구)
   가끔 ✨ 반짝 유령이 나와요: 잡으면 🪙10 · 다섯 장 다 모으면 🎈 반짝 유령 풍선
   ========================================================= */
if (!S.isle.album || typeof S.isle.album !== 'object') S.isle.album = {};
if (!S.isle.salbum || typeof S.isle.salbum !== 'object') S.isle.salbum = { 0: {}, 1: {}, 2: {}, 3: {} };
if (!S.isle.shinyAlbum || typeof S.isle.shinyAlbum !== 'object') S.isle.shinyAlbum = {};
const GHOST_SHINY_P = 0.12;
const ALBUM_PAGES = [
  { id: 'base', name: '📖 기본 앨범', short: '기본' },
  { id: 's0', name: '🌸 봄 앨범', short: '봄', season: 0 }, { id: 's1', name: '🌻 여름 앨범', short: '여름', season: 1 },
  { id: 's2', name: '🍁 가을 앨범', short: '가을', season: 2 }, { id: 's3', name: '⛄ 겨울 앨범', short: '겨울', season: 3 },
  { id: 'shiny', name: '✨ 반짝 앨범', short: '반짝' },
];
const albumOf = (page) => page === 'base' ? S.isle.album : page === 'shiny' ? S.isle.shinyAlbum : (S.isle.salbum[page.slice(1)] = S.isle.salbum[page.slice(1)] || {});
const albumN = (page) => Object.keys(albumOf(page)).length;
const baseAlbumDone = () => albumN('base') >= GHOST_PALS.length;
const ghostCos = () => (baseAlbumDone() ? S.season : -1); // 기본 앨범을 다 채우면 계절 옷을 입고 나와요
// 계절 앨범 선물: 유령 가구
const GHOST_FURN = [
  { id: 'ghost_s0', name: '유령 벚꽃 등불', emoji: '🌸' }, { id: 'ghost_s1', name: '유령 수박 의자', emoji: '🍉' },
  { id: 'ghost_s2', name: '유령 단풍 액자', emoji: '🍁' }, { id: 'ghost_s3', name: '유령 눈사람', emoji: '⛄' },
];
GHOST_FURN.forEach((f, k) => {
  FURNITURE.push({ ...f, price: 0, prize: true });
  FURN_DEFAULT[f.id] = [4.6 - k * 1.3, -3.4];
  FURN_ART[f.id] = () => art(24, 30, 12, 28, (g) => {
    shadow(g, 12, 28, 8);
    if (k === 0) { px('#5b3a20', 11, 14, 2, 14, g); px('#5b3a20', 7, 27, 10, 1, g); g.globalAlpha = 0.5; disc('#ffe0ee', 12, 9, 7, g); g.globalAlpha = 1; drawGhost(g, 12, 16, 0, 0.9); for (const [dx, dy] of [[-5, -10], [0, -12], [5, -10]]) disc('#ff8fb1', 12 + dx, 16 + dy, 1.5, g); }
    else if (k === 1) { px('#3f9a3a', 3, 18, 18, 4, g); px('#e8423a', 4, 15, 16, 4, g); for (let i = 0; i < 4; i++) px('#2b1a12', 6 + i * 4, 16, 1, 1, g); px('#5b3a20', 5, 22, 2, 6, g); px('#5b3a20', 17, 22, 2, 6, g); drawGhost(g, 12, 16, 0, 0.9); }
    else if (k === 2) { px('#8a5a2b', 3, 3, 18, 22, g); px('#2a2250', 5, 5, 14, 18, g); drawGhost(g, 12, 21, 0, 0.9); px('#ff9f43', 15, 6, 3, 3, g); px('#e8603a', 6, 17, 3, 3, g); }
    else { disc('#ffffff', 12, 22, 6, g); disc('#ffffff', 12, 13, 5, g); px('#2b1a12', 10, 12, 1, 1, g); px('#2b1a12', 13, 12, 1, 1, g); px('#ff9f43', 12, 14, 2, 1, g); px('#e0435a', 7, 17, 10, 2, g); g.globalAlpha = 0.55; drawGhost(g, 19, 14, 0, 1); g.globalAlpha = 1; }
  });
});
SHOP_ITEMS.push({ id: 'ghostballoon', name: '반짝 유령 풍선', emoji: '🎈', price: 0, slot: 'hand' });
const GHOST_PALS = [
  { name: '뽀야', acc: 'ribbon', c: '#ff8fb1', line: '뽀야는 리본이 제일 좋아! 🎀' },
  { name: '두리', acc: 'bow', c: '#5d8fd6', line: '두리는 나비넥타이 신사야 🎩' },
  { name: '몽실', acc: 'leaf', c: '#5fb06a', line: '몽실이는 나뭇잎 모자를 써 🍃' },
  { name: '반짝', acc: 'star', c: '#ffd84a', line: '반짝이는 별처럼 반짝반짝 ⭐' },
  { name: '꼬미', acc: 'witch', c: '#8a5aaa', line: '꼬미는 마녀 모자를 좋아해 🧙' },
];
SHOP_ITEMS.push({ id: 'ghosthat', name: '꼬마 유령 모자', emoji: '👻', price: 0, slot: 'hat' });
// 유령 친구마다 다른 장신구
function drawGhostPal(g, x, y, t, i, a = 1, sleepy = false, o = {}) {
  const shiny = !!o.shiny, cos = o.cos === undefined ? ghostCos() : o.cos;
  const b = Math.sin(t * 2.4 + x) * 2;
  if (shiny) { g.globalAlpha = a * 0.35; disc('#ffe066', x, y - 12 + b, 12, g); g.globalAlpha = 1; }
  drawGhost(g, x, y, t, a, sleepy, shiny ? '#ffe88a' : '#f4f0ff');
  const P = GHOST_PALS[i]; if (!P) return;
  g.globalAlpha = a;
  if (shiny) for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; if (p < 0.5) px('#ffffff', x - 9 + k * 9, y - 24 + b + p * 4, 1, 1, g); }
  if (cos >= 0) { // 🌸🌻🍁⛄ 계절 옷 (머리 장식 대신 · 나비넥타이는 그대로)
    if (P.acc === 'bow') { px(P.c, x - 4, y - 9 + b, 3, 3, g); px(P.c, x + 2, y - 9 + b, 3, 3, g); px('#2b3a6a', x - 1, y - 8 + b, 3, 1, g); }
    if (cos === 0) for (let k = 0; k < 5; k++) { disc(k % 2 ? '#ffffff' : '#ff9fc0', x - 6 + k * 3, y - 20 + b - (k === 2 ? 1 : 0), 1.5, g); }
    else if (cos === 1) { px('#3f9a3a', x - 6, y - 21 + b, 12, 2, g); px('#e8423a', x - 5, y - 24 + b, 10, 3, g); px('#e8423a', x - 3, y - 25 + b, 6, 1, g); px('#2b1a12', x - 2, y - 23 + b, 1, 1, g); px('#2b1a12', x + 2, y - 23 + b, 1, 1, g); }
    else if (cos === 2) { px('#ff9f43', x + 1, y - 25 + b, 5, 3, g); px('#ff9f43', x + 2, y - 27 + b, 3, 2, g); px('#e8603a', x + 3, y - 23 + b, 1, 3, g); }
    else { px('#e0435a', x - 6, y - 25 + b, 12, 4, g); px('#ffffff', x - 7, y - 22 + b, 14, 2, g); disc('#ffffff', x, y - 26 + b, 2, g); }
    g.globalAlpha = 1; return;
  }
  if (P.acc === 'ribbon') { px(P.c, x + 2, y - 23 + b, 3, 3, g); px(P.c, x + 6, y - 23 + b, 3, 3, g); px('#d9455f', x + 5, y - 22 + b, 1, 1, g); }
  else if (P.acc === 'bow') { px(P.c, x - 4, y - 9 + b, 3, 3, g); px(P.c, x + 2, y - 9 + b, 3, 3, g); px('#2b3a6a', x - 1, y - 8 + b, 3, 1, g); }
  else if (P.acc === 'leaf') { px(P.c, x - 3, y - 23 + b, 6, 2, g); px('#3f8a4a', x - 1, y - 25 + b, 2, 2, g); }
  else if (P.acc === 'star') { px(P.c, x - 1, y - 26 + b, 3, 5, g); px(P.c, x - 3, y - 24 + b, 7, 1, g); }
  else if (P.acc === 'witch') { px(P.c, x - 6, y - 21 + b, 12, 1, g); for (let r = 0; r < 6; r++) px(P.c, x - 3 + Math.floor(r / 2), y - 22 - r + b, 6 - r, 1, g); }
  g.globalAlpha = 1;
}
// 술래잡기 상태 (화면 하나에 한 마리만)
const GTAG = { on: false, i: -1, x: 0, y: 0, phase: '', t: 0, home: null, say: 0, shiny: false };
const GTAG_BOX = [10 * T, 12 * T, 41 * T, 28 * T]; // 이 안에서만 도망가요
const GTAG_TIME = 15; // 15초 안에 잡아요
function ghostFound(i, gx, gy) {
  if (GTAG.on) return;
  const shiny = Math.random() < GHOST_SHINY_P;
  const tame = napCared(i); // 🛏️ 낮에 돌봐 준 유령은 살살 도망가요
  Object.assign(GTAG, { on: true, i, x: gx, y: gy - 4, phase: 'boo', t: 0, home: { x: gx, y: gy }, say: 2.5, shiny, cos: ghostCos(), tame });
  beep(220, 0.25, 'square', 0.05); beep(880, 0.2, 'sine', 0.06, 0.15); if (shiny) beep(1320, 0.3, 'sine', 0.05, 0.3);
  if (tame && !shiny) say(GTAG, pick(['아까 이불 덮어 준 거 너지? 고마워~ 오늘은 살살 도망갈게 👻', '자장가 불러 준 친구다! 헤헤, 천천히 쫓아와~ 💤']), 2.6, `꼬마 유령 ${GHOST_PALS[i].name}`); else say(GTAG, shiny ? '✨ 반짝반짝~ 놀랐지? 날 잡으면 행운이야! 👻' : pick(['놀랐지? 👻 잡아 봐라~!', '부우~! 놀랐지? 헤헤, 날 잡아 봐!', '들켰다! 하지만 잡히진 않을걸~ 👻']), 2.4, `${shiny ? '✨ 반짝 ' : '꼬마 '}유령 ${GHOST_PALS[i].name}`);
  toast(shiny ? '✨ 반짝 유령이에요! 15초 안에 잡아요 (Shift: 달리기)' : '👻 유령이 도망가요! 15초 안에 잡아요 (Shift: 달리기)', 3);
}
function updateGhostTag(dt) {
  if (!GTAG.on) return;
  if (SC.id !== 'ghost' || !isNight()) { GTAG.on = false; return; }
  GTAG.t += dt; GTAG.say -= dt;
  if (GTAG.phase === 'boo') { if (GTAG.t > 0.8) { GTAG.phase = 'run'; GTAG.t = 0; } return; }
  if (GTAG.phase === 'run') {
    const dx = GTAG.x - player.x, dy = GTAG.y - (player.y - 6), d = Math.hypot(dx, dy) || 1;
    if (d < 15 && state === 'play') { catchGhost(); return; }
    if (GTAG.t > GTAG_TIME + (GTAG.tame ? 5 : 0)) { // 놓쳤어요: 원래 자리로 숨어요
      say(GTAG, '헤헤, 다음에 또 놀자~ 👻', 2, `꼬마 유령 ${GHOST_PALS[GTAG.i].name}`); toast('👻 유령이 다시 숨어 버렸어요… 숨은 곳을 또 찾아봐요', 3); GTAG.on = false; return;
    }
    const tired = clamp(GTAG.t / 10, 0, 1); // 오래 도망가면 지쳐요
    let sp, vx, vy;
    if (d < 95) { sp = (70 - tired * 34) * (GTAG.tame ? 0.75 : 1); vx = dx / d; vy = dy / d; const w = Math.sin(GTAG.t * 3.1 + GTAG.i) * 0.7; const ox = -vy * w, oy = vx * w; vx += ox; vy += oy; }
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
  const P = GHOST_PALS[i], shiny = GTAG.shiny, cos = GTAG.cos;
  const page = shiny ? 'shiny' : cos >= 0 ? `s${cos}` : 'base', A = albumOf(page), first = !A[i], pg = ALBUM_PAGES.find((x) => x.id === page);
  player.dir = 0; ghostFlash = 1; beep(1400, 0.05, 'square', 0.04); beep(900, 0.08, 'square', 0.03, 0.06);
  A[i] = { d: `${SEASONS[S.season][0]} ${S.seasonDay}일째`, look: { ...look }, eq: { ...myEq() }, cos, shiny };
  delete ALBUM_IMG[`${page}:${i}`];
  GTAG.phase = 'bye'; GTAG.t = 0;
  const n = albumN(page);
  if (shiny) S.coins += 10;
  addXP(first ? 6 : 2, '유령 술래잡기'); persist(); renderBar();
  say(GTAG, `찰칵! 📸 ${shiny ? '반짝반짝 행운의 사진이야! ✨' : P.line}`, 2.4, `${shiny ? '✨ 반짝 ' : '꼬마 '}유령 ${P.name}`);
  toast(`📸 ${P.name}와(과) ${shiny ? '반짝 ' : ''}기념사진! ${first ? `${pg.name}에 붙였어요 (${n}/${GHOST_PALS.length})` : `${pg.name}의 사진을 새로 바꿨어요`}${shiny ? ' · 🪙10' : ''}`, 3.4);
  const found = ghostsFound().length; let wait = 2600;
  const later = (fn) => { setTimeout(fn, wait); wait += 3000; };
  if (found >= GHOST_SPOTS.length && S.isle.ghostDone !== dayKey()) { S.isle.ghostDone = dayKey(); S.coins += 10; persist(); renderBar(); addXP(10, '유령 술래잡기'); later(() => { sfx.fanfare(); toast('👻 오늘 밤 유령 다섯을 모두 잡았어요! 부우가 🪙10을 줬어요 (다음 밤에 또 숨어요)', 4); }); }
  if (n >= GHOST_PALS.length) {
    if (page === 'base' && !S.owned.includes('ghosthat')) later(() => { sfx.fanfare(); gainWear('ghosthat', '📸 유령 앨범 완성! 유령 친구들이 '); setTimeout(() => toast(`👻 이제 유령들이 계절 옷을 입고 나와요! ${SEASONS[S.season][1]} ${SEASONS[S.season][0]} 앨범을 모아 봐요`, 4), 4000); });
    if (pg.season !== undefined) { const f = GHOST_FURN[pg.season]; if (!S.furniture.includes(f.id)) { S.furniture.push(f.id); persist(); later(() => { sfx.fanfare(); toast(`📸 ${pg.name} 완성! 유령들이 ${f.emoji} ${f.name}을(를) 내 집으로 보냈어요 (F로 꾸미기)`, 4.5); try { rebuildMyHouse(); } catch {} }); } }
    if (page === 'shiny' && !S.owned.includes('ghostballoon')) later(() => { sfx.fanfare(); gainWear('ghostballoon', '✨ 반짝 앨범 완성! 유령 친구들이 '); });
  }
}
milkTick.push(updateGhostTag);
drawHooks.push((list) => { if (GTAG.on && SC.id === 'ghost') list.push({ y: GTAG.y + 6, draw: (g) => {
  const up = GTAG.phase === 'dance' ? Math.abs(Math.sin(POSE.t * 9)) * 4 : 0;
  drawGhostPal(g, q(GTAG.x), q(GTAG.y - up), elapsed * (GTAG.phase === 'run' ? 3 : 1), GTAG.i, GTAG.phase === 'bye' ? Math.max(0, 1 - GTAG.t / 1.4) : 0.95, false, { shiny: GTAG.shiny, cos: GTAG.cos });
  if (GTAG.phase === 'boo') { g.fillStyle = '#ffffff'; g.font = '10px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText('!!', q(GTAG.x), q(GTAG.y - 30)); }
  if (GTAG.phase === 'run') { const left = Math.ceil(GTAG_TIME - GTAG.t); g.fillStyle = 'rgba(43,26,64,0.75)'; g.fillRect(q(GTAG.x) - 8, q(GTAG.y) - 38, 16, 8); g.fillStyle = '#fff'; g.font = '7px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText(left, q(GTAG.x), q(GTAG.y) - 31); }
} }); });
screenHooks.push((g) => { if (ghostFlash > 0) { g.fillStyle = `rgba(255,255,255,${ghostFlash})`; g.fillRect(0, 0, cv.width, cv.height); ghostFlash = Math.max(0, ghostFlash - 0.05); } });

/* ---------- 📸 앨범 ---------- */
const ALBUM_IMG = {};
let albumPage = 'base';
function ghostPhotoCanvas(page, i) {
  const p = albumOf(page)[i], pg = ALBUM_PAGES.find((x) => x.id === page), c = document.createElement('canvas'); c.width = 80; c.height = 60;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 60); sky.addColorStop(0, page === 'shiny' ? '#3a2a10' : '#2a2250'); sky.addColorStop(1, page === 'shiny' ? '#8a6a2a' : '#5a4a8a'); g.fillStyle = sky; g.fillRect(0, 0, 80, 60);
  disc('#fff6c8', 66, 11, 6, g); disc(page === 'shiny' ? '#3a2a10' : '#2a2250', 69, 9, 5, g);
  for (const [sx, sy] of [[8, 8], [22, 14], [40, 6], [52, 18]]) px('#ffffff', sx, sy, 1, 1, g);
  const ground = pg.season === 3 ? '#e8f0f8' : pg.season === 2 ? '#8a6a3a' : pg.season === 0 ? '#7a9a6a' : '#4a6a5a';
  px(ground, 0, 46, 80, 14, g); px('rgba(0,0,0,0.15)', 0, 46, 80, 2, g);
  if (pg.season === 0) for (let k = 0; k < 6; k++) px('#ffb4c8', 4 + k * 13, 14 + (k % 3) * 9, 2, 2, g);
  if (pg.season === 2) for (let k = 0; k < 5; k++) px('#ff9f43', 6 + k * 15, 20 + (k % 2) * 12, 2, 2, g);
  if (pg.season === 3) for (let k = 0; k < 10; k++) px('#ffffff', 3 + k * 8, 6 + (k % 4) * 9, 1, 1, g);
  px('#8a8aa0', 6, 34, 9, 12, g); disc('#8a8aa0', 10, 34, 4, g); px('#6a6a80', 9, 37, 3, 1, g); px('#6a6a80', 10, 36, 1, 4, g);
  if (p) {
    drawCritter(g, 34, 54, validLook(p.look), 0, 0, 0.3, p.eq || {});
    drawGhostPal(g, 54, 52, 0.6, i, 0.95, false, { shiny: !!p.shiny, cos: p.cos === undefined ? -1 : p.cos });
    g.fillStyle = '#ffd84a'; g.font = '6px Galmuri11, monospace'; g.textAlign = 'left'; g.fillText(p.shiny ? '✦' : '♥', 44, 22);
  } else { g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '20px Galmuri11, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 40, 32); }
  return c;
}
const ghostPhotoURL = (page, i) => ALBUM_IMG[`${page}:${i}`] || (ALBUM_IMG[`${page}:${i}`] = ghostPhotoCanvas(page, i).toDataURL());
const albumHint = (page) => {
  const pg = ALBUM_PAGES.find((x) => x.id === page), n = albumN(page), done = n >= GHOST_PALS.length;
  if (page === 'base') return done ? '👻 기본 앨범 완성! 꼬마 유령 모자를 받았어요. 이제 유령들이 계절 옷을 입고 나와요' : '밤에 유령섬에 숨은 유령을 찾아 잡으면 같이 사진을 찍어요';
  if (page === 'shiny') return done ? '✨ 반짝 앨범 완성! 🎈 반짝 유령 풍선을 받았어요' : '가끔 나오는 ✨ 반짝 유령을 잡으면 이 앨범에 붙어요 (잡을 때마다 🪙10)';
  const f = GHOST_FURN[pg.season];
  if (!baseAlbumDone()) return '기본 앨범을 먼저 다 채우면 유령들이 계절 옷을 입고 나와요';
  return done ? `${pg.name} 완성! ${f.emoji} ${f.name}을(를) 받았어요` : `${SEASONS[pg.season][0]}에 유령을 잡으면 이 앨범에 붙어요 · 완성하면 ${f.emoji} ${f.name}${pg.season === S.season ? ' (지금 계절!)' : ''}`;
};
function openGhostAlbum(page = albumPage) {
  albumPage = page; sfx.ok();
  const pg = ALBUM_PAGES.find((x) => x.id === page);
  openMenu({
    title: `📸 유령 앨범 · ${pg.name} (${albumN(page)}/${GHOST_PALS.length})`,
    desc: () => `<span style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${GHOST_PALS.map((P, i) => { const p = albumOf(page)[i]; return `<span style="text-align:center;font-size:12px"><img src="${ghostPhotoURL(page, i)}" width="120" height="90" style="image-rendering:pixelated;border:3px solid ${p ? (p.shiny ? '#ffd84a' : P.c) : '#6a5a7a'};border-radius:4px;display:block"><span>${p ? `${P.name} · ${p.d}` : '아직 못 찍었어요'}</span></span>`; }).join('')}</span><br>${albumHint(page)}`,
    items: () => [
      ...ALBUM_PAGES.filter((x) => x.id !== page).map((x) => ({ label: `${x.name} 넘기기`, right: `${albumN(x.id)}/${GHOST_PALS.length}${albumN(x.id) >= GHOST_PALS.length ? ' ✅' : ''}`, act: () => { setTimeout(() => openGhostAlbum(x.id), 0); return false; } })),
      { label: '앨범 덮기', act: () => false },
    ],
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

/* ---------- 🌞 낮의 유령섬: 잠든 유령 ----------
   낮엔 유령 다섯이 숨는 자리(묘비 · 고목 옆)에서 쿨쿨 자요. 머리 위로 Zz가 떠올라서 어디 자는지 보여요
   🤫 살금살금: 걸어서 다가가면 귀여운 잠꼬대를 해요. 달려서(또는 자전거로) 가까이 가면 "깜짝이야!" 깨서 잠깐 숨어요 (40초)
   🛏️ 돌보기: 바로 옆에서 이불 덮어 주기 · 자장가 불러 주기 (유령마다 하루 한 번 ⭐XP)
      → 그날 밤 술래잡기에서 그 유령은 살살 도망가고(느리게) 5초 더 기다려 줘요 */
const GNAP = { spots: [], spook: {}, boo: {}, talkT: {}, near: {} };
const napDay = () => `${S.season}-${S.seasonDay}`; // 낮 · 밤 상관없이 같은 날
const napCared = (i) => !!(S.isle.nap && S.isle.nap.day === napDay() && S.isle.nap.ids.includes(i));
const NAP_TALK = [
  ['음냐… 블루베리 파이… 한 입만 더… 💤', '쿨… 쿨… 오늘 밤엔… 안 잡힐 거야… 😴'],
  ['신사는… 낮잠도… 우아하게… 💤', '나비넥타이… 비뚤어졌나… 음냐…'],
  ['나뭇잎 이불… 포근해… 💤', '몽실몽실… 구름 타고… 둥실… 😴'],
  ['반짝… 반짝… 별이 되는 꿈… ✨💤', '음… 나 오늘도… 반짝이지…? 😴'],
  ['수리수리… 마수리… 사탕 나와라… 💤', '마녀 모자… 어디 뒀더라… 음냐…'],
];
function drawGhostNap(g, sx, sy, t, i, gx, gy) {
  const d = Math.hypot(player.x - gx, player.y - gy), sp = GNAP.spook[i];
  if (sp) { // 깜짝 놀라서 튀어 올랐다가 숨어요
    const u = (elapsed - GNAP.boo[i]) / 0.9;
    if (u < 1) { drawGhostPal(g, q(sx), q(sy - 6 - u * 22), t * 4, i, Math.max(0, 1 - u)); g.fillStyle = '#ffffff'; g.font = '10px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText('!!', q(sx), q(sy - 36 - u * 22)); }
    return;
  }
  drawGhostPal(g, q(sx), q(sy - 6), t * 0.4, i, napCared(i) ? 0.75 : clamp(0.55 - d / 300, 0.22, 0.5), true);
  // Zz (멀리서도 보여요)
  const a = clamp(1 - d / 160, 0.25, 0.9);
  g.globalAlpha = a; g.fillStyle = '#e8e0ff'; g.textAlign = 'center';
  for (let k = 0; k < 2; k++) { const u = (t * 0.45 + k * 0.5) % 1; g.font = `${8 + k * 2}px Galmuri11, monospace`; g.fillText(k ? 'Z' : 'z', q(sx + 8 + u * 6), q(sy - 26 - u * 12)); }
  if (napCared(i)) { g.font = '9px sans-serif'; g.fillText('🛌', q(sx), q(sy + 2)); }
  g.globalAlpha = 1;
}
function updateGhostNap(dt) {
  if (SC.id !== 'ghost') return;
  const night = isNight();
  for (const k in GNAP.spook) if (night || elapsed > GNAP.spook[k]) delete GNAP.spook[k];
  if (night || state !== 'play') return;
  const loud = (player.running || riding) && player.moving;
  GNAP.spots.forEach((p, i) => {
    if (!p || GNAP.spook[i]) return;
    const d = Math.hypot(player.x - p.x, player.y - p.y), who = { x: p.x, y: p.y - 18 }, nm = `꼬마 유령 ${GHOST_PALS[i].name}`;
    GNAP.spots[i].who = GNAP.spots[i].who || who;
    if (loud && d < 44) { // 🏃 쿵쾅쿵쾅 → 깜짝!
      GNAP.spook[i] = elapsed + 40; GNAP.boo[i] = elapsed; GNAP.near[i] = false;
      beep(880, 0.08, 'square', 0.04); beep(1320, 0.12, 'square', 0.035, 0.08);
      say(GNAP.spots[i].who, pick(['으앗, 깜짝이야! 👻💦', '누, 누구야?! 히익! 💦', '쿵쾅쿵쾅… 잠 다 깼잖아~ 😵']), 2, nm);
      setTimeout(() => say(player, riding ? '앗, 깼다… 자전거에서 내려서 살금살금 가야겠어 🤫' : JOY.run ? '앗, 깼다… C 버튼을 끄고 살금살금 가야겠어 🤫' : '앗, 깼다… 달리지 말고 살금살금 가야겠어 🤫', 2.6), 900);
      return;
    }
    // 🤫 살금살금 다가오면 잠꼬대
    const close = d < 34;
    if (close && !GNAP.near[i] && elapsed > (GNAP.talkT[i] || 0)) { GNAP.talkT[i] = elapsed + 6; say(GNAP.spots[i].who, pick(NAP_TALK[i]), 2.8, `${nm} (잠꼬대)`); }
    GNAP.near[i] = close;
  });
}
milkTick.push(updateGhostNap);
function careGhost(i, gx, gy) {
  if (isNight() || GNAP.spook[i]) return;
  const P = GHOST_PALS[i], nm = `꼬마 유령 ${P.name}`, who = (GNAP.spots[i] && GNAP.spots[i].who) || { x: gx, y: gy - 18 };
  if (napCared(i)) { say(who, pick(NAP_TALK[i]), 2.4, `${nm} (잠꼬대)`); return; }
  const done = (how) => {
    if (!S.isle.nap || S.isle.nap.day !== napDay()) S.isle.nap = { day: napDay(), ids: [] };
    if (!S.isle.nap.ids.includes(i)) S.isle.nap.ids.push(i);
    addXP(2, '유령 돌보기'); persist();
    say(who, how === 'blanket' ? pick(['음냐… 따뜻해… 고마워… 💤', '포근포근… 이불 냄새 좋다… 😴']) : pick(['랄라… 나도… 같이… 쿨… 💤', '자장자장… 좋은 꿈… 꿀게… 😴']), 2.8, nm);
    const n = S.isle.nap.ids.length;
    toast(`🛏️ ${P.name}이(가) 더 푹 잠들었어요 · 오늘 밤 술래잡기에선 살살 도망가요 (${n}/${GHOST_PALS.length})`, 3.4);
    if (n >= GHOST_PALS.length) setTimeout(() => { sfx.fanfare(); S.coins += 5; persist(); renderBar(); toast('👻 유령 다섯 모두 푹 재웠어요! 부우가 고맙다고 🪙5를 줬어요', 3.6); }, 3000);
  };
  sfx.ok();
  openMenu({
    title: `💤 잠든 유령 ${P.name}`,
    desc: () => '쿨쿨 자고 있어요. 깨우지 않게 살살 돌봐 줄까요?<br>돌봐 준 유령은 오늘 밤 술래잡기에서 살살 도망가요',
    items: () => [
      { label: '🛌 이불 덮어 주기', act: () => { setTimeout(() => doPose('give', { at: { x: gx, y: gy }, item: '🛌', dur: 1.1, done: () => done('blanket') }), 0); return false; } },
      { label: '🎵 자장가 불러 주기', act: () => { setTimeout(() => { say(player, '♪ 자장자장~ 우리 유령~ 🎵', 2.6); [7, 4, 4, 5, 2, 2, 0, 4, 7, 7].forEach((n, k) => beep(392 * Math.pow(2, (n - 7) / 12), 0.3, 'sine', 0.035, k * 0.3)); doPose('look', { dir: player.x < gx ? 3 : 2, dur: 3, done: () => done('lullaby') }); }, 0); return false; } },
      { label: '그만두기', act: () => false },
    ],
  });
}
