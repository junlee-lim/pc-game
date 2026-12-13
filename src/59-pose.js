/* =========================================================
   🙆 활동 모습 — 낚시 · 따기 · 땅 파기 · 물 주기 · 요리 · 먹기 …
   활동을 하면 캐릭터가 그 활동에 맞는 도구를 들고 움직여요.
   doPose(종류, { at: 대상 위치, dur: 초, item: 끝나고 머리 위로 뜰 이모지, done: 끝나면 할 일 })
   - lock(기본 true): 그동안은 못 움직여요 · keep: 이 조건이 참인 동안 계속 (메뉴가 열린 동안 등)
   ========================================================= */
const POSE = { kind: null, t: 0, dur: 1, at: null, item: null, ok: true, lock: true, done: null, keep: null, c: null, hide: false, back: null };
// 대상이 앞(위)에 있으면 옆으로 한 걸음 비켜서서 옆모습으로 해요 (뒷모습이면 도구가 몸에 가려서 안 보여요). 끝나면 제자리로
const SIDE_KINDS = new Set(['rod', 'pick', 'give', 'milk', 'shear', 'build', 'water']);
const POSE_DUR = { rod: 2.6, pick: 0.8, dig: 1.3, water: 1.1, cook: 1.5, craft: 1.2, eat: 1.1, drink: 1.1, milk: 1.4, shear: 1.3, build: 1.1, look: 1.2, raise: 1.2, throw: 0.9, inside: 1.6, zen: 2.6, float: 3, play: 1 };
const POSE_V = [[0, 1], [0, -1], [-1, 0], [1, 0]];
const POPS = []; // 끝나고 머리 위로 떠오르는 이모지
const poseOn = (k) => POSE.kind === k;
// 🤝 같은 자리에 온라인 친구가 있으면 겹치지 않게 옆자리로 (친구 화면에서도 나란히 보여요)
const peerAt = (x, y, r = 9) => typeof ON !== 'undefined' && [...ON.peers.values()].some((p) => peerVisible(p) && Math.hypot((p.tx ?? p.x) - x, (p.ty ?? p.y) - y) < r);
function spotBeside(x, y, offs = [[0, 0], [16, 0], [-16, 0], [0, 14], [32, 0], [-32, 0]]) {
  for (const [dx, dy] of offs) if (!peerAt(x + dx, y + dy) && (!dx && !dy || free(x + dx, y + dy))) return { x: x + dx, y: y + dy };
  return { x, y };
}
function doPose(kind, o = {}) {
  const go = () => {
    if (POSE.kind) endPose(true);
    let back = null;
    if (o.at && o.side !== false && SIDE_KINDS.has(kind) && o.at.y < player.y - 2) {
      back = { x: player.x, y: player.y, dir: player.dir };
      const s = player.x <= o.at.x ? -1 : 1, sd = o.side || 13;
      const p = spotBeside(o.at.x, o.at.y + 4, [[s * sd, 0], [-s * sd, 0], [s * sd, 12], [-s * sd, 12]]); player.x = p.x; player.y = p.y; // 친구가 한쪽에 있으면 반대쪽으로
    } else if (peerAt(player.x, player.y, 7)) { // 친구와 딱 겹쳐 서 있으면 옆으로 한 걸음
      const p = spotBeside(player.x, player.y, [[14, 0], [-14, 0], [0, 12]]);
      if (p.x !== player.x || p.y !== player.y) { back = { x: player.x, y: player.y, dir: player.dir }; player.x = p.x; player.y = p.y; }
    }
    if (o.at) { const dx = o.at.x - player.x, dy = o.at.y - player.y; if (Math.hypot(dx, dy) > 3) player.dir = dirOf(dx, dy); }
    if (o.dir != null) player.dir = o.dir;
    Object.assign(POSE, { kind, t: 0, dur: o.dur || POSE_DUR[kind] || 1, at: o.at || null, item: o.item || null, ok: o.ok !== false, lock: o.lock !== false, done: o.done || null, keep: o.keep || null, c: o.color || null, hide: kind === 'inside', back });
    if (riding && POSE.lock) riding = false;
    if (POSE.lock) state = 'busy';
    if (POSE.hide) player.hide = true;
    player.step = 0;
  };
  state === 'menu' && o.lock !== false ? setTimeout(go, 0) : go(); // 메뉴가 닫히면서 상태를 되돌리니까 그 뒤에 시작해요
}
function endPose(cancel = false) {
  const { done, item, lock, hide, back } = POSE; POSE.kind = null;
  if (hide) player.hide = false;
  if (back) Object.assign(player, back);
  if (lock && state === 'busy') state = 'play';
  if (cancel) return;
  if (item) popItem(item);
  if (done) done();
}
function updatePose(dt) {
  updatePeerPoses(dt);
  for (let i = POPS.length - 1; i >= 0; i--) if ((POPS[i].t += dt) > 1.1) POPS.splice(i, 1);
  if (!POSE.kind) return;
  POSE.t += dt;
  if (POSE.keep ? POSE.keep() : POSE.t < POSE.dur) return;
  endPose();
}
const popItem = (e) => POPS.push({ e, t: 0 });
// 몸이 살짝 움직여요 (위로 +)
// 그리는 데 쓰는 '활동하는 사람' (나 · 온라인 친구 둘 다)
const myPoseActor = () => ({ kind: POSE.kind, t: POSE.t, dur: POSE.dur, at: POSE.at, item: POSE.item, ok: POSE.ok, c: POSE.c, x: player.x, y: player.y, dir: player.dir, look });
function poseLift(A = POSE) {
  const k = A.kind, t = A.t; if (!k) return 0;
  if (k === 'pick' || k === 'milk') return -Math.max(0, Math.sin(Math.min(1, t / A.dur) * Math.PI)) * 1.5; // 쪼그려 앉기
  if (k === 'build') return -Math.abs(Math.sin(t * 9)) * 1.2;
  if (k === 'dance') return Math.abs(Math.sin(t * 9)) * 4;
  if (k === 'look' || k === 'raise') return 1; // 까치발
  if (k === 'dig') return Math.sin(t * 7) > 0.6 ? -1 : 0;
  if (k === 'zen') return -2 + Math.sin(t * 2) * 0.6; // 앉아서 숨 고르기
  if (k === 'float') return 6 + Math.sin(t * 3) * 4; // 둥실둥실
  if (k === 'play') return Math.sin(t * 8) > 0.5 ? 0.6 : 0;
  return 0;
}
// 손 · 입 위치 (보는 방향마다)
const poseHand = (X, Y, d) => [[X + 3, Y - 10], [X + 7, Y - 12], [X - 7, Y - 11], [X + 7, Y - 11]][d]; // 뒷모습일 땐 옆으로 들어서 보이게
const poseMouth = (X, Y, d) => [[X, Y - 18], [X, Y - 19], [X - 6, Y - 19], [X + 6, Y - 19]][d];
let pawLook = null;
function paw(g, x, y) { const l = pawLook || look; px(shade(l.color, 0.55), x - 1, y - 1, 3, 3, g); px(css(l.color), x, y, 1, 1, g); }
function line(g, c, w, x0, y0, x1, y1) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function emo(g, e, x, y, s = 8) { g.font = `${s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); g.textBaseline = 'alphabetic'; }
function steam(g, x, y, t, n = 3) { for (let i = 0; i < n; i++) { const p = (t * 0.8 + i / n) % 1; g.globalAlpha = 0.7 * (1 - p); disc('#ffffff', x + Math.sin(t * 3 + i * 2) * 2, y - p * 12, 1 + p * 1.5, g); } g.globalAlpha = 1; }
function drawPose(g, A = myPoseActor()) {
  pawLook = A.look;
  const k = A.kind, t = A.t, p = Math.min(1, t / A.dur), d = A.dir, [vx, vy] = POSE_V[d];
  const X = q(A.x), Y = q(A.y - poseLift(A)), [hx, hy] = poseHand(X, Y, d), [mx, my] = poseMouth(X, Y, d);
  const at = A.at || { x: X + vx * 16, y: Y + vy * 12 - (vy ? 0 : 2) };
  if (k === 'rod') { // 🎣 낚싯대를 드리우고 기다렸다가, 끝에 휙 당겨요
    const tug = p > 0.72, bend = tug ? Math.sin(t * 30) * 2 : 0;
    const tipX = at.x - vx * 4 + (vx ? 0 : 5), tipY = at.y - 16 + bend + (tug ? -4 : 0);
    line(g, '#6b3d1e', 1.5, hx, hy, tipX, tipY);
    const bob = !tug && Math.sin(t * 5) > 0.7 ? 1 : 0, by = at.y - 1 + bob - (tug ? 3 : 0);
    line(g, 'rgba(255,255,255,.9)', 0.5, tipX, tipY, at.x, by);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(at.x, at.y + 1, 3 + ((t * 2) % 1) * 3, 1.2 + ((t * 2) % 1), 0, 0, Math.PI * 2); g.stroke();
    px('#e0435a', at.x - 1, by - 2, 3, 2, g); px('#ffffff', at.x - 1, by, 3, 1, g);
    if (tug && A.ok) { const u = (p - 0.72) / 0.28; disc('#9ec8e8', at.x + (hx - at.x) * u * 0.4, by - 4 - u * 10, 2, g, 0.6); px('#2b1a12', at.x + (hx - at.x) * u * 0.4 + 1, by - 5 - u * 10, 1, 1, g); }
    paw(g, hx, hy);
  } else if (k === 'pick' || k === 'give') { // 🍓 손을 뻗어 톡 따요
    const u = k === 'give' ? Math.min(1, p * 2) : Math.abs(Math.sin(p * Math.PI * 2)) * 0.9;
    const ex = hx + (at.x - hx) * u * 0.8, ey = hy + (at.y - 4 - hy) * u * 0.8;
    if (k === 'give' && A.item) emo(g, A.item, ex, ey - 4, 7);
    paw(g, ex, ey);
    if (k === 'pick' && Math.sin(p * Math.PI * 4) > 0.8) for (let i = 0; i < 3; i++) px(A.c || '#8fdc6a', at.x - 3 + i * 3, at.y - 8 - ((t * 20 + i * 3) % 6), 1, 1, g);
  } else if (k === 'dig') { // ⛏️ 삽으로 푹푹
    const up = (Math.sin(t * 7) + 1) / 2, gx = X + vx * 9 + (vx ? 0 : 7), gy = Y + vy * 3 - 1; // 발 옆 땅을 파요
    const tx = hx + (gx - hx) * 0.2, ty = hy - 6 - up * 4;
    line(g, '#8a5a2b', 1.2, tx, ty, gx, gy - up * 5);
    px('#b8c0cc', gx - 2, gy - up * 5 - 1, 4, 3, g); px('#8a929e', gx - 2, gy - up * 5 + 2, 4, 1, g);
    paw(g, tx, ty); paw(g, hx, hy);
    if (up < 0.3) for (let i = 0; i < 4; i++) { const a = t * 13 + i * 1.7; px(A.c || '#8a5a2b', gx + Math.cos(a) * (2 + i), gy - 2 - Math.abs(Math.sin(a)) * (3 + i * 2), 2, 2, g); }
  } else if (k === 'water') { // 💧 물뿌리개로 쪼르르
    const cx = hx + vx * 4 + (vx ? 0 : 4), cy = hy - 2;
    px('#5d9ad6', cx - 3, cy - 2, 6, 5, g); px('#3f6db0', cx - 3, cy + 2, 6, 1, g); line(g, '#5d9ad6', 1, cx + (vx < 0 ? -3 : 3), cy, cx + (vx < 0 ? -7 : 7), cy - 3);
    const sx = cx + (vx < 0 ? -7 : 7), sy = cy - 3;
    for (let i = 0; i < 5; i++) { const f = (t * 2.5 + i / 5) % 1; px('#8fd3ff', sx + (at.x - sx) * f + Math.sin(i) * 1.5, sy + (at.y - 2 - sy) * f + f * f * 4, 1, 2, g); }
    paw(g, hx, hy);
  } else if (k === 'cook') { // 🍲 냄비를 휘휘 저어요
    const bx = X + vx * 9, by = Y - 5 + (vy < 0 ? -4 : 0);
    disc('#5b5b6b', bx, by, 5, g, 0.5); px('#3b3b48', bx - 5, by, 11, 2, g); disc(A.c || '#ffb36b', bx, by - 1, 4, g, 0.3);
    const a = t * 7, sx = bx + Math.cos(a) * 2.5, sy = by - 1 + Math.sin(a) * 0.8;
    line(g, '#a8744a', 1, sx, sy, sx + 3, sy - 8); paw(g, sx + 3, sy - 8);
    steam(g, bx, by - 4, t);
  } else if (k === 'craft') { // 🛠️ 손으로 조물조물
    const bx = X + vx * 8, by = Y - 9 + (vy < 0 ? -3 : 0), w = Math.sin(t * 12) * 2;
    paw(g, bx - 3 + w, by); paw(g, bx + 3 - w, by);
    if (A.item) emo(g, A.item, bx, by - 1, 6);
    if (Math.sin(t * 8) > 0.5) { px('#fff6a0', bx - 6, by - 6, 1, 1, g); px('#ffffff', bx + 5, by - 4, 1, 1, g); }
  } else if (k === 'eat' || k === 'drink') { // 🍙 냠냠 · 🥤 꿀꺽
    const bite = Math.abs(Math.sin(t * 6)), fx = hx + (mx - hx) * bite, fy = hy + (my + 2 - hy) * bite;
    if (d !== 1) {
      if (k === 'drink') { px('#ffffff', fx - 2, fy - 3, 4, 5, g); px(A.c || '#8fd3ff', fx - 1, fy - 2, 2, 3, g); }
      else emo(g, A.item || '🍙', fx, fy - 2, 7);
    }
    paw(g, fx, fy + 1);
    if (bite > 0.9 && d !== 1) px(k === 'drink' ? '#8fd3ff' : '#ffe0a0', mx + (Math.sin(t * 9) > 0 ? 3 : -3), my + 3, 1, 1, g);
  } else if (k === 'milk') { // 🥛 양동이에 쭉쭉
    const bx = X + vx * 10, by = Y + 1;
    px('#b8c0cc', bx - 3, by - 5, 7, 5, g); px('#8a929e', bx - 3, by - 1, 7, 1, g); px('#ffffff', bx - 2, by - 5, 5, 1, g);
    const s = Math.sin(t * 10);
    paw(g, bx - 3, by - 10 + (s > 0 ? 2 : 0)); paw(g, bx + 3, by - 10 + (s > 0 ? 0 : 2));
    for (let i = 0; i < 3; i++) { const f = (t * 3 + i / 3) % 1; px('#ffffff', bx + (i - 1) * 2, by - 9 + f * 4, 1, 1, g); }
  } else if (k === 'shear') { // ✂️ 싹둑싹둑 · 솜이 폴폴
    const op = Math.sin(t * 14) > 0 ? 2 : 0, sx = X + vx * 12, sy = Y - 12;
    line(g, '#9aa6b8', 1, hx, hy, sx - op, sy - 2); line(g, '#9aa6b8', 1, hx, hy, sx + op, sy + 2);
    paw(g, hx, hy);
    for (let i = 0; i < 4; i++) { const f = (t * 0.9 + i / 4) % 1; g.globalAlpha = 1 - f; disc('#ffffff', sx + Math.sin(i * 2.3 + t) * 6 * f, sy - f * 14, 1.5 + f, g); }
    g.globalAlpha = 1;
  } else if (k === 'build') { // 🏰 토닥토닥 쌓기
    const s = Math.sin(t * 9), bx = X + vx * 10 + (vx ? 0 : 6), by = Y - 1;
    paw(g, bx - 3, by - 4 + (s > 0 ? 2 : 0)); paw(g, bx + 3, by - 4 + (s > 0 ? 0 : 2));
    for (let i = 0; i < 3; i++) { const a = t * 11 + i * 2.1; px(A.c || '#e8c98a', bx + Math.cos(a) * 5, by - 2 - Math.abs(Math.sin(a)) * 5, 1, 1, g); }
  } else if (k === 'flute') { // 🎋 피리를 불어요 · 음표가 둥실
    if (d !== 1) { const s = d === 2 ? -1 : 1, x0 = d === 0 ? mx - 5 : mx, x1 = d === 0 ? mx + 6 : mx + s * 9; line(g, '#8fb84a', 1.5, x0, my + 1, x1, my + 2); px('#3f6a2a', (x0 + x1) / 2, my + 1, 1, 1, g); paw(g, x0 + 2, my + 3); paw(g, x1 - (d === 0 ? 2 : s * 2), my + 3); }
    for (let i = 0; i < 2; i++) { const f = (t * 0.7 + i / 2) % 1; g.globalAlpha = 1 - f; g.fillStyle = '#5b4a8a'; emo(g, i ? '♪' : '♫', X + 8 + Math.sin(t * 2 + i) * 4, Y - 26 - f * 14, 7); }
    g.globalAlpha = 1;
  } else if (k === 'read') { // 📖 책장을 넘겨요
    if (d !== 1) { const bx = X + vx * 4, by = Y - 11; px('#7a4a28', bx - 5, by - 3, 11, 6, g); px('#fff6e6', bx - 4, by - 3, 4, 5, g); px('#fff6e6', bx + 1, by - 3, 4, 5, g); if (Math.sin(t * 2) > 0.6) px('#ffffff', bx, by - 4, 3, 5, g); paw(g, bx - 5, by + 1); paw(g, bx + 5, by + 1); }
  } else if (k === 'raise') { // 🏮 머리 위로 들어 올려요
    const u = Math.min(1, p * 1.6), lx = X, ly = Y - 26 - u * 8;
    line(g, '#8a5a2b', 0.6, lx, ly + 4, lx, ly + 7);
    px('#e8423a', lx - 3, ly - 4, 7, 7, g); px('#ffd84a', lx - 2, ly - 2, 5, 3, g); px('#7a2a1a', lx - 3, ly - 5, 7, 1, g);
    g.globalAlpha = 0.25 + Math.sin(t * 6) * 0.1; disc('#ffd84a', lx, ly, 8, g); g.globalAlpha = 1;
    paw(g, X - 4, ly + 7); paw(g, X + 4, ly + 7);
  } else if (k === 'throw') { // 🍾 멀리 휙
    const u = p, tx = X + vx * 46, ty = Y + vy * 30 - 6, bx = hx + (tx - hx) * u, by = hy + (ty - hy) * u - Math.sin(u * Math.PI) * 18;
    g.save(); g.translate(bx, by); g.rotate(u * 9); px('#7fd0a8', -1, -3, 3, 6, g); px('#c98a2e', 0, -4, 1, 1, g); g.restore();
    paw(g, hx + vx * (1 - u) * 2, hy - (1 - u) * 4);
  } else if (k === 'look') { // 🔭 까치발 들고 저 멀리
    if (Math.sin(t * 4) > 0) emo(g, '✨', X + 9, Y - 30, 6);
  } else if (k === 'zen') { // 🧘 방석에 앉아 쉬어요 (나뭇잎 · z 가 둥실)
    px('#c8503a', X - 7, Y - 2, 14, 3, g); px('#e8784a', X - 6, Y - 3, 12, 1, g);
    for (let i = 0; i < 2; i++) { const f = (t * 0.5 + i / 2) % 1; g.globalAlpha = 1 - f; emo(g, A.item || (i ? '🍃' : '✨'), X + (i ? -9 : 9) + Math.sin(t + i) * 2, Y - 26 - f * 12, 6); }
    g.globalAlpha = 1;
  } else if (k === 'float') { // 🧑‍🚀 무중력: 팔다리를 쭉 펴고 둥실
    paw(g, X - 9, Y - 16 + Math.sin(t * 3) * 2); paw(g, X + 9, Y - 16 - Math.sin(t * 3) * 2);
    for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * 1.6; px(i % 2 ? '#fff6a0' : '#ffffff', X + Math.cos(a) * 16, Y - 14 + Math.sin(a) * 9, 1, 1, g); }
    g.globalAlpha = 0.3; disc('#000000', A.x, A.y, 6, g, 0.35); g.globalAlpha = 1;
  } else if (k === 'play') { // 🎹 건반을 통통
    const s = Math.sin(t * 12), kx = X + vx * 6, ky = Y - 9 + (vy < 0 ? -2 : 0);
    paw(g, kx - 3, ky + (s > 0 ? 1 : 0)); paw(g, kx + 3, ky + (s > 0 ? 0 : 1));
    for (let i = 0; i < 2; i++) { const f = (t * 0.8 + i / 2) % 1; g.globalAlpha = 1 - f; g.fillStyle = '#c3a6ff'; emo(g, i ? '♪' : '♬', X - 8 + Math.sin(t * 2 + i) * 5, Y - 26 - f * 14, 7); }
    g.globalAlpha = 1;
  } else if (k === 'inside') { // 🏠 안에서 쉬는 중 (김이 폴폴)
    steam(g, at.x, at.y - 24, t, 4); if (Math.sin(t * 3) > 0) emo(g, '💤', at.x + 10, at.y - 26, 6);
  }
}
drawHooks.push((list) => { if (POSE.kind && !POSE.hide && !player.hide) list.push({ y: player.y + 0.5, draw: (g) => drawPose(g) }); else if (POSE.kind === 'inside') list.push({ y: player.y + 30, draw: (g) => drawPose(g) }); });
overlayHooks.push((g) => {
  for (const o of POPS) { const u = o.t / 1.1; g.globalAlpha = Math.min(1, (1 - u) * 3); emo(g, o.e, player.x, player.y - 34 - u * 14 + Math.sin(u * Math.PI) * -3, 10); }
  g.globalAlpha = 1;
});

/* ---------- 🌐 온라인 친구도 활동 모습이 보여요 ---------- */
const POSE_KINDS = ['rod', 'pick', 'give', 'dig', 'water', 'cook', 'craft', 'eat', 'drink', 'milk', 'shear', 'build', 'flute', 'read', 'raise', 'throw', 'look', 'inside', 'dance', 'float', 'zen', 'play'];
// 친구에게 보내는 내 활동 모습 (없으면 null)
const myPoseNet = () => (POSE.kind ? { k: POSE.kind, i: POSE.item || '', c: POSE.c || '', ok: POSE.ok, d: Math.round(Math.min(POSE.keep ? 99 : POSE.dur, 99) * 10) / 10, ...(POSE.at ? { ax: Math.round(POSE.at.x), ay: Math.round(POSE.at.y) } : {}) } : null);
function applyPeerPose(p, po) {
  if (!po || !POSE_KINDS.includes(po.k)) { p.pose = null; return; }
  const same = p.pose && p.pose.kind === po.k && p.pose.ax === po.ax && p.pose.ay === po.ay;
  p.pose = { kind: po.k, t: same ? p.pose.t : 0, dur: po.d || POSE_DUR[po.k] || 1, at: typeof po.ax === 'number' ? { x: po.ax, y: po.ay } : null, ax: po.ax, ay: po.ay, item: po.i || null, ok: po.ok !== false, c: /^#[0-9a-f]{3,6}$/i.test(po.c || '') ? po.c : null };
}
function updatePeerPoses(dt) { for (const p of ON.peers.values()) if (p.pose) p.pose.t += dt; }
const peerPoseActor = (p) => ({ ...p.pose, x: p.x, y: p.y, dir: p.dir, look: p.look });
drawHooks.push((list) => {
  for (const p of ON.peers.values()) {
    if (!p.pose || !peerVisible(p)) continue;
    const A = peerPoseActor(p);
    list.push({ y: A.kind === 'inside' ? p.y + 30 : p.y + 0.5, draw: (g) => drawPose(g, A) });
  }
});
