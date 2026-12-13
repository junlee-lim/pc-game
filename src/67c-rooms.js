/* =========================================================
   🚪 섬마다 대표 건물에 들어가요 (바깥과 겹치지 않는 새 활동만)
   ❄️ 이글루 · 🎋 대나무 암자 · 👻 유령성 · 🐪 사막이 텐트 · 🦕 공룡 박물관
   🔭 별빛 천문대 · 🏮 빨간 등대 · 🐮 딸기섬 헛간 · 🚢 가라앉은 배 · 🍭 과자 집
   ========================================================= */
const ROOMS = {};
const roomGet = (k, d) => (S.isle[k] === undefined ? (S.isle[k] = d) : S.isle[k]);
function defRoom(id, o) { ROOMS[id] = o; }
function roomScene(id) {
  const o = ROOMS[id]; if (o.sc) return o.sc;
  const sc = buildRoom({ id: 'r_' + id, roomId: 'r_' + id, name: o.name, ...o.room });
  o.build(sc);
  sc.inter.push({ x: sc.door.x, y: sc.door.y - 6, r: 14, label: '🚪 밖으로 나가기', action: () => leaveRoom(id) });
  o.sc = sc; return sc;
}
function enterRoom(id) {
  if (riding) riding = false;
  const o = ROOMS[id], sc = roomScene(id);
  goScene(sc, sc.door.x, sc.door.y - 14, 1, () => {
    const first = !roomGet('rooms', {})[id];
    if (first) { S.isle.rooms[id] = 1; addXP(3, '처음 들어가 봤어요'); persist(); }
    toast(`${o.name}에 들어왔어요${first && o.hint ? ` · ${o.hint}` : ''}`, first ? 4 : 2.2);
  });
}
function leaveRoom(id) { const o = ROOMS[id]; goScene(islandScene(o.isl), o.out.x, o.out.y, 0); }
// 섬을 만들 때 문(들어가기)을 붙여요. fix: 바깥 활동 자리를 문과 안 겹치게 옮기는 함수
const ROOM_DOORS = {};
for (const id of Object.keys(ISL_DEFS)) {
  const def = ISL_DEFS[id], b = def.build;
  def.build = function (I, d) {
    b.call(this, I, d);
    for (const [rid, o] of Object.entries(ROOMS)) if (o.isl === id) {
      if (o.fix) o.fix(I);
      I.act({ x: o.out.x, y: o.out.y - 6, r: 14, label: `🚪 ${o.name} 들어가기`, action: () => enterRoom(rid) });
    }
    if (ISL_EXTRA[id]) ISL_EXTRA[id](I);
  };
}
const ISL_EXTRA = {}; // 섬에 덧붙이는 것 (보물 지도 ✖ 등)
const findAct = (I, text) => I.sc.inter.find((it) => { try { return String(it.label).includes(text); } catch { return false; } });
const doorAt = (tx, ty) => ({ x: tx * T + 8, y: (ty + 1) * T + 10 });
// 방 안 말 걸기 쉬운 활동 자리
const roomAct = (sc, lx, ly, label, action, r = 20) => sc.inter.push({ ...roomPos(sc, lx, ly), r, label, action });
const roomDraw = (sc, lx, ly, fn, solidW = 0) => {
  const p = roomPos(sc, lx, ly); sc.tall.push({ x: p.x, y: p.y, draw: (g) => fn(g, q(p.x), q(p.y), elapsed) });
  if (solidW) for (let x = 0; x < solidW; x++) { const tx = Math.floor(p.x / T - solidW / 2 + 0.01) + x, ty = Math.floor(p.y / T); if (sc.solid[ty] && tx > 0 && tx <= sc.w) sc.solid[ty][tx] = true; }
};
const roomTalk = (who, lines) => owlTalk(who, lines); // 60b-owl.js 대화창
// 하루 한 번 쉬기 (체력)
// spot: 쉬는 자리 (끝나면 원래 서 있던 자리로 돌아와요 · 건초더미처럼 막힌 곳에 갇히지 않게)
// 🙅 쉼터(방석 · 쿠션 · 건초 · 난로 · 무중력 …)는 한 사람씩: 온라인 친구가 쓰고 있으면 기다려요
function seatTaken(kind, x, y, r = 22) { return [...ON.peers.values()].find((p) => peerVisible(p) && p.pose && p.pose.kind === kind && Math.hypot((p.tx ?? p.x) - x, (p.ty ?? p.y) - y) < r); }
function seatBusyToast(p, what) { sfx.no(); toast(`${what} ${p.name}님이 쓰고 있어요. 다 쓰면 해 보세요!`, 2.8); say(player, '앗, 친구가 쓰는 중이네~ 기다리자 ☺️', 2); }
function restOnce(key, hp, why, line, item, spot) {
  const at = spot || player, mate = seatTaken('zen', at.x, at.y);
  if (mate) return seatBusyToast(mate, item);
  const done = isleToday(key), back = { x: player.x, y: player.y, dir: player.dir };
  if (spot) { player.x = spot.x; player.y = spot.y; player.dir = 0; }
  doPose('zen', { dur: 2.6, item, done: () => { if (!done) { isleMark(key); gainHP(hp, why); addXP(2, why); } sfx.ding(); say(player, done ? '한 번 더 쉬니까 좋다~ ☺️' : line, 2.6); } });
  if (spot) { const keep = () => { if (POSE.kind === 'zen') POSE.back = back; }; keep(); setTimeout(keep, 0); }
}

/* ---------- 음식 · 특산물 ---------- */
Object.assign(FOODS, { smeltgrill: { name: '빙어 꼬치구이', emoji: '🐟', price: 0, hp: 30, line: '난롯불에 구운 빙어… 고소해! 🔥' } });
Object.assign(EXTRA_BAG, { egg: { name: '달걀', emoji: '🥚' }, desertrose: { name: '사막 장미 돌', emoji: '🌹' } });
Object.assign(MARKET_PRICE, { egg: 3, desertrose: 15 });
Object.assign(WHERE, { egg: ['🍓 딸기섬 헛간 둥지', '🍓 딸기섬'], desertrose: ['🏜️ 오아시스섬 보물 지도', '🏜️ 오아시스섬'], smeltgrill: ['❄️ 눈꽃섬 이글루 난로', '❄️ 눈꽃섬'] });

/* ---------- 그림 조각 ---------- */
const rug = (c1, c2, w = 34, h = 10) => (g, x, y) => { disc(c1, x, y - 2, w / 2, g, h / w); disc(c2, x, y - 2, w / 2 - 4, g, h / w); };
function drawStove(g, x, y, t) {
  shadow(g, x, y, 10); px('#3b3b48', x - 9, y - 18, 18, 18, g); px('#55556a', x - 8, y - 17, 16, 2, g); px('#3b3b48', x - 2, y - 34, 4, 16, g);
  px('#2b1a12', x - 6, y - 12, 12, 8, g); const f = Math.sin(t * 12) > 0;
  px('#ff9f43', x - 4, y - 9 - (f ? 1 : 0), 8, 5, g); px('#ffd84a', x - 2, y - 8 - (f ? 0 : 1), 4, 3, g);
  for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; g.globalAlpha = 0.5 * (1 - p); disc('#ffffff', x + Math.sin(t + i) * 2, y - 36 - p * 14, 2 + p * 2, g); } g.globalAlpha = 1;
}
function drawTable(g, x, y, c = '#a8744a', w = 24) { shadow(g, x, y, w / 2); px(shade(parseInt(c.slice(1), 16), 0.7), x - w / 2 + 2, y - 8, 2, 8, g); px(shade(parseInt(c.slice(1), 16), 0.7), x + w / 2 - 4, y - 8, 2, 8, g); px(c, x - w / 2, y - 12, w, 4, g); }

/* ---------- ❄️ 이글루 ---------- */
defRoom('igloo', { isl: 'snow', name: '❄️ 이글루', out: doorAt(22, 12), hint: '난로 앞에서 몸을 녹이고 빙어를 구워 먹어요',
  room: { w: 10, d: 7, wall: '#eaf4fb', stripe: '#d4e6f4', wallPat: 'check', floor: 'carpet', floorColor: '#dfe9f3', accent: '#7fc0ef' },
  // 바깥 '몸 녹이기'는 이글루 안 난로 앞으로 (처음 부탁: 이글루에 들어가면 장소도 안으로)
  fix(I) { const it = findAct(I, '이글루에서 몸 녹이기'); if (it) I.sc.inter.splice(I.sc.inter.indexOf(it), 1); },
  build(sc) {
    roomDraw(sc, 0, 0.8, rug('#7fc0ef', '#bfe6ff'));
    roomDraw(sc, -2.5, -2.3, drawStove, 2); sc.lamps.push([roomPos(sc, -2.5, -3).x, roomPos(sc, -2.5, -3).y]);
    roomAct(sc, -2.5, -1.3, '🔥 난로 앞에서 몸 녹이기', () => restOnce('igloo', 15, '이글루 난로', '후~ 난롯불이 따뜻해! ☕', '🔥'));
    roomDraw(sc, 2.5, -2.3, (g, x, y, t) => { drawTable(g, x, y, '#8a6a4a', 26); px('#3b3b48', x - 9, y - 15, 18, 3, g); for (let i = 0; i < 3; i++) { px('#c8a070', x - 7 + i * 6, y - 20, 1, 6, g); disc('#9ec8e8', x - 7 + i * 6, y - 21, 2, g, 0.6); } if (Math.sin(t * 9) > 0) px('#ff9f43', x - 6, y - 13, 12, 1, g); }, 2);
    roomAct(sc, 2.5, -1.3, '🐟 빙어 꼬치구이 만들기 (🐠2)', () => craftMenu('🔥 난로에 빙어 구이', { smelt: 2 }, 'smeltgrill'));
    roomPut(sc, ART.snowman(), 3.8, 2.2);
  } });

/* ---------- 🎋 대나무 암자 ---------- */
const CALLI = [['꿈', '🌙'], ['숲', '🌳'], ['빛', '✨'], ['봄', '🌸'], ['정', '🤝'], ['웃음', '😊']];
defRoom('bamboo', { isl: 'bamboo', name: '🎋 대나무 암자', out: doorAt(25, 12), hint: '방석에서 명상하고 붓글씨를 써요',
  room: { w: 11, d: 7, wall: '#f4ecd8', stripe: '#e0d4b0', wallPat: 'stripe', floor: 'grid', floorColor: '#d8cc8a', accent: '#4f8a3a' },
  build(sc) {
    // 벽에 걸린 붓글씨 족자 (쓴 글자만 보여요)
    CALLI.forEach(([w], i) => roomDraw(sc, -4 + i * 1.6, -3.4, (g, x, y) => {
      const has = roomGet('calli', []).includes(w), gr = has ? calliGrade(w) : 0; px('#8a5a2b', x - 6, y - 30, 12, 2, g); px(has ? (gr >= 3 ? '#fff0b0' : '#fff6e6') : 'rgba(255,246,230,.35)', x - 5, y - 28, 10, 18, g); px(gr >= 3 ? '#e9b54a' : '#8a5a2b', x - 6, y - 10, 12, 2, g);
      for (let k = 0; k < gr; k++) px('#ffd84a', x - 4 + k * 3, y - 7, 2, 2, g); // ⭐ 족자 등급 (67g-more.js)
      if (has) { g.fillStyle = '#2b1a12'; g.font = '7px Galmuri11, sans-serif'; g.textAlign = 'center'; g.fillText(w.length > 1 ? w[0] : w, x, y - 17); if (w.length > 1) g.fillText(w[1], x, y - 11); }
    }));
    roomDraw(sc, -2, 0.6, (g, x, y) => { px('#7a3a2a', x - 9, y - 4, 18, 5, g); px('#c8503a', x - 8, y - 5, 16, 4, g); px('#e8784a', x - 6, y - 5, 12, 1, g); });
    roomAct(sc, -2, 0.6, '🧘 방석에 앉아 명상하기', () => { const p = roomPos(sc, -2, 0.6); restOnce('zen', 20, '명상', '마음이 맑아졌어… 🍃', '🍃', { x: p.x, y: p.y + 1 }); }, 16);
    roomDraw(sc, 2.6, -1.4, (g, x, y) => { drawTable(g, x, y, '#5b3a20', 26); px('#fff6e6', x - 8, y - 15, 10, 3, g); px('#2b1a12', x + 5, y - 17, 2, 4, g); px('#3b3b48', x + 4, y - 14, 4, 2, g); }, 2);
    roomAct(sc, 2.6, -0.3, '🖌️ 오늘의 붓글씨 쓰기', () => openCalli());
    roomPut(sc, ART.bamboo(), -4.6, 2.6); roomPut(sc, ART.bamboo(), 4.6, 2.6);
  } });
function openCalli() {
  const got = roomGet('calli', []);
  openMenu({ title: '🖌️ 붓글씨 쓰기', side: true, desc: () => `어떤 글자를 써 볼까요? 쓴 글자는 벽에 족자로 걸려요 (${got.length}/${CALLI.length})${isleToday('calli') ? '<br>오늘은 벌써 한 장 썼어요. 또 써도 돼요!' : ''}`,
    items: () => [...CALLI.map(([w, e]) => ({ label: `${e} ${w}`, right: got.includes(w) ? '✅ 걸려 있어요' : '', act: () => {
      doPose('craft', { item: '🖌️', dur: 1.8, done: () => {
        const first = !got.includes(w); if (first) got.push(w);
        if (!isleToday('calli')) { isleMark('calli'); addXP(5, '붓글씨'); }
        persist(); sfx.ding(); say(player, `"${w}" ${e} 반듯하게 썼다!`, 2.4);
        if (first && got.length === CALLI.length) { S.coins += 20; renderBar(); persist(); setTimeout(() => { sfx.fanfare(); toast('🖌️ 족자 여섯 장을 모두 걸었어요! 판다 스님이 🪙20을 주셨어요', 4); }, 900); }
      } }); return false;
    } })), { label: '그만두기', act: () => false }] });
}

/* ---------- 👻 유령성 ---------- */
const ORGAN = [['도', 262], ['레', 294], ['미', 330], ['파', 349], ['솔', 392], ['라', 440]];
const ORGAN_TUNE = [4, 2, 2, 4, 2]; // 부우의 악보: 솔 미 미 솔 미
let organNow = [];
defRoom('ghost', { isl: 'ghost', name: '👻 유령성', out: doorAt(26, 11), hint: '유령 앨범을 보고 으스스 오르간을 연주해요',
  room: { w: 14, d: 8, wall: '#4a3a6a', stripe: '#5a4a7a', wallPat: 'star', floor: 'check', floorColor: '#5a5070', accent: '#9a7aff' },
  build(sc) {
    for (const lx of [-6, 6]) { const p = roomPos(sc, lx, -3.2); sc.lamps.push([p.x, p.y - 14]); roomDraw(sc, lx, -3.2, (g, x, y, t) => { px('#2b2240', x - 1, y - 18, 3, 18, g); disc(Math.sin(t * 7 + lx) > 0 ? '#ffd84a' : '#ffb347', x, y - 21, 2, g); }); }
    // 📸 유령 앨범 벽 (67f-ghost.js)
    roomDraw(sc, -2.5, -3.6, (g, x, y, t) => drawGhostAlbumWall(g, x, y, t));
    roomAct(sc, -2.5, -2.4, '📸 유령 앨범 보기', () => openGhostAlbum());
    roomDraw(sc, 3.4, -2.6, (g, x, y) => { shadow(g, x, y, 14); px('#3b2a4a', x - 14, y - 22, 28, 22, g); px('#5a3a6a', x - 13, y - 21, 26, 4, g); for (let i = 0; i < 7; i++) px('#f4f0ff', x - 12 + i * 3.6, y - 12, 3, 6, g); for (let i = 0; i < 4; i++) px('#a8a0c0', x - 11 + i * 6, y - 36, 3, 14, g); }, 3);
    roomAct(sc, 3.4, -1.4, '🎹 으스스 오르간 연주하기', () => { doPose('play', { lock: false, dir: 1, keep: () => state === 'menu' || state === 'play' && POSE.t < 0.2 }); openOrgan(); });
    roomDraw(sc, 0, 1.2, rug('#6a3a8a', '#8a5aaa', 40, 12));
  } });
function openOrgan() {
  organNow = [];
  openMenu({ title: '🎹 으스스 오르간', side: true, desc: () => `벽에 붙은 부우의 악보: <b>${ORGAN_TUNE.map((i) => ORGAN[i][0]).join(' · ')}</b><br>내가 친 음: ${organNow.map((i) => ORGAN[i][0]).join(' · ') || '…'}${isleToday('organ') ? '<br>👻 오늘은 벌써 유령들이 춤췄어요' : ''}`,
    items: () => [...ORGAN.map(([n, hz], i) => ({ label: `🎵 ${n}`, act: () => {
      beep(hz, 0.6, 'sawtooth', 0.04); beep(hz * 1.5, 0.5, 'sine', 0.02); if (POSE.kind === 'play') POSE.t = 0;
      organNow.push(i); if (organNow.length > ORGAN_TUNE.length) organNow.shift();
      if (organNow.join() === ORGAN_TUNE.join()) {
        organNow = [];
        if (!isleToday('organ')) { isleMark('organ'); S.coins += 3; persist(); renderBar(); addXP(5, '오르간'); toast('👻 으스스한 노래에 꼬마 유령들이 몰려와 춤을 췄어요! 부우가 🪙3을 줬어요', 3.6); }
        else toast('👻 부우~ 또 쳐 줘서 신났어!', 2.4);
        sfx.fanfare(); for (let k = 0; k < 4; k++) setTimeout(() => sparkle(player.x + (k - 1.5) * 14, player.y - 24), k * 200);
      }
      return true;
    } })), { label: '그만 치기', act: () => false }] });
}

/* ---------- 🐪 사막이 텐트 + 🗺️ 보물 지도 ---------- */
defRoom('tent', { isl: 'oasis', name: '🐪 사막이 텐트', out: doorAt(13, 12), hint: '폭신한 쿠션에서 쉬고 보물 지도를 사요',
  room: { w: 10, d: 7, wall: '#f4d8a8', stripe: '#e8a830', wallPat: 'stripe', floor: 'carpet', floorColor: '#c8503a', accent: '#e8a830' },
  build(sc) {
    roomDraw(sc, 0, 0.8, rug('#e8a830', '#f4d070', 44, 14));
    roomDraw(sc, -2.4, 0.4, (g, x, y) => { for (const [dx, c] of [[-6, '#8f6bd6'], [0, '#e0435a'], [6, '#3f9aa8']]) { disc(c, x + dx, y - 4, 5, g, 0.7); px('#ffd84a', x + dx - 1, y - 6, 2, 1, g); } });
    roomAct(sc, -2.4, 0.9, '🛋️ 폭신 쿠션에서 쉬기', () => { const p = roomPos(sc, -2.4, 0.4); restOnce('cushion', 12, '텐트 쉬기', '사막 바람 소리가 자장가 같아… 💤', '💤', { x: p.x, y: p.y + 2 }); }, 16);
    roomDraw(sc, 2.6, -2.2, (g, x, y) => { shadow(g, x, y, 10); px('#7a4a20', x - 10, y - 12, 20, 12, g); px('#c98a2e', x - 10, y - 12, 20, 2, g); px('#ffd84a', x - 2, y - 9, 4, 3, g); px('#f4e2b8', x - 7, y - 18, 14, 6, g); px('#c8503a', x - 2, y - 16, 4, 1, g); px('#c8503a', x - 1, y - 17, 2, 3, g); }, 2);
    roomAct(sc, 2.6, -1.1, '🗺️ 사막 보물 지도 사기 (🪙6)', () => buyTreasureMap());
  } });
function buyTreasureMap() {
  const m = S.isle.tmap;
  if (m) { say(player, '지도에 그려진 ✖ 자리를 먼저 파 보자! (밖에서 찾아봐)', 2.6); return; }
  if (isleToday('tmap')) { say(player, '"보물 지도는 하루에 한 장뿐이라네~" 내일 또 오자!', 2.6); return; }
  if (S.coins < 6) { sfx.no(); toast('🪙 코인이 6개 필요해요'); return; }
  const isl = islandScene('oasis'), tries = 400; let spot = null;
  for (let i = 0; i < tries && !spot; i++) { const x = 6 + Math.floor(Math.random() * (isl.MW - 12)), y = 6 + Math.floor(Math.random() * (isl.MH - 14)); if (!isl.solid[y][x] && !isl.solid[y - 1][x] && isl.tiles[y][x] === G.SAND && Math.hypot(x - 26, y - 20) > 4) spot = [x, y]; }
  if (!spot) { toast('지도가 바람에 날아갔어요… 다시 사 볼까요?'); return; }
  S.coins -= 6; isleMark('tmap'); S.isle.tmap = { x: spot[0], y: spot[1] }; persist(); renderBar(); sfx.ok();
  doPose('read', { dur: 1.4, done: () => toast(`🗺️ 보물 지도를 샀어요! 오아시스섬 ${spot[0] < 20 ? '서쪽' : spot[0] > 32 ? '동쪽' : '가운데'} ${spot[1] < 18 ? '북쪽' : '남쪽'} 모래밭에 ✖ 표시가 생겼어요`, 4) });
}
ISL_EXTRA.oasis = (I) => {
  const on = () => S.isle.tmap, P = () => ({ x: S.isle.tmap.x * T + 8, y: S.isle.tmap.y * T + 10 });
  I.sc.tall.push({ get x() { return on() ? P().x : -999; }, get y() { return on() ? P().y : -999; }, draw: (g) => { if (!on()) return; const { x, y } = P(); const b = Math.sin(elapsed * 4) > 0 ? 1 : 0; px('#c8303a', x - 4, y - 4 - b, 2, 2, g); px('#c8303a', x - 2, y - 2 - b, 4, 2, g); px('#c8303a', x + 2, y - 4 - b, 2, 2, g); px('#c8303a', x - 4, y - b, 2, 2, g); px('#c8303a', x + 2, y - b, 2, 2, g); } });
  I.act({ get x() { return on() ? P().x : -999; }, get y() { return on() ? P().y + 6 : -999; }, get r() { return on() ? 16 : 0; }, label: '⛏️ 보물 지도의 ✖ 파기', action: () => {
    S.isle.tmap = null; persist(); say(player, '여기다! 영차… 영차…', 1.2);
    const c = 8 + Math.floor(Math.random() * 11), rose = Math.random() < 0.35;
    doPose('dig', { color: '#e8c98a', dur: 1.6, item: rose ? '🌹' : '🪙', done: () => {
      S.coins += c; if (rose) bagAdd('desertrose'); persist(); renderBar(); sfx.fanfare(); addXP(6, '보물 찾기');
      toast(`🗺️ 보물 발견! 🪙${c}${rose ? ' · 🌹 사막 장미 돌 (특산물 가게에서 비싸게 팔려요)' : ''}`, 3.6);
    } });
  } });
};

/* ---------- 🦕 공룡 박물관 ---------- */
const DINO_FACTS = ['공룡 뼈는 아주 오래되어서 돌처럼 단단해졌대요. 그래서 "화석"이라고 불러요.', '어떤 공룡은 닭만큼 작았고, 어떤 공룡은 버스 세 대만큼 길었대요!', '새는 공룡의 먼 후손이래요. 참새도 공룡 친척! 🐦', '공룡 알 화석도 발견된대요. 알 속에 아기 공룡 뼈가 있기도 하고요 🥚', '화석은 붓으로 살살 털어야 부서지지 않아요.'];
defRoom('museum', { isl: 'fossil', name: '🦕 공룡 박물관', out: doorAt(26, 12), hint: '완성한 공룡을 구경하고 화석 닦기 체험을 해요',
  room: { w: 14, d: 8, wall: '#f4ecd8', stripe: '#e6dcc4', wallPat: 'plain', floor: 'herring', floorColor: '#c8a878', accent: '#7fc08a' },
  build(sc) {
    // 🦕 완성한 공룡 전시실 (67d-dino.js)
    DINOS.forEach((dn, i) => { roomDraw(sc, -4.5 + i * 3, -2.2, (g, x, y, t) => drawDinoPedestal(g, x, y, i, t), 2); });
    roomAct(sc, 0, -1, '🦕 전시된 공룡 구경하기', () => openDinoHall(), 26);
    roomDraw(sc, 3.8, 1.8, (g, x, y) => { drawTable(g, x, y, '#8a6a4a', 28); px('#c8a070', x - 10, y - 15, 20, 3, g); px('#f4ecd8', x - 6, y - 17, 10, 3, g); px('#f4ecd8', x - 7, y - 16, 2, 2, g); px('#f4ecd8', x + 3, y - 16, 2, 2, g); px('#a8744a', x + 6, y - 20, 1, 6, g); px('#f4d070', x + 5, y - 21, 3, 2, g); }, 2);
    roomAct(sc, 3.8, 2.9, '🪥 화석 닦기 체험', () => {
      const first = !isleToday('brush');
      doPose('craft', { item: '🦴', dur: 2, done: () => {
        if (first) { isleMark('brush'); S.coins += 4; renderBar(); addXP(4, '화석 닦기'); persist(); }
        sfx.ding(); roomTalk('🐢 거북 박사', [first ? '오오, 솜씨가 좋구먼! 반짝반짝해졌어. 수고비 🪙4일세.' : '고마워! 오늘 수고비는 이미 줬지만 화석이 아주 좋아하는군 허허', pick(DINO_FACTS)]);
      } });
    });
  } });

/* ---------- 🔭 별빛 천문대 ---------- */
const PLANETS = [['수성', '#b0a090', '태양과 가장 가까운 행성이에요. 낮엔 아주 뜨겁고 밤엔 아주 추워요.'], ['금성', '#e8c070', '두꺼운 구름에 싸여 있어서 가장 뜨거운 행성이에요. 새벽에 반짝 보이기도 해요.'], ['지구', '#5a9ad6', '우리가 사는 행성! 물과 공기가 있어서 생물이 살 수 있어요 🌍'], ['화성', '#d8603a', '붉은 흙으로 덮인 행성이에요. 아주 큰 화산도 있대요.'], ['목성', '#d8a878', '가장 큰 행성! 커다란 빨간 점은 지구보다 큰 폭풍이에요.'], ['토성', '#e8d090', '예쁜 고리가 있는 행성이에요. 고리는 얼음과 돌 조각이래요 🪐'], ['천왕성', '#8ad8e0', '옆으로 누워서 데굴데굴 굴러가듯 도는 행성이에요.'], ['해왕성', '#4a6ad6', '태양에서 가장 먼 행성이에요. 바람이 아주 세게 불어요.']];
defRoom('observatory', { isl: 'star', name: '🔭 별빛 천문대', out: doorAt(26, 10), hint: '행성 모형을 살펴보고 무중력 체험을 해요',
  room: { w: 12, d: 8, wall: '#2a2a5a', stripe: '#4a4a8a', wallPat: 'star', floor: 'grid', floorColor: '#5a5a8a', accent: '#c3a6ff' },
  // 바깥 망원경은 문 옆으로 비켜요 (문과 같은 자리라서)
  fix(I) { const it = findAct(I, '망원경으로 별자리'); if (it) { I.put(ART.telescope(), 22, 12); I.block(22, 12); it.x = 22 * T + 8; it.y = 13.4 * T; } },
  build(sc) {
    roomDraw(sc, -2.2, -0.8, (g, x, y, t) => {
      shadow(g, x, y, 16); px('#8a7a6a', x - 1, y - 14, 3, 14, g); px('#5a4a3a', x - 6, y - 2, 13, 2, g); disc('#ffd84a', x, y - 22, 4, g);
      PLANETS.forEach(([, c], i) => { const r = 6 + i * 2.2, a = t * (1.2 - i * 0.12) + i; const seen = roomGet('planets', []).includes(i); g.globalAlpha = seen ? 1 : 0.4; disc(c, x + Math.cos(a) * r, y - 22 + Math.sin(a) * r * 0.4, i === 4 || i === 5 ? 2 : 1.4, g); g.globalAlpha = 1; });
    }, 2);
    roomAct(sc, -2.2, 0.3, '🪐 행성 모형 살펴보기', () => openPlanets());
    // 🪐 행성 퀴즈 칠판 · 🌌 천체 망원경 (67g-more.js)
    roomDraw(sc, -4.6, -3.2, (g, x, y) => { px('#5b3a20', x - 13, y - 30, 26, 20, g); px('#2f4a3a', x - 11, y - 28, 22, 16, g); px('#ffffff', x - 8, y - 25, 6, 1, g); px('#ffffff', x - 8, y - 21, 10, 1, g); disc('#e8d8a8', x + 6, y - 21, 3, g); px('#e8d8a8', x + 1, y - 21, 10, 1, g); px('#ffffff', x - 3, y - 17, 3, 3, g); });
    roomAct(sc, -4.6, -2.1, '🪐 별님 박사의 행성 퀴즈 (하루 한 번)', () => openPlanetQuiz());
    roomDraw(sc, 0.8, -3.0, (g, x, y, t) => { shadow(g, x, y, 10); px('#5a5a6a', x - 6, y - 2, 12, 2, g); px('#8a8aa0', x - 1, y - 12, 3, 11, g); g.save(); g.translate(x, y - 14); g.rotate(-0.6); px('#c3a6ff', -4, -16, 8, 18, g); px('#8a6ad6', -5, -18, 10, 3, g); px('#e8e0ff', -3, -15, 2, 14, g); g.restore(); if (isNight() && Math.sin(t * 4) > 0.5) px('#ffffff', x + 10, y - 30, 1, 1, g); }, 1);
    roomAct(sc, 0.8, -1.9, '🌌 천체 망원경으로 오늘 밤 행성 찾기 (밤에만)', () => openSkyScope());
    roomDraw(sc, 3, -1.4, (g, x, y, t) => { shadow(g, x, y, 12); g.globalAlpha = 0.35; disc('#bfe6ff', x, y - 16, 12, g, 1.1); g.globalAlpha = 1; px('#c3a6ff', x - 12, y - 3, 24, 3, g); for (let i = 0; i < 3; i++) px('#ffffff', x - 6 + i * 6, y - 20 + Math.sin(t * 2 + i) * 4, 1, 1, g); });
    roomAct(sc, 3, -0.2, '🧑‍🚀 무중력 체험하기', () => {
      const p = roomPos(sc, 3, -1.4), mate = seatTaken('float', p.x, p.y); if (mate) return seatBusyToast(mate, '🧑‍🚀');
      player.x = p.x; player.y = p.y; player.dir = 0; say(player, '우와~ 몸이 둥실둥실! 🌌', 2);
      doPose('float', { dur: 3.2, done: () => { if (!isleToday('float')) { isleMark('float'); addXP(4, '무중력 체험'); } sfx.ding(); say(player, '우주비행사가 된 기분이야! 🧑‍🚀', 2.4); } });
    });
  } });
function openPlanets() {
  const seen = roomGet('planets', []);
  openMenu({ title: '🪐 행성 모형', side: true, desc: () => `태양 둘레를 도는 여덟 행성이에요. 하나씩 살펴보면 도감에 남아요 (${seen.length}/${PLANETS.length})`,
    items: () => [...PLANETS.map(([n], i) => ({ label: `${seen.includes(i) ? '✅' : '🔍'} ${n}`, act: () => {
      const first = !seen.includes(i); if (first) { seen.push(i); addXP(2, '행성 공부'); persist(); }
      setTimeout(() => roomTalk(`🪐 ${n}`, [PLANETS[i][2], ...(first && seen.length === PLANETS.length ? ['(여덟 행성을 모두 알아냈어요! 별님 박사가 🪙20을 주셨어요) 🎉'] : [])]), 0);
      if (first && seen.length === PLANETS.length) { S.coins += 20; persist(); renderBar(); sfx.fanfare(); }
      return false;
    } })), { label: '그만 보기', act: () => false }] });
}

/* ---------- 🏮 빨간 등대 ---------- */
const RADIO = [['⛵ 돛단배 선장', ['치직… 여기는 돛단배! 등대 덕분에 길을 잃지 않았어요~', '오늘 바다는 잔잔하네요. 고마워요, 등대지기님!']], ['🐋 고래 할아버지', ['부우웅~ (고래 소리가 무전기에서 들려요)', '…아마 "안녕"이라는 뜻인 것 같아요 🐋']], ['🚢 큰 여객선', ['치직… 승객 여러분, 오른쪽에 빨간 등대가 보입니다~', '(무전기 너머로 박수 소리가 들려요 👏)']], ['🎣 고깃배 아저씨', ['오늘은 물고기가 많이 잡혔어! 치직…', '나중에 포근섬 선착장에서 낚시 대결하자구~']], ['🦭 물범 구조대', ['치직… 바위 위에서 낮잠 자는 물범 발견! 이상 무!', '모두 안전한 바다예요 💙']]];
defRoom('lighthouse', { isl: 'light', name: '🏮 빨간 등대', out: { x: 26 * T + 8, y: 13 * T + 10 }, hint: '꼭대기에 올라 섬을 내려다보고, 갈매기에게 모이를 주고, 무전기로 배와 이야기해요',
  room: { w: 8, d: 7, wall: '#f4f0e8', stripe: '#f0c8c0', wallPat: 'stripe', floor: 'wood', floorColor: '#a8744a', accent: '#e8423a' },
  // 바깥 '등대 불 켜기'는 문 옆 스위치 상자로 비켜요
  fix(I) {
    const it = findAct(I, '등대 불'); if (!it) return; const x = 28 * T + 4, y = 13 * T + 10; it.x = x; it.y = y + 6; it.r = 16;
    I.anim(x, y, (g, sx, sy) => { shadow(g, sx, sy, 5); px('#5b5b6b', sx - 4, sy - 14, 8, 14, g); px('#ffd84a', sx - 2, sy - 12, 4, 3, g); px('#2b1a12', sx - 1, sy - 8, 2, 4, g); }); I.block(28, 13);
  },
  build(sc) {
    roomDraw(sc, 0, -0.5, (g, x, y) => { shadow(g, x, y, 10); for (let i = 0; i < 5; i++) px('#8a5a2b', x - 6 + i * 2, y - 4 - i * 4, 8, 2, g); }, 1); // 꼭대기로 가는 나선 계단 → 올라가면 섬 전체가 내려다보여요
    roomAct(sc, 0, 0.5, '🪜 계단으로 등대 꼭대기 올라가기', () => climbLighthouse());
    roomDraw(sc, -2.2, -3.4, (g, x, y, t) => { const fed = isleToday('gull'); if (fed || Math.sin(t * 0.7) > 0.3) { const b = Math.sin(t * 6) > 0 ? 1 : 0; px('#ffffff', x - 4, y - 26 - b, 8, 4, g); px('#ffffff', x - 7, y - 28 + b, 3, 2, g); px('#ffffff', x + 4, y - 28 + b, 3, 2, g); px('#ffb347', x + 4, y - 25 - b, 2, 1, g); px('#2b1a12', x + 2, y - 26 - b, 1, 1, g); } });
    roomAct(sc, -2.2, -2.2, '🕊️ 창밖 갈매기에게 모이 주기', () => {
      const first = !isleToday('gull');
      doPose('give', { item: '🍞', dur: 1, at: roomPos(sc, -2.2, -4.4), done: () => {
        sfx.ding();
        if (!first) { say(player, '끼룩! (배가 부르대요) 내일 또 줄게~', 2.2); return; }
        isleMark('gull'); S.coins += 2; addXP(2, '갈매기 모이'); renderBar(); persist();
        say(player, pick(['끼룩끼룩~ 맛있게 먹는다! 🕊️', '끼룩! 빵 부스러기까지 싹싹~', '끼룩끼룩~ 고맙다고 날개를 파닥파닥!']), 2.4);
      } });
    });
    roomDraw(sc, 2.2, -1.6, (g, x, y, t) => { drawTable(g, x, y, '#6b4428', 22); px('#3b3b48', x - 6, y - 19, 12, 7, g); px(Math.sin(t * 5) > 0 ? '#7fe07f' : '#3f8f3f', x - 4, y - 17, 2, 2, g); px('#c8c8d8', x + 3, y - 26, 1, 8, g); }, 2);
    roomAct(sc, 2.2, -0.5, '📻 무전기로 배와 이야기하기', () => {
      const [who, lines] = pick(RADIO); doPose('read', { dur: 0.8, done: () => { if (!isleToday('radio')) { isleMark('radio'); addXP(3, '무전기'); } roomTalk(`📻 ${who}`, lines); } });
    });
  } });

/* ---------- 🐮 딸기섬 헛간 ---------- */
defRoom('barn', { isl: 'berry', name: '🐮 딸기섬 헛간', out: doorAt(13, 12), hint: '둥지에서 달걀을 줍고 건초더미에서 낮잠을 자요',
  room: { w: 12, d: 7, wall: '#c8603a', stripe: '#b0502e', wallPat: 'plain', floor: 'wood', floorColor: '#c8a060', accent: '#ffd84a' },
  build(sc) {
    [-3.5, -1.2, 1.1].forEach((lx, i) => {
      const key = `egg${i}`;
      roomDraw(sc, lx, -2.4, (g, x, y, t) => {
        px('#c8a050', x - 7, y - 5, 14, 5, g); px('#e8c870', x - 6, y - 6, 12, 2, g);
        const hen = Math.sin(t * 0.4 + i * 2) > 0.2;
        if (hen && isleToday(key)) { disc('#ffffff', x, y - 10, 5, g, 0.8); px('#e0435a', x + 2, y - 16, 2, 2, g); px('#ffb347', x + 5, y - 12, 2, 1, g); px('#2b1a12', x + 3, y - 13, 1, 1, g); }
        else if (!isleToday(key)) { disc('#fff6e6', x - 2, y - 7, 2, g, 1.2); disc('#f4e2c8', x + 2, y - 7, 2, g, 1.2); }
      }, 1);
      roomAct(sc, lx, -1.3, '🥚 둥지에서 달걀 줍기', () => {
        if (isleToday(key)) { say(player, '꼬꼬댁! (오늘 낳은 알은 벌써 주웠어요) 내일 또 와요~', 2.2); return; }
        isleMark(key); doPose('pick', { at: roomPos(sc, lx, -2.6), side: false, item: '🥚', color: '#fff6e6', done: () => { const n = Math.random() < 0.3 ? 2 : 1; bagAdd('egg', n); renderBar(); sfx.ding(); say(player, `🥚 따끈한 달걀 ${n}개!`, 2); } });
      }, 14);
    });
    roomDraw(sc, 3.6, 1.2, (g, x, y) => { shadow(g, x, y, 14); disc('#d8b050', x, y - 8, 14, g, 0.6); disc('#e8c870', x - 2, y - 10, 10, g, 0.5); for (let i = 0; i < 6; i++) px('#c8a040', x - 10 + i * 4, y - 12 + (i % 2) * 3, 1, 4, g); }, 2);
    roomAct(sc, 3.6, 2.2, '🌾 건초더미에서 낮잠 자기', () => restOnce('hay', 12, '건초 낮잠', '음~ 햇볕 냄새 나는 건초… 쿨쿨 💤', '💤', roomPos(sc, 3.6, 1.4)));
  } });

/* ---------- 🚢 가라앉은 배 ---------- */
const CAPT_LOG = [
  ['1일째: 포근 바다로 출발! 바람이 좋다. 선원들은 노래를 부른다 🎶', '보물을 찾으러 가는 건 아니다. 그냥 바다가 좋아서 떠난다.'],
  ['3일째: 돌고래 가족이 배를 따라왔다 🐬', '막내 돌고래가 자꾸 배 밑을 간질였다. 배가 흔들흔들~'],
  ['7일째: 폭풍우! 돛이 찢어질 뻔했다 ⛈️', '빨간 등대 불빛 덕분에 겨우 길을 찾았다. 등대지기에게 감사를!'],
  ['10일째: 배에 구멍이 났다… 천천히 가라앉는 중 🫧', '하지만 아무도 다치지 않았다. 다 같이 구명보트로 옮겨 탔다.'],
  ['11일째: 거북 할아버지가 우리를 섬까지 데려다줬다 🐢', '배는 바닷속에서 물고기들의 집이 되겠지. 그것도 멋진 일이다.'],
  ['마지막 장: 이 일지를 읽는 친구에게 🏴‍☠️', '진짜 보물은 함께한 친구들이었어. …그리고 보물상자는 선실 밖에 있단다! 하하'],
];
// ⛵ 선원들의 항해 일기 (선장 이야기를 다 읽은 뒤 매일 하나씩)
const VOYAGE_LOG = [
  ['요리사 곰돌', '오늘 아침 갈매기가 내 팬케이크를 통째로 물고 갔다 🥞', '쫓아가 봤지만 소용없었다. 내일은 두 장 굽기로 했다.'],
  ['막내 선원 토토', '밤에 갑판에서 별똥별을 세 개나 봤다 🌠', '소원은 비밀! 하지만 아마 맛있는 거랑 관련 있다.'],
  ['항해사 부엉', '안개가 짙어서 아무것도 안 보였다 🌫️', '그런데 어디선가 노랫소리가 들렸다. 인어였을까? 아니면 요리사의 콧노래?'],
  ['선장', '오늘은 바람이 한 점도 없었다 ⛵', '다 같이 갑판에 누워 낮잠을 잤다. 가끔은 멈춰 있는 것도 좋다.'],
  ['요리사 곰돌', '생선 수프를 끓였는데 다들 세 그릇씩 먹었다 🍲', '냄비 바닥까지 싹싹. 요리사로서 이보다 뿌듯한 날은 없다.'],
  ['막내 선원 토토', '돛 위에 올라가 망을 보다가 깜빡 졸았다 😪', '눈을 떠 보니 갈매기가 내 모자 위에 앉아 있었다. 친구가 생겼다!'],
  ['갑판장 수달', '바닷물로 갑판을 반짝반짝 닦았다 🧽', '너무 반짝여서 다들 미끄러졌다. 다음엔 조금만 닦아야지.'],
  ['항해사 부엉', '무지개 아래로 배가 지나갔다 🌈', '끝을 찾아보려 했지만 무지개는 계속 앞으로 도망갔다.'],
  ['선장', '선원들이 내 생일을 몰래 준비했다 🎂', '케이크는 조금 짰지만(바닷물이 튀었다) 세상에서 제일 맛있었다.'],
  ['막내 선원 토토', '병 편지를 주웠다! 🍾', '글씨가 번져서 다 못 읽었지만, "안녕"이라는 말은 알아볼 수 있었다. 나도 안녕!'],
  ['갑판장 수달', '조개를 주워 목걸이를 만들었다 🐚', '선원 모두에게 하나씩 나눠 줬다. 우리 배 단짝 목걸이다.'],
  ['요리사 곰돌', '비가 와서 다 같이 선실에 모였다 ☔', '옛날이야기를 하다 보니 밤이 깊었다. 빗소리가 자장가 같았다.'],
  ['항해사 부엉', '밤바다가 파랗게 빛났다 ✨', '노를 저을 때마다 반짝이는 물결이 생겼다. 별이 바다에 떨어진 것 같았다.'],
  ['선장', '커다란 고래가 배 옆에서 한참 같이 헤엄쳤다 🐋', '물을 뿜을 때마다 모두 흠뻑 젖었지만 아무도 화내지 않았다.'],
  ['막내 선원 토토', '처음으로 혼자 매듭을 묶었다 🪢', '선장님이 "훌륭한 매듭이야!" 하고 칭찬해 줬다. 하루 종일 그 매듭만 쳐다봤다.'],
  ['갑판장 수달', '해 질 녘 바다가 분홍색이 되었다 🌅', '다 같이 말없이 바라봤다. 이런 날은 일기에 쓸 말이 별로 없다. 그냥 좋았다.'],
  ['요리사 곰돌', '창고에서 숨겨 둔 꿀단지를 찾았다 🍯', '범인은 막내 토토였다. 같이 나눠 먹기로 하고 용서해 줬다.'],
  ['항해사 부엉', '낯선 섬에서 반짝이는 불빛을 봤다 🏮', '가까이 가 보니 빨간 등대였다. 등대지기 갈매기가 끼룩 하고 인사했다.'],
  ['선장', '폭풍이 지나간 다음 날, 하늘이 유난히 맑았다 ☀️', '힘든 날 뒤엔 꼭 좋은 날이 온다. 오늘도 그걸 배웠다.'],
  ['막내 선원 토토', '돌고래랑 누가 더 높이 뛰나 시합했다 🐬', '물론 내가 졌다. 그래도 돌고래가 박수를 쳐 줬다(꼬리로).'],
];
defRoom('wreck', { isl: 'sea', name: '🚢 가라앉은 배', out: doorAt(17, 26), hint: '선장 일지를 읽고 조타륜을 돌려요',
  room: { w: 12, d: 7, wall: '#5a4030', stripe: '#4a3020', wallPat: 'stripe', floor: 'wood', floorColor: '#7a5a3a', accent: '#c8a050' },
  build(sc) {
    sc.tall.push({ x: 0, y: 9999, draw: (g) => { for (let i = 0; i < 8; i++) { const p = (elapsed * 0.25 + i / 8) % 1, x = (sc.cx - 5 + i * 1.4) * T, y = (sc.cy + 3 - p * 7) * T; g.globalAlpha = 0.5 * (1 - p); disc('#bfe6ff', x + Math.sin(elapsed + i) * 3, y, 1.5, g); } g.globalAlpha = 1; } });
    roomDraw(sc, -3, -1.8, (g, x, y) => { drawTable(g, x, y, '#5b3a20', 24); px('#e8d8a8', x - 6, y - 15, 12, 3, g); px('#8a2a2a', x - 1, y - 16, 2, 4, g); px('#c8a050', x + 6, y - 18, 2, 6, g); }, 2);
    roomAct(sc, -3, -0.7, '📖 선장 일지 읽기', () => {
      const n = S.isle.logN || 0, fresh = !isleToday('log');
      let lines;
      if (n < CAPT_LOG.length || (!fresh && n === CAPT_LOG.length && S.isle.logV === undefined)) { // 📖 선장 이야기: 하루 한 장씩
        const idx = fresh ? n : Math.max(0, n - 1);
        if (fresh) { isleMark('log'); S.isle.logN = n + 1; addXP(4, '선장 일지'); persist(); }
        lines = [...CAPT_LOG[idx], ...(fresh ? (idx === CAPT_LOG.length - 1 ? ['(뒤쪽 빈 장에는 선원들이 돌아가며 쓴 항해 일기가 이어져요. 내일부터 하루에 하나씩 읽을 수 있어요)'] : []) : ['(다음 장은 젖어서 붙어 있어요… 내일 마르면 읽을 수 있겠어요)'])];
      } else { // ⛵ 다 읽은 뒤엔 매일 새 항해 일기 (하루 하나, 어제와 다른 걸로)
        if (fresh) {
          let v = Math.floor(Math.random() * VOYAGE_LOG.length);
          if (v === S.isle.logV) v = (v + 1 + Math.floor(Math.random() * (VOYAGE_LOG.length - 1))) % VOYAGE_LOG.length;
          S.isle.logV = v; isleMark('log'); addXP(3, '항해 일기'); persist();
        }
        const [who, ...txt] = VOYAGE_LOG[S.isle.logV || 0];
        lines = [`⛵ ${who}의 항해 일기`, ...txt, ...(fresh ? [] : ['(오늘 일기는 여기까지. 내일은 또 다른 이야기가 적혀 있을 거예요)'])];
      }
      doPose('read', { dur: 1, done: () => roomTalk('🏴‍☠️ 선장 일지', lines) });
    });
    roomDraw(sc, 3, -2.4, (g, x, y, t) => {
      const a = (WHEEL.t > 0 ? WHEEL.t * 9 : 0) + 0.3;
      shadow(g, x, y, 6); px('#5b3a20', x - 1, y - 12, 3, 12, g);
      for (let i = 0; i < 8; i++) { const b = a + (i * Math.PI) / 4; line(g, '#8a5a2b', 1.5, x, y - 20, x + Math.cos(b) * 10, y - 20 + Math.sin(b) * 10); disc('#a8744a', x + Math.cos(b) * 11, y - 20 + Math.sin(b) * 11, 1.2, g); }
      g.strokeStyle = '#a8744a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 20, 7, 0, 7); g.stroke(); disc('#c8a050', x, y - 20, 2, g);
    }, 1);
    roomAct(sc, 3, -1.2, '☸️ 조타륜 돌리기', () => {
      WHEEL.t = 1.6; beep(140, 0.5, 'sawtooth', 0.03); beep(110, 0.6, 'sawtooth', 0.03, 0.4);
      doPose('craft', { item: '☸️', dur: 1.6, done: () => {
        const first = !isleToday('wheel'); if (first) { isleMark('wheel'); addXP(2, '조타륜'); }
        const r = Math.random();
        if (first && r < 0.3) { bagAdd('pearl'); renderBar(); popItem('🫧'); say(player, '끼이익… 앗, 선반에서 진주가 굴러떨어졌어! 🫧', 2.6); }
        else say(player, pick(['끼이익… 배가 살짝 기울었어! ⚓', '전속력으로~ 앞으로! (꿈쩍도 안 하지만) ⛵', '선장님이 된 기분이야! 🏴‍☠️']), 2.4);
      } });
    });
    roomDraw(sc, 0, 1.6, (g, x, y) => { for (const [dx, dy] of [[-12, 0], [10, 2]]) { shadow(g, x + dx, y + dy, 6); px('#7a4a20', x + dx - 5, y + dy - 10, 10, 10, g); px('#5b3a20', x + dx - 5, y + dy - 7, 10, 1, g); px('#5b3a20', x + dx - 5, y + dy - 3, 10, 1, g); } });
  } });
const WHEEL = { t: 0 };
milkTick.push((dt) => { if (WHEEL.t > 0) WHEEL.t = Math.max(0, WHEEL.t - dt); });

/* ---------- 🍭 과자 집 (베이킹 오븐: 67e-bake.js) ---------- */
defRoom('candy', { isl: 'candy', name: '🍭 과자 집', out: { x: 24 * T + 8, y: 14 * T + 10 }, hint: '오븐에서 레시피대로 과자를 구워요',
  room: { w: 10, d: 7, wall: '#ffd8e8', stripe: '#ffb4c8', wallPat: 'heart', floor: 'check', floorColor: '#f4c890', accent: '#ff8fb1' },
  // 바깥 '과자 집 꾸미기'는 문 옆으로 비켜요
  fix(I) {
    const it = I.sc.inter.find((o) => o.x === 24 * T + 8 && o.y === 14.6 * T); if (!it) return;
    it.x = 21 * T + 2; it.y = 14.4 * T; // 집 왼쪽: 🍬 알사탕 바구니 앞에서 꾸며요
    I.anim(21 * T + 2, 14 * T + 4, (g, x, y, t) => { // 알사탕 바구니 + 반짝
      x = q(x); y = q(y); shadow(g, x, y, 7);
      px('#c98a52', x - 6, y - 7, 12, 7, g); px('#a86a3a', x - 6, y - 7, 12, 1, g); px('#a86a3a', x - 2, y - 7, 1, 7, g); px('#a86a3a', x + 2, y - 7, 1, 7, g);
      for (const [dx, c] of [[-4, '#ff6b8a'], [0, '#7fd3ff'], [4, '#ffd84a'], [-2, '#8fe08a'], [2, '#c8b0ff']]) disc(c, x + dx, y - 8 - (Math.abs(dx) === 2 ? 2 : 0), 2, g);
      if (Math.sin(t * 3) > 0.6) px('#ffffff', x + 4, y - 13, 1, 1, g);
    });
  },
  build(sc) {
    roomDraw(sc, 0, -2.4, (g, x, y, t) => drawOven(g, x, y, t), 3);
    roomAct(sc, 0, -1.2, '🧁 오븐으로 과자 굽기', () => openBaking());
    roomDraw(sc, -3.2, 0.8, (g, x, y) => { drawTable(g, x, y, '#ffb4c8', 24); disc('#c98a52', x - 5, y - 14, 3, g, 0.5); disc('#ff8fb1', x + 3, y - 14, 3, g, 0.5); px('#ffffff', x + 2, y - 16, 2, 1, g); });
    roomDraw(sc, 3.2, 0.8, (g, x, y) => { shadow(g, x, y, 6); px('#ffffff', x - 4, y - 18, 8, 18, g); for (let i = 0; i < 4; i++) px('#e0435a', x - 4, y - 16 + i * 5, 8, 2, g); disc('#ffffff', x, y - 20, 4, g); });
  } });
function drawOven(g, x, y, t) {
  shadow(g, x, y, 18); px('#c98a52', x - 18, y - 30, 36, 30, g); px('#a86a3a', x - 18, y - 30, 36, 3, g); disc('#ffb4c8', x, y - 33, 18, g, 0.25);
  px('#2b1a12', x - 11, y - 22, 22, 14, g); const hot = BAKE.on && BAKE.phase === 'oven';
  px(hot ? (Math.sin(t * 10) > 0 ? '#ff9f43' : '#ffb347') : '#5a3a2a', x - 9, y - 20, 18, 10, g);
  px('#ffd84a', x - 10, y - 5, 4, 3, g); px('#ffd84a', x + 6, y - 5, 4, 3, g);
  if (hot) for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i / 2) % 1; g.globalAlpha = 0.6 * (1 - p); disc('#ffffff', x - 8 + i * 16, y - 36 - p * 12, 2 + p * 2, g); } g.globalAlpha = 1;
}

/* ---------- 🏮 등대 꼭대기 전망 ----------
   나선 계단으로 올라가면 등대섬 전체가 한눈에 내려다보여요 (동물 친구 · 반짝이는 바다 · 갈매기 · 밤엔 등대 불빛)
   아무 키(📱 아무 버튼)나 누르면 내려와요 */
const LOOK = { on: false, t: 0, last: 0 };
{ const st = document.createElement('style'); st.textContent = 'body.lookout #clock, body.lookout #place, body.lookout #minimap, body.lookout #mmTog, body.lookout #bar { visibility: hidden; }'; document.head.appendChild(st); } // 내려다볼 땐 시계 · 작은 지도를 숨겨요
function climbLighthouse() {
  if (state !== 'play') return;
  sfx.ok(); for (let i = 0; i < 6; i++) beep(300 + i * 40, 0.06, 'triangle', 0.03, i * 0.12); // 또각또각 계단
  state = 'busy'; fadeDir = 1;
  fadeFn = () => {
    LOOK.on = true; document.body.classList.add('lookout'); LOOK.t = 0; LOOK.last = elapsed; state = 'lookout'; fadeDir = -1;
    $('prompt').innerHTML = `🏮 등대 꼭대기 · 등대섬이 한눈에 보여요 · ${TOUCH ? '아무 버튼이나 누르면' : '아무 키나 누르면'} 내려가요`; $('prompt').classList.remove('hidden');
    if (!isleToday('lookout')) { isleMark('lookout'); addXP(3, '등대 전망'); }
    setTimeout(() => { if (state === 'lookout') say(player, pick(['우와~ 섬이 한눈에 다 보여! 🏝️', '바람이 시원하다~ 저기 내가 걸어온 길이야!', '갈매기랑 눈높이가 똑같아! 끼룩~']), 2.6); }, 600);
  };
}
function lookoutKey() {
  if (LOOK.t < 0.5 || state !== 'lookout') return;
  sfx.select(); state = 'busy'; fadeDir = 1;
  fadeFn = () => { LOOK.on = false; document.body.classList.remove('lookout'); state = 'play'; fadeDir = -1; $('prompt').classList.add('hidden'); };
}
screenHooks.push((g) => {
  if (!LOOK.on) return;
  const dt = Math.min(0.1, elapsed - LOOK.last); LOOK.last = elapsed; LOOK.t += dt;
  const isc = islandScene('light'), WW = isc.MW * T, WH = isc.MH * T, W = cv.width, H = cv.height;
  const k = Math.min(W / WW, H / WH) * 0.96, ox = (W - WW * k) / 2, oy = (H - WH * k) / 2;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.fillStyle = '#3f8fd4'; g.fillRect(0, 0, W, H);
  g.setTransform(k, 0, 0, k, ox, oy);
  g.drawImage(isc.ground[Math.abs(Math.floor(elapsed * 1.6)) % 2] || isc.ground[0], 0, 0);
  const list = [];
  for (const o of isc.tall) if (o.under) g.drawImage(o.img, Math.round(o.x - o.ax), Math.round(o.y - o.ay));
  for (const o of isc.tall) if (!o.under && !o.off) list.push(o);
  for (const n of npcs) if (n.sc === isc && !n.hide) list.push({ y: n.y, c: n });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) try {
    if (it.c) drawRider(g, Math.round(it.c.x), Math.round(it.c.y), it.c.look, it.c.dir, it.c.step, elapsed, it.c.eq || (FRIEND_INFO[it.c.name] ? npcEq(it.c) : {}), !!it.c.bike);
    else if (it.anim) it.anim(g, it.x, it.y, elapsed);
    else if (it.draw) it.draw(g);
    else g.drawImage(it.img, Math.round(it.x - it.ax), Math.round(it.y - it.ay));
  } catch (e) { g.globalAlpha = 1; }
  // 📍 여기 (등대 꼭대기)
  const L = isc.lighthouse;
  if (L) { const b = Math.sin(elapsed * 4) * 2; g.fillStyle = '#ffffff'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.fillText('📍', L.x, L.y - 8 + b); }
  // 🕊️ 갈매기 (섬 위를 빙글빙글)
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) { const a = elapsed * (0.25 + i * 0.05) + i * 1.7, x = WW / 2 + Math.cos(a) * (WW * 0.3 + i * 20), y = WH / 2 + Math.sin(a) * (WH * 0.25 + i * 10) - 20, f = Math.sin(elapsed * 8 + i) * 2.5;
    g.beginPath(); g.moveTo(x - 5, y + f); g.quadraticCurveTo(x - 2, y - 2, x, y); g.quadraticCurveTo(x + 2, y - 2, x + 5, y + f); g.stroke(); }
  // 🌙 밤 · 노을
  g.setTransform(1, 0, 0, 1, 0, 0);
  const night = nightAmount(), sunset = sunsetAmount();
  if (sunset > 0) { g.fillStyle = `rgba(255,120,60,${0.18 * sunset})`; g.fillRect(0, 0, W, H); }
  if (night > 0) { g.fillStyle = `rgba(10,20,60,${0.5 * night})`; g.fillRect(0, 0, W, H); }
  if (L && night > 0.3 && L.lit()) { const sx = ox + L.x * k, sy = oy + L.y * k, a = elapsed * 1.2; g.save(); g.globalAlpha = 0.35 * night; g.fillStyle = '#fff2a0'; g.beginPath(); g.moveTo(sx, sy); g.arc(sx, sy, Math.max(W, H), a - 0.18, a + 0.18); g.fill(); g.restore(); }
  // 테두리 (난간 사이로 보는 느낌)
  const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = vig; g.fillRect(0, 0, W, H);
  const u = Math.max(2, Math.round(SCALE)); g.fillStyle = '#c83a3a'; g.fillRect(0, H - 6 * u, W, 6 * u); g.fillStyle = '#8a2a2a'; g.fillRect(0, H - 6 * u, W, u);
  for (let x = 0; x < W; x += 22 * u) { g.fillStyle = '#c83a3a'; g.fillRect(x, H - 16 * u, 2 * u, 10 * u); }
  g.fillStyle = '#c83a3a'; g.fillRect(0, H - 17 * u, W, 2 * u);
});
