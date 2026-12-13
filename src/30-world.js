/* =========================================================
   🚶 플레이어 · 동물 친구 · 카메라 · 화면 그리기
   ========================================================= */
const player = { x: startPos.x, y: startPos.y, dir: 0, step: 0, st: 0, moving: false, running: false };
let look = validLook(S.look);
let camX = 0, camY = 0, elapsed = 0;
let state = 'title'; // title · play · menu · talk · chat · busy

/* ---------- 충돌 ---------- */
const free = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T), s = SC.solid; return !(s[ty] ? s[ty][tx] !== false : true); };
function move(c, dx, dy, sp, dt) {
  const nx = c.x + dx * sp * dt, ny = c.y + dy * sp * dt;
  const ok = (x, y) => free(x - 5, y - 3) && free(x + 5, y - 3) && free(x - 5, y) && free(x + 5, y);
  let moved = false;
  const stuck = !ok(c.x, c.y); // 어쩌다 물건 안에 끼었으면 어느 쪽으로든 걸어 나올 수 있게
  if (stuck || ok(nx, c.y)) { c.x = nx; moved = true; }
  if (stuck || ok(c.x, ny)) { c.y = ny; moved = true; }
  c.st += dt * sp / 9; c.step = Math.floor(c.st) % 4;
  return moved;
}
const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0);

/* ---------- 동물 친구 ---------- */
const npcs = FRIENDS.map((f) => ({ ...f, x: f.home[0] * T + 8, y: f.home[1] * T + 8, dir: 0, step: 0, st: 0, wait: rr(0.5, 3), tx: null, talk: 0, sc: OUTDOOR }));
function updateNPCs(dt) {
  for (const n of npcs) {
    if (n.sc !== OUTDOOR) { if (n.sc === SC) { n.dir = dirOf(player.x - n.x, player.y - n.y); n.step = 0; } continue; } // 집에 있는 친구는 나를 바라봐요
    if (SC !== OUTDOOR) continue; // 내가 집 안이나 다른 섬에 있는 동안 마을 친구들은 쉬어요
    if (n.follow) { updateFollower(n, dt); continue; }
    if (n.talk > 0) { n.talk -= dt; n.dir = dirOf(player.x - n.x, player.y - n.y); n.step = 0; continue; }
    if (n.tx) {
      const dx = n.tx[0] - n.x, dy = n.tx[1] - n.y, d = Math.hypot(dx, dy);
      if (d < 2 || n.stuck > 1.5) { n.tx = null; n.wait = n.far ? rr(4, 9) : rr(1.5, 5); n.far = false; n.step = 0; n.st = 0; continue; } // 나들이 간 곳에선 좀 더 머물러요
      n.dir = dirOf(dx, dy);
      move(n, dx / d, dy / d, n.far ? 34 : 26, dt); // 멀리 나들이 갈 땐 조금 빨리 걸어요
      // 벽에 막혀 제자리에서 비비적거리면(가까워지지 않으면) 포기하고 다른 데로 가요
      if (d < (n.best ?? 1e9) - 1) { n.best = d; n.stuck = 0; } else n.stuck = (n.stuck || 0) + dt;
    } else if ((n.wait -= dt) <= 0) {
      npcPickTarget(n);
    }
  }
}

// 🚶 마을 친구들 산책: 집 근처를 거닐다가 가끔 마을 여기저기(광장 · 가게 · 공원…)로 나들이 가요.
// 친구마다 성격대로: 장난꾸러기 모모는 멀리멀리, 느긋한 두부는 집 근처 위주
const NPC_ROAM = { 모모: [0.45, 26], 콩이: [0.35, 20], 보리: [0.2, 14], 솜이: [0.3, 20], 두부: [0.15, 12] }; // [나들이 확률, 집에서 얼마나 멀리까지(칸)]
const outFree = (tx, ty) => { const s = OUTDOOR.solid; return !!s[ty] && s[ty][tx] === false && s[ty][tx + 1] === false && s[ty][tx - 1] === false; };
function npcPickTarget(n) {
  const [p, far] = NPC_ROAM[n.name] || [0.25, 16], h = n.homeOrig || n.home;
  n.stuck = 0; n.best = 1e9; n.far = false;
  for (let k = 0; k < 10; k++) {
    let tx, ty, isFar = Math.random() < p;
    if (isFar) {
      const spots = zones.filter((z) => Math.hypot((z.x0 + z.x1) / 2 - h[0], (z.y0 + z.y1) / 2 - h[1]) <= far);
      if (spots.length && Math.random() < 0.6) { const z = pick(spots); tx = Math.round(rr(z.x0, z.x1)); ty = Math.round(z.y1 + 1); } // 이름 있는 곳 앞
      else { tx = Math.round(h[0] + rr(-far, far)); ty = Math.round(h[1] + rr(-far * 0.7, far * 0.7)); }
    } else { tx = Math.round(h[0] + rr(-7, 7)); ty = Math.round(h[1] + rr(-5, 5)); }
    if (!outFree(tx, ty)) continue;
    n.tx = [tx * T + 8, ty * T + 10]; n.far = isFar; return;
  }
  n.tx = [(h[0] + rr(-3, 3)) * T, (h[1] + rr(-2, 2)) * T];
}

/* ---------- 플레이어 ---------- */
let stepT = 0, curZone = null, zoneT = 0;
// 📱 휴대폰 조이스틱: 미는 방향 그대로(8방향보다 부드럽게) 걸어요. m = 얼마나 밀었는지 (0~1)
const JOY = { on: false, x: 0, y: 0, m: 0, run: false }; // run: 📱 C 버튼으로 켠 달리기
function updatePlayer(dt) {
  let dx = 0, dy = 0;
  const joy = state === 'play' && JOY.on && JOY.m > 0.2;
  if (joy) { // 손가락이 조금 비뚤어져도 똑바로 걷게: 거의 가로(세로)로 밀면 가로(세로)로만 움직여요
    dx = JOY.x; dy = JOY.y;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ay < ax * 0.4) dy = 0; else if (ax < ay * 0.4) dx = 0;
  }
  else if (state === 'play') {
    if (down('ArrowUp')) dy -= 1; if (down('ArrowDown')) dy += 1;
    if (down('ArrowLeft')) dx -= 1; if (down('ArrowRight')) dx += 1;
  }
  player.moving = !!(dx || dy);
  player.running = (down('ShiftLeft', 'ShiftRight') || (joy && JOY.run)) && !hpTired(); // 체력이 바닥나면 못 달려요 · 📱 휴대폰은 C 버튼을 켰을 때만 달려요 (곤충이 놀라지 않게)
  if (player.moving) {
    const l = Math.hypot(dx, dy);
    player.dir = dirOf(dx, dy);
    move(player, dx / l, dy / l, riding ? (player.running ? 165 : 130) : player.running ? 112 : hpTired() ? 42 : 58, dt); // 달리기는 걷기의 약 2배
    if (!riding && (stepT -= dt * (player.running ? 1.6 : 1)) <= 0) { stepT = 0.3; sfx.step(); }
  } else { player.step = 0; player.st = 0; }
  // 구역 이름
  const tx = player.x / T, ty = player.y / T;
  const z = SC.zones.find((z) => tx >= z.x0 && tx <= z.x1 + 1 && ty >= z.y0 && ty <= z.y1 + 1) || null;
  if (z !== curZone) { curZone = z; if (z && state !== 'title') { $('place').textContent = z.name; $('place').classList.remove('hidden'); $('place').style.opacity = 1; zoneT = 2.2; } }
  if (zoneT > 0 && (zoneT -= dt) <= 0) $('place').style.opacity = 0;
}

/* ---------- 가까이 있는 것 ---------- */
let near = null;
function findNear() {
  near = null;
  if (state !== 'play') return;
  let best = Infinity;
  const fx = player.x + [0, 0, -8, 8][player.dir], fy = player.y - 4 + [8, -10, 0, 0][player.dir];
  for (const n of npcs) { if (n.sc !== SC) continue; const d = Math.hypot(n.x - fx, n.y - fy); if (d < 20 && d < best) { best = d; near = { npc: n, label: `💬 ${n.name}에게 말 걸기`, action: () => talkTo(n) }; } }
  for (const it of SC.inter) { const d = Math.hypot(it.x - player.x, it.y - player.y); if (d < it.r && d < best) { best = d; near = it; } }
  for (const h of nearHooks) { const r = h(fx, fy); if (r && r.d < best) { best = r.d; near = r; } }
}
const nearHooks = []; // (fx, fy) → { d, label, action } (온라인 친구 등)

/* ---------- 하루 시간 · 밤 ---------- */
// 마을 시계: 현실 1초 = 마을 1.2분 (하루가 현실 20분)
const clockText = () => { const m = Math.floor(S.clock) % 1440, h = Math.floor(m / 60), mm = Math.floor((m % 60) / 10) * 10; return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(mm).padStart(2, '0')}`; };
const SEASON_DAYS = 30; // 계절마다 30일 · 1년 120일
const SEASONS = [['봄', '🌸'], ['여름', '🌻'], ['가을', '🍁'], ['겨울', '⛄']];
function nightAmount() { const h = (S.clock % 1440) / 60; if (h >= 20 || h < 5) return 1; if (h >= 18) return (h - 18) / 2; if (h < 7) return 1 - (h - 5) / 2; return 0; }
function sunsetAmount() { const h = (S.clock % 1440) / 60; return h >= 16.5 && h < 19.5 ? Math.sin(((h - 16.5) / 3) * Math.PI) : 0; }
// 3D 버전과 같은 규칙: 시계는 0~1440분을 돌고, 아침 6시가 되면 새로운 하루
const NEW_DAY_HOOKS = [];
function newDay() {
  S.dayCount++; S.seasonDay++;
  if (S.seasonDay > SEASON_DAYS) { S.seasonDay = 1; S.season = (S.season + 1) % 4; const se = SEASONS[S.season]; toast(`${se[1]} ${se[0]}이 왔어요!`, 3.5); }
  else toast(`🌅 ${SEASONS[S.season][0]} ${S.seasonDay}일째 아침이에요`, 2.6);
  for (const h of NEW_DAY_HOOKS) h();
  persist();
}
function advanceClock(min) {
  const t = S.clock, end = t + min;
  let b = Math.floor((t - 360) / 1440) * 1440 + 360 + 1440;
  if (b - 1440 > t) b -= 1440;
  while (b <= end) { newDay(); b += 1440; }
  S.clock = ((end % 1440) + 1440) % 1440;
}
const advanceClockTo = (min) => advanceClock((((min - S.clock) % 1440) + 1440) % 1440 || 1440);
const CLOCK_PAUSED = new Set(['title', 'menu', 'mini', 'busy', 'bigmap', 'skydeco', 'photo', 'savecode']);
function updateClock(dt) {
  if (CLOCK_PAUSED.has(state)) return;
  advanceClock(dt * 1.2); // 현실 1초 = 마을 1.2분 → 하루 20분
  if ((saveT -= dt) <= 0) { saveT = 5; persist(); } // 5초마다 저장
}
// 창을 닫거나 · 다른 탭으로 옮기거나 · 휴대폰에서 앱을 내릴 때도 바로 저장해요
const saveNow = () => { if (!crashed && state !== 'title') { saveT = 5; persist(); } };
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); });
let saveT = 5;

/* ---------- 그리기 ---------- */
const LAMPS = objects.filter((o) => o.img && o.img.height === 34).map((o) => [o.x, o.y - 30]);
OUTDOOR.lamps = LAMPS;
// 카메라가 캐릭터를 딱 붙어 따라가면 조금만 움직여도 화면이 흔들려서 멀미가 나요.
// 그래서 화면 가운데에 '여유 칸'을 두고, 캐릭터가 그 밖으로 나갈 때만 부드럽게 따라가요 (휴대폰은 여유를 더 크게)
const CAM = { x: 0, y: 0, sc: null, t: 0 };
function camFollow(x, y, snap) {
  const now = performance.now(), dt = Math.min(0.05, (now - (CAM.t || now)) / 1000); CAM.t = now;
  if (snap || CAM.sc !== SC || Math.hypot(x - CAM.x, y - CAM.y) > 160) { CAM.x = x; CAM.y = y; CAM.sc = SC; return [x, y]; } // 장소를 옮기거나 순간이동하면 바로 맞춰요
  const touch = document.body.classList.contains('touch'), dzx = touch ? 28 : 12, dzy = touch ? 22 : 8;
  let tx = CAM.x, ty = CAM.y;
  if (x - tx > dzx) tx = x - dzx; else if (tx - x > dzx) tx = x + dzx;
  if (y - ty > dzy) ty = y - dzy; else if (ty - y > dzy) ty = y + dzy;
  const k = 1 - Math.exp(-dt * 10);
  CAM.x += (tx - CAM.x) * k; CAM.y += (ty - CAM.y) * k;
  return [CAM.x, CAM.y];
}
function render() {
  // 카메라: 플레이어를 그대로 따라가요 (화면 픽셀 단위라 부드러워요). 지도 밖은 안 보이게
  const WW = SC.MW * T, WH = SC.MH * T;
  // 방이 화면보다 작으면 가운데에 둬요
  const [cfx, cfy] = camFollow(player.x, player.y, state === 'photo');
  const fx = cfx + (state === 'photo' ? PH.dx : 0), fy = cfy + (state === 'photo' ? PH.dy : 0); // 사진 모드에선 화면을 옮길 수 있어요
  const cxw = WW <= VW ? (WW - VW) / 2 : clamp(fx - VW / 2, 0, WW - VW), cyw = WH <= VH ? (WH - VH) / 2 : clamp(fy - 16 - VH / 2, 0, WH - VH);
  const ox = Math.round(cxw * SCALE), oy = Math.round(cyw * SCALE);
  camX = ox / SCALE; camY = oy / SCALE;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = SC.bg; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(SCALE, 0, 0, SCALE, -ox, -oy); // 여기서부터는 지도 좌표 그대로 그려요
  const gx = Math.max(0, Math.floor(camX) - 1), gy = Math.max(0, Math.floor(camY) - 1);
  const gw = Math.min(WW - gx, Math.ceil(VW) + 3), gh = Math.min(WH - gy, Math.ceil(VH) + 3);
  if (gw > 0 && gh > 0) ctx.drawImage(SC.ground[Math.abs(Math.floor(elapsed * 1.6)) % 2] || SC.ground[0], gx, gy, gw, gh, gx, gy, gw, gh);
  // 키 큰 물건 + 캐릭터를 발 위치 순서로
  const list = [];
  for (const o of SC.tall) if (o.under) ctx.drawImage(o.img, Math.round(o.x - o.ax), Math.round(o.y - o.ay)); // 바닥에 깔린 것 먼저
  for (const o of SC.tall) if (!o.under && !o.off && o.x > camX - 80 && o.x < camX + VW + 80 && o.y > camY - 10 && o.y < camY + VH + 90) list.push(o);
  for (const n of npcs) if (n.sc === SC && !n.hide) list.push({ y: n.y, c: n }); // hide: 같이 놀기처럼 따로 그리는 중
  if (state !== 'title' && !player.hide) list.push({ y: player.y, me: true });
  for (const fn of drawHooks) { try { fn(list); } catch (e) { reportErr('drawHook', e); } }
  list.sort((a, b) => a.y - b.y);
  for (const it of list) try {
    if (it.me) drawRider(ctx, q(player.x), q(player.y - bounceLift() - poseLift()), look, player.dir, player.step, elapsed, myEq(), riding);
    else if (it.c) drawRider(ctx, q(it.c.x), q(it.c.y - (it.c.lift || 0)), it.c.look, it.c.dir, it.c.step, elapsed, it.c.eq || (FRIEND_INFO[it.c.name] ? npcEq(it.c) : {}), !!it.c.bike);
    else if (it.draw) it.draw(ctx);
    else if (it.anim) it.anim(ctx, it.x, it.y, elapsed);
    else ctx.drawImage(it.img, Math.round(it.x - it.ax), Math.round(it.y - it.ay));
  } catch (e) { reportErr('draw', e); ctx.globalAlpha = 1; }
  // 말 걸 수 있는 동물 친구 위에 말풍선 표시
  if (near && state === 'play') {
    const n = near.npc;
    if (n) { const bx = q(n.x), by = q(n.y) - 44 + (Math.sin(elapsed * 5) > 0 ? 0 : -1); px(PAL.woodDark, bx - 5, by - 5, 11, 9); px('#fff6e6', bx - 4, by - 4, 9, 7); for (let i = -2; i <= 2; i += 2) px(PAL.woodDark, bx + i, by - 1, 1, 1); px(PAL.woodDark, bx - 1, by + 4, 3, 2); }
  }
  for (const fn of overlayHooks) { try { fn(ctx); } catch (e) { reportErr('overlay', e); ctx.globalAlpha = 1; } } // 지도 좌표로 위에 그릴 것 (낚시찌 · 가구 고르기 테두리 등)
  // 노을 · 밤 (화면 전체에, 집 안은 은은하게)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const night = nightAmount() * (SC.outdoor ? 1 : 0.35), sunset = sunsetAmount() * (SC.outdoor ? 1 : 0.4);
  if (sunset > 0) { ctx.fillStyle = `rgba(255,120,60,${0.18 * sunset})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (night > 0) {
    ctx.fillStyle = `rgba(20,24,70,${0.5 * night})`; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'lighter';
    const R = 34 * SCALE;
    for (const [lx, ly] of SC.lamps) {
      const sx = (lx - camX) * SCALE, sy = (ly - camY) * SCALE; if (sx < -R || sx > cv.width + R || sy < -R || sy > cv.height + R) continue;
      const gr = ctx.createRadialGradient(sx, sy, 2 * SCALE, sx, sy, R); gr.addColorStop(0, `rgba(255,210,120,${0.55 * night})`); gr.addColorStop(1, 'rgba(255,210,120,0)');
      ctx.fillStyle = gr; ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const fn of screenHooks) fn(ctx); // 화면 좌표로 맨 위에 그릴 것 (밤하늘 · 비 · 눈 등)
}
const drawHooks = []; // (list) → 그릴 것 추가 (온라인 친구 등)
const overlayHooks = [];
// 장면이 바뀔 때 화면이 잠깐 어두워져요
const fadeDraw = () => { if (fadeA > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(30,18,10,${fadeA})`; ctx.fillRect(0, 0, cv.width, cv.height); } };

/* ---------- 화면 위 글자 위치 (월드 → 화면 픽셀) ---------- */
const toScreen = (x, y) => ({ x: (x - camX) * SCALE, y: (y - camY) * SCALE });
