/* =========================================================
   📦 게임 데이터 (3D 버전과 같은 이름 · 값을 써서 가방이 이어져요)
   ========================================================= */
const FOODS = {
  tteok: { name: '떡볶이', emoji: '🌶️', price: 8, line: '호호~ 매콤해! 그래도 또 먹고 싶어 😋' },
  fish: { name: '붕어빵', emoji: '🐟', price: 6, line: '머리부터 먹을까, 꼬리부터 먹을까~' },
  cotton: { name: '솜사탕', emoji: '🍭', price: 6, line: '입에서 사르르 녹아요~ ☁️' },
  bingsu: { name: '팥빙수', emoji: '🍧', price: 10, line: '으~ 머리가 찡! 그래도 시원해 ❄️' },
  mochi: { name: '딸기 찹쌀떡', emoji: '🍓', price: 8, line: '말랑말랑 새콤달콤~ 봄 맛이야! 🌸' },
  hwachae: { name: '수박 화채', emoji: '🍉', price: 8, line: '시원하고 달콤해~ 여름 최고! 🌻' },
  goguma: { name: '군고구마', emoji: '🍠', price: 8, line: '앗 뜨거! 호호~ 달달하다 🍂' },
  coconut: { name: '코코넛 주스', emoji: '🥥', price: 9, hp: 28, line: '쪼옥~ 달콤하고 시원해! 🌴' },
  soup: { name: '숲 버섯 수프', emoji: '🍲', price: 13, hp: 37, line: '후~ 후~ 숲 향기가 나! 🍄' },
  berrymilk: { name: '딸기 우유', emoji: '🍼', price: 9, hp: 28, line: '달콤해~ 콧수염이 생겼어! 🍓' },
  tanghulu: { name: '딸기 탕후루', emoji: '🍡', price: 6, line: '와삭! 달콤새콤해~ 🍓' },
  parfait: { name: '딸기 파르페', emoji: '🍨', price: 12, line: '한 숟갈 한 숟갈이 행복해~ 💕' },
  cloudcandy: { name: '구름 솜사탕', emoji: '🍭', price: 0, line: '입에 넣자마자 스르르~ 몸이 가벼워져! ☁️' },
  cocoa: { name: '마시멜로 코코아', emoji: '☕', price: 8, line: '몸이 사르르 녹는다~ ⛄' },
};
// 🧑‍🍳 만들 수도 · 살 수도 있는 음식(코코넛 주스 · 버섯 수프 · 딸기 우유): 사 먹으면 비싸고, 직접 만들면 재료만 들고 체력이 더 차요
// hp: 먹으면 차는 체력 (값과 따로) · HOMEMADE_HP: 직접 만든 것은 이만큼 더
const HOMEMADE_HP = 15;
const EXTRA_BAG = {
  melon: { name: '수박', emoji: '🍉' }, coco: { name: '코코넛', emoji: '🥥' }, mushroom: { name: '숲 버섯', emoji: '🍄' },
  berry: { name: '딸기', emoji: '🍓' }, jam: { name: '딸기 잼', emoji: '🫙' }, milk: { name: '신선한 우유', emoji: '🥛' },
  cake: { name: '딸기 케이크', emoji: '🍰' }, fluff: { name: '구름 솜', emoji: '☁️' },
  carrot: { name: '당근', emoji: '🥕' }, tomato: { name: '토마토', emoji: '🍅' }, corn: { name: '옥수수', emoji: '🌽' }, gourd: { name: '호박', emoji: '🎃' },
};
const BAG_INFO = () => ({ ...EXTRA_BAG, ...FOODS });
// 소품 (price 0 은 축제 경품이라 가게에서는 안 팔아요)
const SHOP_ITEMS = [
  ['straw', '밀짚모자', '👒', 25, 'hat'], ['ribbon', '분홍 리본', '🎀', 15, 'hat'], ['crown', '반짝 왕관', '👑', 60, 'hat'], ['flower', '꽃 머리핀', '🌼', 12, 'hat'],
  ['glasses', '동글 선글라스', '🕶️', 20, 'face'], ['balloon', '하트 풍선', '🎈', 18, 'hand'], ['parasol', '레이스 양산', '⛱️', 28, 'hand'],
  ['foxmask', '여우 가면', '🦊', 22, 'face'], ['pandamask', '판다 가면', '🐼', 22, 'face'], ['tigermask', '호랑이 가면', '🐯', 26, 'face'],
  ['bunnymask', '토끼 가면', '🐰', 22, 'face'], ['frogmask', '개구리 가면', '🐸', 22, 'face'], ['heromask', '영웅 눈가리개', '🦸', 18, 'face'], ['ghostmask', '유령 가면', '👻', 24, 'face'],
  ['hahoe', '하회탈', '🎭', 32, 'face'], ['dokkaebi', '도깨비 가면', '👹', 32, 'face'], ['masquerade', '무도회 가면', '🦋', 38, 'face'],
  ['fishbag', '금붕어 봉지', '🐠', 0, 'hand'], ['starband', '별 머리띠', '⭐', 0, 'hat'], ['catmask', '고양이 가면', '🐱', 0, 'face'], ['blossom', '벚꽃 화관', '🌸', 0, 'hat'],
  ['melonhat', '수박 모자', '🍉', 0, 'hat'], ['beret', '단풍 베레모', '🍁', 0, 'hat'], ['knithat', '방울 털모자', '🧶', 0, 'hat'], ['bffheart', '단짝 하트 스티커', '💗', 0, 'face'], ['helmet', '반짝 우주 헬멧', '🧑‍🚀', 0, 'hat'],
].map(([id, name, emoji, price, slot]) => ({ id, name, emoji, price, slot }));

/* ---------- 텃밭 작물 · 특산물 값 ---------- */
// 씨앗 값은 판 값의 절반이 넘어요. 하루에 버는 돈은 작물마다 비슷하고,
// 제철(season: 0봄 1여름 2가을 3겨울)에 심으면 수확이 두 배라서 철마다 심을 게 달라져요
const CROPS = [
  { id: 'carrot', name: '당근', emoji: '🥕', seed: 12, days: 2, sell: 20, lv: 1, color: '#ff9f43', season: 3 },
  { id: 'tomato', name: '토마토', emoji: '🍅', seed: 20, days: 3, sell: 34, lv: 2, color: '#ff4d4d', season: 0 },
  { id: 'corn', name: '옥수수', emoji: '🌽', seed: 32, days: 4, sell: 50, lv: 4, color: '#ffd23f', season: 1 },
  { id: 'gourd', name: '호박', emoji: '🎃', seed: 54, days: 5, sell: 78, lv: 6, color: '#ff8f2c', season: 2 },
];
const MARKET_PRICE = { coco: 3, mushroom: 3, berry: 3, milk: 3, jam: 11, cake: 18, fluff: 5, melon: 5, ...Object.fromEntries(CROPS.map((c) => [c.id, c.sell])) };

/* ---------- 레벨 · 오늘의 할 일 (3D 버전과 같은 목록) ---------- */
const xpNeed = (lv) => 30 + lv * 20;
const MAX_LEVEL = 100; // ⭐ 최고 레벨
const LEVEL_UNLOCKS = { 2: '🍅 토마토 씨앗', 3: '🔨 집 넓히기 1단계', 4: '🌽 옥수수 씨앗', 5: '🧑‍🍳 아르바이트 하루 3번', 6: '🔨 집 넓히기 2단계 · 🎃 호박 씨앗' };
// 오늘의 할 일: 레벨이 오를수록 목표가 많아지고 (ns: 단계별 개수), 어려운 할 일이 새로 열려요 (lv: 등장 레벨)
// 단계: Lv.1~2 · Lv.3~4 · Lv.5~7 · Lv.8~ ({n} 자리에 개수가 들어가요)
const DAILY_POOL = [
  { id: 'fish2', ev: 'fish', lv: 1, ns: [1, 2, 3, 5], text: '🎣 물고기 {n}마리 낚기', px: true },
  { id: 'bug1', ev: 'bug', lv: 1, ns: [1, 1, 2, 3], text: '🐞 곤충 {n}마리 잡기', px: true },
  { id: 'talk3', ev: 'talk', lv: 1, ns: [2, 3, 4, 5], text: '💬 친구 {n}명과 이야기하기', px: true },
  { id: 'eat2', ev: 'eat', lv: 1, ns: [1, 2, 3, 4], text: '🍢 음식 {n}번 사 먹기', px: true },
  { id: 'mini1', ev: 'mini', lv: 1, ns: [1, 1, 2, 3], text: '🎮 미니게임 {n}판 하기', px: true },
  { id: 'water1', ev: 'water', lv: 2, ns: [1, 1, 2, 3], text: '🌱 텃밭 {n}칸에 물 주기', px: true },
  { id: 'job1', ev: 'job', lv: 2, ns: [1, 1, 1, 2], text: '🧑‍🍳 아르바이트 {n}번 하기', px: true },
  { id: 'island1', ev: 'island', lv: 2, ns: [1, 1, 2, 2], text: '🚤 다른 섬에 {n}번 다녀오기', px: true },
  { id: 'gift1', ev: 'gift', lv: 3, ns: [1, 1, 2, 2], text: '🎁 친구에게 선물 {n}번 하기', px: true },
  { id: 'sell3', ev: 'sell', lv: 3, ns: [3, 3, 5, 8], text: '🧺 섬 특산물 {n}개 팔기', px: true },
  { id: 'hang1', ev: 'hangout', lv: 3, ns: [1, 1, 2, 3], text: '🏡 친구 집에서 끝까지 같이 놀기 {n}번 (동물 친구 집도 OK)', px: true },
  { id: 'craft1', ev: 'craft', lv: 4, ns: [1, 1, 2, 3], text: '🍳 재료로 직접 만들기 {n}번', px: true },
  { id: 'harvest1', ev: 'harvest', lv: 4, ns: [1, 1, 2, 3], text: '🥕 텃밭에서 {n}번 수확하기', px: true },
  { id: 'board1', ev: 'boardwin', lv: 5, ns: [1, 1, 1, 2], text: '🎲 말판 놀이에서 {n}번 이기기', px: true },
  // 🏝️ 다른 섬에서 하는 할 일 (매일 두 개 · 서로 다른 섬) — isl: 섬 이름(통통배 · 우주선으로 가요)
  { id: 'i_coco', ev: 'g_coco', lv: 1, ns: [2, 2, 3, 4], text: '🌴 야자수섬에서 코코넛 {n}개 줍기', isl: 'palm' },
  { id: 'i_mush', ev: 'g_mushroom', lv: 1, ns: [2, 2, 3, 4], text: '🍄 버섯숲섬에서 버섯 {n}개 따기', isl: 'mush' },
  { id: 'i_berry', ev: 'g_berry', lv: 1, ns: [2, 3, 4, 5], text: '🍓 딸기섬에서 딸기 {n}개 따기', isl: 'berry' },
  { id: 'i_milk', ev: 'g_milk', lv: 2, ns: [1, 1, 2, 2], text: '🐮 딸기섬에서 우유 {n}번 짜기', isl: 'berry' },
  { id: 'i_pearl', ev: 'g_pearl', lv: 2, ns: [1, 2, 2, 3], text: '🦪 바닷속 섬에서 진주 {n}개 모으기', isl: 'sea' },
  { id: 'i_weed', ev: 'g_seaweed', lv: 2, ns: [1, 2, 2, 3], text: '🌿 바닷속 섬에서 미역 {n}번 따기', isl: 'sea' },
  { id: 'i_icy', ev: 'g_icyberry', lv: 2, ns: [1, 2, 3, 4], text: '🧊 눈꽃섬에서 얼음딸기 {n}개 따기', isl: 'snow' },
  { id: 'i_shoot', ev: 'g_shoot', lv: 2, ns: [1, 2, 3, 4], text: '🎍 대나무숲섬에서 죽순 {n}개 캐기', isl: 'bamboo' },
  { id: 'i_petal', ev: 'g_petal', lv: 2, ns: [2, 3, 4, 5], text: '🌷 꽃정원섬에서 들꽃 {n}송이 따기', isl: 'garden' },
  { id: 'i_honey', ev: 'g_honey', lv: 3, ns: [1, 1, 2, 2], text: '🍯 꽃정원섬 벌집에서 꿀 {n}번 뜨기', isl: 'garden' },
  { id: 'i_candy', ev: 'g_candy', lv: 2, ns: [1, 2, 3, 4], text: '🍬 과자섬에서 알사탕 {n}개 따기', isl: 'candy' },
  { id: 'i_moon', ev: 'g_moonberry', lv: 3, ns: [1, 2, 3, 4], text: '🫐 유령섬에서 달빛 블루베리 {n}개 따기', isl: 'ghost' },
  { id: 'i_cactus', ev: 'g_cactus', lv: 3, ns: [1, 2, 3, 4], text: '🌵 오아시스섬에서 선인장 열매 {n}개 따기', isl: 'oasis' },
  { id: 'i_conch', ev: 'g_conch', lv: 3, ns: [1, 2, 3, 4], text: '🐚 등대섬에서 소라 {n}개 줍기', isl: 'light' },
  { id: 'i_fluff', ev: 'g_fluff', lv: 4, ns: [1, 1, 2, 2], text: '🐑 하늘섬에서 구름 양 털 {n}번 깎기', isl: 'sky' },
];
const DAILY_N = 5, DAILY_ISL_N = 2; // 하루 할 일 다섯 개 (그중 두 개는 다른 섬)
const DAILY_REWARD = { coins: 12, xp: 15 }, DAILY_BONUS = { coins: 20, xp: 25 }; // 예전 저장(목표 · 보상을 안 적어 둔 날)용
const dailyTier = (lv) => (lv <= 2 ? 0 : lv <= 4 ? 1 : lv <= 7 ? 2 : 3);
// 보상도 레벨에 맞춰 커져요 (경험치는 다음 레벨까지 필요한 양에 맞춰서)
const dailyReward = (lv) => ({ coins: 10 + lv * 2, xp: Math.round(xpNeed(lv) * 0.25) + 3 });
const dailyBonus = (lv) => ({ coins: 17 + lv * 3, xp: Math.round(xpNeed(lv) * 0.4) + 5 });

/* ---------- 동물 친구 다섯 ---------- */
const FRIENDS = [
  { name: '모모', intro: '장난꾸러기 고양이', look: { color: 0xffd6e6, ears: 'cat', accent: 0xff8fb1 }, home: [30, 23], fav: 'fish',
    lines: ['흥, 낯선 얼굴이네? …그래도 반가워.', '난 모모야. 생선… 아니 붕어빵 좋아해!', '우리 숨바꼭질 할래? 내가 이길걸~'] },
  { name: '콩이', intro: '먹보 곰돌이', look: { color: 0xfff1c8, ears: 'bear', accent: 0xffb070 }, home: [52, 29], fav: 'tteok',
    lines: ['어, 안녕! 혹시 먹을 거 있어? 헤헤…', '난 콩이! 매운 거 진짜 좋아해 🌶️', '먹자골목 아줌마랑 나랑 친해!'] },
  { name: '보리', intro: '수줍은 토끼', look: { color: 0xe0f0ff, ears: 'bunny', accent: 0x9fb8ff }, home: [16, 33], fav: 'cotton',
    lines: ['아, 안녕… (귀가 쫑긋)', '오늘 구름이 솜사탕 같다… 그치?', '너랑 얘기하면 덜 떨려.'] },
  { name: '솜이', intro: '새침한 흰 고양이', look: { color: 0xffffff, ears: 'cat', accent: 0xffb4c8 }, home: [44, 36], fav: 'bingsu',
    lines: ['…뭐야? 털 망가지니까 너무 가까이 오지 마.', '난 솜이. 시원한 게 좋아.', '빙수 먹을 때 팥 많이 넣는 편이야? 나도.'] },
  { name: '두부', intro: '느긋한 곰', look: { color: 0xe9ffe0, ears: 'bear', accent: 0x9fe3c8 }, home: [34, 31], fav: 'melon',
    lines: ['하암… 안녕~ 나는 두부야.', '천천히 가도 괜찮아~', '수박 먹고 낮잠 자는 게 최고지~'] },
];
const HEART_STEPS = [0, 10, 25, 45, 70, 100];
const friendLv = (name) => HEART_STEPS.filter((t) => (S.friends[name] || 0) >= t).length - 1;
const hearts = (name) => '❤️'.repeat(friendLv(name)) + '🤍'.repeat(5 - friendLv(name));

/* ---------- 내 모습 (3D 버전과 같은 목록) ---------- */
const LOOK_COLORS = [[0xfff1df, '크림'], [0xc69a6b, '코코아'], [0xffd6e2, '딸기우유'], [0xcde8ff, '하늘'], [0xd8f5e8, '민트'], [0xfff3b0, '바나나'], [0xe6dcff, '라벤더'], [0xd9d4d0, '구름 회색'], [0x8a8a92, '먹구름']];
const LOOK_EARS = [['bear', '🐻 곰'], ['cat', '🐱 고양이'], ['bunny', '🐰 토끼'], ['none', '🙂 귀 없음']];
const LOOK_FACES = [['basic', '동글 눈'], ['happy', '웃는 눈'], ['sparkle', '반짝 눈'], ['smile', '활짝 웃음'], ['cat', '고양이 입'], ['wink', '윙크'], ['shy', '부끄부끄'], ['sleepy', '졸린 눈']];
const LOOK_GLASSES = [['none', '안경 없음'], ['round', '동글 안경'], ['square', '네모 안경'], ['gold', '금테 안경'], ['half', '반달 안경'], ['heart', '하트 안경']];
const LOOK_ACCENTS = [[0xffa3b8, '분홍'], [0xffb37a, '살구'], [0xff7f7f, '빨강'], [0xc3a6ff, '보라'], [0x8fc8ff, '파랑']];
const DEFAULT_LOOK = { color: 0xfff1df, ears: 'bear', accent: 0xffa3b8, face: 'basic', glasses: 'none' };
function validLook(l) {
  const ok = (list, v) => list.some((o) => o[0] === v);
  return l && typeof l === 'object' ? {
    color: ok(LOOK_COLORS, l.color) ? l.color : DEFAULT_LOOK.color,
    ears: ok(LOOK_EARS, l.ears) ? l.ears : DEFAULT_LOOK.ears,
    accent: ok(LOOK_ACCENTS, l.accent) ? l.accent : DEFAULT_LOOK.accent,
    face: ok(LOOK_FACES, l.face) ? l.face : DEFAULT_LOOK.face,
    glasses: ok(LOOK_GLASSES, l.glasses) ? l.glasses : DEFAULT_LOOK.glasses,
  } : { ...DEFAULT_LOOK };
}
const validEq = (eq) => { const out = {}; if (eq && typeof eq === 'object') for (const s of ['hat', 'face', 'hand']) if (SHOP_ITEMS.some((i) => i.id === eq[s])) out[s] = eq[s]; return out; };
// 🛍️ 어디서 구해요? (선물 · 부탁 · 좋아하는 것 안내에 써요)  [자세히, 짧은 힌트]
const WHERE = {
  tteok: ['🍢 먹자골목 떡볶이 포장마차 (🪙8)', '🍢 먹자골목'], fish: ['🍢 먹자골목 붕어빵 포장마차 (🪙6)', '🍢 먹자골목'],
  cotton: ['🍢 먹자골목 솜사탕 포장마차 (🪙6)', '🍢 먹자골목'], bingsu: ['🍢 먹자골목 팥빙수 포장마차 (🪙10)', '🍢 먹자골목'],
  melon: ['🌻 해바라기 밭 어딘가에 하루 하나씩 숨어 있어요 (공짜!)', '🌻 해바라기 밭'],
  mochi: ['🌸 봄 · 계절 축제 부스 (광장 근처)', '🗓️ 계절 축제'], hwachae: ['🌻 여름 · 계절 축제 부스 (광장 근처)', '🗓️ 계절 축제'],
  goguma: ['🍁 가을 · 계절 축제 부스 (광장 근처)', '🗓️ 계절 축제'], cocoa: ['⛄ 겨울 · 계절 축제 부스 (광장 근처)', '🗓️ 계절 축제'],
  coconut: ['🌴 야자수섬 코코의 주스 가게 · 코코넛 바위에서 만들기', '🌴 야자수섬'], coco: ['🌴 야자수섬 야자수 아래에서 줍기', '🌴 야자수섬'],
  soup: ['🍄 버섯숲섬 부엉 할머니네 · 큰 솥에서 끓이기', '🍄 버섯숲섬'], mushroom: ['🍄 버섯숲섬에서 따기', '🍄 버섯숲섬'],
  berrymilk: ['🍓 딸기섬 딸기 아저씨 가게', '🍓 딸기섬'], tanghulu: ['🍓 딸기섬 딸기 카페', '🍓 딸기섬'], parfait: ['🍓 딸기섬 딸기 카페', '🍓 딸기섬'],
  berry: ['🍓 딸기섬 밭에서 따기', '🍓 딸기섬'], milk: ['🍓 딸기섬 젖소 음매에게서 짜기', '🍓 딸기섬'],
  jam: ['🍓 딸기섬 딸기 아저씨 가게에서 만들기 (딸기 3개)', '🍓 딸기섬'], cake: ['🍓 딸기섬 딸기 아저씨 가게에서 굽기 (딸기 · 우유 · 잼)', '🍓 딸기섬'],
  fluff: ['☁️ 하늘섬 구름 양 몽글이 털 깎기 (별빛섬 우주선으로 가요)', '☁️ 하늘섬'], cloudcandy: ['☁️ 하늘섬에서 구름 솜 2개로 만들기', '☁️ 하늘섬'],
  jelly: ['🫧 바닷속 섬 거북 할아버지 가게', '🫧 바닷속 섬'], miyeok: ['🫧 바닷속 섬 거북 할아버지 가게에서 끓이기 (미역 2개)', '🫧 바닷속 섬'],
  pearl: ['🫧 바닷속 섬 조개 열기 · 보물상자', '🫧 바닷속 섬'], seaweed: ['🫧 바닷속 섬에서 따기', '🫧 바닷속 섬'],
};
for (const c of CROPS) WHERE[c.id] = [`🌱 내 집 옆 텃밭에서 키우기 (씨앗 🪙${c.seed} · 제철 ${['봄', '여름', '가을', '겨울'][c.season]}${c.lv > 1 ? ` · Lv.${c.lv}부터` : ''})`, '🌱 텃밭'];
const whereText = (k, short = false) => (WHERE[k] ? WHERE[k][short ? 1 : 0] : '');
