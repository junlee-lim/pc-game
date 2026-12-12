/* =========================================================
   🍄 부엉 할머니네 (버섯숲섬) — 동물 친구 집과는 다른 것들을 해요
   - 🦉 할머니께 버섯 이야기 듣기 (하루에 하나씩 새 이야기)
   - 📚 책꽂이에서 버섯 책 읽기 (다 읽으면 할머니가 손수 끓인 수프를 줘요)
   - 🦎 할머니네 도마뱀 "초롱이"에게 딴 버섯 먹이 주기 (하루 한 번 친해져요)
   ========================================================= */
if (!S.owl) S.owl = save.get('owl', {}); // { story: 다음 이야기 번호, storyDay, books: { id: 1 }, booksGift, liz: 친밀도, lizDay }
const OWL_STORIES = [
  ['옛날 옛적, 이 숲엔 버섯이 딱 하나뿐이었단다 🍄', '그 버섯이 너무 외로워서 밤마다 반짝반짝 빛을 냈지.', '그 빛을 보고 친구 버섯들이 하나둘 모여들었고…', '그래서 지금도 밤이 되면 버섯들이 서로를 부르며 빛나는 거란다 ✨'],
  ['버섯은 꽃도 씨앗도 없이 자란단다. 신기하지?', '대신 "포자"라는 아주아주 작은 가루를 바람에 날려 보내.', '통통 버섯 위에 떠 있는 반짝이는 것도 바로 포자란다 🌀'],
  ['내가 젊었을 땐 말이다, 버섯 수프 대회에서 일등을 했었지 🏆', '비법이 뭐냐고? 호호… 버섯을 딸 때 "고마워" 하고 인사하는 거란다.', '그러면 수프가 훨씬 따뜻해지거든 🍲'],
  ['땅 밑에는 버섯 뿌리 같은 "균사"가 그물처럼 퍼져 있단다.', '나무들은 그 그물로 서로 물이랑 소식을 주고받는다는구나 🌳', '숲 전체가 손을 잡고 있는 셈이지. 우리 마을 친구들처럼 말이야 💕'],
  ['빨간 바탕에 하얀 점박이 버섯은 정말 예쁘지?', '하지만 예쁜 버섯일수록 먹으면 안 되는 게 많단다 ⚠️', '그래서 이 할미는 꼭 아는 버섯만 따서 쓴단다. 너도 꼭 기억하렴!'],
  ['초롱이를 처음 만난 건 비 오는 밤이었지 🌧️', '버섯 우산 밑에서 비를 피하고 있더구나. 꼬리가 반짝반짝 젖어서 말이야.', '그날부터 우리 집 식구가 되었단다. 버섯을 정말 좋아하지 🦎'],
  ['비가 온 다음 날 아침엔 버섯이 쑥쑥 자란단다 🌦️', '버섯은 물을 아주 좋아하거든. 몸의 대부분이 물이란다.', '그래서 비 온 뒤에 숲에 오면 버섯을 더 많이 볼 수 있을 거야!'],
  ['이 집 지붕이 왜 빨간 버섯 모양인지 아니? 🏠', '내 할머니의 할머니가 "숲이 우리를 지켜 주니, 우리도 숲처럼 살자" 하셨대.', '그래서 대대로 버섯 지붕 아래에서 숲을 돌보며 산단다 🍄'],
];
const OWL_BOOKS = [
  { id: 'glow', title: '📗 밤에 빛나는 버섯', pages: ['세상엔 밤에 스스로 빛을 내는 버섯이 있어요.', '초록빛, 파란빛… 반딧불이처럼 은은하게 빛나요.', '버섯숲섬의 큰 버섯들도 밤이면 반짝여요. 한번 밤에 와 보세요! 🌙'] },
  { id: 'spore', title: '📘 포자 이야기', pages: ['버섯은 씨앗 대신 포자로 퍼져요.', '버섯 갓 아래 주름 사이에서 포자가 수백만 개나 떨어져요!', '너무 작아서 눈에 안 보이지만, 바람을 타고 멀리멀리 여행해요 🌬️'] },
  { id: 'forest', title: '📙 숲을 돌보는 버섯', pages: ['버섯은 쓰러진 나무와 낙엽을 천천히 흙으로 돌려보내요.', '그 흙에서 다시 새싹이 자라요 🌱', '버섯이 없으면 숲은 낙엽으로 가득 찰 거예요. 버섯은 숲의 청소부예요!'] },
  { id: 'kinds', title: '📕 여러 가지 버섯', pages: ['동그란 버섯, 길쭉한 버섯, 나팔처럼 생긴 버섯…', '나무에 선반처럼 붙어 자라는 버섯도 있어요.', '모양도 색도 정말 다양해요. 버섯숲섬에선 몇 가지나 찾을 수 있을까요? 🔎'] },
  { id: 'safe', title: '📓 버섯 안전 수첩', pages: ['⚠️ 숲에서 처음 보는 버섯은 절대 맛보지 않아요.', '먹는 버섯과 독버섯은 아주 비슷하게 생긴 경우가 많아요.', '버섯은 꼭 잘 아는 어른과 함께, 가게에서 산 것만 먹어요! 🙅'] },
  { id: 'liz', title: '📒 초롱이 관찰 일기 (할머니 글씨)', pages: ['○월 ○일 · 초롱이가 오늘도 버섯을 세 입에 먹었다 🍄', '○월 ○일 · 햇볕 드는 돌 위에서 낮잠. 꼬리가 살랑살랑.', '○월 ○일 · 손님이 버섯을 주니까 꼬리를 흔들었다. 처음 보는 모습! 🦎💕'] },
];
const LIZ_MAX = 10; // 초롱이 친밀도
const OWL_SPOT = { x: 26 * T + 8, y: 18.7 * T }; // 버섯숲섬 할머니네 문 앞
let owlRoom = null;
// 이야기 · 책 읽기는 대화창으로 보여 줘요 (하트 없이)
function owlTalk(who, lines) { talk = { n: { name: who, talk: 0 }, lines, i: 0 }; state = 'talk'; showTalk(); }

function buildOwlRoom() {
  if (owlRoom) return owlRoom;
  const sc = buildRoom({ id: 'owlhut', roomId: 'owlhut', w: 12, d: 8, wall: '#f3e2c4', stripe: '#ead2a8', wallPat: 'dots', floor: 'wood', floorColor: '#b98a5c', accent: '#e8423a', name: '🍄 부엉 할머니네' });
  // 둥근 러그 · 작은 버섯 화분들
  const rug = roomPut(sc, art(70, 40, 35, 20, (g) => { disc('#c86a4a', 35, 20, 34, g, 0.55); disc('#e8a070', 35, 20, 28, g, 0.55); disc('#f6d0a0', 35, 20, 18, g, 0.55); }), 0, 0.6); rug.flat = true;
  for (const [x, y, c] of [[-5.3, -1.6, '#ff6f6f'], [5.3, 2.6, '#c3a6ff'], [-5.3, 2.6, '#ffb36b']]) roomPut(sc, art(14, 18, 7, 16, (g) => { shadow(g, 7, 16, 5); px('#a8744a', 3, 10, 8, 6, g); px('#f4ead8', 6, 6, 2, 5, g); disc(c, 7, 6, 6, g, 0.6); px('#ffffff', 4, 4, 2, 1, g); px('#ffffff', 9, 5, 1, 1, g); }), x, y, 1, 1);

  // 🦉 흔들의자에 앉은 할머니
  const gp = roomPos(sc, -3, -1.4);
  sc.tall.push({ x: gp.x, y: gp.y, draw: (g) => {
    const rock = Math.sin(elapsed * 1.6) * 1.2, x = q(gp.x), y = q(gp.y);
    shadow(g, x, y + 1, 10);
    px('#8a5a33', x - 9, y - 22 + rock, 18, 4, g); px('#8a5a33', x - 10, y - 22, 3, 20, g); px('#8a5a33', x + 7, y - 22, 3, 20, g); // 등받이
    drawCritter(g, x, y - 2 + rock * 0.5, { color: 0xc69a6b, ears: 'bear', accent: 0xffd6b0, face: 'happy', glasses: 'round' }, 0, 0, elapsed, {});
    px('#e8423a', x - 10, y - 4, 20, 4, g); px('#ffd6b0', x - 8, y - 3, 4, 1, g); // 무릎 담요
    g.strokeStyle = '#6b4428'; g.lineWidth = 2; g.beginPath(); g.arc(x, y + 6, 12, Math.PI * 1.15, Math.PI * 1.85, true); g.stroke(); // 흔들 다리
  } });
  for (let y = 0; y <= 1; y++) for (let x = -1; x <= 0; x++) { const tx = Math.floor(gp.x / T) + x, ty = Math.floor(gp.y / T) - y; if (sc.solid[ty]) sc.solid[ty][tx] = true; }
  sc.inter.push({ ...roomPos(sc, -3, -0.2), r: 22, label: '🦉 부엉 할머니께 이야기 듣기', action: () => openOwlMenu() });

  // 📚 책꽂이 (버섯 책)
  roomPut(sc, art(44, 48, 22, 46, (g) => {
    shadow(g, 22, 46, 18); px('#6b4428', 0, 2, 44, 44, g); px('#8a5a33', 2, 4, 40, 40, g);
    const cols = ['#5fa84a', '#3b6ad6', '#ff9f43', '#e0435a', '#8a7a6a', '#ffd34d', '#c3a6ff', '#7fd3c8'];
    for (let r = 0; r < 3; r++) { px('#5b3a20', 2, 16 + r * 13, 40, 2, g); for (let i = 0; i < 7; i++) { const h = 9 + ((i * 7 + r * 3) % 3); px(cols[(i + r * 2) % cols.length], 4 + i * 5.3, 15 + r * 13 - h, 4, h, g); } }
    disc('#ff6f6f', 36, 2, 5, g, 0.6); px('#f4ead8', 35, 2, 2, 4, g); // 위에 작은 버섯
  }), 3.4, -2.6, 3, 1);
  sc.inter.push({ ...roomPos(sc, 3.4, -1.4), r: 22, label: '📚 책꽂이에서 버섯 책 읽기', action: () => openOwlBooks() });

  // 🦎 초롱이 유리 사육장
  const lp = roomPos(sc, 3.6, 1.8);
  sc.tall.push({ x: lp.x, y: lp.y, draw: (g) => {
    const x = q(lp.x), y = q(lp.y);
    shadow(g, x, y, 18);
    px('#6b4428', x - 18, y - 4, 36, 4, g); // 받침
    px('rgba(190,230,255,.35)', x - 17, y - 26, 34, 22, g); px('#ffffff', x - 17, y - 26, 34, 1, g); px('rgba(255,255,255,.5)', x - 14, y - 23, 2, 14, g);
    px('#c8a070', x - 17, y - 8, 34, 4, g); px('#8a6a4a', x - 10, y - 11, 8, 3, g); // 모래 · 돌
    disc('#ff8f6f', x + 11, y - 12, 4, g, 0.6); px('#f4ead8', x + 10, y - 12, 2, 4, g); // 버섯 장식
    // 초롱이: 사육장 안을 왔다 갔다 (밥 먹은 날엔 꼬리를 흔들어요)
    const happy = S.owl.lizDay === S.dayCount, t = elapsed * (happy ? 1.4 : 0.6), lx = x + Math.sin(t) * 9, dir = Math.cos(t) > 0 ? 1 : -1, wag = happy ? Math.round(Math.sin(elapsed * 10)) : 0;
    const ly = y - 10;
    px('#6cc35a', lx - 5, ly - 3, 10, 3, g); px('#4f9a42', lx - 5, ly - 1, 10, 1, g); // 몸
    px('#6cc35a', lx + dir * 5, ly - 4, 3 * dir, 3, g); px('#1e2a18', lx + dir * 6.5, ly - 4, 1, 1, g); // 머리 · 눈
    px('#6cc35a', lx - dir * 5 - (dir > 0 ? 4 : 0), ly - 2 + wag, 4, 1, g); px('#6cc35a', lx - dir * 9 - (dir > 0 ? 2 : 0), ly - 1 + wag, 2, 1, g); // 꼬리
    px('#4f9a42', lx - 3, ly, 1, 2, g); px('#4f9a42', lx + 2, ly, 1, 2, g); // 다리
    if (happy) { g.globalAlpha = 0.6 + Math.sin(elapsed * 4) * 0.3; px('#ff8fb1', lx - 1, ly - 9, 2, 2, g); px('#ff8fb1', lx + 1, ly - 9, 2, 2, g); px('#ff8fb1', lx, ly - 8, 2, 2, g); g.globalAlpha = 1; }
  } });
  for (let x = -1; x <= 1; x++) { const tx = Math.floor(lp.x / T) + x, ty = Math.floor(lp.y / T); if (sc.solid[ty]) sc.solid[ty][tx] = true; }
  sc.inter.push({ ...roomPos(sc, 3.6, 2.8), r: 22, label: '🦎 초롱이에게 버섯 주기', action: () => feedLizard() });

  // 🚪 버섯숲섬으로 나가기
  sc.inter.push({ x: sc.door.x, y: sc.door.y - 6, r: 14, label: '🚪 밖으로 나가기', action: () => goScene(islandScene('mush'), OWL_SPOT.x, OWL_SPOT.y, 0) });
  owlRoom = sc;
  return sc;
}
function enterOwlHut() {
  if (riding) riding = false;
  const sc = buildOwlRoom();
  goScene(sc, sc.door.x, sc.door.y - 14, 1, () => {
    setTimeout(() => say({ get x() { return roomPos(sc, -3, -1.4).x; }, get y() { return roomPos(sc, -3, -1.4).y; } }, pick(['어서 오렴~ 따뜻한 데 앉으렴 🍄', '호호, 손님이 왔구나! 초롱아, 인사하렴 🦎', '마침 심심하던 참이었단다. 이야기 들려줄까?']), 3, '부엉 할머니'), 400);
    if (!S.owl.visited) { S.owl.visited = 1; addXP(5, '첫 방문'); persist(); toast('🍄 부엉 할머니네에 처음 놀러 왔어요! 이야기 · 버섯 책 · 초롱이 먹이 주기를 할 수 있어요', 4); }
  });
}

/* ---------- 🦉 버섯 이야기 ---------- */
function openOwlMenu() {
  sfx.ok();
  const newToday = S.owl.storyDay !== S.dayCount, n = (S.owl.story || 0) % OWL_STORIES.length;
  openMenu({
    title: '🦉 부엉 할머니',
    desc: () => `"호호, 무슨 얘기를 들려줄까?"<br>들은 이야기 ${Math.min(S.owl.story || 0, OWL_STORIES.length)}/${OWL_STORIES.length} · 새 이야기는 하루에 하나씩`,
    items: () => [
      { label: newToday ? '🍄 오늘의 새 이야기 듣기' : '🍄 오늘 들은 이야기 다시 듣기', right: newToday ? '⭐ 경험치' : '', act: () => {
        if (newToday) { S.owl.storyDay = S.dayCount; S.owl.story = (S.owl.story || 0) + 1; addXP(4, '버섯 이야기'); persist(); }
        const idx = newToday ? n : ((S.owl.story || 1) - 1) % OWL_STORIES.length;
        setTimeout(() => owlTalk('🦉 부엉 할머니', OWL_STORIES[idx]), 0); return false;
      } },
      ...(S.owl.story > 1 ? [{ label: '📜 예전에 들은 이야기', right: '다시 듣기', act: () => { setTimeout(openOwlOldStories, 0); return false; } }] : []),
      { label: '🦎 초롱이 이야기', act: () => { setTimeout(() => owlTalk('🦉 부엉 할머니', [`초롱이랑은 많이 친해졌니? (친밀도 ${lizHearts()})`, S.owl.liz >= LIZ_MAX ? '이제 초롱이가 너만 보면 꼬리를 흔드는구나. 호호, 단짝이네 💕' : '숲에서 딴 버섯을 하루에 하나씩 주면 금방 친해질 거란다 🍄']), 0); return false; } },
      { label: '그만 듣기', act: () => false },
    ],
  });
}
function openOwlOldStories() {
  const heard = Math.min(S.owl.story || 0, OWL_STORIES.length);
  openMenu({
    title: '📜 예전에 들은 이야기',
    items: () => [
      ...OWL_STORIES.slice(0, heard).map((st, i) => ({ label: `${i + 1}. ${st[0].slice(0, 16)}…`, act: () => { setTimeout(() => owlTalk('🦉 부엉 할머니', st), 0); return false; } })),
      { label: '◀ 뒤로 가기', act: () => { setTimeout(openOwlMenu, 0); return false; } },
    ],
  });
}

/* ---------- 📚 버섯 책 ---------- */
function openOwlBooks() {
  sfx.ok(); doPose('read', { lock: false, keep: () => state === 'menu' || state === 'talk' || POSE.t < 0.2 });
  if (!S.owl.books) S.owl.books = {};
  const read = () => OWL_BOOKS.filter((b) => S.owl.books[b.id]).length;
  openMenu({
    title: '📚 할머니네 책꽂이', side: true,
    desc: () => `버섯에 관한 책이 가득해요. 읽은 책 ${read()}/${OWL_BOOKS.length}${S.owl.booksGift ? ' · 🍄 버섯 박사!' : ' · 다 읽으면 할머니가 칭찬해 줄 거예요'}`,
    items: () => [
      ...OWL_BOOKS.map((b) => ({ label: b.title, right: S.owl.books[b.id] ? '✅ 읽었어요' : '새 책', act: () => {
        const first = !S.owl.books[b.id];
        if (first) { S.owl.books[b.id] = 1; addXP(5, '책 읽기'); persist(); }
        const lines = [...b.pages];
        if (first && read() === OWL_BOOKS.length && !S.owl.booksGift) {
          S.owl.booksGift = 1; const h = homemadeN('soup'); bagAdd('soup', 2); S.homemade.soup = h + 2; renderBar(); persist();
          lines.push('(책을 다 읽자 할머니가 다가오셨어요)', '"어머나, 책을 전부 읽었구나! 이제 너도 버섯 박사란다 🍄🎓"', '"상으로 이 할미가 손수 끓인 수프 두 그릇을 주마. 가방에 넣어 두렴~" 🍲🍲');
          setTimeout(() => sfx.fanfare(), 200);
        }
        setTimeout(() => owlTalk(b.title, lines), 0); return false;
      } })),
      { label: '그만 읽기', act: () => false },
    ],
  });
}

/* ---------- 🦎 초롱이 먹이 ---------- */
const lizHearts = () => { const v = S.owl.liz || 0, f = Math.ceil(v / 2); return '💚'.repeat(f) + '🤍'.repeat(LIZ_MAX / 2 - f) + ` (${v}/${LIZ_MAX})`; };
function feedLizard() {
  if (!(S.bag.mushroom > 0)) { sfx.no(); say(player, '버섯이 없네… 숲에서 따 와야겠다 🍄', 2.4); toast('🍄 버섯숲섬에서 딴 버섯을 초롱이에게 줄 수 있어요', 3); return; }
  bagAdd('mushroom', -1); renderBar();
  doPose('give', { item: '🍄', dur: 0.8, done: () => { sfx.pop(); feedLizard2(); } });
}
function feedLizard2() {
  const first = S.owl.lizDay !== S.dayCount;
  if (first) { S.owl.lizDay = S.dayCount; S.owl.liz = Math.min(LIZ_MAX, (S.owl.liz || 0) + 1); addXP(3, '초롱이 먹이'); }
  persist();
  const v = S.owl.liz || 0;
  const line = !first ? pick(['(배가 불러서 버섯을 꼭 안고 꾸벅꾸벅…) 💤', '(냠… 오늘은 이제 배불러요)'])
    : v >= LIZ_MAX ? '(초롱이가 유리에 얼굴을 대고 꼬리를 마구 흔들어요!) 🦎💕'
    : v >= 6 ? '(냠냠! 초롱이가 기분 좋게 꼬리를 살랑살랑 흔들어요) 🦎'
    : v >= 3 ? '(초롱이가 조심조심 다가와 버섯을 받아먹어요) 🍄'
    : '(초롱이가 버섯을 킁킁… 한 입 먹어 봐요) 🦎';
  owlTalk('🦎 초롱이', [line, first ? `초롱이 친밀도 ${lizHearts()}` : '초롱이는 하루에 한 번 먹이를 먹으면 친해져요']);
  if (first && v === LIZ_MAX) setTimeout(() => { sfx.fanfare(); toast('🦎 초롱이와 단짝이 되었어요! 이제 놀러 오면 꼬리를 흔들며 반겨 줘요', 4); }, 600);
}
