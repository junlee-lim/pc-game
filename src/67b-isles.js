/* =========================================================
   🏝️ 새 섬 8곳
   ❄️ 눈꽃섬 · 🎋 대나무숲섬 · 🌺 꽃정원섬 · 🦕 화석섬
   🍭 과자섬 · 👻 유령섬 · 🏜️ 오아시스섬 · 🏮 등대섬
   섬마다 주민 · 특산물 · 만들어 먹는 음식 · 그 섬에서만 하는 놀이가 있어요.
   저장: S.isle (하루 한 번 기록 · 화석 · 병 편지 · 등대 구경 등)
   ========================================================= */
if (!S.isle) S.isle = save.get('isle', {});
for (const [k, d] of [['day', {}], ['fossils', []], ['fossilDone', false], ['sights', []], ['sightDone', false], ['bottle', null], ['ghostKey', ''], ['ghosts', []], ['ghostDone', ''], ['house', ''], ['houseN', 0], ['litKey', '']]) if (S.isle[k] === undefined) S.isle[k] = d;
const isleToday = (k) => S.isle.day[k] === S.dayCount;
const isleMark = (k) => { S.isle.day[k] = S.dayCount; persist(); };
const isNight = () => todNow() >= 1.5;

/* ---------- 특산물 · 음식 ---------- */
Object.assign(EXTRA_BAG, {
  icyberry: { name: '얼음딸기', emoji: '🧊' }, smelt: { name: '빙어', emoji: '🐠' },
  shoot: { name: '죽순', emoji: '🎍' }, honey: { name: '꿀', emoji: '🍯' }, petal: { name: '들꽃', emoji: '🌷' }, bouquet: { name: '꽃다발', emoji: '💐' },
  candy: { name: '알사탕', emoji: '🍬' }, moonberry: { name: '달빛 블루베리', emoji: '🫐' }, cactus: { name: '선인장 열매', emoji: '🌵' }, conch: { name: '소라', emoji: '🐚' },
});
Object.assign(FOODS, {
  sherbet: { name: '얼음딸기 셔벗', emoji: '🍨', price: 12, hp: 32, line: '아삭아삭 시원해~ 머리가 띵! ❄️' },
  bambooRice: { name: '죽순 영양밥', emoji: '🍚', price: 13, hp: 35, line: '아삭한 죽순이 쏙쏙~ 든든해! 🎍' },
  honeytea: { name: '꽃 꿀차', emoji: '🫖', price: 11, hp: 30, line: '달콤하고 향긋해~ 마음까지 따뜻해 🌷' },
  dinobread: { name: '공룡알 빵', emoji: '🥚', price: 8, line: '껍질은 바삭, 속은 촉촉! 크앙~ 🦕' },
  candycookie: { name: '알사탕 쿠키', emoji: '🍪', price: 12, hp: 32, line: '바삭바삭 달콤~ 사탕이 콕콕 박혔어! 🍬' },
  berrypie: { name: '달빛 블루베리 파이', emoji: '🥧', price: 13, hp: 35, line: '보랏빛 파이… 먹으니 눈이 반짝반짝! 🫐' },
  cactusjuice: { name: '선인장 주스', emoji: '🧃', price: 11, hp: 30, line: '새콤달콤! 사막의 맛이야 🌵' },
  conchgrill: { name: '소라 구이', emoji: '🍢', price: 13, hp: 35, line: '쫄깃쫄깃~ 바다 냄새 솔솔 🐚' },
});
Object.assign(MARKET_PRICE, { icyberry: 4, smelt: 5, shoot: 4, honey: 6, petal: 2, bouquet: 10, candy: 3, moonberry: 4, cactus: 4, conch: 5 });
Object.assign(WHERE, {
  icyberry: ['❄️ 눈꽃섬 얼음딸기 덤불', '❄️ 눈꽃섬'], smelt: ['❄️ 눈꽃섬 얼음 구멍 낚시', '❄️ 눈꽃섬'], shoot: ['🎋 대나무숲섬', '🎋 대나무숲섬'],
  honey: ['🌺 꽃정원섬 벌집', '🌺 꽃정원섬'], petal: ['🌺 꽃정원섬 꽃밭', '🌺 꽃정원섬'], bouquet: ['🌺 꽃정원섬 꿀벌 아가씨에게 만들기', '🌺 꽃정원섬'],
  candy: ['🍭 과자섬 막대사탕 나무', '🍭 과자섬'], moonberry: ['👻 유령섬', '👻 유령섬'], cactus: ['🏜️ 오아시스섬', '🏜️ 오아시스섬'], conch: ['🏮 등대섬 바닷가', '🏮 등대섬'],
});
for (const [k, isl] of [['sherbet', '❄️ 눈꽃섬'], ['bambooRice', '🎋 대나무숲섬'], ['honeytea', '🌺 꽃정원섬'], ['dinobread', '🦕 화석섬'], ['candycookie', '🍭 과자섬'], ['berrypie', '👻 유령섬'], ['cactusjuice', '🏜️ 오아시스섬'], ['conchgrill', '🏮 등대섬']]) WHERE[k] = WHERE[k] || [`${isl} 주민 가게`, isl];

/* ---------- 그림 ---------- */
Object.assign(ART, {
  snowPine() { return art(22, 32, 11, 30, (g) => { shadow(g, 11, 30, 6); px('#6b3d1e', 10, 24, 3, 6, g); for (let i = 0; i < 4; i++) { const w = 4 + i * 2.4, y = 3 + i * 5; px('#2f6b4a', 11 - w, y, w * 2, 6, g); px('#ffffff', 11 - w, y, w * 2, 2, g); } px('#ffffff', 10, 1, 2, 2, g); }); },
  icyBush(full) { return art(18, 16, 9, 14, (g) => { shadow(g, 9, 14, 6); disc('#8fb8c8', 9, 9, 7, g, 0.7); disc('#c8e4f0', 8, 8, 5, g, 0.6); if (full) for (const [x, y] of [[5, 8], [12, 7], [9, 11], [7, 5]]) { disc('#ff6b8a', x, y, 1.6, g); px('#ffffff', x - 1, y - 1, 1, 1, g); } }); },
  igloo() { return art(44, 30, 22, 28, (g) => { shadow(g, 22, 28, 18); disc('#c8dcef', 22, 22, 18, g, 0.7); disc('#ffffff', 21, 21, 16, g, 0.68); for (let r = 0; r < 3; r++) px('#c8dcef', 8 + r * 2, 14 + r * 5, 28 - r * 4, 1, g); px('#c8dcef', 16, 18, 12, 10, g); px('#3b4a6b', 18, 20, 8, 8, g); px('#ffd68a', 19, 22, 6, 6, g); }); },
  iceHole() { return art(22, 14, 11, 10, (g) => { disc('#d8ecf8', 11, 7, 10, g, 0.5); disc('#3f7fb8', 11, 7, 6, g, 0.45); px('#7fc0ef', 7, 5, 4, 1, g); px('#6b3d1e', 17, 0, 1, 8, g); px('#ffffff', 17, 0, 1, 1, g); }); },
  slope() { return art(28, 164, 14, 0, (g) => { for (let y = 0; y < 164; y++) { px(y % 12 < 6 ? '#e8f4ff' : '#dcecfa', 2, y, 24, 1, g); px('#b8d0e8', 2, y, 1, 1, g); px('#b8d0e8', 25, y, 1, 1, g); } for (let y = 6; y < 160; y += 18) { px('#ff8fb1', 4, y, 2, 2, g); px('#ff8fb1', 22, y + 9, 2, 2, g); } }); },
  snowman() { return art(18, 30, 9, 28, (g) => { shadow(g, 9, 28, 7); disc('#e8f0fa', 9, 22, 7, g); disc('#ffffff', 8, 21, 6, g); disc('#ffffff', 9, 11, 5, g); px('#2b1a12', 7, 9, 1, 1, g); px('#2b1a12', 10, 9, 1, 1, g); px('#ff9f43', 9, 11, 3, 1, g); px('#e0435a', 4, 14, 10, 2, g); px('#3b3b48', 5, 3, 8, 4, g); px('#3b3b48', 3, 6, 12, 1, g); }); },
  bamboo() { return art(18, 46, 9, 44, (g) => { shadow(g, 9, 44, 6); for (const [x, h] of [[4, 40], [9, 44], [13, 36]]) { for (let y = 44 - h; y < 44; y++) px((y % 9) === 0 ? '#3f7a30' : '#6fb04f', x, y, 3, 1, g); px('#9fd878', x, 44 - h, 1, h, g); px('#4f9a3a', x + 3, 44 - h + 6, 4, 2, g); px('#4f9a3a', x - 4, 44 - h + 14, 4, 2, g); } }); },
  shoot(full) { return art(14, 14, 7, 12, (g) => { px('#7a5a3a', 2, 11, 10, 2, g); if (full) { px('#a8743a', 5, 3, 4, 9, g); px('#c8944a', 6, 1, 2, 4, g); px('#7a8a3a', 4, 6, 2, 3, g); px('#7a8a3a', 8, 8, 2, 3, g); } else px('#5a4a2a', 6, 9, 2, 2, g); }); },
  lanternStand() { return art(20, 30, 10, 28, (g) => { shadow(g, 10, 28, 6); px('#6b3d1e', 9, 8, 2, 20, g); px('#6b3d1e', 4, 8, 12, 2, g); for (const x of [4, 14]) { px('#c2344a', x - 2, 10, 5, 7, g); px('#ff8a5a', x - 1, 11, 3, 5, g); px('#ffd84a', x, 17, 1, 2, g); } }); },
  flowerBed(full) { return art(18, 14, 9, 12, (g) => { px('#6e4024', 1, 8, 16, 5, g); px('#8a5530', 2, 8, 14, 3, g); const cs = ['#ff6b8a', '#ffd84a', '#b48cff', '#ffffff']; for (let i = 0; i < 4; i++) { const x = 3 + i * 4; px('#3f9a3a', x, 3, 1, 6, g); if (full) { disc(cs[i], x, 3, 2, g); px('#ffd84a', x, 3, 1, 1, g); } else px('#58b947', x - 1, 5, 3, 1, g); } }); },
  beehive(full) { return art(20, 30, 10, 28, (g) => { shadow(g, 10, 28, 6); px('#6b3d1e', 9, 16, 2, 12, g); for (let i = 0; i < 4; i++) { const w = 6 - Math.abs(i - 1.5) * 1.6; px(i % 2 ? '#e8a830' : '#ffc84a', 10 - w, 2 + i * 4, w * 2, 4, g); } px('#5b2e14', 8, 12, 4, 3, g); if (full) { px('#ffd84a', 3, 14, 3, 2, g); px('#ffd84a', 14, 6, 3, 2, g); } }); },
  hedge() { return art(16, 22, 8, 20, (g) => { px('#2f6b2a', 0, 4, 16, 18, g); px('#3f8f3a', 1, 4, 14, 16, g); px('#58b947', 1, 4, 14, 3, g); for (let i = 0; i < 5; i++) px('#4fa83f', 2 + i * 3, 9 + (i % 2) * 5, 2, 2, g); }); },
  digSpot(full) { return art(18, 12, 9, 8, (g) => { if (full) { px('#8a5a2a', 3, 3, 3, 3, g); px('#8a5a2a', 12, 3, 3, 3, g); px('#8a5a2a', 6, 5, 6, 2, g); px('#8a5a2a', 3, 7, 3, 3, g); px('#8a5a2a', 12, 7, 3, 3, g); } else { disc('#7a5a32', 9, 6, 6, g, 0.5); disc('#5a4022', 9, 6, 4, g, 0.45); px('#c8a86a', 2, 9, 4, 2, g); px('#c8a86a', 13, 9, 3, 2, g); } }); },
  museum() { return art(64, 46, 32, 44, (g) => { shadow(g, 32, 44, 26); px('#c8b088', 4, 14, 56, 30, g); px('#e8d8b0', 6, 16, 52, 26, g); for (let x = 10; x < 56; x += 10) px('#ffffff', x, 18, 4, 24, g); px('#8a6a4a', 0, 8, 64, 6, g); for (let r = 0; r < 8; r++) px('#a8885a', 32 - r * 4, r, r * 8, 1, g); px('#5b2e14', 27, 30, 10, 14, g); px('#3b2a1a', 28, 31, 8, 13, g); }); },
  lolliTree(full) { return art(22, 34, 11, 32, (g) => { shadow(g, 11, 32, 5); px('#ffffff', 10, 12, 2, 20, g); px('#ff8fb1', 10, 14, 2, 2, g); px('#ff8fb1', 10, 22, 2, 2, g); if (full) { disc('#ff6b8a', 11, 9, 9, g); for (let r = 7; r > 0; r -= 2.5) disc(r > 4 ? '#ffd84a' : '#7fd3ff', 11, 9, r, g); px('#ffffff', 7, 4, 2, 2, g); } else { disc('#ffd6e4', 11, 9, 3, g); } }); },
  candyCane() { return art(14, 30, 7, 28, (g) => { shadow(g, 7, 28, 4); for (let y = 6; y < 28; y++) px(((y / 3) | 0) % 2 ? '#e8233a' : '#ffffff', 6, y, 3, 1, g); for (let i = 0; i < 6; i++) px(i % 2 ? '#e8233a' : '#ffffff', 6 - i * 0.6 + (i > 3 ? 0 : 0), 6 - i, 3, 1, g); px('#e8233a', 2, 2, 3, 3, g); px('#ffffff', 2, 5, 3, 2, g); }); },
  chocoFountain() { return art(30, 34, 15, 32, (g) => { shadow(g, 15, 32, 11); px('#c8c8d8', 4, 26, 22, 4, g); px('#e8e8f0', 5, 26, 20, 2, g); px('#c8c8d8', 13, 6, 4, 20, g); px('#c8c8d8', 8, 16, 14, 2, g); px('#c8c8d8', 10, 8, 10, 2, g); }); },
  tomb() { return art(16, 20, 8, 18, (g) => { shadow(g, 8, 18, 5); px('#5a5a70', 2, 4, 12, 14, g); px('#7a7a92', 3, 4, 10, 13, g); disc('#7a7a92', 8, 5, 5, g, 0.6); px('#4a4a60', 6, 8, 4, 1, g); px('#4a4a60', 7, 7, 2, 4, g); px('#5f9a5a', 1, 16, 4, 2, g); }); },
  deadTree() { return art(24, 36, 12, 34, (g) => { shadow(g, 12, 34, 6); px('#3b2a3a', 10, 10, 4, 24, g); px('#3b2a3a', 4, 12, 7, 2, g); px('#3b2a3a', 3, 8, 2, 5, g); px('#3b2a3a', 13, 6, 8, 2, g); px('#3b2a3a', 19, 2, 2, 5, g); px('#3b2a3a', 12, 2, 2, 9, g); }); },
  ghostCastle() { return art(80, 64, 40, 62, (g) => { shadow(g, 40, 62, 32); px('#3e3456', 8, 22, 64, 40, g); px('#4e4468', 10, 24, 60, 36, g); for (const x of [4, 60]) { px('#3e3456', x, 8, 16, 54, g); px('#4e4468', x + 1, 10, 14, 52, g); for (let r = 0; r < 8; r++) px('#2a2240', x + 8 - r, r - 4 + 4, r * 2, 1, g); } for (let x = 10; x < 70; x += 8) px('#3e3456', x, 18, 5, 4, g); for (const [x, y] of [[20, 32], [52, 32], [9, 20], [65, 20]]) { px('#ffd84a', x, y, 5, 7, g); px('#2a2240', x + 2, y, 1, 7, g); } px('#2a2240', 33, 42, 14, 20, g); disc('#2a2240', 40, 42, 7, g); }); },
  moonBush(full) { return art(18, 16, 9, 14, (g) => { shadow(g, 9, 14, 6); disc('#3e5a5a', 9, 9, 7, g, 0.7); disc('#4f7a72', 8, 8, 5, g, 0.6); if (full) for (const [x, y] of [[5, 8], [12, 7], [9, 11], [8, 5]]) { disc('#6a5aff', x, y, 1.8, g); px('#c8c0ff', x - 1, y - 1, 1, 1, g); } }); },
  cactusBig() { return art(22, 34, 11, 32, (g) => { shadow(g, 11, 32, 6); px('#3f8a4a', 8, 4, 6, 28, g); px('#5fb06a', 9, 4, 2, 27, g); px('#3f8a4a', 2, 12, 4, 10, g); px('#3f8a4a', 2, 20, 8, 3, g); px('#3f8a4a', 16, 8, 4, 10, g); px('#3f8a4a', 12, 16, 8, 3, g); for (let y = 6; y < 30; y += 4) px('#e8f0c8', 13, y, 1, 1, g); }); },
  cactusFruit(full) { return art(16, 18, 8, 16, (g) => { shadow(g, 8, 16, 5); px('#3f8a4a', 4, 6, 8, 10, g); px('#5fb06a', 5, 6, 3, 9, g); if (full) { disc('#ff4d8a', 5, 5, 2.2, g); disc('#ff4d8a', 11, 4, 2.2, g); px('#ffd0e0', 4, 4, 1, 1, g); } }); },
  lighthouse() { return art(34, 74, 17, 72, (g) => { shadow(g, 17, 72, 13); for (let y = 16; y < 70; y++) { const w = 7 + (y - 16) * 0.09; px(((y / 9) | 0) % 2 ? '#e8233a' : '#ffffff', 17 - w, y, w * 2, 1, g); } px('#3b3b48', 6, 66, 22, 6, g); px('#3b3b48', 8, 12, 18, 4, g); px('#ffe9a0', 11, 4, 12, 8, g); px('#3b3b48', 10, 4, 1, 8, g); px('#3b3b48', 23, 4, 1, 8, g); for (let r = 0; r < 4; r++) px('#3b3b48', 17 - r * 2 - 1, r, r * 4 + 2, 1, g); px('#5b2e14', 14, 58, 6, 10, g); }); },
  conchSpot(full) { return art(14, 10, 7, 8, (g) => { if (!full) { px('#e8d8a8', 4, 6, 6, 1, g); return; } disc('#f0c8a0', 7, 5, 4, g, 0.7); disc('#ffe0c8', 6, 4, 2.5, g, 0.6); px('#d89870', 10, 6, 3, 2, g); px('#c87850', 4, 5, 6, 1, g); }); },
  telescope() { return art(20, 24, 10, 22, (g) => { shadow(g, 10, 22, 6); px('#5b2e14', 9, 12, 2, 10, g); px('#5b2e14', 5, 20, 10, 2, g); px('#c8a050', 3, 6, 14, 4, g); px('#e8c870', 3, 6, 14, 1, g); px('#3b3b48', 16, 5, 2, 6, g); }); },
  // 🍾 빈 병 바구니: 병 편지를 띄우는 곳 (편지지 말린 병 셋)
  bottleCrate() { return art(22, 22, 11, 20, (g) => {
    shadow(g, 11, 20, 9);
    for (const [bx, h, c] of [[5, 12, '#7fc8a8'], [10, 14, '#8fb8e0'], [15, 11, '#9fd8b8']]) { px(c, bx - 2, 18 - h, 5, h, g); px(c, bx - 1, 16 - h, 3, 2, g); px('#a87850', bx - 1, 14 - h, 3, 2, g); px('#ffffff', bx - 1, 19 - h, 1, h - 4, g); px('#fff3d6', bx, 21 - h, 2, h - 7, g); px('#d9455f', bx, 24 - h, 2, 1, g); }
    px('#a8743a', 1, 12, 20, 8, g); px('#c8925a', 1, 12, 20, 2, g); px('#8a5a2b', 1, 16, 20, 1, g); px('#8a5a2b', 1, 19, 20, 1, g); px('#6e4520', 1, 12, 1, 8, g); px('#6e4520', 20, 12, 1, 8, g);
  }); },
  bottle() { return art(16, 10, 8, 8, (g) => { px('#7fc8a8', 2, 3, 10, 5, g); px('#a8e8c8', 3, 3, 8, 2, g); px('#7fc8a8', 12, 4, 3, 3, g); px('#a87850', 14, 4, 2, 3, g); px('#fff3d6', 5, 4, 4, 3, g); }); },
});
// 생강빵 과자 집 (4단계로 꾸며져요)
function drawGingerHouse(g, x, y, stage) {
  shadow(g, x, y, 22);
  px('#8a5530', x - 20, y - 26, 40, 26, g); px('#c98a52', x - 19, y - 25, 38, 24, g);
  for (let r = 0; r < 14; r++) px(r % 3 === 0 ? '#ffffff' : '#a8693a', x - 22 + r * 1.2, y - 40 + r, 44 - r * 2.4, 1, g);
  px('#5b2e14', x - 4, y - 14, 8, 14, g); px('#ffd84a', x + 2, y - 7, 1, 1, g);
  if (stage >= 1) for (let i = 0; i < 8; i++) px(['#ff6b8a', '#7fd3ff', '#ffd84a', '#8fe08a'][i % 4], x - 18 + i * 5, y - 27, 3, 3, g); // 지붕 끝 사탕
  if (stage >= 2) for (const wx of [-14, 9]) { px('#ffffff', wx + x, y - 20, 7, 7, g); px('#7fd3ff', wx + x + 1, y - 19, 5, 5, g); px('#ffffff', wx + x + 3, y - 19, 1, 5, g); } // 설탕 창문
  if (stage >= 3) for (let i = 0; i < 6; i++) { px('#e8233a', x - 18 + i * 7, y - 4, 2, 4, g); px('#ffffff', x - 18 + i * 7, y - 3, 2, 1, g); } // 지팡이 울타리
  if (stage >= 4) { disc('#ff6b8a', x, y - 41, 4, g); px('#ffffff', x - 1, y - 43, 1, 1, g); for (let i = 0; i < 5; i++) px('#ffffff', x - 16 + i * 8, y - 34 + (i % 2) * 2, 3, 2, g); } // 꼭대기 사탕 · 눈설탕
}
function drawChoco(g, x, y, t) {
  for (let i = 0; i < 3; i++) { const yy = y - 26 + i * 9, w = 3 + i * 3; px('#6b3a1e', x - w, yy, w * 2, 3, g); for (let k = -w; k < w; k += 3) px('#8a4a26', x + k, yy + 3 + ((k + Math.floor(t * 6)) % 3 === 0 ? 2 : 0), 2, 3 + Math.abs(Math.sin(t * 3 + k)) * 3, g); }
  px('#6b3a1e', x - 10, y - 6, 20, 3, g);
}
function drawGhost(g, x, y, t, a = 1, sleepy = false, col = '#f4f0ff') {
  g.globalAlpha = a; const b = Math.sin(t * 2.4 + x) * 2;
  disc(col, x, y - 14 + b, 7, g, 0.95); px(col, x - 7, y - 14 + b, 14, 9, g);
  for (let i = 0; i < 4; i++) px(col, x - 7 + i * 4, y - 5 + b + (i % 2), 3, 2, g);
  if (sleepy) { px('#3b3060', x - 4, y - 15 + b, 3, 1, g); px('#3b3060', x + 2, y - 15 + b, 3, 1, g); }
  else { px('#3b3060', x - 3, y - 16 + b, 2, 3, g); px('#3b3060', x + 2, y - 16 + b, 2, 3, g); px('#ff9fc0', x - 5, y - 12 + b, 2, 1, g); px('#ff9fc0', x + 4, y - 12 + b, 2, 1, g); }
  g.globalAlpha = 1;
}
function drawCamel(g, x, y, t, moving) {
  const st = moving ? Math.floor(t * 8) % 2 : 0;
  shadow(g, x, y, 12);
  for (const [lx, o] of [[-8, st], [-4, -st], [5, st], [9, -st]]) px('#a8743a', x + lx, y - 9 + o, 2, 9 - o, g);
  disc('#c8944a', x, y - 13, 11, g, 0.45); disc('#d8a85a', x - 3, y - 18, 5, g); disc('#d8a85a', x + 4, y - 18, 5, g); // 혹 두 개
  px('#c8944a', x + 9, y - 22, 4, 10, g); disc('#c8944a', x + 13, y - 22, 3.5, g, 0.8); px('#2b1a12', x + 14, y - 23, 1, 1, g); px('#e8233a', x - 4, y - 16, 10, 3, g); px('#ffd84a', x - 4, y - 16, 10, 1, g);
}
function drawSled(g, x, y) { px('#8a3a2a', x - 9, y - 4, 18, 3, g); px('#c2544a', x - 8, y - 5, 16, 2, g); px('#c8c8d8', x - 10, y - 1, 20, 1, g); px('#c8c8d8', x + 9, y - 3, 1, 3, g); }

/* ---------- 탈것 · 미끄러지기 같은 짧은 장면 ---------- */
const CUT = { on: false, path: [], t: 0, dur: 1, ride: null, done: null };
function cutscene(path, dur, ride, done) { state = 'busy'; Object.assign(CUT, { on: true, path, t: 0, dur, ride, done }); if (ride) player.hide = true; }
milkTick.push((dt) => {
  if (!CUT.on) return;
  CUT.t += dt; const k = Math.min(1, CUT.t / CUT.dur), n = CUT.path.length - 1, f = k * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
  const [ax, ay] = CUT.path[i], [bx, by] = CUT.path[i + 1];
  player.x = ax + (bx - ax) * u; player.y = ay + (by - ay) * u; player.dir = dirOf(bx - ax, by - ay); player.step = Math.floor(CUT.t * 8) % 4;
  if (k >= 1) { CUT.on = false; player.hide = false; state = 'play'; const d = CUT.done; CUT.ride = null; CUT.done = null; if (d) d(); }
});
drawHooks.push((list) => { if (CUT.on && CUT.ride) list.push({ y: player.y, draw: (g) => CUT.ride(g, q(player.x), q(player.y)) }); });

/* ---------- 섬 공통 ---------- */
const shopFor = (title, line, food, craft, sells) => () => sellMenu(title, line, () => [
  foodItem(food), packItem(food),
  ...(craft ? [{ label: `${FOODS[food].emoji} 직접 만들기`, right: needsText(craft), dim: !hasAll(craft), act: () => { setTimeout(() => craftMenu(`${FOODS[food].emoji} ${FOODS[food].name} 만들기`, craft, food), 0); return false; } }] : []),
  ...sells.map(([k, p]) => sellItem(k, p)),
]);
const dockOK = (I, x, y) => !(x >= I.dockX - 3 && x <= I.dockX + 3 && y >= I.dockY - 3);
const fillWith = (I, s, fn, n) => { seed = s; I.rand((x, y) => { if (dockOK(I, x, y)) fn(x, y); }, n); };

/* ---------- ❄️ 눈꽃섬 ---------- */
ISL_DEFS.snow = { id: 'snow', name: '눈꽃섬', emoji: '❄️', seed: 31, ground: G.GRASS, grass: [['#eef4fb', '#e6eef8', '#f6f9fd'], '#c8d6e8', '#ffffff'], snowy: true, desc: '일 년 내내 겨울 · 썰매 · 얼음 낚시 · 이글루', build(I) {
  const { sc } = I;
  // 펭귄 할아버지 · 이글루
  I.put(ART.igloo(), 22, 12, 8, 14); I.block(20, 10, 24, 12); I.reserve(18, 8, 27, 15);
  resident(I, 26, 13, { color: 0x34344a, ears: 'none', accent: 0xffffff }, '펭귄 할아버지', ['어흠, 눈꽃섬에 온 걸 환영하네 🐧', '썰매 언덕은 저 위쪽이야. 슝~ 내려오면 속이 뻥 뚫린다네!', '얼음 구멍에선 빙어가 잡히지. 조용히 기다리는 게 비결이야.', '얼음딸기 두 알이면 시원한 셔벗을 만들 수 있다네.'],
    shopFor('🐧 펭귄 할아버지의 얼음 가게', '"차가운 게 최고지, 어흠!"', 'sherbet', { icyberry: 2 }, [['icyberry', 3], ['smelt', 4]]), { hat: 'knithat' });
  I.act({ x: 22 * T + 8, y: 13.2 * T, r: 16, label: '🏠 이글루에서 몸 녹이기', action: () => {
    if (isleToday('igloo')) { say(player, '따뜻하다~ 오늘은 충분히 쉬었어 ☺️', 2); return; }
    isleMark('igloo'); doPose('inside', { at: { x: 22 * T + 8, y: 12 * T + 14 }, done: () => { gainHP(15, '이글루에서 몸 녹이기'); sfx.ding(); say(player, '후~ 이글루 안은 생각보다 포근해! ☕', 2.6); } });
  } });
  // 🛷 썰매 언덕 (위에서 아래로 슝)
  const sx = 15, sy = 10; const sl = I.put(ART.slope(), sx, sy, 8, 0); sl.flat = true; I.reserve(sx - 1, sy - 1, sx + 1, sy + 11);
  I.put(ART.sign(), sx + 2, sy); I.block(sx + 2, sy);
  I.act({ x: sx * T + 8, y: sy * T + 4, r: 18, label: '🛷 썰매 타고 슝~', action: () => {
    sfx.ok(); say(player, '간다~!', 1);
    cutscene([[sx * T + 8, sy * T + 4], [sx * T + 8, (sy + 10.5) * T]], 1.4, (g, x, y) => { drawSled(g, x, y); drawCritter(g, x, y - 3, look, 0, 0, elapsed, myEq()); for (let i = 0; i < 6; i++) px('#ffffff', x - 8 + ((i * 5 + elapsed * 40) % 16), y - 14 - ((i * 7 + elapsed * 60) % 10), 2, 2, g); }, () => {
      beep(660, 0.15, 'triangle', 0.06); say(player, pick(['슈우웅~ 최고야! ❄️', '한 번 더 탈래! 😆', '바람이 쌩쌩~!']), 2);
      if (!isleToday('sled')) { isleMark('sled'); addXP(4, '썰매'); }
    });
    for (let i = 0; i < 6; i++) beep(300 + i * 60, 0.15, 'sine', 0.03, i * 0.18);
  } });
  // 🎣 얼음 구멍 낚시 (하루 6마리까지)
  for (const [x, y] of [[33, 20], [37, 23]]) {
    I.put(ART.iceHole(), x, y); I.block(x, y);
    I.act({ x: x * T + 8, y: y * T + 22, r: 16, label: '🎣 얼음 구멍 낚시', action: () => {
      const n = S.isle.day.smeltDay === S.dayCount ? S.isle.day.smeltN || 0 : 0;
      if (n >= 6) { say(player, '오늘은 빙어들이 다 숨었나 봐… 내일 또 오자!', 2.4); return; }
      say(player, '쉿… 조용히 기다리자 🎣', 1.6); const ok = Math.random() < 0.7;
      doPose('rod', { at: { x: x * T + 8, y: y * T + 11 }, side: 20, dur: 2.2 + Math.random() * 1.6, ok, item: ok ? '🐠' : null, done: () => {
        if (ok) { S.isle.day.smeltDay = S.dayCount; S.isle.day.smeltN = n + 1; bagAdd('smelt'); renderBar(); sfx.fanfare(); say(player, `🐠 빙어 잡았다! (오늘 ${n + 1}/6)`, 2); addXP(2, '얼음 낚시'); }
        else { sfx.no(); say(player, '앗, 놓쳤다… 다시 해 보자!', 1.8); }
      } });
    } });
  }
  // 얼음딸기 덤불 · 눈사람
  for (const [x, y] of [[16, 22], [19, 25], [31, 13], [35, 15], [10, 20], [40, 19]]) pickSpot(I, ART.icyBush(true), x, y, 'icyberry', '🧊 얼음딸기 따기', 45, () => (Math.random() < 0.3 ? 2 : 1), ART.icyBush(false));
  for (const [x, y] of [[29, 25], [19, 19]]) { I.put(ART.snowman(), x, y); I.block(x, y); }
  I.zone('🐧 펭귄 할아버지 · 이글루', 18, 8, 27, 15); I.zone('🛷 썰매 언덕', 13, 9, 17, 21); I.zone('🎣 얼음 낚시터', 31, 18, 39, 25);
}, fill(I) { fillWith(I, 33, (x, y) => { I.put(ART.snowPine(), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 14); } };

/* ---------- 🎋 대나무숲섬 ---------- */
const FLUTE = ['궁', '상', '각', '치', '우'], FLUTE_HZ = [392, 440, 494, 587, 659];
const fluteTune = () => { let s = S.dayCount * 7919 + 13; return Array.from({ length: 4 }, () => ((s = (s * 16807) % 2147483647) % 5)); };
let fluteNow = [];
function openFlute() {
  fluteNow = [];
  openMenu({
    title: '🎋 대나무 피리 불기', side: true,
    desc: () => `판다 스님이 알려 준 오늘의 가락: <b>${fluteTune().map((i) => FLUTE[i]).join(' · ')}</b><br>내가 분 음: ${fluteNow.map((i) => FLUTE[i]).join(' · ') || '…'}${isleToday('flute') ? '<br>✨ 오늘의 가락은 벌써 배웠어요. 자유롭게 불어 봐요!' : ''}`,
    items: () => [...FLUTE.map((n, i) => ({ label: `🎵 ${n}`, act: () => {
      beep(FLUTE_HZ[i], 0.45, 'sine', 0.08); beep(FLUTE_HZ[i] * 2, 0.3, 'sine', 0.015);
      fluteNow.push(i); if (fluteNow.length > 4) fluteNow.shift();
      if (!isleToday('flute') && fluteNow.join() === fluteTune().join()) { isleMark('flute'); S.coins += 3; persist(); renderBar(); addXP(6, '피리 가락'); sfx.fanfare(); toast('🎋 오늘의 가락을 멋지게 불었어요! 판다 스님이 🪙3을 주셨어요', 3.4); }
      return true;
    } })), { label: '그만 불기', act: () => false }],
  });
}
const LANTERNS = []; // 날아오르는 등불
milkTick.push((dt) => { for (const l of LANTERNS) { l.t += dt; l.y -= dt * 14; l.x += Math.sin(l.t + l.ph) * dt * 4; } while (LANTERNS.length && LANTERNS[0].t > 40) LANTERNS.shift(); });
overlayHooks.push((g) => { for (const l of LANTERNS) if (l.sc === SC) { const a = Math.max(0, 1 - l.t / 40); g.globalAlpha = a; px('#c2344a', l.x - 3, l.y - 5, 7, 8, g); px('#ffb86a', l.x - 2, l.y - 4, 5, 6, g); px('#fff3a0', l.x - 1, l.y + 2, 3, 1, g); if (l.wish && l.t < 8) { g.font = '6px Galmuri11, monospace'; g.textAlign = 'center'; g.fillStyle = '#fff3d6'; g.fillText(l.wish, l.x, l.y - 9); g.textAlign = 'left'; } g.globalAlpha = 1; } });
ISL_DEFS.bamboo = { id: 'bamboo', name: '대나무숲섬', emoji: '🎋', seed: 37, ground: G.GRASS, grass: [['#6fae55', '#68a64e', '#76b65c'], '#4f8a3a', '#8fc870'], desc: '사락사락 대나무숲 · 죽순 · 피리 · 밤엔 등불', build(I) {
  const { sc } = I;
  hangSign(I.put(ART.hut(0x3f7a30), 25, 12, 8, 14), '대나무 암자', 20, I.anim); I.block(23, 9, 27, 12); I.reserve(21, 7, 29, 15);
  resident(I, 28, 14, { color: 0xffffff, ears: 'bear', accent: 0xffc0c8 }, '판다 스님', ['허허, 대나무숲은 언제 와도 고요하지요 🐼', '죽순은 땅에서 쏙 올라온 걸 캐면 된답니다.', '피리 가락은 날마다 바뀌어요. 오늘 가락을 불어 보겠어요?', '밤이 되면 등불을 날려 소원을 빌어 보세요.'],
    shopFor('🐼 판다 스님의 암자 부엌', '"천천히 꼭꼭 씹어 드세요~"', 'bambooRice', { shoot: 2 }, [['shoot', 3]]), { face: 'pandamask' });
  I.put(ART.sign(), 31, 14); I.block(31, 14);
  I.act({ x: 31 * T + 8, y: 15.4 * T, r: 18, label: '🎋 대나무 피리 불기', action: () => { sfx.ok(); doPose('flute', { lock: false, dir: 0, keep: () => state === 'menu' || state === 'play' && POSE.t < 0.2 }); openFlute(); } });
  // 🏮 등불 날리기 (밤에만)
  I.put(ART.lanternStand(), 19, 21); I.block(19, 21); I.reserve(17, 19, 21, 23); sc.lamps.push([19 * T + 8, 21 * T - 8]);
  I.act({ x: 19 * T + 8, y: 22.4 * T, r: 18, get label() { return isNight() ? '🏮 등불 날리고 소원 빌기 (🪙2)' : '🏮 등불 날리기 (밤에만)'; }, action: () => {
    if (!isNight()) { sfx.no(); say(player, '등불은 깜깜한 밤에 날려야 예뻐! 🌙', 2.2); return; }
    if (S.coins < 2) { sfx.no(); toast('🪙 코인이 2개 필요해요'); return; }
    askText({ title: '🏮 등불에 소원 적기', desc: '등불에 적을 소원을 써 주세요. 등불이 하늘 높이 날아가요 (30글자까지)', max: 30, placeholder: '예) 친구들이랑 오래오래 행복하게!', ok: '🏮 날려 보내기' }, (wish) => {
      if (!wish) return;
      if (S.coins < 2) { sfx.no(); toast('🪙 코인이 2개 필요해요'); return; }
      S.coins -= 2; S.isle.wishes = [{ t: wish, d: `${SEASONS[S.season][0]} ${S.seasonDay}일` }, ...(S.isle.wishes || [])].slice(0, 8); persist(); renderBar();
      say(player, `🏮 "${escHtml(wish)}"`, 3.4);
      doPose('raise', { dir: 0, done: () => { LANTERNS.push({ x: player.x, y: player.y - 34, t: 0, ph: Math.random() * 6, sc: SC, wish }); sfx.ding(); } });
      if (!isleToday('lantern')) { isleMark('lantern'); addXP(5, '등불 날리기'); }
    });
  } });
  I.act({ x: 21 * T + 8, y: 22.4 * T, get r() { return (S.isle.wishes || []).length ? 14 : 0; }, label: '📜 날려 보낸 소원 보기', action: () => {
    sfx.ok(); openMenu({ title: '📜 날려 보낸 소원', desc: () => '최근에 등불에 적어 날린 소원이에요 (8개까지)', items: () => [...(S.isle.wishes || []).map((w) => ({ label: `🏮 ${escHtml(w.t)}`, right: w.d, act: () => true })), { label: '닫기', act: () => false }] });
  } });
  // 죽순
  for (const [x, y] of [[15, 15], [17, 25], [34, 22], [37, 17], [12, 20], [30, 26]]) pickSpot(I, ART.shoot(true), x, y, 'shoot', '🎍 죽순 캐기', 50, () => (Math.random() < 0.3 ? 2 : 1), ART.shoot(false));
  I.zone('🐼 대나무 암자', 21, 7, 32, 16); I.zone('🏮 등불 언덕', 17, 19, 21, 23);
}, fill(I) { fillWith(I, 39, (x, y) => { I.put(ART.bamboo(), x, y); I.block(x, y); I.reserve(x, y - 1, x, y); }, 34); } };

/* ---------- 🌺 꽃정원섬 (+ 꿀벌 춤 따라 하기) ---------- */
// 꿀벌이 추는 춤(방향 순서)을 외웠다가 똑같이 따라 해요. 3판(3 · 4 · 5동작)을 다 맞히면 하루 한 번 선물
const DANCE = { seq: [], got: [], round: 1, show: true };
const DANCE_ARROW = ['⬆️', '⬇️', '⬅️', '➡️'];
function openDance(fresh = true) {
  if (fresh) { DANCE.round = 1; }
  DANCE.seq = Array.from({ length: DANCE.round + 2 }, () => Math.floor(Math.random() * 4)); DANCE.got = []; DANCE.show = true;
  // ⏳ 외우는 시간 (1판 4초 · 2판 5초 · 3판 6초): 다 지나면 저절로 따라 하기로 넘어가요
  const len = (DANCE.round + 3) * 1000, until = performance.now() + len, id = (DANCE.id = (DANCE.id || 0) + 1);
  const tick = setInterval(() => {
    const live = id === DANCE.id && state === 'menu' && menu && String(menu.title).startsWith('🐝');
    if (!live || !DANCE.show) { clearInterval(tick); return; }
    if (performance.now() >= until) { DANCE.show = false; sfx.select(); clearInterval(tick); }
    renderMenu();
  }, 100);
  const bar = () => { const k = clamp((until - performance.now()) / len, 0, 1); return `<div style="height:8px;margin:8px auto 0;width:80%;background:#f1e2c4;border-radius:4px;overflow:hidden"><div style="height:100%;width:${(k * 100).toFixed(1)}%;background:${k < 0.3 ? '#ff6b6b' : '#ffc21c'}"></div></div><span style="font-size:.9em">⏳ ${Math.ceil(k * len / 1000)}초 뒤에 따라 해요</span>`; };
  openMenu({
    title: `🐝 꿀벌 춤 따라 하기 (${DANCE.round}/3판)`, side: true,
    desc: () => DANCE.show ? `꿀벌 아가씨의 춤을 잘 보고 외워요!<br><span style="font-size:1.6em;letter-spacing:4px">${DANCE.seq.map((d) => DANCE_ARROW[d]).join(' ')}</span>${bar()}` : `방금 본 춤을 순서대로 따라 해요!<br><span style="font-size:1.6em;letter-spacing:4px">${DANCE.got.map((d) => DANCE_ARROW[d]).join(' ') || '…'}</span> (${DANCE.got.length}/${DANCE.seq.length})`,
    items: () => DANCE.show ? [{ label: '👀 다 외웠어요!', act: () => { DANCE.show = false; sfx.select(); return true; } }, { label: '그만두기', act: () => false }]
      : [...['⬆️ 위로 붕', '⬇️ 아래로 붕', '⬅️ 왼쪽으로 붕', '➡️ 오른쪽으로 붕'].map((label, d) => ({ label, act: () => {
        DANCE.got.push(d); beep([523, 392, 440, 587][d], 0.15, 'triangle', 0.06);
        doPose('dance', { lock: false, dir: [1, 0, 2, 3][d], dur: 0.35 });
        if (DANCE.seq[DANCE.got.length - 1] !== d) { isleMark('danceMiss'); sfx.no(); toast('🐝 앗, 춤이 틀렸어요! 꿀벌 아가씨가 지쳤대요… 내일 다시 춰요', 3); say(player, '아앗, 스텝이 꼬였다… 내일 다시 도전! 🐝', 2.4); return false; } // 한 번이라도 틀리면 오늘은 끝
        if (DANCE.got.length < DANCE.seq.length) return true;
        if (DANCE.round < 3) { sfx.ding(); toast(`🐝 붕붕~ 잘했어요! 다음 판은 ${DANCE.round + 3}동작!`, 2.2); DANCE.round++; setTimeout(() => openDance(false), 0); return false; }
        sfx.fanfare();
        if (!isleToday('dance')) { isleMark('dance'); bagAdd('honey'); addXP(6, '꿀벌 춤'); renderBar(); toast('🐝 꿀벌 춤을 완벽하게 따라 했어요! 꿀벌 아가씨가 🍯 꿀을 선물했어요', 3.6); }
        else toast('🐝 완벽해요! (선물은 하루 한 번이에요)', 2.6);
        return false;
      } })), { label: '그만두기', act: () => false }],
  });
}
ISL_DEFS.garden = { id: 'garden', name: '꽃정원섬', emoji: '🌺', seed: 43, ground: G.GRASS, grass: [['#8edc6e', '#86d466', '#96e276'], '#5fae45', '#b8ec98'], desc: '꽃밭 · 벌집 꿀 · 꽃다발 · 꿀벌 춤', build(I) {
  const { sc } = I;
  hangSign(I.put(ART.stall('#ffd84a', ['#ff6b8a', '#ffffff', '#b48cff']), 17, 13, 8, 16), '꿀벌 꽃집', 5, I.anim); I.block(16, 13, 18, 13); I.reserve(14, 11, 21, 16);
  resident(I, 20, 14, { color: 0xffd84a, ears: 'none', accent: 0xff9f8f }, '꿀벌 아가씨', ['붕붕~ 꽃정원섬에 어서 와요! 🐝', '들꽃 세 송이면 예쁜 꽃다발을 만들어 줄게요. 친구들이 엄청 좋아해요!', '벌집 꿀은 조금씩만 떠 가요~ 벌들이 또 모아 줄 거예요.', '내 춤을 따라 해 볼래요? 세 판 다 맞히면 꿀을 줄게요! 붕붕~'],
    () => sellMenu('🐝 꿀벌 꽃집', '"꽃향기 맡고 가요~ 붕붕"', () => [
      foodItem('honeytea'), packItem('honeytea'),
      { label: '🫖 꽃 꿀차 직접 만들기', right: '🍯1 · 🌷1', dim: !hasAll({ honey: 1, petal: 1 }), act: () => { setTimeout(() => craftMenu('🫖 꽃 꿀차 만들기', { honey: 1, petal: 1 }, 'honeytea'), 0); return false; } },
      { label: '💐 꽃다발 만들기', right: '🌷 3송이', dim: !hasAll({ petal: 3 }), act: () => { if (!hasAll({ petal: 3 })) { sfx.no(); toast('들꽃이 3송이 필요해요 🌷'); return true; } bagAdd('petal', -3); renderBar(); doPose('craft', { item: '💐', done: () => { bagAdd('bouquet'); renderBar(); sfx.fanfare(); daily('craft'); addXP(3, '꽃다발'); toast('💐 꽃다발 완성! 동물 친구에게 선물하면 정말 좋아해요', 3.4); } }); return false; } },
      sellItem('petal', 1), sellItem('honey', 5), sellItem('bouquet', 9),
    ]), { hat: 'flower' });
  for (const [x, y] of [[11, 18], [13, 18], [15, 18], [11, 21], [13, 21], [15, 21], [19, 24], [21, 24]]) pickSpot(I, ART.flowerBed(true), x, y, 'petal', '🌷 들꽃 따기', 30, () => (Math.random() < 0.3 ? 2 : 1), ART.flowerBed(false));
  for (const [x, y] of [[23, 9], [12, 13]]) pickSpot(I, ART.beehive(true), x, y, 'honey', '🍯 벌집에서 꿀 뜨기', 60, () => 1, ART.beehive(false));
  // 🐝 꿀벌 춤 무대 (꽃 아치 아래)
  I.put(ART.flowerBed(true), 33, 14); I.put(ART.flowerBed(true), 37, 14); I.block(33, 14); I.block(37, 14); I.reserve(31, 11, 39, 17);
  I.anim(35 * T + 8, 14 * T + 6, (g, x, y, t) => { const bx = x + Math.sin(t * 3) * 10, by = y - 14 + Math.sin(t * 6) * 4; disc('#ffd84a', bx, by, 3, g); px('#2b1a12', bx - 1, by - 1, 1, 3, g); px('#ffffff', bx - 2, by - 5, 2, 2, g); px('#ffffff', bx + 1, by - 5, 2, 2, g); });
  I.act({ x: 35 * T + 8, y: 15.2 * T, r: 20, get label() { return isleToday('danceMiss') ? '🐝 꿀벌 춤 따라 하기 (오늘은 끝 · 내일 다시)' : '🐝 꿀벌 춤 따라 하기'; }, action: () => {
    if (isleToday('danceMiss')) { sfx.no(); say(player, '꿀벌 아가씨: "붕… 오늘은 날개가 지쳤어요. 내일 다시 춰요!" 🐝', 2.6); return; }
    sfx.ok(); openDance(true);
  } });
  // 춤 따라 하는 동안 캐릭터도 그 방향으로 콩콩 뛰어요
  I.zone('🐝 꿀벌 꽃집', 14, 11, 21, 16); I.zone('🌷 꽃밭', 10, 17, 22, 25); I.zone('🐝 꿀벌 춤 무대', 31, 11, 39, 17);
}, fill(I) { fillWith(I, 47, (x, y) => { const o = I.put(ART.flower(pick(['#ff6b8a', '#ffffff', '#ffd84a', '#b48cff', '#ff9f43'])), x, y); o.flat = true; I.reserve(x, y, x, y); }, 40); fillWith(I, 49, (x, y) => { I.put(ART.tree('apple'), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 5); } };

/* ---------- 🦕 화석섬 ---------- */
const FOSSIL_PARTS = [['skull', '머리뼈'], ['neck', '목뼈'], ['spine', '등뼈'], ['ribs', '갈비뼈'], ['arm', '앞다리'], ['leg', '뒷다리'], ['tail', '꼬리뼈'], ['claw', '발톱']];
function drawSkeleton(g, x, y, has) {
  px('#8a6a4a', x - 34, y - 3, 68, 3, g); px('#a8885a', x - 34, y - 3, 68, 1, g); // 받침대
  const B = '#f4ecd8', D = '#c8b898', on = (k) => has.includes(k);
  const ghost = (fn) => { g.globalAlpha = 0.18; fn(); g.globalAlpha = 1; };
  const parts = {
    leg: () => { px(B, x - 4, y - 20, 3, 17, g); px(B, x + 4, y - 20, 3, 17, g); px(B, x - 6, y - 4, 6, 2, g); px(B, x + 2, y - 4, 6, 2, g); },
    arm: () => { px(B, x + 14, y - 28, 2, 10, g); px(B, x + 15, y - 19, 4, 2, g); },
    spine: () => { for (let i = 0; i < 9; i++) px(i % 2 ? D : B, x - 14 + i * 3, y - 32 - Math.sin(i / 3) * 3, 3, 3, g); },
    ribs: () => { for (let i = 0; i < 5; i++) px(B, x - 8 + i * 4, y - 30, 2, 9 - Math.abs(i - 2), g); },
    neck: () => { for (let i = 0; i < 5; i++) px(i % 2 ? D : B, x + 14 + i * 2, y - 34 - i * 3, 3, 3, g); },
    skull: () => { px(B, x + 22, y - 52, 11, 7, g); px(B, x + 30, y - 48, 5, 3, g); px('#3b2a1a', x + 25, y - 50, 2, 2, g); for (let i = 0; i < 4; i++) px(D, x + 26 + i * 2, y - 45, 1, 2, g); },
    tail: () => { for (let i = 0; i < 8; i++) px(i % 2 ? D : B, x - 16 - i * 2.6, y - 30 + i * 2.2, 3 - i * 0.2, 3, g); },
    claw: () => { for (const cx of [x - 7, x + 1, x + 17]) { px(D, cx, y - 3, 2, 1, g); px(D, cx + 3, y - 3, 2, 1, g); } },
  };
  for (const [k] of FOSSIL_PARTS) (on(k) ? parts[k]() : ghost(parts[k]));
}
ISL_DEFS.fossil = { id: 'fossil', name: '화석섬', emoji: '🦕', seed: 53, ground: G.GRASS, grass: [['#d8c08a', '#d0b882', '#e0c892'], '#b89a62', '#ecd8a8'], desc: '땅을 파서 공룡 화석 찾기 · 작은 박물관', build(I) {
  const { sc } = I;
  hangSign(I.put(ART.museum(), 26, 12, 8, 14), '공룡 박물관', 4, I.anim); I.block(23, 9, 29, 12); I.reserve(21, 7, 31, 16);
  const SK = { x: 26 * T + 8, y: 15 * T + 12 };
  I.anim(SK.x, SK.y, (g, x, y) => drawSkeleton(g, x, y, S.isle.fossils)); I.block(24, 15, 28, 15);
  I.act({ x: SK.x, y: SK.y + 10, r: 22, label: '🦴 공룡 뼈대 살펴보기', action: () => {
    const has = S.isle.fossils, left = FOSSIL_PARTS.filter(([k]) => !has.includes(k)).map(([k]) => partName(k));
    toast(`🦴 ${curDino().emoji} ${curDino().name} 화석 ${has.length}/${FOSSIL_PARTS.length} · 아직 못 찾은 것: ${left.join(' · ')}`, 4);
  } });
  resident(I, 31, 14, { color: 0x7fc08a, ears: 'none', accent: 0xffd6a8 }, '거북 박사', ['오오, 화석섬에 온 걸 환영하네! 🐢', '✖ 표시가 있는 곳을 파 보게. 공룡 뼈가 숨어 있을지도 몰라!', '뼈 여덟 조각을 다 모으면 박물관 뼈대가 완성된다네.', '파낸 자리는 하룻밤 지나면 다시 모래가 덮여.'],
    () => sellMenu('🐢 거북 박사의 박물관 매점', '"발굴은 배가 든든해야 하지!"', () => [foodItem('dinobread'), packItem('dinobread')]), { hat: 'straw', face: 'glasses' });
  // ✖ 발굴 자리 (하루 한 번씩)
  const spots = [[13, 18], [16, 23], [20, 27], [33, 22], [37, 18], [40, 24], [11, 24], [30, 27]];
  spots.forEach(([x, y], i) => {
    const full = ART.digSpot(true), dug = ART.digSpot(false), o = I.put(full, x, y, 8, 10); I.reserve(x, y, x, y);
    const key = `dig${i}`;
    milkTick.push(() => Object.assign(o, isleToday(key) ? dug : full));
    I.act({ x: x * T + 8, y: y * T + 10, get r() { return isleToday(key) ? 0 : 14; }, label: '⛏️ 땅 파 보기', action: () => {
      isleMark(key); sfx.ok(); say(player, '영차… 영차…', 1);
      doPose('dig', { at: { x: x * T + 8, y: y * T + 12 }, color: '#c8a070', dur: 1.5, done: () => {
        const has = S.isle.fossils, left = FOSSIL_PARTS.filter(([k]) => !has.includes(k)), r = Math.random();
        if (left.length && r < 0.35) {
          const [k] = pick(left), dn = curDino(); has.push(k); persist(); sfx.fanfare(); addXP(8, '화석 발굴'); popItem('🦴');
          toast(`🦴 ${dn.emoji} ${dn.name} 화석 "${partName(k)}"을(를) 찾았어요! (${has.length}/${FOSSIL_PARTS.length}) 박물관 앞 뼈대에 붙였어요`, 3.6);
          if (has.length === FOSSIL_PARTS.length) setTimeout(completeDino, 2400); // 67d-dino.js: 전시 · 인형 · 다음 공룡
        } else if (r < 0.75) { const c = 2 + Math.floor(Math.random() * 5); S.coins += c; persist(); renderBar(); sfx.coin(); say(player, `반짝! 옛날 동전 🪙${c}개!`, 2); }
        else say(player, pick(['오래된 병뚜껑이네… 🫙', '그냥 돌멩이였어 🪨', '조개껍데기 화석! …은 아니고 그냥 조개야']), 2);
      } });
    } });
  });
  I.zone('🏛️ 공룡 박물관', 21, 7, 33, 16); I.zone('⛏️ 발굴터', 10, 17, 41, 28);
}, fill(I) { fillWith(I, 57, (x, y) => { I.put(ART.rock(), x, y); I.block(x, y); }, 10); fillWith(I, 59, (x, y) => { I.put(ART.cactusBig(), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 4); } };

/* ---------- 🍭 과자섬 ---------- */
ISL_DEFS.candy = { id: 'candy', name: '과자섬', emoji: '🍭', seed: 61, ground: G.GRASS, grass: [['#ffc4dc', '#ffbcd6', '#ffcce2'], '#f09cc0', '#ffe0ee'], desc: '막대사탕 나무 · 과자 집 꾸미기 · 초콜릿 분수', build(I) {
  const { sc } = I;
  const today = () => `${S.season}-${S.seasonDay}`, stage = () => (S.isle.house === today() ? S.isle.houseN : 0);
  I.anim(24 * T + 8, 13 * T + 14, (g, x, y) => drawGingerHouse(g, q(x), q(y), stage())); I.block(22, 11, 26, 13); I.reserve(20, 8, 28, 16);
  I.act({ x: 24 * T + 8, y: 14.6 * T, r: 20, get label() { return stage() >= 4 ? '🏠 오늘의 과자 집 완성! (내일 또 꾸며요)' : ['🍬 지붕에 알사탕 붙이기 (🍬1)', '🍬 설탕 창문 달기 (🍬1)', '🍬 사탕 지팡이 울타리 (🍬1)', '🍬 꼭대기 장식하기 (🍬1)'][stage()]; }, action: () => {
    if (stage() >= 4) { say(player, '오늘의 과자 집 완성! 밤사이 개미들이 먹어 버린대 🐜', 2.6); return; }
    if (!(S.bag.candy > 0)) { sfx.no(); toast('🍬 알사탕이 필요해요 (막대사탕 나무에서 따요)'); return; }
    if (S.isle.house !== today()) { S.isle.house = today(); S.isle.houseN = 0; }
    bagAdd('candy', -1); S.isle.houseN++; persist(); renderBar(); sfx.ok();
    doPose('build', { at: { x: 24 * T + 8, y: 13 * T + 10 }, side: 42, color: '#ff8fb1', done: () => {
    if (S.isle.houseN >= 4) { S.coins += 6; persist(); renderBar(); addXP(8, '과자 집'); sfx.fanfare(); say(player, '짜잔~ 세상에서 제일 달콤한 집! 🏠', 3); toast('🏠 과자 집 완성! 🪙6 (밤사이 개미들이 먹어 버려서 내일 또 꾸밀 수 있어요)', 3.6); }
    else say(player, pick(['콕콕~ 붙였다!', '음… 하나 먹고 싶다', '반짝반짝 예뻐!']), 1.6);
    } });
  } });
  resident(I, 28, 14, { color: 0xc98a52, ears: 'bear', accent: 0xffffff }, '생강빵 아저씨', ['달콤한 과자섬에 어서 오렴! 🍪', '막대사탕 나무에서 알사탕이 열린단다.', '알사탕 두 개에 우유 한 병이면 쿠키를 구울 수 있지. 우유는 딸기섬 젖소한테!', '과자 집은 매일 밤 개미들이 먹어 치워서… 날마다 새로 꾸며야 해 🐜'],
    shopFor('🍪 생강빵 아저씨의 과자점', '"갓 구운 냄새 맡아 보렴~"', 'candycookie', { candy: 2, milk: 1 }, [['candy', 2]]), { hat: 'ribbon' });
  // 🍫 초콜릿 분수 (하루 한 번 기운 회복)
  I.put(ART.chocoFountain(), 17, 22); I.anim(17 * T + 8, 22 * T + 14, (g, x, y, t) => drawChoco(g, q(x), q(y), t)); I.block(16, 21, 18, 22); I.reserve(14, 19, 20, 24);
  I.act({ x: 17 * T + 8, y: 23.4 * T, r: 20, label: '🍫 초콜릿 분수에 마시멜로 찍어 먹기', action: () => {
    if (isleToday('choco')) { say(player, '오늘은 너무 많이 먹었어… 이 썩겠다 🦷', 2); return; }
    isleMark('choco'); doPose('eat', { item: '🍡', dur: 1.4, done: () => { gainHP(12, '초콜릿 분수'); sfx.ding(); say(player, '사르르 녹아~ 행복해 🍫', 2.4); } });
  } });
  for (const [x, y] of [[12, 15], [15, 27], [33, 21], [36, 16], [38, 25], [11, 21]]) pickSpot(I, ART.lolliTree(true), x, y, 'candy', '🍬 막대사탕 나무에서 알사탕 따기', 40, () => (Math.random() < 0.3 ? 2 : 1), ART.lolliTree(false));
  I.zone('🏠 과자 집', 20, 8, 30, 16); I.zone('🍫 초콜릿 분수', 14, 19, 20, 24);
}, fill(I) { fillWith(I, 63, (x, y) => { I.put(ART.candyCane(), x, y); I.block(x, y); }, 12); fillWith(I, 65, (x, y) => { const o = I.put(ART.flower(pick(['#ffffff', '#7fd3ff', '#ffd84a'])), x, y); o.flat = true; I.reserve(x, y, x, y); }, 16); } };

/* ---------- 👻 유령섬 ---------- */
const GHOST_SPOTS = [[13, 14], [38, 13], [16, 25], [35, 24], [24, 21]];
const ghostsFound = () => (S.isle.ghostKey === dayKey() ? S.isle.ghosts : []);
ISL_DEFS.ghost = { id: 'ghost', name: '유령섬', emoji: '👻', seed: 67, ground: G.GRASS, grass: [['#6a8a7a', '#648272', '#709282'], '#4a6a5a', '#8aa898'], desc: '귀여운 유령들의 성 · 밤엔 유령 술래잡기', build(I) {
  const { sc } = I;
  I.put(ART.ghostCastle(), 26, 11, 8, 14); I.block(22, 7, 30, 11); I.reserve(19, 5, 33, 13);
  for (const [x, y] of [[21, 8], [31, 8]]) sc.lamps.push([x * T + 8, y * T]);
  // 성지기 유령 부우 (둥실둥실)
  const BW = { x: 29 * T + 8, y: 14 * T + 12, name: '유령 부우' };
  I.anim(BW.x, BW.y, (g, x, y, t) => drawGhost(g, q(x), q(y), t, 0.95)); I.block(29, 14);
  I.act({ x: BW.x, y: BW.y + 16, r: 18, label: '💬 유령 부우에게 말 걸기', action: () => {
    sfx.talk(); say(BW, pick(['부우~ 놀랐지? 헤헤, 무섭지 않은 유령이야 👻', '밤이 되면 내 친구 다섯이 섬 곳곳에 숨어. 찾으면 도망가니까 꼭 잡아 줘! 같이 사진도 찍자 📸', '달빛 블루베리 세 알이면 파이를 구워 줄게~', '낮엔 다들 쿨쿨 자고 있어. 쉿!']), 3.2, BW.name);
    setTimeout(shopFor('👻 부우네 으스스 빵집', '"부우~ 갓 구운 파이야"', 'berrypie', { moonberry: 3 }, [['moonberry', 3]]), 700);
  } });
  // 👻 숨바꼭질 유령 다섯 (밤에만 나와요)
  GHOST_SPOTS.forEach(([x, y], i) => {
    I.put(i % 2 ? ART.tomb() : ART.deadTree(), x, y); I.block(x, y);
    const gx = x * T + 18, gy = y * T + 10;
    I.anim(gx, gy + 6, (g, sx, sy, t) => {
      if (GTAG.on && GTAG.i === i) return; // 도망가는 중
      if (!isNight()) { drawGhostNap(g, sx, sy, t, i, gx, gy); return; } // 🌞 낮엔 쿨쿨 (67f-ghost.js)
      const found = ghostsFound().includes(i), d = Math.hypot(player.x - gx, player.y - gy);
      drawGhostPal(g, q(sx), q(sy - 6), t, i, found ? 0.9 : Math.max(0.06, 1 - d / 70));
    });
    I.act({ x: gx, y: gy + 8, get r() { return isNight() && !GTAG.on && !ghostsFound().includes(i) ? 16 : 0; }, label: '👻 찾았다!', action: () => ghostFound(i, gx, gy) }); // 🏃 술래잡기 (67f-ghost.js)
    I.act({ x: gx, y: gy + 8, get r() { return !isNight() && !GNAP.spook[i] ? 16 : 0; }, get label() { return napCared(i) ? '💤 쿨쿨 자는 유령 (오늘 돌봐 줬어요)' : '🛏️ 잠든 유령 돌보기'; }, action: () => careGhost(i, gx, gy) });
    GNAP.spots[i] = { x: gx, y: gy };
  });
  for (const [x, y] of [[11, 19], [19, 16], [32, 18], [40, 20], [21, 27], [30, 27]]) { pickSpot(I, ART.moonBush(true), x, y, 'moonberry', '🫐 달빛 블루베리 따기', 45, () => (Math.random() < 0.3 ? 2 : 1), ART.moonBush(false)); sc.lamps.push([x * T + 8, y * T + 6]); }
  I.zone('🏰 유령 성', 19, 5, 33, 15);
}, after(sc) { for (const c of sc.ground) { const g = c.getContext('2d'); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c0b0e0'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; } sc.bg = '#3a3a6a'; },
fill(I) { fillWith(I, 69, (x, y) => { I.put(rnd() < 0.5 ? ART.deadTree() : ART.tomb(), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 12); } };
screenHooks.push((g) => { if (SC.id !== 'ghost' || state === 'title') return; g.fillStyle = 'rgba(60,30,110,0.16)'; g.fillRect(0, 0, cv.width, cv.height); });

/* ---------- 🏜️ 오아시스섬 ---------- */
ISL_DEFS.oasis = { id: 'oasis', name: '오아시스섬', emoji: '🏜️', seed: 71, ground: G.SAND, warm: true, desc: '사막 한가운데 샘물 · 선인장 · 낙타 타기', build(I) {
  const { sc } = I;
  // 💧 샘물 (가운데 연못)
  const px0 = 25, py0 = 17;
  for (let y = py0 - 3; y <= py0 + 3; y++) for (let x = px0 - 5; x <= px0 + 5; x++) if (Math.hypot((x - px0) / 5.2, (y - py0) / 3.2) < 1) { I.setT(x, y, G.LAKE); I.block(x, y); }
  I.reserve(px0 - 7, py0 - 5, px0 + 7, py0 + 5);
  for (const [x, y] of [[px0 - 7, py0 - 3], [px0 + 7, py0 - 2], [px0 - 6, py0 + 4], [px0 + 6, py0 + 4]]) { I.put(ART.palm(), x, y); I.block(x, y); }
  I.act({ x: px0 * T + 8, y: (py0 + 4) * T, r: 22, label: '💧 샘물 마시기', action: () => {
    if (isleToday('spring')) { say(player, '배가 출렁출렁~ 충분히 마셨어!', 2); return; }
    isleMark('spring'); doPose('pick', { at: { x: px0 * T + 8, y: (py0 + 3) * T }, side: false, color: '#8fd3ff', dur: 0.7, done: () => doPose('drink', { color: '#8fd3ff', dur: 1.1, done: () => { gainHP(15, '오아시스 샘물'); sfx.ding(); say(player, '꿀꺽꿀꺽~ 사막의 샘물은 정말 시원해! 💧', 2.6); } }) });
  } });
  // 🐪 낙타 상인 · 텐트
  I.put(ART.tent('#e8a830'), 13, 12, 8, 14); I.block(12, 11, 14, 12); I.reserve(10, 9, 19, 15);
  resident(I, 16, 13, { color: 0xd8b080, ears: 'bear', accent: 0xffd6a8 }, '낙타 상인 사막이', ['어서 오시게, 모래바람을 뚫고 왔구먼 🐪', '선인장 열매 두 개면 새콤한 주스를 만들 수 있지.', '내 낙타를 타고 사막 한 바퀴 돌아보겠나? 운이 좋으면 보물도 줍지!', '샘물 한 모금이면 기운이 번쩍 난다네.'],
    shopFor('🐪 사막이의 텐트 가게', '"사막에선 물과 주스가 보물이지!"', 'cactusjuice', { cactus: 2 }, [['cactus', 3]]), { hat: 'straw' });
  // 🐪 낙타 타기 (섬 한 바퀴)
  const CM = { x: 34 * T + 8, y: 13 * T + 12 };
  I.anim(CM.x, CM.y, (g, x, y, t) => { if (!CUT.on || !CUT.ride) drawCamel(g, q(x), q(y), t, false); }); I.block(33, 13, 35, 13); I.reserve(31, 11, 37, 15);
  I.act({ x: CM.x, y: CM.y + 14, r: 20, label: '🐪 낙타 타고 사막 한 바퀴 (🪙3)', action: () => {
    if (S.coins < 3) { sfx.no(); toast('🪙 코인이 3개 필요해요'); return; }
    S.coins -= 3; persist(); renderBar(); sfx.ok();
    const P = (x, y) => [x * T + 8, y * T + 8];
    cutscene([P(34, 14), P(40, 18), P(38, 25), P(30, 27), P(19, 27), P(11, 23), P(10, 17), P(17, 15), P(28, 14), P(34, 14)], 9, (g, x, y) => { drawCamel(g, x, y, elapsed, true); drawCritter(g, x - 1, y - 20, look, player.dir === 1 ? 1 : 0, 0, elapsed, myEq()); }, () => {
      const first = !isleToday('camel'); isleMark('camel');
      if (first && Math.random() < 0.6) { const c = 4 + Math.floor(Math.random() * 6); S.coins += c; persist(); renderBar(); sfx.fanfare(); toast(`🐪 사막에서 반짝이는 걸 주웠어요! 🪙${c}`, 3); }
      else say(player, '흔들흔들~ 재밌었다! 🐪', 2);
      if (first) addXP(5, '낙타 타기');
    });
    for (let i = 0; i < 8; i++) beep(200 + (i % 2) * 40, 0.1, 'triangle', 0.03, i * 0.5);
  } });
  for (const [x, y] of [[12, 20], [15, 25], [37, 21], [39, 16], [21, 25], [31, 24]]) pickSpot(I, ART.cactusFruit(true), x, y, 'cactus', '🌵 선인장 열매 따기', 50, () => (Math.random() < 0.3 ? 2 : 1), ART.cactusFruit(false));
  I.zone('💧 오아시스 샘물', px0 - 7, py0 - 5, px0 + 7, py0 + 5); I.zone('🐪 사막이의 텐트', 10, 9, 19, 15); I.zone('🐪 낙타 타는 곳', 31, 11, 37, 15);
}, fill(I) { fillWith(I, 73, (x, y) => { I.put(ART.cactusBig(), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 9); fillWith(I, 75, (x, y) => { I.put(ART.rock(), x, y); I.block(x, y); }, 6); } };

/* ---------- 🏮 등대섬 ---------- */
// 🔭 새 구경거리 아홉 가지 그리기
function drawSight2(g, e, sx, hz, k, U, emo) {
  const rock = (x, y, w) => { g.fillStyle = '#6a6a78'; g.beginPath(); g.ellipse(x, y, w * U, 7 * U, 0, Math.PI, 0); g.fill(); g.fillStyle = '#8a8a98'; g.beginPath(); g.ellipse(x - 3 * U, y - 3 * U, w * 0.5 * U, 3 * U, 0, Math.PI, 0); g.fill(); };
  const foam = (x, y, w) => { g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = -2; i <= 2; i++) g.fillRect(x + i * w * 0.4 * U - 2 * U, y + Math.sin(k * 3 + i) * U, 4 * U, U); };
  if (e === '🦭') { const y = hz + 24 * U; rock(sx, y, 26); emo('🦭', sx, y - 9 * U + Math.sin(k * 1.4) * U, 22 * U, false); g.fillStyle = '#ffffff'; g.font = `${Math.round(9 * U)}px Galmuri11, monospace`; const p = (k % 2) / 2; g.globalAlpha = 1 - p; g.fillText('z', sx + 14 * U + p * 6 * U, y - 22 * U - p * 10 * U); g.globalAlpha = 1; }
  else if (e === '🐙') { const p = (k % 3) / 3, up = Math.sin(Math.min(1, p * 2) * Math.PI) * 14 * U, y = hz + 30 * U - up; emo('🐙', sx, y, 24 * U, false); if (p > 0.35 && p < 0.8) { g.fillStyle = `rgba(30,20,40,${0.6 * (1 - (p - 0.35) / 0.45)})`; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(sx - 14 * U - i * 5 * U, y + 6 * U - i * U, (3 + i) * U, 0, 7); g.fill(); } } foam(sx, hz + 34 * U, 10); }
  else if (e === '🦈') { const x = sx + Math.sin(k * 0.5) * 30 * U, y = hz + 22 * U, d = Math.cos(k * 0.5) > 0 ? 1 : -1; g.fillStyle = '#4a5a6a'; g.beginPath(); g.moveTo(x - 7 * U * d, y); g.lineTo(x + 2 * U * d, y - 14 * U); g.lineTo(x + 8 * U * d, y); g.fill(); foam(x, y + U, 8); }
  else if (e === '🐧') { const x = sx + Math.sin(k * 0.2) * 14 * U, y = hz + 18 * U + Math.sin(k * 1.1) * 1.5 * U; g.fillStyle = '#eaf6ff'; g.beginPath(); g.moveTo(x - 28 * U, y); g.lineTo(x - 18 * U, y - 12 * U); g.lineTo(x - 4 * U, y - 16 * U); g.lineTo(x + 14 * U, y - 10 * U); g.lineTo(x + 28 * U, y); g.fill(); g.fillStyle = '#b8dcf0'; g.fillRect(x - 28 * U, y - 2 * U, 56 * U, 2 * U); [-12, 0, 12].forEach((o, i) => emo('🐧', x + o * U, y - 20 * U - Math.abs(Math.sin(k * 3 + i)) * 2 * U, 14 * U, i === 1)); }
  else if (e === '🚢') { const x = sx + Math.sin(k * 0.15) * 20 * U, y = hz + 4 * U; emo('🚢', x, y, 34 * U, false); for (let i = 0; i < 3; i++) { const p = ((k * 0.4 + i / 3) % 1); g.fillStyle = `rgba(230,230,240,${0.7 * (1 - p)})`; g.beginPath(); g.arc(x + 4 * U - p * 18 * U, y - 18 * U - p * 16 * U, (3 + p * 5) * U, 0, 7); g.fill(); } }
  else if (e === '🐠') { for (let i = 0; i < 6; i++) { const p = ((k * 0.7 + i / 6) % 1), x = sx - 30 * U + i * 12 * U, y = hz + 28 * U - Math.sin(p * Math.PI) * 18 * U; if (p < 0.7) emo(i % 2 ? '🐠' : '🐟', x + p * 8 * U, y, 12 * U, i % 3 === 0); } }
  else if (e === '🎈') { const p = (k * 0.05) % 1, x = sx + Math.sin(k * 0.6) * 8 * U, y = hz - 18 * U - p * 30 * U; g.strokeStyle = 'rgba(80,80,80,0.6)'; g.lineWidth = Math.max(1, U * 0.5); [[-6, 0, '🎈'], [0, -6, '🎈'], [6, -1, '🎈']].forEach(([ox, oy]) => { g.beginPath(); g.moveTo(x + ox * U, y + oy * U + 8 * U); g.lineTo(x, y + 22 * U); g.stroke(); }); [[-6, 0], [0, -6], [6, -1]].forEach(([ox, oy]) => emo('🎈', x + ox * U, y + oy * U, 16 * U, false)); }
  else if (e === '🦦') { const x = sx + Math.sin(k * 0.6) * 24 * U, y = hz + 22 * U - Math.abs(Math.sin(k * 1.2)) * 6 * U; g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.moveTo(x - 30 * U, y + 10 * U); g.quadraticCurveTo(x - 6 * U, y - 12 * U, x + 18 * U, y + 4 * U); g.lineTo(x + 18 * U, y + 10 * U); g.fill(); g.fillStyle = '#ffd84a'; g.fillRect(x - 10 * U, y + 3 * U, 20 * U, 3 * U); emo('🦦', x, y - 6 * U, 20 * U, Math.cos(k * 0.6) < 0); }
  else if (e === '🧜‍♀️') { const y = hz + 22 * U, p = (k % 5) / 5; rock(sx, y, 22); if (p < 0.75) emo('🧜‍♀️', sx, y - 12 * U, 22 * U, false); else { foam(sx + 16 * U, y + 4 * U, 10); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 5; i++) g.fillRect(sx + 16 * U + (i - 2) * 4 * U, y - (p - 0.75) * 60 * U * (1 - Math.abs(i - 2) / 3), 2 * U, 2 * U); } }
  else emo(e, sx, hz + 20 * U, 24 * U, false);
}
/* 🔭 바다 망원경 시야: ←→ 로 망원경을 돌려 오늘의 구경거리를 찾아요 (하루 한 번 새 구경, 그 뒤엔 잔잔한 바다) */
const SCOPE = { mode: 'sea', sg: null, pan: 0, sx: 0, t: 0, hold: 0, found: false, last: 0 };
function startSeaScope() {
  const fresh = !isleToday('scope');
  let sg = null;
  if (fresh) { const notSeen = SIGHTS.filter(([e]) => !S.isle.sights.includes(e)); sg = pick(notSeen.length ? notSeen : SIGHTS); }
  Object.assign(SCOPE, { mode: 'sea', sg, pan: 0, sx: (Math.random() < 0.5 ? -1 : 1) * rr(0.45, 0.9), t: 0, hold: 0, found: false, last: elapsed });
  state = 'scope'; sfx.ok();
  $('prompt').innerHTML = sg ? '🔭 <kbd>←</kbd><kbd>→</kbd> 망원경을 돌려 바다를 살펴봐요 · <kbd>Esc</kbd> 그만 보기' : '🔭 오늘은 바다가 잔잔하네… 내일 또 새로운 구경거리가 와요 · <kbd>←</kbd><kbd>→</kbd> 둘러보기 · <kbd>Esc</kbd> 그만 보기';
  $('prompt').classList.remove('hidden');
}
function scopeKey(code) {
  if (code === 'Escape' || code === 'KeyE' || ((code === 'Space' || code === 'Enter') && (SCOPE.found || !SCOPE.sg))) { state = 'play'; $('prompt').classList.add('hidden'); sfx.select(); }
}
function scopeFound() {
  const sg = SCOPE.sg; SCOPE.found = true; isleMark('scope');
  if (!S.isle.sights.includes(sg[0])) S.isle.sights.push(sg[0]);
  persist(); sfx.ding(); addXP(3, '바다 구경'); toast(`🔭 ${sg[0]} ${sg[1]}`, 3.6);
  $('prompt').innerHTML = `🔭 ${sg[0]} 찾았다! · <kbd>←</kbd><kbd>→</kbd> 더 둘러보기 · <kbd>Esc</kbd> 그만 보기`;
}
screenHooks.push((g) => {
  if (state !== 'scope') return;
  const dt = Math.min(0.1, elapsed - SCOPE.last); SCOPE.last = elapsed; SCOPE.t += dt;
  let dx = (down('ArrowLeft') ? -1 : 0) + (down('ArrowRight') ? 1 : 0);
  if (!dx && JOY.on && JOY.m > 0.2) dx = JOY.x;
  SCOPE.pan = clamp(SCOPE.pan + dx * dt * 0.7, -1.2, 1.2);
  if (SCOPE.sg && !SCOPE.found) { if (Math.abs(SCOPE.sx - SCOPE.pan) < 0.13) { if ((SCOPE.hold += dt) > 0.7) (SCOPE.mode === 'sky' ? skyFound() : scopeFound()); } else SCOPE.hold = 0; }
  drawSeaScope(g, cv.width, cv.height);
});
function drawSeaScope(g, W, H) {
  const R = Math.min(W, H) * 0.44, cx = W / 2, cy = H * 0.47, t = elapsed, U = R / 100; // U: 렌즈 크기 기준 단위
  const night = isNight(), dusk = !night && sunsetAmount() > 0.3;
  g.fillStyle = '#0a0a12'; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  const off = -SCOPE.pan * R * 2.2; // 망원경을 돌리면 풍경이 반대로 흘러가요
  if (SCOPE.mode === 'sky') drawSkyLens(g, cx, cy, R, U, off, t); else { // 🔭 천문대 망원경은 밤하늘 (67g-more.js)
  const hz = cy - 8 * U; // 수평선
  const sky = g.createLinearGradient(0, cy - R, 0, hz);
  if (night) { sky.addColorStop(0, '#0b0f30'); sky.addColorStop(1, '#2a3a7a'); } else if (dusk) { sky.addColorStop(0, '#6a5aa8'); sky.addColorStop(1, '#ffb070'); } else { sky.addColorStop(0, '#7fc4f0'); sky.addColorStop(1, '#d8f0ff'); }
  g.fillStyle = sky; g.fillRect(cx - R, cy - R, R * 2, hz - cy + R);
  if (night) { g.fillStyle = '#ffffff'; for (const [x, y, r, o] of SKYSTARS) { const sx = ((x * 3 * R + off * 0.2) % (2 * R) + 2 * R) % (2 * R) + cx - R; g.globalAlpha = 0.5 + Math.sin(t * r * 2 + o) * 0.4; g.fillRect(sx, cy - R + y * (hz - cy + R), U * 0.8, U * 0.8); } g.globalAlpha = 1; g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(cx + off * 0.3 + 40 * U, cy - 60 * U, 10 * U, 0, 7); g.fill(); }
  else { g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 4; i++) { const x = ((i * 70 * U + t * 4 * U + off * 0.4) % (320 * U) + 320 * U) % (320 * U) + cx - 160 * U, y = cy - 70 * U + i * 13 * U; g.beginPath(); g.ellipse(x, y, 16 * U, 5 * U, 0, 0, 7); g.ellipse(x + 9 * U, y - 3 * U, 10 * U, 5 * U, 0, 0, 7); g.fill(); } }
  // 먼 섬 실루엣
  g.fillStyle = night ? '#1a2a4a' : dusk ? '#8a5a7a' : '#7aa8c8';
  for (const ix of [-1.6, 0.3, 1.9]) { const x = cx + ix * R + off * 0.6; g.beginPath(); g.ellipse(x, hz, 30 * U, 7 * U, 0, Math.PI, 0); g.fill(); }
  // 바다 + 물결
  const sea = g.createLinearGradient(0, hz, 0, cy + R); sea.addColorStop(0, night ? '#1a3060' : dusk ? '#c87a6a' : '#3a8ad0'); sea.addColorStop(1, night ? '#0a1838' : '#1a5a9a');
  g.fillStyle = sea; g.fillRect(cx - R, hz, R * 2, cy + R - hz);
  g.fillStyle = night ? 'rgba(200,220,255,0.35)' : 'rgba(255,255,255,0.55)';
  for (let r = 0; r < 9; r++) { const y = hz + 4 * U + r * r * 1.6 * U, w = (3 + r) * U, gap = (14 + r * 5) * U; for (let x = -gap * 2; x < R * 2 + gap * 2; x += gap) { const xx = cx - R + ((x + off * (0.6 + r * 0.06) + Math.sin(t * 1.5 + r) * 3 * U) % (R * 2 + gap * 2) + R * 2 + gap * 2) % (R * 2 + gap * 2) - gap; g.fillRect(xx + ((r % 2) * gap) / 2, y + Math.sin(t * 2 + x) * U, w, Math.max(1, U * 0.7)); } }
  // 갈매기
  g.strokeStyle = night ? '#c8d0f0' : '#3a3a4a'; g.lineWidth = Math.max(1, U * 0.8);
  for (let i = 0; i < 3; i++) { const x = cx + ((i * 90 * U + t * 12 * U + off * 0.8) % (300 * U) + 300 * U) % (300 * U) - 150 * U, y = cy - 45 * U + i * 9 * U + Math.sin(t * 2 + i) * 3 * U, f = Math.sin(t * 8 + i) * 2 * U; g.beginPath(); g.moveTo(x - 4 * U, y - f); g.lineTo(x, y); g.lineTo(x + 4 * U, y - f); g.stroke(); }
  // 오늘의 구경거리
  const sx = cx + (SCOPE.sx - SCOPE.pan) * R * 2.2, sg = SCOPE.sg;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const emo = (e, x, y, s, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.font = `${Math.round(s)}px sans-serif`; g.fillText(e, 0, 0); g.restore(); };
  if (sg) {
    const e = sg[0], k = SCOPE.t;
    if (e === '🐋') { const by = hz + 22 * U + Math.sin(k * 1.2) * 2 * U; emo('🐋', sx, by, 34 * U, true); const p = (k % 2.4) / 2.4; if (p < 0.6) { g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.22; g.beginPath(); g.arc(sx + 6 * U + Math.cos(a) * p * 26 * U, by - 12 * U + Math.sin(a) * p * 30 * U, 2 * U * (1 - p * 0.6), 0, 7); g.fill(); } } }
    else if (e === '🐬') { for (let i = 0; i < 3; i++) { const p = ((k * 0.6 + i * 0.33) % 1), x = sx - 26 * U + i * 22 * U + p * 20 * U, y = hz + 26 * U - Math.sin(p * Math.PI) * 26 * U; if (p < 0.95) { g.save(); g.translate(x, y); g.rotate((p - 0.5) * 1.6); g.font = `${Math.round(18 * U)}px sans-serif`; g.fillText('🐬', 0, 0); g.restore(); } g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - 6 * U, hz + 28 * U, 12 * U, U); } }
    else if (e === '🏴‍☠️') { const x = sx + Math.sin(k * 0.3) * 10 * U, y = hz + 6 * U; g.globalAlpha = 0.55 + Math.sin(k * 2) * 0.25; g.fillStyle = '#2a1a1a'; g.beginPath(); g.moveTo(x - 22 * U, y); g.lineTo(x + 22 * U, y); g.lineTo(x + 15 * U, y + 8 * U); g.lineTo(x - 15 * U, y + 8 * U); g.fill(); g.fillRect(x - U, y - 30 * U, 2 * U, 30 * U); g.fillStyle = '#3a2a2a'; g.fillRect(x - 14 * U, y - 26 * U, 13 * U, 18 * U); g.fillRect(x + 2 * U, y - 24 * U, 12 * U, 16 * U); emo('🏴‍☠️', x + 4 * U, y - 34 * U, 10 * U); g.globalAlpha = 1; }
    else if (e === '🌈') { const cols = ['#ff5c6a', '#ff9f43', '#ffd84a', '#5fd07a', '#5d8fd6', '#9a6ad6']; for (const [rr0, a] of [[60, 0.8], [76, 0.4]]) cols.forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = 3 * U; g.beginPath(); g.arc(sx, hz, (rr0 - i * 3) * U, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; }
    else if (e === '🐢') { const x = sx + Math.sin(k * 0.25) * 20 * U, y = hz + 30 * U; emo('🐢', x, y, 22 * U, Math.cos(k * 0.25) < 0); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = U; g.beginPath(); g.ellipse(x, y + 8 * U, 16 * U, 3 * U, 0, 0, 7); g.stroke(); }
    else if (e === '⛵') { [[-24, 0, '#ff6b8a'], [4, 6, '#ffd84a'], [28, 2, '#5fd07a']].forEach(([ox, oy, c], i) => { const x = sx + ox * U + Math.sin(k * 0.4 + i) * 6 * U, y = hz + (8 + oy) * U + Math.sin(k * 2 + i) * U; g.fillStyle = '#8a5a3c'; g.fillRect(x - 8 * U, y, 16 * U, 4 * U); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 18 * U); g.lineTo(x, y - U); g.lineTo(x + 10 * U, y - U); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - U, y - 15 * U); g.lineTo(x - U, y - U); g.lineTo(x - 8 * U, y - U); g.fill(); }); }
    else drawSight2(g, e, sx, hz, k, U, emo);
  } else { // 잔잔한 날: 작은 배 한 척
    const x = cx + off * 0.7 + Math.sin(t * 0.2) * 30 * U, y = hz + 7 * U; g.fillStyle = '#8a5a3c'; g.fillRect(x - 6 * U, y, 12 * U, 3 * U); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - 12 * U); g.lineTo(x, y); g.lineTo(x + 7 * U, y); g.fill();
  }
  }
  // 렌즈: 가장자리 어둡게 + 십자선 + 유리 반짝
  const vig = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = vig; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  g.strokeStyle = 'rgba(20,20,30,0.35)'; g.lineWidth = Math.max(1, U * 0.6);
  g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
  for (const f of [-1, 1]) for (let i = 1; i <= 4; i++) { g.beginPath(); g.moveTo(cx + f * i * 18 * U, cy - 2 * U); g.lineTo(cx + f * i * 18 * U, cy + 2 * U); g.stroke(); }
  if (SCOPE.sg && !SCOPE.found && SCOPE.hold > 0) { g.strokeStyle = 'rgba(255,216,74,0.9)'; g.lineWidth = 2 * U; g.beginPath(); g.arc(cx, cy, 14 * U, -Math.PI / 2, -Math.PI / 2 + (SCOPE.hold / 0.7) * Math.PI * 2); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(cx - R * 0.45, cy - R * 0.5, R * 0.22, R * 0.09, -0.6, 0, 7); g.fill();
  g.restore();
  // 경통 테두리
  g.strokeStyle = '#2a2a34'; g.lineWidth = R * 0.07; g.beginPath(); g.arc(cx, cy, R + R * 0.035, 0, 7); g.stroke();
  g.strokeStyle = '#5a5a6a'; g.lineWidth = Math.max(2, R * 0.012); g.beginPath(); g.arc(cx, cy, R + R * 0.07, 0, 7); g.stroke();
  // 어느 쪽에 뭔가 있는지 살짝 알려 줘요
  if (SCOPE.sg && !SCOPE.found && Math.abs(SCOPE.sx - SCOPE.pan) > 0.5 && SCOPE.t > 2) { const s = Math.sign(SCOPE.sx - SCOPE.pan); g.fillStyle = `rgba(255,216,74,${0.5 + Math.sin(t * 5) * 0.3})`; g.font = `${Math.round(20 * U)}px sans-serif`; g.textAlign = 'center'; g.fillText(s > 0 ? '▶' : '◀', cx + s * (R + R * 0.2), cy); }
}
const SIGHTS = [['🐋', '커다란 고래가 물을 뿜었어요!'], ['🐬', '돌고래 가족이 통통 뛰어올라요!'], ['🏴‍☠️', '저 멀리 해적선 그림자가… 앗, 사라졌어요!'], ['🌈', '바다 위에 쌍무지개가 떴어요!'], ['🐢', '바다거북이 느긋하게 헤엄쳐 가요'], ['⛵', '알록달록 돛단배들이 지나가요'],
  ['🦭', '바위 위에서 물범이 배를 깔고 낮잠을 자요'], ['🐙', '문어가 쏙 올라와 먹물을 뿜었어요!'], ['🦈', '상어 지느러미가 스르륵 지나가요… 무서워라!'],
  ['🐧', '빙산을 탄 펭귄들이 둥둥 떠내려가요'], ['🚢', '커다란 여객선이 뿌우~ 하고 지나가요'], ['🐠', '알록달록 물고기 떼가 반짝반짝 뛰어올라요'],
  ['🎈', '누가 놓친 풍선 다발이 바다 위로 날아가요'], ['🦦', '수달이 파도를 타고 서핑을 해요!'], ['🧜‍♀️', '바위 위에서 인어가 손을 흔들었어요…?! 첨벙!']];
const BOTTLE_MSGS = ['안녕! 잘 지내?', '오늘 날씨 정말 좋다!', '나랑 친구 할래?', '맛있는 거 먹었어?'];
// 답장은 내가 쓴 말이 무엇이든 어울리게, 내용을 콕 집지 않고 따뜻하게 받아 줘요
const BOTTLE_REPLIES = [
  ['먼 섬의 수달', '네 편지 잘 받았어! 바다 건너 누군가 나를 떠올려 줬다니 하루 종일 기분이 좋았어. 우리 섬 소라 하나 넣어 보낼게~ 🦦', 'conch'],
  ['바다 건너 고양이', '병을 열어 보고 깜짝 놀랐어! 네 글씨를 몇 번이나 다시 읽었는지 몰라. 언젠가 바닷가에서 꼭 만나자 🐱', null],
  ['등대 너머 펭귄', '편지가 파도를 타고 여기까지 왔어! 여긴 눈이 펑펑 와. 차갑지만 달콤한 얼음딸기 하나 넣었어 ❄️', 'icyberry'],
  ['이름 모를 고래', '부우웅~ 바다 한가운데서 네 편지를 만났어. 마음이 몽글몽글해졌어. 고마워 🐋', null],
  ['꽃섬의 나비', '향기로운 바람이랑 같이 네 편지가 날아왔어. 답례로 들꽃 꽃잎을 보낼게~ 🦋', 'petal'],
  ['별바다 해파리', '반짝반짝… 네 편지를 읽는 동안 내 몸이 더 환하게 빛났대. 좋은 하루 보내 💫', null],
  ['작은 섬의 거북이 할아버지', '허허, 느릿느릿 읽었단다. 이렇게 마음을 담아 보내 줘서 고맙구나. 늘 건강하렴 🐢', null],
];
ISL_DEFS.light = { id: 'light', name: '등대섬', emoji: '🏮', seed: 79, ground: G.GRASS, grass: [['#8ec87a', '#86c072', '#96d082'], '#68a85a', '#b0e098'], desc: '빨간 등대 · 망원경 바다 구경 · 병 편지 · 밤엔 등대 불', build(I) {
  const { sc } = I;
  const LH = { x: 26 * T + 8, y: 12 * T + 14 };
  I.put(ART.lighthouse(), 26, 12, 8, 14); I.block(25, 10, 27, 12); I.reserve(23, 6, 29, 14);
  const litNow = () => isNight() && S.isle.litKey === dayKey();
  sc.lighthouse = { x: LH.x, y: LH.y - 64, lit: litNow };
  I.act({ x: LH.x, y: LH.y + 10, r: 18, get label() { return !isNight() ? '💡 등대 불 켜기 (밤에만)' : litNow() ? '💡 등대 불이 반짝여요' : '💡 등대 불 켜기 도와주기'; }, action: () => {
    if (!isNight()) { sfx.no(); say(player, '등대 불은 어두워지면 켜는 거래!', 2); return; }
    if (litNow()) { say(player, '배들이 길을 잃지 않겠지? 🚢', 2); return; }
    S.isle.litKey = dayKey(); persist();
    doPose('pick', { at: { x: LH.x, y: LH.y - 4 }, side: 24, color: '#ffd84a', dur: 1, item: '💡', done: () => { sfx.fanfare(); addXP(5, '등대 불'); S.coins += 3; renderBar(); persist(); toast('💡 등대에 불이 켜졌어요! 갈매기 등대지기가 🪙3을 줬어요', 3.4); } });
  } });
  resident(I, 30, 14, { color: 0xffffff, ears: 'none', accent: 0xffd84a }, '등대지기 끼룩이', ['끼룩끼룩! 등대섬에 잘 왔어~ 🕊️', '망원경으로 바다를 보면 신기한 게 많이 보여. 하루에 하나씩!', '바닷가에 병 편지를 띄우면 다음 날 답장이 떠내려오기도 해.', '밤엔 등대 불 켜는 걸 도와줄래?'],
    shopFor('🕊️ 끼룩이의 바닷가 포장마차', '"갓 구운 소라 냄새~ 끼룩!"', 'conchgrill', { conch: 2 }, [['conch', 4]]), { hat: 'straw' });
  // 🔭 망원경 (하루 한 번 새로운 구경)
  I.put(ART.telescope(), 33, 10); I.block(33, 10); I.reserve(31, 8, 35, 12);
  I.act({ x: 33 * T + 8, y: 11.4 * T, r: 18, label: '🔭 망원경으로 바다 구경', action: () => {
    doPose('look', { dir: 1, dur: 0.7, done: () => startSeaScope() }); // 🔭 들여다보면 화면이 망원경 시야로 바뀌어요
  } });
  // 🍾 병 편지 (보내면 다음 날 답장)
  const BT = { x: 17, y: 30 }; // 바닷물 바로 앞 모래밭
  const bt = I.put(ART.bottle(), BT.x, BT.y); I.reserve(BT.x - 1, BT.y - 1, BT.x + 1, BT.y + 1);
  I.put(ART.bottleCrate(), BT.x, BT.y - 1); I.block(BT.x, BT.y - 1); // 늘 놓여 있는 빈 병 바구니 → 여기서 띄워요
  const FB = ART.bottle();
  milkTick.push(() => { bt.off = !(S.isle.bottle && S.isle.bottle.day < S.dayCount); });
  // 편지를 띄운 동안엔 바다 위에 병이 둥실둥실
  I.anim(BT.x * T + 4, (BT.y + 1) * T + 10, (g, x, y, t) => { const b = S.isle.bottle; if (!b || b.day < S.dayCount) return; const u = (t * 0.03) % 1; g.globalAlpha = 1 - u; g.drawImage(FB.img, q(x - FB.ax - u * 70), q(y - FB.ay + Math.sin(t * 2) * 1.5 + u * 40)); g.globalAlpha = 1; });
  I.put(ART.sign(), BT.x - 2, BT.y - 1); I.block(BT.x - 2, BT.y - 1);
  I.act({ x: BT.x * T + 8, y: BT.y * T + 12, r: 18, get label() { const b = S.isle.bottle; return !b ? '🍾 병 편지 띄우기' : b.day < S.dayCount ? '🍾 떠내려온 답장 열어 보기!' : '🍾 편지가 바다 위를 둥실둥실… (내일 답장)'; }, action: () => {
    const b = S.isle.bottle;
    if (b && b.day < S.dayCount) {
      const [who, text, gift] = BOTTLE_REPLIES[b.r]; S.isle.bottle = null; if (gift) bagAdd(gift); persist(); renderBar(); sfx.fanfare(); addXP(4, '병 편지');
      talk = { n: { name: `💌 ${who}` }, lines: [`💌 바다 건너 답장이 떠내려왔어요! (내가 보낸 편지: "${b.msg}")`, text, ...(gift ? [`(${bagName(gift)}도 같이 들어 있었어요)`] : [])], i: 0 }; state = 'talk'; showTalk(); return;
    }
    if (b) { say(player, '내일이면 답장이 올까? 두근두근 💌', 2); return; }
    const send = (m) => { S.isle.bottle = { day: S.dayCount, msg: m, r: Math.floor(Math.random() * BOTTLE_REPLIES.length) }; persist(); sfx.ok(); say(player, '멀리멀리 가라~ 🍾', 2); doPose('throw', { at: { x: player.x, y: player.y + 30 } }); };
    openMenu({ title: '🍾 병 편지 띄우기', desc: () => '바다 건너 누군가에게 편지를 보내요. 다음 날 답장이 떠내려올지도 몰라요!<br>✏️ 하고 싶은 말을 직접 써도 돼요', items: () => [
      { label: '✏️ 직접 편지 쓰기', act: () => { setTimeout(() => askText({ title: '🍾 병 편지 쓰기', desc: '바다 건너 친구에게 하고 싶은 말을 적어요 (40글자까지)', max: 40, placeholder: '예) 오늘 소라를 많이 주웠어!', ok: '🍾 병에 넣어 띄우기' }, (v) => { if (v) send(v); }), 0); return false; } },
      ...BOTTLE_MSGS.map((m) => ({ label: `💌 "${m}"`, act: () => { send(m); return false; } })), { label: '그만두기', act: () => false }] });
  } });
  for (const [x, y] of [[11, 25], [14, 28], [36, 27], [40, 23], [9, 19], [42, 17]]) pickSpot(I, ART.conchSpot(true), x, y, 'conch', '🐚 소라 줍기', 45, () => (Math.random() < 0.3 ? 2 : 1), ART.conchSpot(false));
  I.zone('🏮 빨간 등대', 23, 6, 35, 15); I.zone('🍾 병 편지 바닷가', 13, 27, 21, 31);
}, fill(I) { fillWith(I, 81, (x, y) => { I.put(ART.rockBig(), x, y); I.block(x, y); I.reserve(x - 1, y - 1, x + 1, y); }, 6); fillWith(I, 83, (x, y) => { I.put(ART.rock(), x, y); I.block(x, y); }, 8); fillWith(I, 85, (x, y) => { const o = I.put(ART.flower('#ffffff'), x, y); o.flat = true; I.reserve(x, y, x, y); }, 12); } };
// 등대 불빛: 밤에 켜 두면 빙글빙글 돌아요 (화면 위에)
screenHooks.push((g) => {
  const L = SC.lighthouse; if (!L || !L.lit() || state === 'title') return;
  const sx = (L.x - camX) * SCALE, sy = (L.y - camY) * SCALE, a = elapsed * 0.9, R = 260 * SCALE;
  g.globalCompositeOperation = 'lighter';
  for (const k of [0, Math.PI]) { const gr = g.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, 'rgba(255,240,170,.35)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(sx, sy); g.arc(sx, sy, R, a + k - 0.18, a + k + 0.18); g.fill(); }
  const gl = g.createRadialGradient(sx, sy, 0, sx, sy, 30 * SCALE); gl.addColorStop(0, 'rgba(255,240,170,.8)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gl; g.fillRect(sx - 30 * SCALE, sy - 30 * SCALE, 60 * SCALE, 60 * SCALE);
  g.globalCompositeOperation = 'source-over';
});
// 눈꽃섬: 눈이 펑펑
const SNOWF = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), s: 0.03 + Math.random() * 0.05, r: 1 + Math.random() * 1.5 }));
screenHooks.push((g) => {
  if (SC.id !== 'snow' || state === 'title') return;
  g.fillStyle = '#ffffff';
  for (const f of SNOWF) { f.y += f.s * 0.016; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } const x = (f.x + Math.sin(elapsed * 0.8 + f.r * 5) * 0.01) * cv.width; g.globalAlpha = 0.8; g.fillRect(x, f.y * cv.height, f.r * SCALE, f.r * SCALE); }
  g.globalAlpha = 1;
});
