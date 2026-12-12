/* =========================================================
   🗺️ 미니맵 (오른쪽 위) · 큰 지도 (N 또는 미니맵 누르기)
   동물 친구 · 온라인 친구(몸 색 점) · 나(빨간 점)를 보여 줘요.
   ========================================================= */
const MM = { px: 3 }; // 미니맵 한 칸 = 3픽셀
const TILE_COLOR = { [G.CLOUD]: '#f4f9ff', [G.VOID]: '#9fd6ff', [G.MEADOW]: '#a8dc8a', [G.GRASS]: '#6fbf4a', [G.DIRT]: '#d9a066', [G.STONE]: '#d8d1c1', [G.SEA]: '#3f93d4', [G.FARM]: '#8a5530', [G.SAND]: '#f0d9a0', [G.LAKE]: '#4fa8dc', [G.DECK]: '#c98a52', [G.SPRING]: '#7fd0d8' };
// 섬마다 땅 색이 달라요 (sc.mapGrass: 눈 · 과자 · 모래…)
function mapBase(k, sc = OUTDOOR) { // k: 한 칸이 몇 픽셀인지, sc: 바깥 장면 (포근섬 · 다른 섬)
  const tl = sc.tiles, W = sc.MW, H = sc.MH;
  const [c, g] = makeCanvas(W * k, H * k);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = (tl[y][x] === G.GRASS && sc.mapGrass) || TILE_COLOR[tl[y][x]] || '#6fbf4a'; g.fillRect(x * k, y * k, k, k); }
  for (const o of sc.objs || []) {
    if (!o.img || o.flat) continue;
    const w = o.img.width, h = o.img.height, x = (o.x / T) * k, y = (o.y / T) * k;
    if (h === 50 && w === 32) { g.fillStyle = '#3f8a35'; g.fillRect(x - k * 0.6, y - k * 1.2, k * 1.2, k * 1.2); }
    else if (h >= 70) { g.fillStyle = '#c2445f'; g.fillRect(x - (w / T) * k * 0.45, y - k * 2.6, (w / T) * k * 0.9, k * 2.2); } // 집 · 가게 지붕
    else if (w >= 44) { g.fillStyle = '#e0607e'; g.fillRect(x - k * 1.4, y - k * 1.4, k * 2.8, k * 1.2); } // 포장마차 · 천막
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (tl[y][x] === G.SEA && x % 7 === (y * 3) % 7 && k >= 6) { g.fillStyle = '#7cc4ec'; g.fillRect(x * k + 1, y * k + k / 2, k - 2, 1); }
  return c;
}
const mmCanvas = document.createElement('canvas');
mmCanvas.id = 'minimap'; mmCanvas.className = 'hidden'; mmCanvas.width = MW * MM.px; mmCanvas.height = MH * MM.px;
document.body.appendChild(mmCanvas);
const mmg = mmCanvas.getContext('2d'); mmg.imageSmoothingEnabled = false;
const mapCache = {};
const baseFor = (sc, k) => mapCache[sc.id + k] || (mapCache[sc.id + k] = mapBase(k, sc));
let lastOutdoor = { x: startPos.x, y: startPos.y };
// 지도에 보여 줄 섬 (집 안이면 포근섬), 내가 그 섬 어디쯤인지 (집 안이면 들어간 문 앞)
const mapScene = () => (SC.outdoor ? SC : OUTDOOR);
function myMapPos() { if (SC.outdoor) { lastOutdoor = { x: player.x, y: player.y }; return lastOutdoor; } return lastOutdoor; }
function paintMap(g, k, big) {
  const msc = mapScene(), base = baseFor(msc, k);
  if (g.canvas.width !== base.width || g.canvas.height !== base.height) { g.canvas.width = base.width; g.canvas.height = base.height; g.imageSmoothingEnabled = false; if (big) g.canvas.style.width = `min(${base.width}px, 86vw)`; }
  g.drawImage(base, 0, 0);
  const P = (x, y) => [(x / T) * k, (y / T) * k];
  if (big) { // 장소 이름
    g.font = `${Math.round(k * 1.3)}px Galmuri11, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const z of msc.zones) { const [x, y] = [((z.x0 + z.x1 + 1) / 2) * k, ((z.y0 + z.y1 + 1) / 2) * k]; const w = g.measureText(z.name).width + 10; g.fillStyle = 'rgba(248,223,174,.92)'; g.fillRect(x - w / 2, y - k, w, k * 2); g.strokeStyle = '#5b2e14'; g.lineWidth = 1.5; g.strokeRect(x - w / 2, y - k, w, k * 2); g.fillStyle = '#4a2a14'; g.fillText(z.name, x, y + 1); }
  }
  const dot = (x, y, r, fill, stroke, label) => { g.fillStyle = fill; g.strokeStyle = stroke; g.lineWidth = Math.max(1, k / 3); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); if (big && label) { g.font = `${Math.round(k * 1.1)}px Galmuri11, monospace`; g.fillStyle = '#ffffff'; g.strokeStyle = '#4a2a14'; g.lineWidth = 3; g.strokeText(label, x, y - r - k); g.fillText(label, x, y - r - k); } };
  if (msc === OUTDOOR) for (const n of npcs) if (n.sc === OUTDOOR) { const [x, y] = P(n.x, n.y); dot(x, y, k * 0.8, '#ffffff', '#ff8fb1', n.name); }
  for (const p of ON.peers.values()) if (!p.hid && p.isl === (msc.islId || 'px:main') && !p.room) { const [x, y] = P(p.x, p.y); dot(x, y, k * 0.9, css(p.look.color), '#d9455f', `🌐 ${p.name}`); }
  const me = myMapPos(), [mx, my] = P(me.x, me.y);
  if (Math.floor(elapsed * 3) % 2 || big) dot(mx, my, k * 1.1, '#ff3b5c', '#ffffff', big ? '나' : '');
}
let mmT = 0;
// 지도 오른쪽 위 − 버튼으로 지도를 접고, + 버튼으로 다시 펼쳐요
let mmShow = save.get('mmShow', true);
const mmTog = document.createElement('button');
mmTog.id = 'mmTog'; mmTog.type = 'button'; mmTog.className = 'hidden';
document.body.appendChild(mmTog);
mmTog.addEventListener('click', (e) => { e.stopPropagation(); mmShow = !mmShow; save.set('mmShow', mmShow); sfx.select(); mmTog.blur(); });
function updateMinimap(dt) {
  const touch = document.body.classList.contains('touch');
  mmCanvas.classList.toggle('hidden', state === 'title' || !mmShow);
  mmTog.classList.toggle('hidden', state === 'title' || touch);
  const cb = $('clock').getBoundingClientRect();
  if (touch && innerWidth > innerHeight) { mmCanvas.style.top = '8px'; mmCanvas.style.right = Math.round(innerWidth - cb.left + 8) + 'px'; } // 휴대폰 가로: 시계 왼쪽에
  else { mmCanvas.style.top = Math.round(cb.bottom + (touch ? 8 : 12)) + 'px'; mmCanvas.style.right = ''; }
  // 버튼은 지도 오른쪽 위 모서리에 (지도를 접어도 같은 자리에 + 로 남아요)
  const t = mmTog.textContent, want = mmShow ? '−' : '+';
  if (t !== want) { mmTog.textContent = want; mmTog.title = mmShow ? '지도 접기' : '지도 펼치기'; }
  mmTog.style.top = Math.round(cb.bottom + 12 + 4) + 'px'; mmTog.style.right = '20px';
  // 지도를 접으면 그 밑의 할 일 목록이 빈자리로 올라와요
  const gd = $('guide');
  if (gd && !touch) { const top = Math.round(mmShow ? mmCanvas.getBoundingClientRect().bottom + 16 : cb.bottom + 50) + 'px'; if (gd.style.top !== top) gd.style.top = top; }
  if ((mmT -= dt) > 0) return; mmT = 0.15;
  paintMap(mmg, MM.px, false);
  if (state === 'bigmap') paintMap(bmg, BM.px, true);
}

/* ---------- 큰 지도 ---------- */
const BM = { px: 8 };
const bigBox = document.createElement('div');
bigBox.id = 'bigmap'; bigBox.className = 'panel hidden';
bigBox.innerHTML = `<h2>🗺️ 🌼 포근섬</h2><canvas width="${MW * BM.px}" height="${MH * BM.px}" style="width:min(${MW * BM.px}px, 86vw)"></canvas><div class="foot"><kbd>N</kbd> / <kbd>Esc</kbd> / 클릭 닫기 · ⚪ 동물 친구 · 🔴 나 · 🌐 온라인 친구</div>`;
document.body.appendChild(bigBox);
const bmg = bigBox.querySelector('canvas').getContext('2d'); bmg.imageSmoothingEnabled = false;
function openBigMap() { if (state !== 'play') return; state = 'bigmap'; bigBox.querySelector('h2').textContent = `🗺️ ${mapScene().name}`; bigBox.classList.remove('hidden'); paintMap(bmg, BM.px, true); sfx.select(); }
function closeBigMap() { bigBox.classList.add('hidden'); if (state === 'bigmap') state = 'play'; }
mmCanvas.addEventListener('click', openBigMap);
bigBox.addEventListener('click', closeBigMap);
keyHooks.push((code) => { if (code === 'KeyN') { openBigMap(); return true; } return false; });
