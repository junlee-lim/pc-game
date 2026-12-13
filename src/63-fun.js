/* =========================================================
   🎠 회전목마 · ♨️ 온천 · 🚲 점프대 · 📸 사진 모드 · 💾 저장 코드
   ========================================================= */

/* ---------- 🎠 회전목마 ---------- */
const HORSE_COLS = ['#ffffff', '#ffd6e6', '#d8f0ff', '#fff1c8', '#e8dcff', '#d8f5e8'];
let carouselSpin = 0, rideT = 0;
function drawHorse(g, x, y, c, dir) { // (x, y) = 발굽 아래, dir: 1 오른쪽 · -1 왼쪽을 봐요
  const dk = '#8a6a8a', mane = '#ff8fb1';
  px('#e8c060', x - 1, y - 46, 2, 46, g); px('#fff3a0', x - 1, y - 46, 1, 46, g); // 금빛 기둥
  px(dk, x - 6, y - 7, 2, 7, g); px(dk, x + 4, y - 7, 2, 7, g); px(c, x - 6, y - 7, 2, 5, g); px(c, x + 4, y - 7, 2, 5, g);
  px(dk, x - 9, y - 15, 18, 9, g); px(c, x - 8, y - 14, 16, 7, g);
  const nx = dir > 0 ? x + 5 : x - 9, hx = dir > 0 ? x + 6 : x - 12;
  px(dk, nx - 1, y - 23, 6, 10, g); px(c, nx, y - 22, 4, 9, g);
  px(dk, hx - 1, y - 24, 8, 6, g); px(c, hx, y - 23, 6, 4, g); px('#3a2010', dir > 0 ? hx + 3 : hx + 2, y - 22, 1, 1, g);
  px(mane, dir > 0 ? nx : nx + 3, y - 23, 1, 9, g);
  px(mane, dir > 0 ? x - 11 : x + 9, y - 14, 2, 7, g); // 꼬리
  px('#e0435a', x - 4, y - 16, 8, 2, g); px('#ffd84a', x - 4, y - 14, 8, 1, g); // 안장
}
function drawCarousel(g, x, y, t) { // (x, y) = 회전판 가운데
  carouselSpin += (state === 'ride' ? 1.2 : 0.4) * (t - (drawCarousel.lt || t)); drawCarousel.lt = t;
  disc('#bdb4a1', x, y + 3, 38, g, 0.46); disc('#fff1df', x, y, 37, g, 0.44); disc('#ffc2d6', x, y - 1, 33, g, 0.42);
  const horses = Array.from({ length: 6 }, (_, i) => { const a = carouselSpin + (i / 6) * Math.PI * 2; return { i, a, hx: x + Math.cos(a) * 25, hy: y + Math.sin(a) * 10 }; }).sort((a, b) => a.hy - b.hy);
  // 타고 있는 사람 (나 · 온라인 친구): 번호 순으로 말을 나눠 타요
  const riders = new Map(), HORSE_ORDER = [0, 3, 1, 4, 2, 5];
  const ids = []; if (state === 'ride') ids.push({ id: ON.id || 'me', look, eq: myEq() });
  for (const p of ON.peers.values()) if (peerVisible(p) && p.act === 'ride') ids.push({ id: p.id, look: p.look, eq: p.eq });
  ids.sort((a, b) => String(a.id).localeCompare(String(b.id))).slice(0, 6).forEach((r, k) => riders.set(HORSE_ORDER[k], r));
  const one = (h) => {
    const bob = Math.round(Math.sin(t * 3 + h.i) * 2), dir = Math.sin(h.a) > 0 ? -1 : 1; // 시계 반대 방향으로 돌아요
    drawHorse(g, h.hx, h.hy + bob, HORSE_COLS[h.i], dir);
    const who = riders.get(h.i);
    if (who) drawRider(g, q(h.hx), q(h.hy + bob - 10), who.look, dir > 0 ? 3 : 2, 0, t, who.eq, false);
  };
  horses.filter((h) => h.hy <= y).forEach(one);
  px('#fff1df', x - 4, y - 50, 8, 50, g); px('#ffd166', x - 4, y - 50, 3, 50, g); // 가운데 기둥
  horses.filter((h) => h.hy > y).forEach(one);
  // 지붕
  for (let r = 0; r < 14; r++) { const w = 88 - r * 6; if (w <= 4) break; px(r % 2 ? '#ff8fb1' : '#fff6ea', x - w / 2, y - 54 - r * 2, w, 2, g); }
  px('#ffd166', x - 44, y - 54, 88, 4, g);
  for (let i = 0; i < 11; i++) px(['#ff6b8a', '#ffd84a', '#7fd0ff'][(i + Math.floor(t * 3)) % 3], x - 41 + i * 8, y - 50, 3, 3, g);
  disc('#ffd166', x, y - 82, 3, g);
}
function startRide() {
  if ([...ON.peers.values()].filter((p) => peerVisible(p) && p.act === 'ride').length >= 6) return fullToast('🎠 회전목마 말'); // 말은 여섯 마리
  if (S.coins < 3) { sfx.no(); say(player, '회전목마는 3코인이야… 코인을 모아 오자!', 2.5); return; }
  S.coins -= 3; persist(); renderBar();
  if (riding) riding = false;
  state = 'ride'; rideT = 0; player.hide = true;
  sfx.fanfare(); toast('와아~ 신난다! 🎠 빙글빙글~ (아무 키나 누르면 내려요)', 2.6);
  $('prompt').innerHTML = '🎠 빙글빙글~ 아무 키나 누르면 내려요'; $('prompt').classList.remove('hidden');
}
function endRide() {
  state = 'play'; player.hide = false; $('prompt').classList.add('hidden');
  player.x = CAROUSEL.x; player.y = CAROUSEL.y + 36; player.dir = 0;
  say(player, '어지러워… 그래도 또 타고 싶다! 💫', 2.5);
}

/* ---------- ♨️ 온천 ---------- */
let bathT = 0;
const BATH = { x: 15.2 * T, y: 45 * T };
function startBath() {
  const at = freeSpot('bath', BATH.x, BATH.y, BATH_SPOTS); // 친구가 있으면 옆자리로 (네 자리까지)
  if (!at) return fullToast('♨️ 온천');
  if (riding) riding = false;
  state = 'bath'; bathT = 0; player.hide = true; player.dir = 0;
  [player.x, player.y] = at;
  sfx.splash(); say(player, '하아~ 뜨끈뜨끈하다… ♨️', 3);
  $('prompt').innerHTML = '♨️ 따끈한 온천에서 기운이 차오르고 있어요 · 아무 키나 누르면 나가요'; $('prompt').classList.remove('hidden');
}
function endBath() {
  state = 'play'; player.hide = false; $('prompt').classList.add('hidden');
  player.x = 15 * T; player.y = 48.2 * T; player.dir = 0;
  if (bathT > 4) { toast('온천욕 최고! 피로가 싹 풀렸어요 ✨'); say(player, '몸이 사르르 녹았어~ 😊', 2.5); }
  sfx.ok();
}
function drawCapybara(g, x, y, t) { // 물에 몸을 담근 카피바라 (머리 위에 귤)
  const b = Math.sin(t * 1.1) > 0 ? 0 : 1;
  disc('#7a4f2a', x, y - 4 + b, 8, g, 0.55); disc('#9a6a3a', x, y - 5 + b, 7, g, 0.5);
  px('#7a4f2a', x + 3, y - 12 + b, 9, 7, g); px('#9a6a3a', x + 4, y - 12 + b, 7, 6, g); px('#6a3f1a', x + 10, y - 9 + b, 2, 3, g);
  px('#3a2010', x + 8, y - 10 + b, 1, 1, g); px('#6a3f1a', x + 4, y - 13 + b, 2, 1, g);
  disc('#ff9f43', x + 7, y - 15 + b, 2, g); px('#3f8a35', x + 7, y - 18 + b, 2, 1, g);
}
// 온천에 들어간 모습 (나 · 온라인 친구 같이). (x, y) = 물속 자리
function drawBather(g, x, y, lk, eq) {
  const bob = Math.sin(elapsed * 1.3 + x * 0.1) > 0 ? 0 : 1;
  g.save(); g.beginPath(); g.rect(x - 20, y - 40, 40, 34); g.clip(); // 물 위로 나온 부분만
  drawRider(g, x, y + 6 + bob, lk, 0, 0, elapsed, { ...eq, hat: undefined }, false);
  g.restore();
  px('#ffffff', x - 6, y - 24 + bob, 12, 3, g); px('#ffd6e6', x - 5, y - 23 + bob, 10, 1, g); // 머리 위 수건
  px('rgba(255,255,255,.75)', x - 9, y - 6, 18, 1, g); px('rgba(255,255,255,.45)', x - 12 + Math.sin(elapsed * 2) * 2, y - 4, 6, 1, g);
}
const BATH_SPOTS = [[0, 0], [17, 1], [-42, 1], [34, 0]]; // 같이 들어가면 나란히 (카피바라 자리는 비워요)
drawHooks.push((list) => {
  if (SC !== OUTDOOR) return;
  const mates = [...ON.peers.values()].filter((p) => peerVisible(p) && p.act === 'bath');
  if (state === 'bath') list.push({ y: player.y + 4, draw: (g) => drawBather(g, player.x, player.y, look, myEq()) });
  for (const p of mates) list.push({ y: p.y + 4, draw: (g) => drawBather(g, p.x, p.y, p.look, p.eq) });
  if (state === 'bath' || mates.length) list.push({ y: BATH.y + 3, draw: (g) => { drawCapybara(g, BATH.x - 22, BATH.y - 2, elapsed); px('rgba(255,255,255,.6)', BATH.x - 30, BATH.y - 2, 16, 1, g); } });
});

/* ---------- 🚲 점프대 ---------- */
const JUMP = { t: 0, dur: 0, h: 22 };
const jumpLift = () => (JUMP.t > 0 ? Math.sin((1 - JUMP.t / JUMP.dur) * Math.PI) * JUMP.h : 0);
// 걷다가 Space(휴대폰은 B) → 폴짝!
function hop() {
  if (JUMP.t > 0 || riding) return;
  JUMP.dur = JUMP.t = 0.42; JUMP.h = 10;
  beep(520, 0.08, 'square', 0.03); beep(780, 0.1, 'triangle', 0.03, 0.05);
}
function updateRamps(dt) {
  if (JUMP.t > 0) {
    JUMP.t = Math.max(0, JUMP.t - dt);
    if (JUMP.t === 0) { if (riding) sfx.pop(); else beep(180, 0.06, 'triangle', 0.03); if (riding && JUMP.dur > 0.55) say(player, '야호~! 🚲', 1.4); }
    return;
  }
  if (!riding || state !== 'play' || SC !== OUTDOOR || !player.moving) return;
  for (const r of RAMPS) {
    if (Math.abs(player.x - r.x) > 9 || Math.abs(player.y - r.y) > 9) continue;
    const want = r.dx > 0 ? 3 : r.dx < 0 ? 2 : 0; // 점프대 방향으로 달려야 날아올라요
    if (player.dir !== want) continue;
    JUMP.dur = JUMP.t = player.running ? 0.75 : 0.6; JUMP.h = 22;
    beep(400, 0.12, 'triangle', 0.05); beep(800, 0.18, 'sine', 0.04, 0.08);
    break;
  }
}

/* ---------- 📸 사진 모드 (P) ---------- */
const PH = { dx: 0, dy: 0, z: 0, base: 0 };
const photoHint = document.createElement('div');
photoHint.id = 'photoHint'; photoHint.className = 'panel hidden';
photoHint.innerHTML = '📸 사진 모드 · <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> 화면 옮기기 · <kbd>Q</kbd>/<kbd>R</kbd> 멀리 · 가까이 · <kbd>Space</kbd> 찰칵 · <kbd>P</kbd>/<kbd>Esc</kbd> 나가기';
document.body.appendChild(photoHint);
const photoFlash = document.createElement('div');
photoFlash.id = 'photoFlash'; document.body.appendChild(photoFlash);
function startPhoto() {
  state = 'photo'; PH.dx = PH.dy = 0; PH.z = 0; PH.base = SCALE;
  document.body.classList.add('photo-mode'); photoHint.classList.remove('hidden'); $('prompt').classList.add('hidden');
  sfx.select();
}
function setPhotoZoom(z) {
  PH.z = clamp(z, -1, 3);
  SCALE = Math.max(1, PH.base + PH.z); VW = cv.width / SCALE; VH = cv.height / SCALE;
}
function endPhoto() {
  state = 'play'; PH.dx = PH.dy = 0;
  document.body.classList.remove('photo-mode'); photoHint.classList.add('hidden');
  resize();
}
function takePhoto() {
  render();
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const a = document.createElement('a');
  a.href = cv.toDataURL('image/png');
  a.download = `포근마을-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
  document.body.appendChild(a); a.click(); a.remove();
  beep(1800, 0.05, 'square', 0.06); beep(600, 0.08, 'triangle', 0.05, 0.05);
  photoFlash.classList.remove('go'); void photoFlash.offsetWidth; photoFlash.classList.add('go');
}
function photoKey(code) {
  if (code === 'Escape' || code === 'KeyP') endPhoto();
  else if (code === 'Space' || code === 'Enter') takePhoto();
  else if (code === 'KeyQ' || code === 'Minus') setPhotoZoom(PH.z - 1);
  else if (code === 'KeyR' || code === 'Equal') setPhotoZoom(PH.z + 1);
}
function updatePhoto(dt) {
  const sp = 160 * dt, lim = 220;
  if (down('ArrowLeft')) PH.dx -= sp; if (down('ArrowRight')) PH.dx += sp;
  if (down('ArrowUp')) PH.dy -= sp; if (down('ArrowDown')) PH.dy += sp;
  PH.dx = clamp(PH.dx, -lim, lim); PH.dy = clamp(PH.dy, -lim, lim);
}
keyHooks.push((code) => { if (code === 'KeyP') { startPhoto(); return true; } return false; });

/* ---------- 💾 저장 코드 (POGEUN1- 형식, 예전 코드도 그대로 읽어요) ---------- */
const SAVE_KEY_PREFIX = 'pogeun:';
const CODE_PREFIX_Z = 'POGEUN1-'; // 압축한 코드
const CODE_PREFIX_RAW = 'POGEUN0-'; // 압축을 못 쓰는 브라우저용
function collectSave() {
  persist();
  const data = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(SAVE_KEY_PREFIX)) data[k.slice(SAVE_KEY_PREFIX.length)] = localStorage.getItem(k); } } catch {}
  return data;
}
const toB64url = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64url = (str) => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
async function pipeBytes(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
async function makeSaveCode() {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, t: Date.now(), d: collectSave() }));
  if (typeof CompressionStream === 'function') { try { return CODE_PREFIX_Z + toB64url(await pipeBytes(bytes, new CompressionStream('deflate'))); } catch {} }
  return CODE_PREFIX_RAW + toB64url(bytes);
}
async function readSaveCode(code) {
  const c = code.replace(/\s+/g, '');
  let bytes;
  if (c.startsWith(CODE_PREFIX_Z)) {
    if (typeof DecompressionStream !== 'function') throw new Error('이 브라우저는 압축된 코드를 읽을 수 없어요');
    bytes = await pipeBytes(fromB64url(c.slice(CODE_PREFIX_Z.length)), new DecompressionStream('deflate'));
  } else if (c.startsWith(CODE_PREFIX_RAW)) bytes = fromB64url(c.slice(CODE_PREFIX_RAW.length));
  else throw new Error('포근마을 저장 코드가 아니에요');
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if (!obj || typeof obj.d !== 'object' || !('coins' in obj.d)) throw new Error('코드 내용이 올바르지 않아요');
  return obj;
}
function saveSummary(obj) {
  const g = (k, d) => { try { return JSON.parse(obj.d[k]); } catch { return d; } };
  const se = SEASONS[g('season', 1)] || SEASONS[1];
  const friends = Object.values(g('friends', {})).filter((v) => v >= 100).length;
  const when = new Date(obj.t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `🪙 ${g('coins', 0)} · 소품 ${g('owned', []).length}개 · 가구 ${g('furniture', []).length}개 · ${se[1]} ${se[0]} ${g('seasonDay', 1)}일째 · 단짝 ${friends}명 (${when} 저장)`;
}
const saveBox = document.createElement('div');
saveBox.id = 'savebox'; saveBox.className = 'panel hidden';
saveBox.innerHTML = '<h2></h2><p class="desc"></p><textarea spellcheck="false"></textarea><div class="foot"></div>';
document.body.appendChild(saveBox);
const SV = { mode: null, pending: null, h: saveBox.querySelector('h2'), desc: saveBox.querySelector('.desc'), ta: saveBox.querySelector('textarea'), foot: saveBox.querySelector('.foot') };
function showSaveBox(mode) {
  SV.mode = mode; SV.pending = null; state = 'savecode';
  $('prompt').classList.add('hidden'); saveBox.classList.remove('hidden');
  const ta = SV.ta;
  if (mode === 'export') {
    SV.h.textContent = '💾 저장 코드';
    SV.desc.innerHTML = '이 코드를 복사해서 다른 기기의 포근마을에서 <kbd>Esc</kbd> → <b>저장 코드 불러오기</b>에 붙여 넣으면 이어서 할 수 있어요.';
    ta.readOnly = true; ta.value = '코드를 만드는 중…';
    SV.foot.innerHTML = TOUCH ? '코드를 길게 눌러 복사해요' : '<kbd>Ctrl</kbd>+<kbd>C</kbd> 복사 · <kbd>Esc</kbd> 닫기';
    makeSaveCode().then((code) => {
      if (SV.mode !== 'export') return;
      ta.value = code; ta.focus(); ta.select();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => { SV.foot.innerHTML = '<span class="ok">✅ 클립보드에 복사했어요!</span>' + (TOUCH ? '' : ' · <kbd>Esc</kbd> 닫기'); }, () => {});
    });
  } else {
    SV.h.textContent = '📥 저장 코드 불러오기';
    SV.desc.innerHTML = `다른 기기에서 만든 저장 코드를 붙여 넣어 주세요${TOUCH ? '' : ' (<kbd>Ctrl</kbd>+<kbd>V</kbd>)'}.<br>⚠️ 지금 이 기기의 진행 상황은 코드의 내용으로 바뀌어요.`;
    ta.readOnly = false; ta.value = '';
    SV.foot.innerHTML = TOUCH ? '붙여 넣고 아래 ✔ 확인을 눌러요' : '<kbd>Enter</kbd> 확인 · <kbd>Esc</kbd> 취소';
    setTimeout(() => ta.focus(), 0);
  }
  sfx.ok();
}
function closeSaveBox() { SV.mode = null; SV.ta.blur(); saveBox.classList.add('hidden'); state = 'play'; }
async function confirmImport() {
  if (SV.pending) { // 두 번째 Enter: 실제로 덮어쓰고 새로 불러와요
    try {
      for (const k of Object.keys(collectSave())) localStorage.removeItem(SAVE_KEY_PREFIX + k);
      for (const [k, v] of Object.entries(SV.pending.d)) localStorage.setItem(SAVE_KEY_PREFIX + k, v);
    } catch { SV.foot.innerHTML = '<span class="err">이 브라우저에 저장할 수 없어요 (사생활 보호 모드인지 확인해 주세요)</span>'; return; }
    persist = () => {}; // 새로고침 전에 옛 데이터로 덮어쓰지 않도록
    sfx.fanfare(); SV.foot.innerHTML = '<span class="ok">✅ 불러왔어요! 마을을 다시 여는 중…</span>';
    setTimeout(() => location.reload(), 700);
    return;
  }
  try {
    const obj = await readSaveCode(SV.ta.value);
    SV.pending = obj; SV.ta.readOnly = true;
    SV.foot.innerHTML = `${escHtml(saveSummary(obj))}<br>이 데이터로 이어 할까요? ${TOUCH ? '✔ 확인을 한 번 더 눌러요' : '<kbd>Enter</kbd> 한 번 더 · <kbd>Esc</kbd> 취소'}`;
    sfx.ding();
  } catch (err) {
    sfx.no();
    SV.foot.innerHTML = `<span class="err">${err && err.message && /[가-힣]/.test(err.message) ? escHtml(err.message) : '코드를 읽을 수 없어요. 빠짐없이 복사했는지 확인해 주세요'}</span>${TOUCH ? '' : ' · <kbd>Enter</kbd> 다시 확인 · <kbd>Esc</kbd> 취소'}`;
  }
}
// 글상자 안에서도 Enter · Esc 는 저장 코드 창이 받아요
SV.ta.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') { e.preventDefault(); closeSaveBox(); }
  else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.shiftKey) { e.preventDefault(); if (SV.mode === 'import') confirmImport(); else closeSaveBox(); }
});
function saveCodeKey(code) {
  if (code === 'Escape') closeSaveBox();
  else if (code === 'Enter') { if (SV.mode === 'import') confirmImport(); else closeSaveBox(); }
}

/* ---------- 키 · 매 프레임 ---------- */
function funKey(code) { // 처리했으면 true
  if (state === 'ride') { if (rideT > 1) endRide(); return true; }
  if (state === 'bath') { if (bathT > 0.8) endBath(); return true; }
  if (state === 'sleep') { if (SLEEP.t > 0.8) wakeUp(); return true; }
  if (state === 'photo') { photoKey(code); return true; }
  if (state === 'savecode') { saveCodeKey(code); return true; }
  return false;
}
function updateFun(dt) {
  updateRamps(dt);
  if (state === 'ride') { rideT += dt; if (Math.random() < dt * 2.5) beep(1046 + Math.floor(Math.random() * 4) * 130, 0.12, 'triangle', 0.03); }
  if (state === 'bath') { bathT += dt; if (Math.random() < dt * 0.6) beep(1320, 0.2, 'sine', 0.02); }
  if (state === 'photo') updatePhoto(dt);
  if (state === 'sleep') SLEEP.t += dt;
}
