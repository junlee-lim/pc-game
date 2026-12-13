/* =========================================================
   🎣 낚시 · 🐞 곤충 채집 · 📖 도감(G)
   물고기 · 곤충 종류와 보상은 3D 버전과 같고, 도감(fishDex · bugDex)도 같이 써요.
   ========================================================= */
const FISH = [
  { id: 'minnow', name: '송사리', emoji: '🐟', coins: 1, w: 30, diff: 0.15, color: '#9fc4d8' },
  { id: 'crab', name: '꽃게', emoji: '🦀', coins: 2, w: 18, diff: 0.35, color: '#e8604a' },
  { id: 'tropical', name: '열대어', emoji: '🐠', coins: 2, w: 18, diff: 0.4, color: '#ffb02e' },
  { id: 'starfish', name: '불가사리', emoji: '⭐', coins: 2, w: 10, diff: 0.3, color: '#ffd166' },
  { id: 'puffer', name: '복어', emoji: '🐡', coins: 3, w: 12, diff: 0.55, color: '#e8d48a' },
  { id: 'squid', name: '오징어', emoji: '🦑', coins: 3, w: 10, diff: 0.55, color: '#f0b8c8' },
  { id: 'octopus', name: '문어', emoji: '🐙', coins: 4, w: 7, diff: 0.7, color: '#d9607e' },
  { id: 'boot', name: '낡은 장화', emoji: '👢', coins: 0, w: 8, diff: 0.1, color: '#8a5a3c' },
  { id: 'jelly', name: '달빛 해파리', emoji: '🪼', coins: 5, w: 9, diff: 0.6, hint: '밤에만 나와요', color: '#c8b8ff' },
  { id: 'rainbow', name: '무지개 물고기', emoji: '🌈', coins: 10, w: 2, diff: 0.85, hint: '무지개가 뜨면 잘 잡혀요', color: '#ff8fb1' },
];
function rollFish() {
  const pool = FISH.map((f) => [f, f.id === 'jelly' ? (todNow() > 1.5 ? 12 : 0) : f.w]);
  let r = Math.random() * pool.reduce((a, [, w]) => a + w, 0);
  for (const [f, w] of pool) if ((r -= w) <= 0) return f;
  return FISH[0];
}

/* ---------- 🎣 낚시 ---------- */
// 낚시 자리: 선착장 끝 (오른쪽 바다로 던져요)
const FISH_SPOTS = [{ x: (CX + 1) * T + 10, y: 57 * T + 8, dir: 3, name: '선착장 끝' }]; // 호숫가 데크는 불꽃놀이 구경 자리예요
for (const sp of FISH_SPOTS) interact({ x: sp.x, y: sp.y, r: 22, label: `🎣 ${sp.name}에서 낚시하기`, action: () => startFishing(sp) });
const reel = document.createElement('div');
reel.id = 'reel'; reel.className = 'panel hidden';
reel.innerHTML = '<div class="reel-title">🎣 영차영차! 초록 칸에서 <kbd>Space</kbd></div><div class="reel-track"><div class="reel-zone"></div><div class="reel-mark"></div></div>';
document.body.appendChild(reel);
const F = { phase: 'off', t: 0, spot: null, bob: { x: 0, y: 0 }, fish: null, zone: [0, 1], speed: 2, wait: 3 };
function startFishing(sp) {
  if (riding) riding = false;
  if (follower) setFollower(null);
  state = 'fish'; F.spot = sp;
  player.x = sp.x; player.y = sp.y; player.dir = sp.dir; player.step = 0;
  $('prompt').innerHTML = '<kbd>Space</kbd> 찌가 쏙! 들어가면 당기기 · <kbd>Esc</kbd> 그만하기'; $('prompt').classList.remove('hidden');
  castLine();
}
function castLine() {
  F.phase = 'cast'; F.t = 0;
  F.target = F.spot.dir === 3 ? { x: F.spot.x + rr(64, 84), y: F.spot.y + rr(-12, -2) } : { x: F.spot.x + rr(-18, 18), y: F.spot.y - rr(50, 70) };
  beep(700, 0.15, 'triangle', 0.04); beep(500, 0.15, 'triangle', 0.03, 0.12);
}
function endFishing() { state = 'play'; F.phase = 'off'; reel.classList.add('hidden'); $('prompt').classList.add('hidden'); }
function fishKey(code) {
  if (code === 'Escape') { endFishing(); return; }
  if (!['Space', 'KeyE', 'Enter'].includes(code)) return;
  if (F.phase === 'wait' || F.phase === 'cast') say(player, pick(['아직이야… 조용히 기다리자 🤫', '찌가 움직일 때까지 기다려요~']), 1.6);
  else if (F.phase === 'bite') {
    F.phase = 'reel'; F.t = 0; F.fish = rollFish();
    const w = lerp(0.36, 0.13, F.fish.diff), a = rr(0.08, 0.92 - w);
    F.zone = [a, a + w]; F.speed = 2.0 + F.fish.diff * 3.2;
    const z = reel.querySelector('.reel-zone'); z.style.left = a * 100 + '%'; z.style.width = w * 100 + '%';
    reel.classList.remove('hidden'); sfx.select();
  } else if (F.phase === 'reel') {
    const m = (Math.sin(F.t * F.speed - Math.PI / 2) + 1) / 2, fish = F.fish;
    reel.classList.add('hidden');
    if (m >= F.zone[0] && m <= F.zone[1]) {
      S.fishDex[fish.id] = (S.fishDex[fish.id] || 0) + 1;
      const first = S.fishDex[fish.id] === 1;
      persist(); // 🎣 낚시는 코인 없이 도감 · 경험치만
      fish.id !== 'boot' ? sfx.fanfare() : sfx.no();
      say(player, fish.id === 'boot' ? '👢 …낡은 장화잖아! 하하' : `${fish.emoji} ${fish.name}을(를) 낚았다!`, 3);
      if (first) toast(`📖 새로운 물고기! ${fish.emoji} ${fish.name} 도감에 기록했어요 (G)`, 3.2);
      addXP(6 + (first ? 10 : 0), '낚시'); if (fish.id !== 'boot') daily('fish');
      F.caught = fish;
      if (typeof onFishCaught === 'function') onFishCaught(fish); // 🎣 낚시 대회 점수
      if (fish.id !== 'boot' && typeof guideEv === 'function') guideEv('fish'); // 🌱 처음 온 날
    } else { sfx.no(); say(player, pick(['앗, 도망갔다! 🫧', '아깝다~ 다음엔 꼭!']), 2.4); F.caught = null; }
    F.phase = 'result'; F.t = 0;
  }
}
function updateFishing(dt) {
  F.t += dt;
  const tip = rodTip();
  if (F.phase === 'cast') {
    const k = Math.min(F.t / 0.6, 1);
    F.bob = { x: lerp(tip.x, F.target.x, k), y: lerp(tip.y, F.target.y, k) - Math.sin(k * Math.PI) * 20 };
    if (k >= 1) { F.phase = 'wait'; F.wait = rr(2, 6); F.t = 0; beep(300, 0.08, 'triangle', 0.05); }
  } else if (F.phase === 'wait') {
    F.bob = { x: F.target.x, y: F.target.y + Math.sin(elapsed * 2.4) * 0.6 };
    if (F.t > F.wait) { F.phase = 'bite'; F.t = 0; beep(1200, 0.06, 'square', 0.05); beep(1200, 0.06, 'square', 0.05, 0.1); say(player, '❗', 1); }
  } else if (F.phase === 'bite') {
    F.bob = { x: F.target.x, y: F.target.y + 2 + Math.sin(F.t * 30) * 1.2 };
    if (F.t > 1.0) { say(player, '너무 늦었다… 미끼만 먹고 갔어 🐟', 2.2); F.phase = 'wait'; F.wait = rr(2.5, 6); F.t = 0; }
  } else if (F.phase === 'reel') {
    const m = (Math.sin(F.t * F.speed - Math.PI / 2) + 1) / 2;
    reel.querySelector('.reel-mark').style.left = m * 100 + '%';
    F.bob = { x: F.target.x + Math.sin(F.t * 9) * 1.5, y: F.target.y + 1 };
  } else if (F.phase === 'result') {
    F.bob = { x: lerp(F.bob.x, tip.x, Math.min(1, dt * 5)), y: lerp(F.bob.y, tip.y, Math.min(1, dt * 5)) };
    if (F.t > 1.6) castLine();
  }
}
const rodTip = () => (F.spot && F.spot.dir === 3 ? { x: player.x + 18, y: player.y - 24 } : { x: player.x + 10, y: player.y - 34 });
overlayHooks.push((g) => {
  if (state !== 'fish') return;
  const tip = rodTip(), b = F.bob;
  // 낚싯대 · 줄 · 찌
  g.strokeStyle = '#6b3d1e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(player.x + 4, player.y - 14); g.lineTo(tip.x, tip.y); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + 6, b.x, b.y); g.stroke();
  if (F.phase !== 'cast' && F.phase !== 'result') { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(b.x, b.y + 1, 5 + Math.sin(elapsed * 3) * 1, 2, 0, 0, Math.PI * 2); g.stroke(); }
  // 찌: 크게 그리고, 입질(bite) 땐 물속으로 쏙 들어가며 물보라가 퍼져요
  if (F.phase === 'bite') {
    const k = (F.t * 3) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.9 - k * 0.8})`; g.lineWidth = 1; g.beginPath(); g.ellipse(b.x, b.y + 1, 4 + k * 10, 1.5 + k * 4, 0, 0, Math.PI * 2); g.stroke();
    px('#e0435a', b.x - 2, b.y - 1, 5, 2); px('#ffffff', b.x - 1, b.y - 3, 3, 1);
    if (Math.sin(F.t * 18) > -0.3) { px('#ffffff', b.x - 1, b.y - 12, 3, 6); px('#e0435a', b.x, b.y - 11, 1, 3); px('#e0435a', b.x, b.y - 7, 1, 1); } // ❗ 표시
  } else {
    px('#2b1a12', b.x - 3, b.y - 5, 7, 7); px('#ffffff', b.x - 2, b.y - 4, 5, 3); px('#e0435a', b.x - 2, b.y - 1, 5, 2); px('#2b1a12', b.x, b.y - 7, 1, 2);
  }
  if (F.phase === 'result' && F.caught) { const s = Math.min(1, F.t * 2); g.fillStyle = F.caught.color; g.beginPath(); g.ellipse(player.x, player.y - 46 - s * 4, 6, 3, 0, 0, Math.PI * 2); g.fill(); px('#2b1a12', player.x + 3, player.y - 47 - s * 4, 1, 1); }
});

/* ---------- 🐞 곤충 ---------- */
const SEASON_ID = ['spring', 'summer', 'autumn', 'winter'];
const BUGS = [
  { id: 'butterfly', seasons: ['spring', 'summer'], name: '노랑나비', emoji: '🦋', when: () => todNow() < 1.5, home: 'flower', fly: true, hint: '맑은 낮, 꽃밭', c: ['#ffd84a', '#3b2a25'] },
  { id: 'ladybug', seasons: ['spring', 'summer', 'autumn'], name: '무당벌레', emoji: '🐞', when: () => todNow() < 1.5, home: 'bush', hint: '낮, 풀숲', c: ['#e0352e', '#2b1a12'] },
  { id: 'bee', seasons: ['spring', 'summer'], name: '꿀벌', emoji: '🐝', when: () => todNow() < 1.2, home: 'sunflower', fly: true, hint: '낮, 해바라기 밭', c: ['#ffc21c', '#2b1a12'] },
  { id: 'beetle', seasons: ['summer'], name: '장수풍뎅이', emoji: '🪲', when: () => todNow() > 1.2, home: 'tree', hint: '저녁~밤, 나무', c: ['#5a3018', '#2b1a12'] },
  { id: 'cricket', seasons: ['summer', 'autumn'], name: '귀뚜라미', emoji: '🦗', when: () => todNow() > 1.5, home: 'grass', hint: '밤, 풀밭', c: ['#6b8a3c', '#3b4a20'] },
  { id: 'firefly', seasons: ['summer'], name: '반딧불이', emoji: '✨', when: () => todNow() > 1.6, home: 'hill', fly: true, hint: '밤, 낮잠 언덕', c: ['#f4ff8a', '#3b4a20'] },
  { id: 'snail', seasons: ['spring', 'summer', 'autumn'], name: '달팽이', emoji: '🐌', when: () => false, home: 'grass', hint: '비 오는 날이나 비 온 뒤 (날씨는 다음 단계에서!)', c: ['#c98a52', '#e8d8b0'] },
  { id: 'frog', seasons: ['spring', 'summer'], name: '청개구리', emoji: '🐸', when: () => false, home: 'pond', hint: '비 오는 날, 호숫가 (날씨는 다음 단계에서!)', c: ['#5fbf4a', '#2b1a12'] },
  { id: 'dragonfly', seasons: ['summer', 'autumn'], name: '고추잠자리', emoji: '🔸', when: () => todNow() > 0.6 && todNow() < 1.6, home: 'grass', fly: true, hint: '노을 질 무렵', c: ['#e8604a', '#ffffff'] },
];
const inSeason = (b) => b.seasons.includes(SEASON_ID[S.season]);
// 곤충이 사는 곳
const HOMES = { flower: [], bush: [], sunflower: [], tree: [], grass: [], hill: [], pond: [] };
for (const o of objects) {
  if (!o.img) continue;
  const h = o.img.height, w = o.img.width;
  if (o.flat) HOMES.flower.push([o.x, o.y - 6]);
  else if (h === 50 && w === 32) HOMES.tree.push([o.x, o.y - 20]);
  else if (h === 16 && w === 20) HOMES.bush.push([o.x, o.y - 8]);
  else if (h === 30 && w === 14) HOMES.sunflower.push([o.x, o.y - 26]);
}
for (let i = 0; i < 80; i++) { const x = 3 + Math.floor(Math.random() * (MW - 6)), y = 3 + Math.floor(Math.random() * (MH - 6)); if (at(x, y) === G.GRASS && !solid[y][x]) HOMES.grass.push([x * T + 8, y * T + 10]); }
for (let i = 0; i < 12; i++) HOMES.hill.push([(10 + Math.random() * 10) * T, (24 + Math.random() * 8) * T]);
for (let x = 29; x <= 51; x++) for (let y = 3; y <= 13; y++) if (at(x, y) === G.GRASS && (at(x, y - 1) === G.LAKE || at(x - 1, y) === G.LAKE || at(x + 1, y) === G.LAKE)) HOMES.pond.push([x * T + 8, y * T + 10]);
const bugSlots = Array.from({ length: 9 }, () => ({ bug: null, cool: rr(1, 6) }));
function spawnBug(s) {
  const avail = BUGS.filter((b) => inSeason(b) && b.when() && HOMES[b.home].length);
  if (!avail.length) { s.cool = 8; return; }
  const b = pick(avail), h = pick(HOMES[b.home]);
  if (Math.hypot(h[0] - player.x, h[1] - player.y) < 60) { s.cool = 2; return; } // 바로 옆엔 안 생겨요
  Object.assign(s, { bug: b, x: h[0], y: h[1], hx: h[0], hy: h[1], ph: Math.random() * 6, flee: 0, life: rr(50, 90) });
}
function despawnBug(s, cool = rr(8, 18)) { s.bug = null; s.cool = cool; }
function updateBugs(dt) {
  if (SC !== OUTDOOR) return;
  const loud = player.running || riding;
  for (const s of bugSlots) {
    if (!s.bug) { if (state === 'play') { s.cool -= dt; if (s.cool <= 0) spawnBug(s); } continue; }
    s.ph += dt; s.life -= dt;
    if (s.flee > 0) { s.flee -= dt; s.y -= dt * 60; s.x += Math.sin(s.ph * 8) * dt * 40; if (s.flee <= 0) despawnBug(s); continue; }
    if ((!s.bug.when() || !inSeason(s.bug) || s.life <= 0) && Math.hypot(s.x - player.x, s.y - player.y) > 80) { despawnBug(s, 3); continue; }
    if (s.bug.fly) { s.x = s.hx + Math.sin(s.ph * 0.9) * 10; s.y = s.hy + Math.sin(s.ph * 1.7) * 5 - 6; }
    else if (s.bug.id === 'cricket' || s.bug.id === 'ladybug') { s.x = s.hx + Math.sin(s.ph * 0.4) * 4; s.y = s.hy; }
    // 달리거나 자전거로 가까이 오면 놀라서 도망가요
    if (loud && player.moving && Math.hypot(s.x - player.x, s.y - player.y) < 40) { s.flee = 1; if (Math.random() < 0.5) say(player, riding ? '앗, 도망갔다! 자전거에서 내려서 살금살금~ 🤫' : JOY.run ? '앗, 도망갔다! C 버튼을 끄고 살금살금~ 🤫' : '앗, 도망갔다! 달리지 말고 살금살금~ 🤫', 2.4); }
  }
}
nearHooks.push((fx, fy) => {
  if (SC !== OUTDOOR) return null;
  let best = null;
  for (const s of bugSlots) { if (!s.bug || s.flee > 0) continue; const d = Math.hypot(s.x - fx, s.y - fy + 4); if (d < 16 && (!best || d < best.d)) best = { d, label: `${s.bug.emoji} ${s.bug.name} 잡기`, action: () => catchBug(s) }; }
  return best;
});
function catchBug(s) {
  const bug = s.bug; if (!bug) return;
  const n = (S.bugDex[bug.id] || 0) + 1; S.bugDex[bug.id] = n;
  despawnBug(s);
  if (n === 1) { S.coins += 3; sfx.fanfare(); toast(`📖 새로운 곤충! ${bug.emoji} ${bug.name}을(를) 도감에 기록했어요 (+3🪙)`, 3.5); } else sfx.ding();
  persist(); addXP(5 + (n === 1 ? 10 : 0), '곤충 채집'); daily('bug');
  say(player, `${bug.emoji} ${bug.name} 잡았다! ${n > 1 ? `(${n}마리째)` : ''}`, 2.4);
  setTimeout(() => say(player, '잘 가~ 놓아줄게 👋', 1.6), 2500);
}
drawHooks.push((list) => {
  if (SC !== OUTDOOR) return;
  for (const s of bugSlots) if (s.bug) list.push({ y: s.y + (s.bug.fly ? 12 : 0), draw: (g) => drawBug(g, s) });
});
function drawBug(g, s) {
  const b = s.bug, x = q(s.x), y = q(s.y), [c1, c2] = b.c, wing = Math.sin(s.ph * 18) > 0;
  if (b.fly) disc('rgba(30,50,20,.2)', x, y + 10, 2, g, 0.4);
  if (b.id === 'butterfly' || b.id === 'dragonfly') { px(c1, x - (wing ? 4 : 3), y - 2, wing ? 3 : 2, 3, g); px(c1, x + 2, y - 2, wing ? 3 : 2, 3, g); px(c2, x, y - 2, 1, 4, g); }
  else if (b.id === 'firefly') { const a = 0.5 + Math.sin(s.ph * 3) * 0.5; g.globalAlpha = a; disc('#f4ff8a', x, y, 2, g); g.globalAlpha = 1; }
  else if (b.id === 'bee') { px(c1, x - 2, y - 1, 4, 3, g); px(c2, x - 1, y - 1, 1, 3, g); px('#ffffff', x - 1, y - (wing ? 3 : 2), 2, 1, g); }
  else { disc(c1, x, y - 1, 2, g); px(c2, x - 1, y - 3, 2, 1, g); if (b.id === 'ladybug') px(c2, x, y - 1, 1, 1, g); }
}

/* ---------- 📖 도감 (G) ---------- */
let dexBack = null; // 돌아갈 곳 (Esc 메뉴에서 열면 메뉴로)
function openDex(tab = 'fish', back) {
  if (back !== undefined) dexBack = typeof back === 'function' ? back : null;
  sfx.ok();
  const list = tab === 'fish' ? FISH : BUGS, dex = tab === 'fish' ? S.fishDex : S.bugDex;
  const found = list.filter((x) => dex[x.id]).length;
  openMenu({
    title: tab === 'fish' ? `📖 물고기 도감 (${found}/${list.length})` : `📖 곤충 도감 (${found}/${list.length})`,
    desc: () => (tab === 'fish' ? '선착장 끝에서 낚시해요. 처음 낚은 물고기는 경험치를 더 줘요 (낚시는 코인 없이 도감 · 경험치만).' : `곤충은 살금살금 걸어서 다가가야 잡혀요 (달리거나 자전거면 도망가요). 지금은 ${SEASONS[S.season][0]}이에요.`),
    items: () => [
      ...list.map((x) => ({ label: dex[x.id] ? `${x.emoji} ${x.name}` : '❔ ???', right: dex[x.id] ? `${dex[x.id]}${tab === 'fish' ? '마리' : '마리'}` : x.hint || (x.seasons ? x.seasons.map((s) => SEASONS[SEASON_ID.indexOf(s)][1]).join('') + ' ' + (x.hint || '') : ''), act: () => true })),
      { label: tab === 'fish' ? '🐞 곤충 도감 보기' : '🐟 물고기 도감 보기', act: () => { setTimeout(() => openDex(tab === 'fish' ? 'bug' : 'fish'), 0); return false; } },
      { label: '◀ 뒤로 가기', act: () => { if (dexBack) setTimeout(dexBack, 0); return false; } },
    ],
  });
}
keyHooks.push((code) => { if (code === 'KeyG') { openDex('fish', null); return true; } return false; });
