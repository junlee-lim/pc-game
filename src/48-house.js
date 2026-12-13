/* =========================================================
   🏠 집 안 — 내 집 (침대 · 옷장 · 카탈로그 · 가구 배치 · 집 넓히기 · 월세)
              동물 친구 집 (같이 놀기는 48b-hangout.js) · 🌐 온라인 친구 집
   가구 자리는 3D 버전과 같은 저장(layout: 방 가운데에서 몇 칸 [x, y, 회전, 보관])을 써요.
   ========================================================= */
for (const [k, d] of [['furniture', []], ['layout', {}], ['houseLv', 1], ['rentDue', null], ['homeStyle', {}], ['floor2', false], ['styleOwned', []]]) if (S[k] === undefined) S[k] = save.get(k, d);
const FURNITURE = [
  { id: 'rug', name: '폭신 러그', emoji: '🟣', price: 20 }, { id: 'plant', name: '몬스테라 화분', emoji: '🪴', price: 15 },
  { id: 'tank', name: '금붕어 어항', emoji: '🐠', price: 35 }, { id: 'shelf', name: '책장', emoji: '📚', price: 28 },
  { id: 'lamp', name: '버섯 스탠드', emoji: '🍄', price: 22 }, { id: 'teddy', name: '커다란 곰인형', emoji: '🧸', price: 40 },
  { id: 'radio', name: '레트로 라디오', emoji: '📻', price: 30 }, { id: 'petbed', name: '펫 쿠션', emoji: '🐾', price: 30 },
  { id: 'sakurapot', name: '벚꽃 분재', emoji: '🌸', price: 0, season: 'spring' }, { id: 'fan', name: '하늘색 선풍기', emoji: '🌀', price: 0, season: 'summer' },
  { id: 'pumpkin', name: '호박 랜턴', emoji: '🎃', price: 0, season: 'autumn' }, { id: 'xtree', name: '미니 크리스마스 트리', emoji: '🎄', price: 0, season: 'winter' },
  // 🪜 2층 카탈로그 (up: 2층 받침대에서만 팔아요 · 사면 2층에 놓여요)
  { id: 'beanbag', name: '말랑 빈백 소파', emoji: '🛋️', price: 35, up: true }, { id: 'piano', name: '꼬마 피아노', emoji: '🎹', price: 45, up: true },
  { id: 'easel', name: '그림 이젤', emoji: '🎨', price: 25, up: true }, { id: 'globe', name: '빙글 지구본', emoji: '🌍', price: 24, up: true },
  { id: 'starlamp', name: '별빛 무드등', emoji: '⭐', price: 22, up: true }, { id: 'playtent', name: '꼬마 놀이 텐트', emoji: '⛺', price: 40, up: true },
  { id: 'rocker', name: '흔들 목마', emoji: '🐴', price: 32, up: true }, { id: 'cacti', name: '선인장 삼총사', emoji: '🌵', price: 18, up: true },
  { id: 'drum', name: '통통 작은 북', emoji: '🥁', price: 20, up: true }, { id: 'cloudrug', name: '구름 러그', emoji: '☁️', price: 22, up: true },
  { id: 'gclock', name: '괘종시계', emoji: '🕰️', price: 38, up: true }, { id: 'aquabowl', name: '해파리 유리병', emoji: '🪼', price: 30, up: true },
];
const HOUSE_LEVELS = [null, { w: 13, d: 9, rent: 50, name: '아담한 방' }, { w: 17, d: 11, rent: 50, name: '넓은 방', cost: 250, lv: 3 }, { w: 21, d: 13, rent: 100, name: '커다란 방', cost: 600, lv: 6 }];
const RENT_EVERY = 5;
// 🪜 2층: 넓이와 따로 만들 수 있어요 (월세가 조금 더 나가요)
const FLOOR2 = { cost: 450, lv: 5, rent: 200 }; // 2층이 있으면 월세 최저 🪙200
// 🏠 월세: 내 코인의 30% · 그래도 최저 금액은 내요 (아담한 방 · 넓은 방 🪙50, 커다란 방 🪙100, 2층이 있으면 🪙200)
const RENT_RATE = 0.3;
const rentMin = (lv = S.houseLv, f2 = S.floor2) => Math.max(HOUSE_LEVELS[lv].rent, f2 ? FLOOR2.rent : 0);
const houseRent = () => Math.max(rentMin(), Math.floor(Math.max(0, S.coins) * RENT_RATE));

/* ---------- 🎨 집 꾸미기 스타일 (벽지 · 바닥 · 침대 · 옷장 · 탁자) ----------
   [id, 이름, 색들…] — 고르면 바로 바뀌어요. 친구가 놀러 와도 그대로 보여요 */
const HS = {
  wall: [['basic', '크림', '#fff1e6', '#ffe0ea'], ['pink', '딸기우유', '#ffe6ee', '#ffc8da'], ['sky', '하늘', '#e6f4ff', '#c4e2ff'], ['mint', '민트', '#e6fff0', '#c2efd4'],
    ['lemon', '레몬', '#fffbe0', '#fdeba8'], ['lilac', '라벤더', '#f0e8ff', '#d8c8ff'], ['peach', '복숭아', '#ffeee2', '#ffd2b8'], ['night', '밤하늘', '#4a5490', '#7a86c8', '#ffd166'], ['choco', '초코', '#8a5a3c', '#a8754e', '#ffd6a0']],
  wallPat: [['stripe', '줄무늬'], ['plain', '민무늬'], ['dots', '물방울'], ['check', '체크'], ['heart', '하트'], ['star', '별'], ['flower', '꽃'], ['wave', '물결']],
  floor: [['wood', '원목 마루'], ['herring', '헤링본 마루'], ['tile', '타일'], ['grid', '줄눈 타일'], ['check', '체크 타일'], ['carpet', '폭신 카펫']],
  floorCol: [['basic', '기본 원목', '#e8c49a'], ['dark', '진한 원목', '#b98352'], ['white', '하얀색', '#f2e6d4'], ['pink', '분홍', '#f2c8d4'], ['sky', '하늘', '#c9dcef'], ['mint', '민트', '#cde8d4'], ['lilac', '라벤더', '#ddd0f0'], ['gray', '회색', '#cfc8c2']],
  bed: [['basic', '하늘', '#b8e6ff', '#9fd0f0'], ['pink', '분홍', '#ffd6e2', '#ffb4c8'], ['mint', '민트', '#c8f2dc', '#9fe3c0'], ['lemon', '레몬', '#fff2b0', '#f5dc7a'], ['lilac', '라벤더', '#e2d4ff', '#c3a6ff'], ['peach', '복숭아', '#ffdcc4', '#f5b896'], ['navy', '밤하늘', '#8a9ad6', '#6a7ac0']],
  bedPat: [['stripe', '줄무늬'], ['dots', '물방울'], ['check', '체크'], ['heart', '하트'], ['plain', '민무늬']],
  frame: [['wood', '원목', '#8a4a20', '#b5652b'], ['dark', '진한 원목', '#4a2a14', '#7a4a28'], ['white', '하얀색', '#c8bfb4', '#f4efe8'], ['pink', '분홍', '#c98aa0', '#ffd6e2'], ['mint', '민트', '#6aa88a', '#c8f2dc']],
  wardrobe: [['basic', '분홍', '#c98aa0', '#ffd6e2', '#e8b8c8'], ['wood', '원목', '#8a4a20', '#c98a52', '#b5652b'], ['white', '하얀색', '#bdb4a8', '#fbf7f0', '#e8e0d4'], ['sky', '하늘', '#6a9ac0', '#cfe8ff', '#b0d4f0'],
    ['mint', '민트', '#6aa88a', '#d4f5e2', '#b8e8cc'], ['lemon', '레몬', '#c8a440', '#fff2b0', '#f0dc8a'], ['lilac', '라벤더', '#8a74c0', '#e8dcff', '#d0c0f4']],
  // 🪟 커튼: '벽지에 맞춰'는 벽지 색에 어울리는 기본 커튼이에요
  curtain: [['auto', '벽지에 맞춰'], ['pink', '분홍', '#ff8fb1'], ['red', '빨강', '#e8504a'], ['peach', '복숭아', '#ffb08a'], ['lemon', '레몬', '#ffd84a'], ['mint', '민트', '#7fd6a8'], ['sky', '하늘', '#8fc4ff'], ['lilac', '라벤더', '#b89aff'], ['navy', '남색', '#4a5a9a'], ['white', '하양', '#f4f0e8'], ['brown', '갈색', '#a8693a']],
  table: [['basic', '하얀 식탁보', '#ffffff', '#d9b27a', ''], ['wood', '원목', '#e0a868', '#a8693a', ''], ['pinkcheck', '분홍 체크', '#ffffff', '#d9b27a', '#ffb4c8'], ['bluecheck', '하늘 체크', '#ffffff', '#d9b27a', '#9fd0f0'],
    ['mint', '민트 식탁보', '#d4f5e2', '#d9b27a', ''], ['lemon', '레몬 식탁보', '#fff2b0', '#d9b27a', ''], ['lilac', '라벤더 체크', '#ffffff', '#b8a0d0', '#d8c8ff']],
};
const HS_DEFAULT = { wall: 'basic', wallPat: 'stripe', floor: 'wood', floorCol: 'basic', bed: 'basic', bedPat: 'stripe', frame: 'wood', wardrobe: 'basic', table: 'basic', curtain: 'auto',
  up: { wall: 'lilac', wallPat: 'star', floor: 'carpet', floorCol: 'lilac', curtain: 'auto' } }; // 2층은 처음부터 조금 다르게
const HS_ROOM_KEYS = ['wall', 'wallPat', 'floor', 'floorCol', 'curtain'];
const hsRow = (key, id) => HS[key].find((r) => r[0] === id) || HS[key].find((r) => r[0] === HS_DEFAULT[key] || r[0] === HS_DEFAULT.up[key]) || HS[key][0];
// 저장된 스타일(또는 친구가 보낸 스타일)을 아는 값으로만 정리해요
function homeStyleOf(st) {
  st = st && typeof st === 'object' ? st : {};
  const out = {}, up = st.up && typeof st.up === 'object' ? st.up : {};
  for (const k of Object.keys(HS_DEFAULT)) if (k !== 'up') out[k] = HS[k].some((r) => r[0] === st[k]) ? st[k] : HS_DEFAULT[k];
  out.up = {}; for (const k of HS_ROOM_KEYS) out.up[k] = HS[k].some((r) => r[0] === up[k]) ? up[k] : HS_DEFAULT.up[k];
  return out;
}
S.homeStyle = homeStyleOf(S.homeStyle);
// 🪙 스타일 값: 처음 한 번 사면 그다음부턴 언제든 무료로 바꿔요 (기본 스타일은 처음부터 있어요 · 벽지 · 바닥은 1층 · 2층 같이 써요)
const HS_PRICE = { wall: 30, wallPat: 20, floor: 40, floorCol: 25, bed: 15, bedPat: 10, frame: 30, wardrobe: 25, table: 20, curtain: 15 };
const styleOwned = (key, id) => id === HS_DEFAULT[key] || id === HS_DEFAULT.up[key] || S.styleOwned.includes(`${key}:${id}`);
// 지금 쓰고 있는 스타일은 산 것으로 쳐요 (코인을 받기 전에 바꿔 둔 것)
for (const st of [S.homeStyle, S.homeStyle.up]) for (const [k, id] of Object.entries(st)) if (k !== 'up' && !styleOwned(k, id)) S.styleOwned.push(`${k}:${id}`);
// 스타일에 맞춘 침대 · 옷장 · 탁자 그림 (한 번 그린 건 기억해 둬요)
const styleArtCache = {};
const styleArt = (key, fn) => styleArtCache[key] || (styleArtCache[key] = fn());
function bedArt(st) {
  const [, , c0, c1] = hsRow('bed', st.bed), [, , f0, f1] = hsRow('frame', st.frame), pat = st.bedPat;
  return styleArt(`bed:${st.bed}:${pat}:${st.frame}`, () => art(36, 52, 18, 50, (g) => {
    shadow(g, 18, 50, 14); px(f0, 1, 0, 34, 50, g); px(f1, 3, 2, 30, 6, g); px('#ffffff', 3, 8, 30, 40, g); px(c0, 3, 20, 30, 28, g);
    if (pat === 'stripe') for (let i = 3; i < 33; i += 6) px(c1, i, 22, 3, 26, g);
    else if (pat === 'dots') for (let y = 24, r = 0; y < 47; y += 5, r++) for (let x = 5 + (r % 2) * 3; x < 32; x += 6) px(c1, x, y, 2, 2, g);
    else if (pat === 'check') { for (let y = 20; y < 48; y += 4) for (let x = 3; x < 33; x += 4) if (((x - 3) / 4 + (y - 20) / 4) % 2) px(c1, x, y, Math.min(4, 33 - x), 4, g); } // 중괄호가 있어야 아래 else 가 여기 붙어요
    else if (pat === 'heart') { for (let y = 25, r = 0; y < 46; y += 7, r++) for (let x = 7 + (r % 2) * 6; x < 31; x += 12) { px(c1, x - 2, y - 2, 2, 1, g); px(c1, x + 1, y - 2, 2, 1, g); px(c1, x - 3, y - 1, 7, 2, g); px(c1, x - 2, y + 1, 5, 1, g); px(c1, x - 1, y + 2, 3, 1, g); px(c1, x, y + 3, 1, 1, g); } }
    else px(c1, 3, 22, 30, 2, g); // 민무늬: 이불 접힌 자리만
    px('#ffffff', 8, 10, 20, 8, g); px('#e8f4ff', 8, 16, 20, 2, g);
  }));
}
function wardrobeArt(st) {
  const [, , a, b, c] = hsRow('wardrobe', st.wardrobe);
  return styleArt(`wd:${st.wardrobe}`, () => art(32, 46, 16, 44, (g) => { shadow(g, 16, 44, 12); px(a, 0, 2, 32, 42, g); px(b, 2, 4, 28, 38, g); px(a, 15, 4, 2, 38, g); px('#ffd166', 12, 22, 2, 3, g); px('#ffd166', 18, 22, 2, 3, g); px(c, 2, 4, 28, 3, g); }));
}
function tableArt(st) {
  const [, , cloth, rim, chk] = hsRow('table', st.table);
  return styleArt(`tb:${st.table}`, () => art(40, 30, 20, 26, (g) => {
    shadow(g, 20, 26, 16); disc(rim, 20, 12, 16, g, 0.5); disc(cloth, 20, 11, 15, g, 0.48);
    if (chk) { g.save(); g.beginPath(); g.ellipse(20, 11, 14.5, 7, 0, 0, Math.PI * 2); g.clip(); for (let y = 3; y < 19; y += 3) for (let x = 5; x < 36; x += 3) if (((x - 5) / 3 + (y - 3) / 3) % 2) px(chk, x, y, 3, 3, g); g.restore(); }
    px(shade(parseInt(rim.slice(1), 16), 0.8), 18, 14, 4, 12, g);
    disc('#ff8fb1', 20, 8, 3, g); px('#ff8fb1', 23, 7, 3, 1, g); px('#ffffff', 10, 9, 4, 3, g); px('#ffffff', 26, 9, 4, 3, g);
  }));
}
// 🪜 계단: 1층은 올라가는 계단, 2층은 내려가는 구멍 (난간)
const STAIR_ART = {
  up: art(34, 48, 17, 46, (g) => { shadow(g, 17, 46, 14); px('#6b4428', 1, 0, 32, 46, g); for (let i = 0; i < 6; i++) { const y = 2 + i * 7; px(shade(0xc98a52, 0.7 + i * 0.07), 3, y, 28, 6, g); px('#e8c49a', 3, y, 28, 1, g); } px('#8a4a20', 0, 0, 3, 46, g); px('#8a4a20', 31, 0, 3, 46, g); px('#ffd166', 0, 0, 3, 2, g); px('#ffd166', 31, 0, 3, 2, g); }),
  down: art(34, 40, 17, 38, (g) => { px('#2b1a10', 2, 6, 30, 30, g); for (let i = 0; i < 4; i++) px(shade(0xc98a52, 0.95 - i * 0.12), 4, 8 + i * 7, 26, 5, g); px('#8a4a20', 0, 4, 34, 3, g); px('#8a4a20', 0, 4, 3, 34, g); px('#8a4a20', 31, 4, 3, 34, g); for (const x of [1, 32]) px('#b5652b', x, 0, 2, 8, g); px('#ffd166', 0, 0, 34, 2, g); }),
};
const STAIR_POS = (hd) => [-1.9, -hd + 1.4]; // 위쪽 벽 앞 (침대와 책장 사이)
// 3D 버전 기본 자리 (아담한 방 기준, 가운데에서 몇 칸)
const FURN_DEFAULT = { rug: [0, 0.5], plant: [-5.7, 3.5], tank: [-5.8, 0.6], shelf: [0.6, -4], lamp: [-3.4, -3.9], teddy: [-3.4, -2.2], radio: [5.8, 3.5], sakurapot: [5.7, 2.1], fan: [-2.2, -3.6], pumpkin: [3.3, -3.7], xtree: [-1.8, 2.6], petbed: [3.4, 1.6],
  beanbag: [-4.4, 1.4], piano: [-4.8, -3.6], easel: [1.5, -3.6], globe: [-0.1, -3.7], starlamp: [-5.8, 3.4], playtent: [3.4, 1.8], rocker: [-2.4, 2.8], cacti: [5.8, 3.5], drum: [1, 3.2], cloudrug: [0, 0.8], gclock: [-5.8, -1.4], aquabowl: [5.8, 1.6] };
// [가로 칸, 막는 칸(가로, 세로)] — 러그는 바닥에 깔려요
const FURN_SIZE = { rug: [0, 0, 0], plant: [1, 1, 1], tank: [1, 1, 2], shelf: [2, 2, 1], lamp: [1, 1, 1], teddy: [1, 1, 1], radio: [1, 1, 1], sakurapot: [1, 1, 1], fan: [1, 1, 1], pumpkin: [1, 1, 1], xtree: [1, 1, 1], petbed: [0, 0, 0],
  beanbag: [2, 2, 1], piano: [2, 2, 1], easel: [1, 1, 1], globe: [1, 1, 1], starlamp: [1, 1, 1], playtent: [2, 2, 1], rocker: [2, 2, 1], cacti: [1, 1, 1], drum: [1, 1, 1], cloudrug: [0, 0, 0], gclock: [1, 1, 1], aquabowl: [1, 1, 1] };

/* ---------- 가구 · 방 물건 그림 ---------- */
const FURN_ART = {
  rug: () => art(72, 44, 36, 22, (g) => { disc('#c8b8f0', 36, 22, 34, g, 0.58); disc('#d8c8ff', 36, 21, 31, g, 0.55); disc('#ffd6e2', 36, 21, 21, g, 0.55); disc('#ffe9f0', 36, 21, 12, g, 0.55); }),
  plant: () => art(20, 30, 10, 28, (g) => { shadow(g, 10, 28, 6); px('#c4704f', 4, 18, 12, 10, g); px('#e58e6b', 3, 17, 14, 3, g); for (let i = 0; i < 7; i++) { const a = i * 0.9; disc(i % 2 ? '#5fbf4a' : '#3f9a3a', 10 + Math.cos(a) * 5, 10 + Math.sin(a) * 4 - (i % 3) * 2, 4, g, 0.6); } }),
  tank: () => art(22, 40, 11, 38, (g) => { shadow(g, 11, 38, 8); px('#a8693a', 2, 22, 18, 16, g); px('#c98a52', 3, 23, 16, 3, g); px('#5b2e14', 2, 2, 18, 21, g); px('#bfeeff', 3, 3, 16, 19, g); px('#9fdcff', 3, 14, 16, 8, g); px('#ff7a3d', 6, 10, 4, 2, g); px('#ff7a3d', 12, 15, 4, 2, g); px('#3f9a3a', 15, 16, 1, 6, g); }),
  shelf: () => art(36, 40, 18, 38, (g) => { shadow(g, 18, 38, 14); px('#8a4a20', 1, 2, 34, 36, g); px('#b5652b', 3, 4, 30, 32, g); for (let r = 0; r < 3; r++) { px('#8a4a20', 3, 13 + r * 11, 30, 2, g); for (let i = 0; i < 6; i++) px(['#ff8fb1', '#9fd6ff', '#ffd166', '#9fe3c8', '#c3a6ff'][(i + r) % 5], 4 + i * 5, 5 + r * 11, 4, 8, g); } }),
  lamp: () => art(18, 30, 9, 28, (g) => { shadow(g, 9, 28, 5); px('#fff1df', 8, 12, 2, 16, g); px('#e8d8c0', 5, 26, 8, 2, g); disc('#e0435a', 9, 9, 8, g, 0.55); disc('#ff6f6f', 9, 8, 7, g, 0.5); px('#ffffff', 5, 6, 2, 2, g); px('#ffffff', 11, 5, 2, 2, g); }),
  teddy: () => art(22, 32, 11, 30, (g) => { shadow(g, 11, 30, 7); drawCritter(g, 11, 30, { color: 0xc69a6b, ears: 'bear', accent: 0xffa3b8 }, 0, 0, 0); }),
  radio: () => art(18, 20, 9, 18, (g) => { shadow(g, 9, 18, 6); px('#8a4a20', 2, 4, 14, 14, g); px('#b5652b', 3, 5, 12, 12, g); px('#9fd6ff', 4, 6, 10, 5, g); disc('#fff1df', 6, 14, 2, g); disc('#fff1df', 12, 14, 2, g); px('#5b2e14', 13, 0, 1, 5, g); }),
  sakurapot: () => art(22, 30, 11, 28, (g) => { shadow(g, 11, 28, 6); px('#8fb8ff', 5, 21, 12, 7, g); px('#8a5a3c', 10, 10, 2, 12, g); for (let i = 0; i < 8; i++) disc(i % 2 ? '#ffc4d8' : '#ffd6e4', 11 + Math.cos(i) * 6, 8 + Math.sin(i) * 4, 3, g); }),
  fan: () => art(18, 28, 9, 26, (g) => { shadow(g, 9, 26, 5); px('#ffffff', 4, 24, 10, 2, g); px('#ffffff', 8, 12, 2, 12, g); disc('#9fd6ff', 9, 8, 7, g); disc('#ffffff', 9, 8, 5, g); px('#9fd6ff', 5, 7, 8, 2, g); px('#9fd6ff', 8, 4, 2, 8, g); }),
  pumpkin: () => art(20, 20, 10, 18, (g) => { shadow(g, 10, 18, 7); disc('#ff8f2c', 10, 11, 8, g, 0.8); px('#e07a1c', 6, 5, 1, 12, g); px('#e07a1c', 13, 5, 1, 12, g); px('#6a8a3c', 9, 2, 2, 3, g); px('#ffd166', 6, 9, 2, 2, g); px('#ffd166', 12, 9, 2, 2, g); px('#ffd166', 8, 13, 4, 1, g); }),
  xtree: () => art(22, 34, 11, 32, (g) => { shadow(g, 11, 32, 6); px('#ff6f6f', 7, 26, 8, 6, g); for (let i = 0; i < 3; i++) { const w = 18 - i * 5; for (let r = 0; r < 8; r++) px('#4fae6a', 11 - (w * r) / 16, 18 - i * 7 + r, (w * r) / 8 + 1, 1, g); } px('#ffd34d', 10, 1, 3, 3, g); for (let i = 0; i < 6; i++) px(['#ff6f6f', '#ffd166', '#9fd6ff'][i % 3], 6 + ((i * 7) % 11), 9 + i * 3, 2, 2, g); }),
};
FURN_ART.petbed = () => art(26, 18, 13, 12, (g) => { shadow(g, 13, 13, 11); disc('#c98aa0', 13, 10, 12, g, 0.55); disc('#ffd6e2', 13, 9, 10, g, 0.5); disc('#fff0f5', 13, 9, 6.5, g, 0.45); px('#e8a8bc', 11, 8, 4, 2, g); for (const [dx, dy] of [[-2, -2], [0, -3], [2, -2]]) px('#e8a8bc', 13 + dx - 1, 8 + dy, 1, 1, g); });
// 🪜 2층 가구 그림
Object.assign(FURN_ART, {
  beanbag: () => art(32, 26, 16, 24, (g) => { shadow(g, 16, 24, 13); disc('#ff9f6b', 16, 16, 13, g, 0.62); disc('#ffb88a', 15, 14, 10, g, 0.6); disc('#ffd0a8', 13, 11, 5, g, 0.6); px('#e07a4a', 9, 18, 14, 1, g); }),
  piano: () => art(34, 30, 17, 28, (g) => { shadow(g, 17, 28, 14); px('#3a2a3a', 2, 6, 30, 16, g); px('#5a3a5a', 3, 7, 28, 6, g); px('#ffffff', 3, 14, 28, 6, g); for (let i = 0; i < 9; i++) px('#3a2a3a', 5 + i * 3, 14, 1, 6, g); for (const i of [0, 1, 3, 4, 5, 7, 8]) px('#2a1a2a', 6 + i * 3, 14, 2, 3, g); px('#3a2a3a', 4, 22, 3, 6, g); px('#3a2a3a', 27, 22, 3, 6, g); px('#ffd84a', 14, 3, 6, 4, g); px('#ffffff', 15, 4, 4, 2, g); }),
  easel: () => art(24, 36, 12, 34, (g) => { shadow(g, 12, 34, 7); px('#a8743a', 4, 6, 2, 28, g); px('#a8743a', 18, 6, 2, 28, g); px('#8a5a2b', 11, 10, 2, 24, g); px('#ffffff', 3, 4, 18, 16, g); px('#9fd6ff', 4, 5, 16, 7, g); px('#7fd07a', 4, 12, 16, 7, g); disc('#ffd84a', 15, 8, 2, g); px('#ff8fb1', 7, 13, 2, 2, g); px('#ff8fb1', 10, 14, 2, 2, g); px('#8a5a2b', 2, 20, 20, 2, g); }),
  globe: () => art(18, 28, 9, 26, (g) => { shadow(g, 9, 26, 5); px('#8a5a2b', 5, 24, 8, 2, g); px('#c8a050', 8, 19, 2, 5, g); disc('#5d9fe0', 9, 11, 7, g); px('#6fc26a', 5, 7, 4, 3, g); px('#6fc26a', 10, 11, 4, 4, g); px('#6fc26a', 6, 14, 3, 2, g); px('#ffffff', 6, 6, 2, 1, g); g.strokeStyle = '#c8a050'; g.lineWidth = 1; g.beginPath(); g.arc(9, 11, 8.5, -2.2, 1.2); g.stroke(); }),
  starlamp: () => art(18, 24, 9, 22, (g) => { shadow(g, 9, 22, 5); px('#c8b8f0', 5, 19, 8, 3, g); px('#e8e0ff', 8, 13, 2, 6, g); g.fillStyle = '#ffe066'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7; g.lineTo(9 + Math.cos(a) * r, 8 + Math.sin(a) * r); } g.fill(); px('#fff6c8', 8, 6, 2, 2, g); }),
  playtent: () => art(36, 34, 18, 32, (g) => { shadow(g, 18, 32, 15); for (let y = 0; y < 26; y++) { const w = Math.round(y * 0.62); px(y % 6 < 3 ? '#ffffff' : '#ff9fc0', 18 - w, 5 + y, w * 2 + 1, 1, g); } for (let y = 10; y < 31; y++) { const w = Math.round((y - 10) * 0.28); px('#5a3a5a', 18 - w, y, w * 2 + 1, 1, g); } px('#a8743a', 17, 1, 2, 5, g); px('#ffd84a', 19, 1, 4, 3, g); }),
  rocker: () => art(32, 28, 16, 26, (g) => { shadow(g, 16, 26, 13); g.strokeStyle = '#a8743a'; g.lineWidth = 2; g.beginPath(); g.ellipse(16, 14, 14, 10, 0, 0.35, Math.PI - 0.35); g.stroke(); px('#f4e2c8', 7, 11, 16, 6, g); px('#f4e2c8', 20, 5, 6, 8, g); px('#f4e2c8', 22, 3, 7, 5, g); px('#2b1a12', 26, 4, 1, 1, g); px('#c86a3a', 19, 3, 2, 8, g); px('#c86a3a', 5, 10, 3, 6, g); px('#ff6f6f', 12, 10, 6, 2, g); px('#f4e2c8', 8, 17, 2, 5, g); px('#f4e2c8', 20, 17, 2, 5, g); }),
  cacti: () => art(26, 24, 13, 22, (g) => { shadow(g, 13, 22, 10); for (const [x, h, c] of [[5, 10, '#5fae5a'], [13, 15, '#4f9e4a'], [21, 8, '#6fbe6a']]) { px('#e08a5a', x - 4, 15, 8, 7, g); px('#f0a070', x - 4, 15, 8, 2, g); px(c, x - 2, 15 - h, 4, h, g); px('#ffffff', x - 1, 15 - h + 2, 1, 1, g); } px('#4f9e4a', 9, 4, 2, 4, g); px('#ff8fb1', 12, -0 + 0, 2, 0, g); disc('#ff8fb1', 13, 1, 1.5, g); }),
  drum: () => art(20, 20, 10, 18, (g) => { shadow(g, 10, 18, 8); px('#e0435a', 2, 7, 16, 10, g); px('#ffffff', 2, 5, 16, 3, g); px('#f4f0e8', 3, 4, 14, 2, g); for (let i = 0; i < 5; i++) px('#ffd84a', 3 + i * 3, 8 + (i % 2) * 4, 2, 4, g); px('#8a5a2b', 3, 0, 1, 6, g); px('#8a5a2b', 15, 1, 1, 5, g); disc('#f4e2c8', 3.5, 0, 1.2, g); }),
  cloudrug: () => art(68, 40, 34, 20, (g) => { for (const [x, y, r] of [[18, 22, 14], [34, 18, 17], [50, 22, 14], [26, 26, 11], [42, 27, 11]]) disc('#e8f2ff', x, y, r, g, 0.58); for (const [x, y, r] of [[30, 15, 9], [44, 18, 7]]) disc('#ffffff', x, y, r, g, 0.55); }),
  gclock: () => art(18, 42, 9, 40, (g) => { shadow(g, 9, 40, 6); px('#6e4520', 3, 2, 12, 38, g); px('#8a5a2b', 4, 3, 10, 36, g); disc('#fff6e6', 9, 9, 4.5, g); px('#2b1a12', 9, 6, 1, 4, g); px('#2b1a12', 9, 9, 3, 1, g); px('#5a3a20', 6, 16, 6, 18, g); px('#ffd84a', 8, 17, 2, 10, g); disc('#ffd84a', 9, 28, 2.5, g); px('#c8a050', 2, 1, 14, 2, g); }),
  aquabowl: () => art(20, 26, 10, 24, (g) => { shadow(g, 10, 24, 6); px('#8a5a2b', 4, 21, 12, 3, g); disc('#cfefff', 10, 12, 8, g, 0.7); px('#9fdcff', 3, 13, 14, 6, g); disc('#ffb0e0', 10, 11, 3, g); for (let i = 0; i < 3; i++) px('#ffb0e0', 8 + i * 2, 13, 1, 3 + (i % 2), g); px('#ffffff', 5, 7, 2, 1, g); px('#5b8fb0', 5, 4, 10, 1, g); }),
});
// 🪜 2층 카탈로그 받침대
const CATSTAND_ART = art(18, 30, 9, 28, (g) => { shadow(g, 9, 28, 6); px('#8a5a2b', 8, 12, 2, 16, g); px('#6e4520', 4, 26, 10, 2, g); px('#a8743a', 2, 4, 14, 9, g); px('#fff6e6', 3, 5, 12, 7, g); px('#ff8fb1', 4, 6, 4, 3, g); px('#9fd6ff', 10, 6, 4, 3, g); px('#c8b8a0', 4, 10, 10, 1, g); });
const furnArt = {}, furnArtFlip = {};
function getFurnArt(id, flip) {
  if (!furnArt[id]) furnArt[id] = FURN_ART[id]();
  if (!flip) return furnArt[id];
  if (!furnArtFlip[id]) { const a = furnArt[id]; const [c, g] = makeCanvas(a.img.width, a.img.height); g.translate(a.img.width, 0); g.scale(-1, 1); g.drawImage(a.img, 0, 0); furnArtFlip[id] = { img: c, ax: a.img.width - a.ax, ay: a.ay }; }
  return furnArtFlip[id];
}
const ROOM_ART = {
  bed: art(36, 52, 18, 50, (g) => { shadow(g, 18, 50, 14); px('#8a4a20', 1, 0, 34, 50, g); px('#b5652b', 3, 2, 30, 6, g); px('#ffffff', 3, 8, 30, 40, g); px('#b8e6ff', 3, 20, 30, 28, g); for (let i = 3; i < 33; i += 6) px('#9fd0f0', i, 22, 3, 26, g); px('#ffffff', 8, 10, 20, 8, g); px('#e8f4ff', 8, 16, 20, 2, g); }),
  wardrobe: art(32, 46, 16, 44, (g) => { shadow(g, 16, 44, 12); px('#c98aa0', 0, 2, 32, 42, g); px('#ffd6e2', 2, 4, 28, 38, g); px('#c98aa0', 15, 4, 2, 38, g); px('#ffd166', 12, 22, 2, 3, g); px('#ffd166', 18, 22, 2, 3, g); px('#e8b8c8', 2, 4, 28, 3, g); }),
  desk: art(30, 30, 15, 28, (g) => { shadow(g, 15, 28, 12); px('#8a4a20', 1, 10, 28, 4, g); px('#b5652b', 1, 8, 28, 3, g); px('#8a4a20', 3, 14, 3, 14, g); px('#8a4a20', 24, 14, 3, 14, g); px('#ff8fb1', 6, 3, 9, 6, g); px('#ffffff', 7, 4, 7, 4, g); px('#9fd6ff', 18, 2, 6, 7, g); }),
  table: art(40, 30, 20, 26, (g) => { shadow(g, 20, 26, 16); disc('#d9b27a', 20, 12, 16, g, 0.5); disc('#ffffff', 20, 11, 15, g, 0.48); px('#b5652b', 18, 14, 4, 12, g); disc('#ff8fb1', 20, 8, 3, g); px('#ff8fb1', 23, 7, 3, 1, g); px('#ffffff', 10, 9, 4, 3, g); px('#ffffff', 26, 9, 4, 3, g); }),
};
// 동물 친구 집 꾸밈 (각자 좋아하는 것으로)
const FRIEND_ROOMS = {
  모모: { wall: '#ffe6ee', stripe: '#ffd0de', floorColor: '#f2c8d4', accent: '#ff8fb1', decor: (sc) => {
    roomPut(sc, art(26, 50, 13, 48, (g) => { shadow(g, 13, 48, 10); px('#e8c49a', 6, 6, 3, 42, g); px('#e8c49a', 17, 6, 3, 42, g); for (const [y, w] of [[40, 26], [26, 22], [10, 18]]) { px('#ffb4c8', 13 - w / 2, y, w, 4, g); px('#ffd6e2', 13 - w / 2, y, w, 2, g); } disc('#ffffff', 13, 6, 6, g, 0.5); }), -4.2, -3, 2, 1);
    for (const [x, c] of [[-2.6, '#ff8fb1'], [-2.1, '#9fd6ff'], [-2.9, '#ffd166']]) roomPut(sc, art(10, 10, 5, 9, (g) => { disc(c, 5, 5, 4, g); px('#ffffff', 2, 4, 6, 1, g); }), x, -1.2 + Math.random() * 0.6);
  } },
  콩이: { wall: '#fff1d6', stripe: '#ffe2b8', floorColor: '#e0b98d', accent: '#ff7a5c', decor: (sc) => {
    roomPut(sc, art(56, 40, 28, 38, (g) => { shadow(g, 28, 38, 24); px('#ffffff', 0, 8, 56, 30, g); px('#e0e0e0', 0, 8, 56, 3, g); px('#8fa0b0', 4, 14, 16, 4, g); disc('#3b3b48', 36, 15, 5, g, 0.6); disc('#3b3b48', 48, 15, 5, g, 0.6); px('#ff7a5c', 30, 0, 12, 10, g); px('#e8423a', 32, 2, 8, 6, g); }), -3, -3.6, 4, 1);
    roomPut(sc, art(20, 22, 10, 20, (g) => { shadow(g, 10, 20, 7); px('#c98a52', 2, 8, 16, 12, g); px('#e8423a', 4, 4, 12, 5, g); px('#ffffff', 6, 5, 3, 2, g); }), 4, -3.4, 1, 1);
  } },
  보리: { wall: '#eaf6ff', stripe: '#d6ecff', floorColor: '#d8c4a8', accent: '#8fb8ff', decor: (sc) => {
    roomPut(sc, getFurnArt('shelf'), -3.5, -3.8, 2, 1); roomPut(sc, getFurnArt('shelf'), -1.2, -3.8, 2, 1);
    roomPut(sc, art(30, 20, 15, 18, (g) => { shadow(g, 15, 18, 12); disc('#ffffff', 15, 12, 13, g, 0.4); disc('#e6f2ff', 15, 11, 9, g, 0.4); }), 3, 0.5);
  } },
  솜이: { wall: '#e8f0ff', stripe: '#d4e2ff', floorColor: '#c9d4ec', accent: '#9fb8ff', decor: (sc) => {
    roomPut(sc, art(28, 44, 14, 42, (g) => { shadow(g, 14, 42, 10); px('#ffffff', 2, 22, 24, 20, g); px('#e0e6f6', 2, 30, 24, 1, g); px('#c8a050', 3, 0, 22, 22, g); px('#cfe8ff', 5, 2, 18, 18, g); px('#ffffff', 7, 4, 4, 4, g); }), -3.5, -3.6, 2, 1);
    roomPut(sc, art(14, 20, 7, 18, (g) => { px('#9fb8ff', 3, 6, 8, 12, g); disc('#ffffff', 7, 5, 5, g); }), 4, -3.4, 1, 1);
  } },
  두부: { wall: '#f0ffe6', stripe: '#dff5cf', floorColor: '#d6c08f', accent: '#7fcf6b', decor: (sc) => {
    roomPut(sc, art(40, 26, 20, 24, (g) => { shadow(g, 20, 24, 16); disc('#2f7a2e', 20, 14, 18, g, 0.55); disc('#e8423a', 20, 12, 15, g, 0.48); for (let i = 0; i < 6; i++) px('#2b1a12', 10 + i * 4, 10 + (i % 2) * 3, 2, 2, g); }), -3, -2.5, 3, 1);
    roomPut(sc, getFurnArt('plant'), 4.6, -3.6, 1, 1);
  } },
};

/* ---------- 내 집 (또는 🌐 온라인 친구 집) 짓기 ---------- */
let roomOwner = null; // 온라인 친구 집이면 { houseLv, furniture, layout, f2, style, name, hostId }
// fl: 0 = 1층 · 1 = 2층
function buildHouseRoom(data, owner, fl = 0) {
  const H = HOUSE_LEVELS[data.houseLv] || HOUSE_LEVELS[1], st = homeStyleOf(data.style ?? data.homeStyle), up = fl === 1 && (data.f2 ?? data.floor2);
  const rs = up ? st.up : st, W = hsRow('wall', rs.wall);
  const sc = buildRoom({ id: 'home', w: H.w, d: H.d, wall: W[2], stripe: W[3], accent: W[4] || '#ff8fb1', curtain: hsRow('curtain', rs.curtain)[2], wallPat: rs.wallPat, floor: rs.floor, floorColor: hsRow('floorCol', rs.floorCol)[2],
    name: (owner ? `🏡 ${owner.name}님의 집` : '🏠 내 집') + (up ? ' 2층' : ''), door: !up });
  sc.floor = up ? 1 : 0;
  Object.defineProperty(sc, 'roomId', { get: () => 'pxhome' + (owner ? owner.hostId : ON.id) + (up ? 'u' : '') });
  const hw = H.w / 2, hd = H.d / 2;
  const mine = !owner;
  const notMine = () => { if (mine) return false; sfx.no(); toast(`${owner.name}님 집이에요. 내 집에서 해 주세요 🏠`); return true; };
  const ip = (lx, ly) => roomPos(sc, lx, ly);
  if (!up) {
    // 붙박이: 침대 · 옷장 · 책상 (3D 버전과 같은 자리) · 탁자 (방 가운데, 친구와 차 마시고 노는 곳)
    roomPut(sc, bedArt(st), -hw + 1.5, -hd + 2.8, 2, 3);
    sc.bed = roomPos(sc, -hw + 1.5, -hd + 2.8); // 누울 자리
    sc.bedCols = [hsRow('bed', st.bed)[3], hsRow('bed', st.bed)[2]]; // 누웠을 때 보이는 이불 끝
    roomPut(sc, wardrobeArt(st), hw - 1.2, -hd + 1.2, 2, 1);
    roomPut(sc, ROOM_ART.desk, hw - 1.2, -hd + 5.7, 2, 1);
    roomPut(sc, tableArt(st), 0, 0.9, 2, 1); sc.hasTable = true;
    sc.inter.push({ ...ip(-hw + 2.8, -hd + 2.6), r: 18, get label() { const m = sleepMate(); return m ? `🛏️ ${m.name}님 옆에서 같이 자기` : mine ? '🛏️ 침대에서 잠자기' : `🛏️ ${owner.name}님 침대에서 자기`; }, action: () => sleepInBed() }); // 친구 집에서도 잘 수 있어요
    sc.inter.push({ ...ip(hw - 1.2, -hd + 2.1), r: 16, label: '👗 옷장 열기', action: () => notMine() || openCloset() });
    sc.inter.push({ ...ip(hw - 2.4, -hd + 5.5), r: 18, label: '📖 가구 카탈로그 · 집 꾸미기 · 넓히기', action: () => notMine() || openCatalog() });
    // 🍵 탁자: 온라인 친구와 같은 방에 있으면 여기서 같이 놀 걸 골라요 (친구가 여럿이면 누구와 놀지 먼저)
    const mates = () => [...ON.peers.values()].filter((p) => peerVisible(p));
    sc.inter.push({ ...ip(0, 1.9), r: 18, get label() { const m = mates(); return m.length > 1 ? '🍵 탁자에서 친구와 놀기' : m.length ? `🍵 ${m[0].name}님과 탁자에서 놀기` : '🍵 탁자'; },
      action: () => { const m = mates(); if (m.length) openOnHangMenu(m); else toast(mine ? '🍵 온라인 친구가 놀러 오면 여기서 차 · 간식 · 말판 놀이 · 노래를 같이 해요' : '🍵 친구와 같은 방에 있으면 여기서 같이 놀 수 있어요', 3.2); } });
  } else {
    // 2층: 꾸미기 페인트 통 (내 집일 때)
    roomPut(sc, PAINT_ART, hw - 1.4, -hd + 1.3, 1, 1);
    sc.inter.push({ ...ip(hw - 1.4, -hd + 2.3), r: 16, label: '🎨 2층 꾸미기 (벽지 · 바닥 · 커튼)', action: () => notMine() || openHomeStyle() });
    roomPut(sc, CATSTAND_ART, hw - 3.2, -hd + 1.3, 1, 1);
    sc.inter.push({ ...ip(hw - 3.2, -hd + 2.3), r: 16, label: '📖 2층 가구 카탈로그', action: () => notMine() || openCatalog(true) });
  }
  // 🪜 계단 (2층이 있을 때)
  if (data.f2 ?? data.floor2) {
    const [sx, sy] = STAIR_POS(hd);
    const o = roomPut(sc, up ? STAIR_ART.down : STAIR_ART.up, sx, sy, 2, up ? 2 : 2);
    if (up) o.under = true;
    sc.stair = ip(sx, sy + 1.4);
    sc.inter.push({ ...sc.stair, r: 16, label: up ? '🪜 1층으로 내려가기' : '🪜 2층으로 올라가기', action: () => goFloor(up ? 0 : 1) });
  }
  // 가구 (놓인 층에만)
  for (const f of FURNITURE) {
    if (!data.furniture.includes(f.id)) continue;
    const L = data.layout[f.id] || [...FURN_DEFAULT[f.id], 0, 0, f.up ? 1 : 0];
    if (L[3] || (L[4] ? 1 : 0) !== sc.floor) continue; // 보관 중 · 다른 층
    const lx = clamp(+L[0] || 0, -hw + 0.6, hw - 0.6), ly = clamp(+L[1] || 0, -hd + 0.6, hd - 0.6);
    const sz = FURN_SIZE[f.id], o = roomPut(sc, getFurnArt(f.id, Math.cos(+L[2] || 0) < -0.01), lx, ly + (f.id === 'rug' || f.id === 'cloudrug' ? 0 : 0.5), sz[1], sz[2]);
    o.furn = f.id;
    if (f.id === 'petbed') { o.under = true; sc.petBed = ip(lx, ly + 0.5); } // 펫이 올라가 쉬는 쿠션 (밟고 지나갈 수 있어요)
    if (f.id === 'rug' || f.id === 'cloudrug') o.under = true; // 러그는 늘 바닥에 깔려요 (다른 것보다 먼저 그려요)
    if (f.id === 'radio') sc.inter.push({ ...ip(lx, ly + 1.2), r: 14, label: '📻 라디오 켜기', action: () => { for (let i = 0; i < 8; i++) beep(pick([523, 659, 784, 880, 1047]), 0.3, 'triangle', 0.05, i * 0.18); say(player, '♪ 랄랄라~ 🎶', 2); } });
  }
  if (!up) addExit(sc, () => ({ x: HOME_DOOR.x, y: HOME_DOOR.y }), () => { roomOwner = null; });
  return sc;
}
const PAINT_ART = art(18, 22, 9, 20, (g) => { shadow(g, 9, 20, 6); px('#9fb0c0', 3, 8, 12, 12, g); px('#c8d4e0', 3, 8, 12, 2, g); px('#ff8fb1', 3, 10, 12, 3, g); px('#ff8fb1', 6, 13, 2, 3, g); px('#5b2e14', 13, 0, 2, 9, g); px('#ffd166', 11, 0, 6, 3, g); });
// 🪜 층 옮기기: 내 집이면 S, 친구 집이면 친구가 보낸 집 정보로 지어요
function goFloor(fl) {
  if (riding) riding = false;
  const sc = buildHouseRoom(roomOwner || S, roomOwner, fl);
  sfx.ok();
  goScene(sc, sc.stair.x, sc.stair.y + 6, 0, () => say(player, fl ? '2층이다~ 🪜' : '1층으로 내려왔어요', 2));
}
function addExit(sc, outPos, onOut) {
  sc.inter.push({ x: sc.door.x, y: sc.door.y - 6, r: 14, label: '🚪 밖으로 나가기', action: () => { const p = outPos(); goScene(OUTDOOR, p.x, p.y, 0, onOut); } });
}
const HOME_DOOR = { x: 24.5 * T, y: 39.6 * T };
function enterMyHouse() {
  if (riding) riding = false;
  const sc = buildHouseRoom(S, null);
  goScene(sc, sc.door.x, sc.door.y - 14, 1, () => say(player, '역시 집이 최고야~ 🏠', 2.5));
}
const inMyHouse = () => SC.id === 'home' && !roomOwner;
// 🏠 어디서든 바로 내 집으로 (다른 섬 · 친구 집에서도)
function goHome() {
  if (state !== 'play') { toast('지금은 집에 갈 수 없어요. 하던 걸 먼저 마쳐요 🙂'); return; }
  if (inMyHouse()) { toast('🏠 벌써 집이에요!'); return; }
  if (follower) { say(follower, '다음에 또 놀자! 👋', 2.4, follower.name); setFollower(null); }
  roomOwner = null; enterMyHouse(); toast('🏠 집으로 슝~', 2);
}
function rebuildMyHouse() { if (!inMyHouse()) return; const sc = buildHouseRoom(S, null, SC.floor || 0); SC = sc; player.x = clamp(player.x, T * 1.5, (sc.MW - 1.5) * T); player.y = clamp(player.y, T * 3.5, (sc.MH - 2) * T); }

/* ---------- 침대 · 카탈로그 · 집 넓히기 · 월세 ---------- */
// 🛏️ 잠자기는 66-onplay.js 에 있어요 (친구와 같이 자기)
function openCatalog(up = false) {
  sfx.ok();
  openMenu({
    title: up ? '📖 2층 가구 카탈로그' : '📖 포근 가구 카탈로그',
    desc: () => (up ? '1층과 다른 2층 전용 가구예요. 사면 바로 2층에 배달돼요!<br>' : S.floor2 ? '🪜 2층 전용 가구는 2층 카탈로그 받침대에서 팔아요<br>' : '') + `사면 바로 집에 배달돼요! 🛋️ 가구 배치하기${TOUCH ? '' : '(<kbd>F</kbd>)'}로 가구를 옮기고 돌릴 수 있어요.<br>내 코인 🪙${S.coins} · 월세 🪙${houseRent()} (코인의 30% · 최저 🪙${rentMin()} · ${S.rentDue === null ? '' : rentDaysLeft() <= 0 ? '오늘 아침' : `${rentDaysLeft()}일 뒤`})`,
    items: () => [
      ...FURNITURE.filter((f) => !f.season && !f.prize && !!f.up === up).map((f) => {
        const owned = S.furniture.includes(f.id);
        return { label: `${f.emoji} ${f.name}`, right: owned ? '✅ 우리 집에 있어요' : `🪙${f.price}`, dim: !owned && S.coins < f.price, act: () => {
          if (owned) return true;
          if (S.coins < f.price) { sfx.no(); toast(`코인이 ${f.price - S.coins}개 더 필요해요 🪙`); return true; }
          S.coins -= f.price; S.furniture.push(f.id); if (f.up && !S.layout[f.id]) S.layout[f.id] = [...FURN_DEFAULT[f.id], 0, 0, 1]; persist(); sfx.fanfare(); rebuildMyHouse(); addXP(3, '가구');
          toast(`${f.emoji} ${f.name}이(가) 배달됐어요! 🛋️ 가구 배치하기(F)로 원하는 자리에 옮겨 보세요`, 3.2); return true;
        } };
      }),
      { label: '🛋️ 가구 배치하기', right: 'F', act: () => { setTimeout(startDecorate, 0); return false; } },
      ...(up ? [] : [
        { label: '🎨 집 꾸미기', right: '벽지 · 바닥 · 커튼 · 침대 · 옷장 · 탁자', act: () => { setTimeout(openHomeStyle, 0); return false; } },
        { label: '🔨 집 넓히기 · 🪜 2층', right: [HOUSE_LEVELS[S.houseLv + 1] ? HOUSE_LEVELS[S.houseLv + 1].name : '', S.floor2 ? '' : '2층'].filter(Boolean).join(' · ') || '다 지었어요', act: () => { setTimeout(openExpand, 0); return false; } },
      ]),
      { label: '닫기', act: () => false },
    ],
  });
}
const rentDaysLeft = () => S.rentDue - S.dayCount;
function openExpand() {
  const next = HOUSE_LEVELS[S.houseLv + 1];
  if (!next && S.floor2) { toast('🏠 이미 가장 넓고 2층까지 있는 집이에요!'); return; }
  openMenu({
    title: '🔨 집 넓히기 · 🪜 2층 만들기',
    desc: () => `지금: ${HOUSE_LEVELS[S.houseLv].name}${S.floor2 ? ' + 🪜 2층' : ''} (월세: 코인의 30% · 최저 🪙${rentMin()})<br>`
      + (next ? `🔨 <b>${next.name}</b> — 공사비 🪙${next.cost} · 월세 최저 🪙${rentMin(S.houseLv + 1)} · 레벨 ${next.lv} 필요<br>` : '')
      + (S.floor2 ? '' : `🪜 <b>2층</b> — 계단을 놓고 방을 하나 더! 공사비 🪙${FLOOR2.cost} · 월세 최저 🪙${rentMin(S.houseLv, true)} · 레벨 ${FLOOR2.lv} 필요<br>2층은 넓이가 1층과 같고, 벽지 · 바닥을 따로 꾸밀 수 있어요<br>`)
      + `내 코인 🪙${S.coins} · 레벨 ${S.level}`,
    items: () => [
      ...(next ? [{ label: `🔨 ${next.name}으로 넓히기`, right: S.level < next.lv ? `🔒 Lv.${next.lv}` : `🪙${next.cost}`, dim: S.level < next.lv || S.coins < next.cost, act: () => {
        if (S.level < next.lv) { sfx.no(); toast(`레벨 ${next.lv}이 되면 넓힐 수 있어요 ⭐`); return true; }
        if (S.coins < next.cost) { sfx.no(); toast(`코인이 ${next.cost - S.coins}개 더 필요해요 🪙`); return true; }
        S.coins -= next.cost; S.houseLv++; persist(); rebuildMyHouse(); sfx.fanfare(); addXP(30, '집 넓히기');
        toast(`🏠 뚝딱뚝딱~ ${next.name}이 되었어요! 가구를 넓게 배치해 보세요 (F)`, 4); return false;
      } }] : []),
      ...(S.floor2 ? [] : [{ label: '🪜 2층 만들기', right: S.level < FLOOR2.lv ? `🔒 Lv.${FLOOR2.lv}` : `🪙${FLOOR2.cost}`, dim: S.level < FLOOR2.lv || S.coins < FLOOR2.cost, act: () => {
        if (S.level < FLOOR2.lv) { sfx.no(); toast(`레벨 ${FLOOR2.lv}이 되면 2층을 만들 수 있어요 ⭐`); return true; }
        if (S.coins < FLOOR2.cost) { sfx.no(); toast(`코인이 ${FLOOR2.cost - S.coins}개 더 필요해요 🪙`); return true; }
        S.coins -= FLOOR2.cost; S.floor2 = true; persist(); rebuildMyHouse(); sfx.fanfare(); addXP(30, '2층 만들기');
        toast('🪜 뚝딱뚝딱~ 2층이 생겼어요! 책장 옆 계단으로 올라가 보세요 · 가구 배치(F)에서 Z 로 가구를 2층에 놓을 수 있어요', 4.5); return false;
      } }]),
      { label: '◀ 뒤로 가기', act: () => { setTimeout(openCatalog, 0); return false; } },
    ],
  });
}

/* ---------- 🎨 집 꾸미기 메뉴 ---------- */
const swatch = (c) => `<span style="display:inline-block;width:12px;height:12px;border:2px solid #5b2e14;background:${c};vertical-align:-2px;margin-right:5px"></span>`;
// 지금 있는 층의 벽지 · 바닥을 바꿔요 (1층에선 침대 · 옷장 · 탁자도)
function openHomeStyle() {
  if (!inMyHouse()) { toast('🎨 집 꾸미기는 내 집 안에서 할 수 있어요'); return; }
  sfx.ok();
  const up = SC.floor === 1, rs = () => (up ? S.homeStyle.up : S.homeStyle), nm = (k, id) => hsRow(k, id)[1];
  const row = (label, key, sub) => ({ label, right: nm(key, (sub ? rs() : S.homeStyle)[key]), act: () => { setTimeout(() => openStylePick(label, key, sub), 0); return false; } });
  openMenu({
    title: `🎨 집 꾸미기${up ? ' · 2층' : ' · 1층'}`,
    desc: () => `처음 고르는 스타일은 코인으로 사고, 한 번 산 건 언제든 무료로 바꿔요. 놀러 온 친구에게도 그대로 보여요<br>내 코인 🪙${S.coins}` + (S.floor2 ? `<br>${up ? '1층' : '2층'} 벽지 · 바닥은 ${up ? '1층 책상의 카탈로그' : '2층 페인트 통'}에서 바꿔요` : ''),
    items: () => [
      row('🧱 벽지 색', 'wall', true), row('🧱 벽지 무늬', 'wallPat', true), row('🪵 바닥 재질', 'floor', true), row('🪵 바닥 색', 'floorCol', true), row('🪟 커튼 색', 'curtain', true),
      ...(up ? [] : [row('🛏️ 이불 색', 'bed'), row('🛏️ 이불 무늬', 'bedPat'), row('🛏️ 침대 틀', 'frame'), row('👗 옷장 색', 'wardrobe'), row('🍵 탁자', 'table')]),
      { label: '◀ 뒤로 가기', act: () => { if (!up) setTimeout(openCatalog, 0); return false; } },
    ],
  });
}
function openStylePick(title, key, sub) {
  const tgt = () => (sub && SC.floor === 1 ? S.homeStyle.up : S.homeStyle);
  const col = (r) => (key === 'wall' ? swatch(r[2]) + swatch(r[3]) : key === 'floorCol' ? swatch(r[2]) : key === 'bed' ? swatch(r[2]) + swatch(r[3]) : key === 'frame' ? swatch(r[3]) : key === 'wardrobe' ? swatch(r[3]) : key === 'table' ? swatch(r[4] || r[2]) : key === 'curtain' && r[2] ? swatch(r[2]) : '');
  openMenu({
    title: `🎨 ${title}`, desc: () => `새 스타일은 🪙${HS_PRICE[key]} · 한 번 산 건 무료로 다시 골라요<br>내 코인 🪙${S.coins}`,
    items: () => [
      ...HS[key].map((r) => {
        const own = styleOwned(key, r[0]), cur = tgt()[key] === r[0];
        return { label: col(r) + r[1], right: cur ? '✅ 지금' : own ? '갖고 있어요' : `🪙${HS_PRICE[key]}`, dim: !own && S.coins < HS_PRICE[key], act: () => {
          if (cur) return true;
          if (!own) {
            if (S.coins < HS_PRICE[key]) { sfx.no(); toast(`코인이 ${HS_PRICE[key] - S.coins}개 더 필요해요 🪙`); return true; }
            S.coins -= HS_PRICE[key]; S.styleOwned.push(`${key}:${r[0]}`); sfx.coin(); renderBar();
            toast(`🎨 ${r[1]} ${title.replace(/^\S+\s/, '')}을(를) 샀어요! 이제 언제든 무료로 바꿀 수 있어요`, 2.8);
          } else sfx.select();
          tgt()[key] = r[0]; persist(); rebuildMyHouse(); return true;
        } };
      }),
      { label: '◀ 뒤로 가기', act: () => { setTimeout(openHomeStyle, 0); return false; } },
    ],
  });
}
NEW_DAY_HOOKS.push(() => {
  if (S.rentDue === null) S.rentDue = S.dayCount + RENT_EVERY;
  if (S.dayCount < S.rentDue) { if (rentDaysLeft() === 1) setTimeout(() => toast(`🏠 내일 아침에 월세가 나가요 (그때 가진 코인의 30% · 최저 🪙${rentMin()} · 지금이면 🪙${houseRent()})`, 4), 7500); return; }
  const rent = houseRent();
  S.coins -= rent; S.rentDue = S.dayCount + RENT_EVERY; persist();
  setTimeout(() => toast(`🏠 월세 🪙${rent}이(가) 나갔어요 (코인의 30% · 최저 🪙${rentMin()}). 다음 월세는 ${RENT_EVERY}일 뒤예요${S.coins < 0 ? ' (코인이 모자라 마이너스가 됐어요!)' : ''}`, 4.5), 9000);
});
if (S.rentDue === null) S.rentDue = S.dayCount + RENT_EVERY;

/* ---------- 🛋️ 가구 배치 (F) ---------- */
const DECO = { idx: 0, list: [] };
function startDecorate() {
  if (!inMyHouse()) { toast('🛋️ 가구 배치는 내 집 안에서 할 수 있어요'); return; }
  DECO.list = FURNITURE.filter((f) => S.furniture.includes(f.id));
  if (!DECO.list.length) { sfx.no(); toast('아직 가구가 없어요. 책상 위 카탈로그에서 가구를 사 보세요 📖', 3); return; }
  DECO.idx = clamp(DECO.idx, 0, DECO.list.length - 1);
  for (const f of DECO.list) if (!S.layout[f.id]) S.layout[f.id] = [...FURN_DEFAULT[f.id], 0, 0, f.up ? 1 : 0];
  state = 'deco'; sfx.ok(); decoMsg();
}
const decoHere = (L) => (L[4] ? 1 : 0) === (SC.floor || 0); // 지금 있는 층에 놓인 가구인가요?
function decoMsg() {
  const f = DECO.list[DECO.idx], L = S.layout[f.id];
  const here = decoHere(L), fl = (L[4] ? 1 : 0) + 1;
  $('prompt').innerHTML = `🛋️ <b>${f.emoji} ${f.name}</b> (${DECO.idx + 1}/${DECO.list.length})${L[3] ? ' · 📦 보관 중' : ''}${S.floor2 && !here ? ` · 🪜 ${fl}층에 있어요` : ''}${TOUCH ? ' · 조이스틱으로 옮기고 오른쪽 버튼으로 다음 · 돌리기 · 넣기 · ✔ 저장' : ` · <kbd>←↑↓→</kbd> 옮기기 · <kbd>Q</kbd> 돌리기 · <kbd>Tab</kbd> 다음 · <kbd>P</kbd> ${L[3] ? '꺼내기' : '넣기'}${S.floor2 ? ` · <kbd>Z</kbd> ${here ? `${3 - (SC.floor + 1)}층으로 보내기` : '이 층으로 가져오기'}` : ''} · <kbd>Enter</kbd> 끝`}`;
  $('prompt').classList.remove('hidden');
}
function decoKey(code) {
  const f = DECO.list[DECO.idx], L = S.layout[f.id];
  if (code === 'Tab' || code === 'BracketRight') DECO.idx = (DECO.idx + 1) % DECO.list.length;
  else if (code === 'BracketLeft') DECO.idx = (DECO.idx - 1 + DECO.list.length) % DECO.list.length;
  else if (code === 'KeyQ') L[2] = (+L[2] || 0) + Math.PI;
  else if (code === 'KeyR') L[2] = (+L[2] || 0) - Math.PI;
  else if (code === 'KeyP') L[3] = L[3] ? 0 : 1;
  else if (code === 'KeyZ') { if (!S.floor2) { toast('🪜 2층을 만들면 가구를 2층에 놓을 수 있어요 (카탈로그 → 집 넓히기)'); return; } L[4] = decoHere(L) ? 1 - (SC.floor || 0) : SC.floor || 0; toast(decoHere(L) ? `🪜 ${f.name}을(를) 이 층으로 가져왔어요` : `🪜 ${f.name}을(를) ${(L[4] ? 1 : 0) + 1}층으로 보냈어요`, 2); }
  else if (code === 'Enter' || code === 'Escape' || code === 'KeyF') { state = 'play'; persist(); rebuildMyHouse(); sfx.ok(); toast('🏠 가구 배치를 저장했어요!'); return; }
  else return;
  sfx.select(); rebuildMyHouse(); decoMsg();
}
let decoT = 0;
function updateDeco(dt) {
  const f = DECO.list[DECO.idx], L = S.layout[f.id], H = HOUSE_LEVELS[S.houseLv];
  let dx = 0, dy = 0;
  if (down('ArrowLeft')) dx -= 1; if (down('ArrowRight')) dx += 1;
  if (down('ArrowUp')) dy -= 1; if (down('ArrowDown')) dy += 1;
  if ((dx || dy) && decoHere(L)) { L[0] = clamp(L[0] + dx * 3 * dt, -H.w / 2 + 0.6, H.w / 2 - 0.6); L[1] = clamp(L[1] + dy * 3 * dt, -H.d / 2 + 0.6, H.d / 2 - 0.6); if ((decoT -= dt) <= 0) { decoT = 0.08; rebuildMyHouse(); } }
}
overlayHooks.push((g) => {
  if (state !== 'deco') return;
  const f = DECO.list[DECO.idx], L = S.layout[f.id], p = roomPos(SC, L[0], L[1] + 0.5);
  if (!decoHere(L)) return;
  const r = 10 + Math.sin(elapsed * 6) * 1.5;
  g.strokeStyle = L[3] ? '#b0b0b0' : '#ff6f91'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(p.x, p.y - 2, r + 4, r * 0.5 + 2, 0, 0, Math.PI * 2); g.stroke();
});
keyHooks.unshift((code) => { if (code === 'KeyF' && SC.id === 'home') { if (roomOwner) { toast(`${roomOwner.name}님 집이에요. 내 집에서 해 주세요 🏠`); return true; } startDecorate(); return true; } return false; });

/* ---------- 🏡 동물 친구 집 ---------- */
const friendRooms = {};
function buildFriendRoom(name) {
  if (friendRooms[name]) return friendRooms[name];
  const D = FRIEND_ROOMS[name];
  const sc = buildRoom({ id: 'friend:' + name, roomId: 'npc' + name, w: 12, d: 9, wall: D.wall, stripe: D.stripe, floor: 'tile', floorColor: D.floorColor, accent: D.accent, name: `🏡 ${name}네 집` });
  D.decor(sc);
  const t = roomPut(sc, ROOM_ART.table, -0.5, 1.6, 3, 1);
  sc.inter.push({ ...roomPos(sc, -0.5, 2.8), r: 20, label: '🏡 같이 놀기 (차 · 간식 · 말판 놀이 · 이야기 · 노래)', action: () => openHangout(name) });
  const hs = FRIEND_HOUSES.find((h) => h[0] === name);
  addExit(sc, () => ({ x: hs[2] * T + 8, y: (hs[3] + 1.6) * T }), () => {
    const n = npcByName(name); if (n && n.sc === sc) { n.sc = OUTDOOR; n.x = hs[2] * T + 24; n.y = (hs[3] + 1.8) * T; n.tx = null; n.wait = 2; }
  });
  friendRooms[name] = sc;
  return sc;
}
function visitFriendHouse(name) {
  const n = npcByName(name);
  if (friendLv(name) < VISIT_LV) { sfx.no(); say(player, '똑똑… 아직은 문이 잠겨 있어.', 2); toast(`🔒 ${name}와(과) 조금 더 친해지면 집에 초대해 줄 거예요 (❤️${VISIT_LV}개 필요 · K 친구 수첩)`, 3.6); return; }
  if (riding) riding = false;
  if (follower === n) setFollower(null);
  const sc = buildFriendRoom(name);
  goScene(sc, sc.door.x, sc.door.y - 14, 1, () => {
    if (n) { n.sc = sc; const p = roomPos(sc, 1.8, 0.6); n.x = p.x; n.y = p.y; n.tx = null; }
    const lv = friendLv(name);
    setTimeout(() => n && say(n, lv >= 4 ? pick(['와아~ 와 줬구나! 보고 싶었어 💕', '어서 와! 우리 집은 네 집이나 마찬가지야 💗']) : lv >= 2 ? pick(['어서 와~ 편하게 앉아!', '헤헤, 놀러 와 줘서 고마워!']) : pick(['어, 어서 와…!', '우리 집 처음이지? 구경해~']), 3, name), 500);
    if (!S.visited[name]) { S.visited[name] = 1; persist(); setTimeout(() => { if (n) addFriendship(n, 3, true); addXP(5, '첫 방문'); toast(`🏡 ${name}네 집에 처음 놀러 왔어요! 호감도가 올랐어요`, 3.2); }, 1300); }
  });
}
/* ---------- 바깥 문에 연결 ---------- */
// 내 집 · 친구 집 문 앞 상호작용을 진짜 들어가기로 바꿔요 (20-map.js 의 안내 문구 대신)
for (const it of interactables) {
  if (it.label && it.label.startsWith('🏠 내 집')) { it.label = '🏠 내 집에 들어가기'; it.action = () => enterMyHouse(); }
  const m = it.label && it.label.match(/^🏡 (.+)네 집$/);
  if (m) { const name = m[1]; Object.defineProperty(it, 'label', { get: () => (friendLv(name) >= VISIT_LV ? `🏡 ${name}네 집에 들어가기` : `🔒 ${name}네 집 (❤️${VISIT_LV}개 필요)`) }); it.action = () => visitFriendHouse(name); }
}
