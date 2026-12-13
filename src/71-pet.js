/* =========================================================
   🐾 펫 친구
   - 잡화점 → 🐾 펫 친구 데려오기 (희귀 펫 🐲 아기 용 · 🦄 유니콘은 조건을 채우면 열려요)
   - 털 색 5가지 · 펫 소품(머리 · 목) · 내 방 🐾 펫 쿠션에서 쉬어요
   - 쓰다듬기 · 간식 · 🎾 공 던지기(Q) · 🎪 재주(R · 친밀도가 오르면 하나씩 배워요)
   - 🍖 배부름: 놀수록 배가 고파져요. 배고프면 느리게 따라오고 재주를 안 부려요
   - 온라인 친구에게도 보이고, 친구 펫과 마주치면 서로 반겨요
   - 🐾🐾 여러 마리: 앞장선 펫(S.petOn) 뒤로 원하는 만큼 줄줄이 데리고 다녀요 (S.petTeam)
     같이 다니는 펫은 모두 배가 고파져요 → 한 마리씩, 또는 🦴 다 같이 간식으로 챙겨 줘요
   ========================================================= */
const PET_KINDS = {
  dog: { name: '강아지', emoji: '🐶', price: 60, def: '멍멍이', ear: 'flop', tail: 'wag', say: ['멍멍! 🐾', '왈왈~!', '멍! (꼬리 살랑)'],
    colors: [['갈색', '#e2b07a', '#8a5a33', '#fff3e0'], ['하양', '#fbf8f4', '#b8b0a8', '#ffe9e0'], ['까망', '#4a3e38', '#221a16', '#a89888', '#ffd84a'], ['크림', '#f6deb0', '#b89060', '#fff8ea'], ['회색', '#b4b0ac', '#6e6a66', '#f0ece8']] },
  cat: { name: '고양이', emoji: '🐱', price: 60, def: '야옹이', ear: 'point', tail: 'up', say: ['야옹~ 🐾', '냥!', '그르릉… 😽'],
    colors: [['치즈', '#f2a65a', '#b8692a', '#fff3e0'], ['회색', '#a8b0bc', '#6a7280', '#eef2f6'], ['까망', '#3b3540', '#1e1a22', '#7a7080', '#ffd84a'], ['하양', '#fbf8f4', '#b8b0a8', '#ffe9e0'], ['고등어', '#9a8a6a', '#5a4a32', '#efe6d4']] },
  chick: { name: '병아리', emoji: '🐥', price: 40, def: '삐약이', round: 'chick', say: ['삐약삐약! 🐣', '삐약~', '삐! 삐!'],
    colors: [['노랑', '#ffd84a', '#e0a82a', '#fff2a8'], ['하양', '#ffffff', '#d0c8c0', '#ffffff'], ['분홍', '#ffc4d8', '#e090a8', '#ffe0ea'], ['하늘', '#bfe3ff', '#7aa8d0', '#eaf6ff'], ['연두', '#c8f0a0', '#88b860', '#f0ffe0']] },
  hamster: { name: '햄스터', emoji: '🐹', price: 45, def: '쪼꼬', ear: 'round', say: ['찍찍! 🌻', '(볼 빵빵) 찍~', '찍찍찍!'],
    colors: [['하양', '#f6efe6', '#b39c88', '#ffd9a0'], ['골든', '#f0b870', '#a8703a', '#ffffff'], ['회색', '#b8b0b0', '#7a7070', '#f0eaea'], ['크림', '#fbe6c4', '#c0a070', '#fff8ec'], ['까망', '#4a4040', '#221c1c', '#c8b8b0', '#ffd84a']] },
  bunny: { name: '토끼', emoji: '🐰', price: 55, def: '깡총이', ear: 'long', tail: 'puff', say: ['(코 씰룩씰룩) 🐰', '깡총깡총~', '당근 좋아요! 🥕'],
    colors: [['하양', '#ffffff', '#c8c0c0', '#ffd0dc'], ['갈색', '#c8a080', '#7a5a40', '#f6e8dc'], ['회색', '#a8a8b4', '#6a6a78', '#ececf2'], ['분홍', '#ffd6e4', '#d090a8', '#fff2f6'], ['까망', '#3e3a40', '#1e1a20', '#8a8090', '#ffd84a']] },
  fox: { name: '여우', emoji: '🦊', price: 70, def: '여울이', ear: 'bigpoint', tail: 'bush', say: ['캥! 🦊', '(꼬리 살랑살랑)', '킁킁, 뭔가 있어요!'],
    colors: [['주황', '#ff9a4a', '#c0602a', '#ffffff'], ['눈여우', '#f4f8ff', '#b8c4d8', '#ffffff'], ['은빛', '#9aa4b4', '#5a6274', '#ffffff'], ['벚꽃', '#ffb8cc', '#d07090', '#ffffff'], ['까망', '#3a3238', '#1c181c', '#ffffff', '#ffd84a']] },
  penguin: { name: '펭귄', emoji: '🐧', price: 70, def: '뒤뚱이', round: 'penguin', say: ['꾸왁! 🐧', '(뒤뚱뒤뚱)', '시원한 게 좋아요~ ❄️'],
    colors: [['까망', '#3b4250', '#1e222a', '#ffffff'], ['아기 회색', '#b8bcc4', '#7a7e88', '#ffffff'], ['파랑', '#5a8ad6', '#2f5aa0', '#ffffff'], ['분홍', '#f0a0bc', '#b05a7a', '#ffffff'], ['초록', '#5aaa7a', '#2f6a48', '#ffffff']] },
  dragon: { name: '아기 용', emoji: '🐲', price: 150, def: '용용이', ear: 'horn2', tail: 'spike', wings: true, rare: true, say: ['크앙~! (작은 불꽃) 🔥', '용용! 🐲', '(날개 파닥파닥)'],
    colors: [['초록', '#7fd36a', '#3f8a3a', '#fff2a8'], ['분홍', '#ffa8c8', '#c0607f', '#fff0d0'], ['보라', '#b89aff', '#6a4ac0', '#ffe8ff'], ['파랑', '#6ab8ff', '#2f6ab0', '#e8f6ff'], ['금빛', '#ffd060', '#c08a20', '#fff6d0']],
    lock: () => Object.values(S.miniLv || {}).some((v) => v >= 5), hint: '미니게임 하나를 Lv.5 까지 올리면 열려요' },
  unicorn: { name: '유니콘', emoji: '🦄', price: 150, def: '반짝이', ear: 'unicorn', tail: 'mane', rare: true, say: ['히힝~ ✨', '(반짝반짝) 🌈', '꿈 같은 하루예요~'],
    colors: [['하양', '#ffffff', '#c8c0d8', '#ffffff'], ['분홍', '#ffd6e6', '#d08aa8', '#fff4f8'], ['보라', '#e2d6ff', '#9a86d0', '#f8f4ff'], ['하늘', '#d6ecff', '#8aaad0', '#f4faff'], ['민트', '#d0f6e6', '#80c0a0', '#f4fff9']],
    lock: () => Object.values(S.pets || {}).some((p) => p.love >= 100), hint: '펫 한 마리와 친밀도 💗100 이 되면 열려요' },
};
const PET_COLOR_N = 5; // 펫마다 털 색 5가지
const RAINBOW = ['#ff8fb1', '#ffd166', '#9fe3c8', '#9fd6ff', '#c3a6ff'];
// 펫 소품: 머리(h) · 목(nk) 한 개씩
const PET_ITEMS = {
  pribbon: { name: '분홍 리본', emoji: '🎀', price: 10, slot: 'h' }, pflower: { name: '꽃 화관', emoji: '🌼', price: 12, slot: 'h' },
  phat: { name: '꼬마 중절모', emoji: '🎩', price: 15, slot: 'h' }, pcrown: { name: '꼬마 왕관', emoji: '👑', price: 30, slot: 'h' },
  pbell: { name: '방울 목걸이', emoji: '🔔', price: 12, slot: 'nk' }, pscarf: { name: '빨간 스카프', emoji: '🧣', price: 14, slot: 'nk' },
  pbowtie: { name: '나비넥타이', emoji: '🎗️', price: 15, slot: 'nk' }, pheart: { name: '하트 목걸이', emoji: '💖', price: 18, slot: 'nk' },
};
const TRICKS = [
  { id: 'sit', name: '🪑 앉아', love: 0, dur: 1.6, line: '(얌전히 앉아요)' },
  { id: 'paw', name: '🤝 손!', love: 25, dur: 1.6, line: '(앞발을 척!)' },
  { id: 'spin', name: '🌀 빙글빙글', love: 50, dur: 1.2, line: '빙그르르~' },
  { id: 'jump', name: '🦘 높이 점프', love: 75, dur: 1.0, line: '폴짝!' },
  { id: 'dance', name: '💃 춤추기', love: 100, dur: 2.4, line: '♪ 랄라 랄라~' },
];
const PET_TREAT = 3; // 간식 값 🪙
S.pets = save.get('pets', {}); // { dog: { n, love, hunger, c, h, nk, …Day } }
S.petOn = save.get('petOn', null); // 지금 데리고 다니는 펫
S.petItems = save.get('petItems', []); // 산 펫 소품 (모든 펫이 같이 써요)
for (const [k, p] of Object.entries(S.pets)) { if (!PET_KINDS[k]) delete S.pets[k]; else { p.hunger = clamp(p.hunger ?? 80, 0, 100); p.c = clamp(p.c | 0, 0, PET_COLOR_N - 1); p.love = clamp(p.love | 0, 0, 100); } }
S.petTeam = save.get('petTeam', []); // 🐾🐾 앞장선 펫 뒤로 같이 따라다니는 펫들 (순서대로 줄줄이)
// 같이 다니는 펫 목록 정리: 없는 펫 · 앞장선 펫 · 겹친 것은 빼고, 앞장선 펫이 없으면 첫 번째가 앞장서요
function cleanTeam() {
  S.petTeam = [...new Set(Array.isArray(S.petTeam) ? S.petTeam : [])].filter((k) => S.pets[k] && k !== S.petOn);
  if (!(S.petOn && S.pets[S.petOn]) && S.petTeam.length) S.petOn = S.petTeam.shift();
}
cleanTeam();
const TEAM_B = {}, TEAM_SPK = {};
const teamBody = (k) => TEAM_B[k] || (TEAM_B[k] = newPetBody(player.x, player.y));
const teamPets = () => S.petTeam.filter((k) => S.pets[k]).map((k) => [k, S.pets[k], teamBody(k)]);
const outPets = () => (myPet() ? [[S.petOn, myPet(), PET], ...teamPets()] : []); // 지금 같이 다니는 펫 전부 (앞장선 펫부터)
const petBodyOf = (k) => (k === S.petOn ? PET : teamBody(k));
// 같이 다니는 펫의 말풍선 자리
const teamSpeaker = (k) => TEAM_SPK[k] || (TEAM_SPK[k] = { get x() { return teamBody(k).x; }, get y() { return teamBody(k).y + 26; }, get hidden() { return !S.petTeam.includes(k) || teamBody(k).sc !== SC; } });
function sayAs(k, text, dur = 2) { const p = S.pets[k]; if (!p) return; if (k === S.petOn) petSay(text, dur); else say(teamSpeaker(k), text, dur, escHtml(p.n)); }
// 놀수록(같이 다닐수록) 배가 고파져요
function petHungerTick(k, p, dt) {
  if ((p.hungerT = (p.hungerT || 0) + dt) <= 25) return;
  p.hungerT = 0; p.hunger = Math.max(0, p.hunger - 1);
  if (p.hunger === 24 || p.hunger === 0) sayAs(k, p.hunger ? '배고파요… 🍖' : '(배가 너무 고파서 힘이 없어요…) 🥺', 2.6);
}
const isTouch = () => document.body.classList.contains('touch');
const myPet = () => (S.petOn && S.pets[S.petOn] ? S.pets[S.petOn] : null);
const petLoveTxt = (v) => '💗'.repeat(Math.floor(v / 20)) + '🤍'.repeat(5 - Math.floor(v / 20));
const petBar = (v) => '▮'.repeat(Math.ceil(v / 20)) + '▯'.repeat(5 - Math.ceil(v / 20));
const cleanPetName = (s, k) => String(s || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 8) || PET_KINDS[k].def;
const petLook = (k, p) => ({ k, c: p.c | 0, h: p.h || '', nk: p.nk || '' }); // 그림 · 온라인에 쓰는 모습
const fresh = (p, key) => p[key] !== S.dayCount; // 오늘 처음이에요?
function addLove(p, n, why) {
  const before = p.love; p.love = clamp(p.love + n, 0, 100);
  for (const t of TRICKS) if (before < t.love && p.love >= t.love) setTimeout(() => { sfx.fanfare(); toast(`🎪 ${escHtml(p.n)}이(가) 새 재주 「${t.name}」를 배웠어요! (Esc → 🐾 내 펫 → 재주 부리기)`, 4); }, 700);
  if (before < 100 && p.love >= 100) setTimeout(() => toast(`💗 ${escHtml(p.n)}와(과) 최고의 단짝이 되었어요! 🦄 펫 가게에 유니콘이 나타났대요…!`, 4.5), 1800);
  if (why) addXP(2, why);
  persist();
}

/* ---------- 움직임 (내 펫 · 친구 펫 공용) ---------- */
const newPetBody = (x, y) => ({ x, y, dir: 0, step: 0, st: 0, hop: 0, sc: null, idle: 0, pose: '', trick: null, heart: 0 });
const PET = newPetBody(0, 0);
let BALL = null; // 🎾 던진 공 { sx, sy, ex, ey, t, phase }
function stepToward(b, tx, ty, dt, cap) {
  const d = Math.hypot(tx - b.x, ty - b.y);
  if (d < 2) { b.step = 0; return d; }
  const sp = Math.min(d * 4, cap) * dt, mx = (tx - b.x) / d, my = (ty - b.y) / d;
  b.x += mx * Math.min(sp, d); b.y += my * Math.min(sp, d);
  b.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 2 : 3) : my < 0 ? 1 : 0;
  b.st += sp / 5; b.step = Math.floor(b.st) % 4; b.idle = 0; b.pose = '';
  return d;
}
// still: 주인이 멈춰 있어요 → 펫이 자리를 잡고 주인을 바라봐요 (주인이 돌아서면 서로 마주 봐요)
function followOwner(b, ox, oy, odir, sc, dt, cap, still = false) {
  const [vx, vy] = [[0, 1], [0, -1], [-1, 0], [1, 0]][odir] || [0, 1];
  const tx = ox - vx * 16 + (vy ? 10 : 0), ty = oy - vy * 12 + 1; // 주인 뒤 살짝 옆
  if (b.sc !== sc || Math.hypot(tx - b.x, ty - b.y) > 220) { Object.assign(b, { x: tx, y: ty, sc, dir: odir, pose: '', trick: null, anchor: null }); return; } // 장면이 바뀌면 바로 옆으로
  // 주인이 멈춘 자리(anchor)에서 거의 안 움직였으면 (제자리에서 돌아보기만 하면) 펫도 그 자리에서 주인을 바라봐요
  if (b.anchor && Math.hypot(ox - b.anchor[0], oy - b.anchor[1]) < 20) { b.step = 0; b.dir = dirOf(ox - b.x, oy - b.y); b.idle += dt; if (b.idle > 6) b.pose = 'sit'; return; }
  b.anchor = null;
  const arrived = Math.hypot(tx - b.x, ty - b.y) <= 6;
  if (arrived && still) b.anchor = [ox, oy]; // 주인 뒤에 도착했고 주인이 멈춰 있으면 자리 잡기
  if (!arrived) stepToward(b, tx, ty, dt, cap);
  else { b.step = 0; b.idle += dt; if (b.idle > 6) b.pose = 'sit'; } // 가만히 있으면 앉아서 기다려요
}
const petCap = (p) => (p.hunger <= 0 ? 55 : p.hunger < 25 ? 80 : riding || player.running ? 210 : 130);
let petStill = 0, petChat = 20;
function updatePets(dt) {
  const p = myPet();
  if (p && state !== 'title') {
    const b = PET;
    b.hop = Math.max(0, b.hop - dt); b.heart = Math.max(0, b.heart - dt);
    petHungerTick(S.petOn, p, dt);
    petStill = player.moving ? 0 : petStill + dt;
    if (b.sc !== SC) { BALL = null; b.trick = null; }
    if (b.trick && b.sc === SC) { b.trick.t += dt; b.step = 0; if (b.trick.t > b.trick.dur) b.trick = null; }
    else if (BALL && b.sc === SC) updateFetch(p, b, dt);
    else if (state === 'sleep' && SC.bed && b.sc === SC) { if (stepToward(b, SC.bed.x + 18, SC.bed.y + 10, dt, 100) < 3) b.pose = 'sleep'; } // 주인이 자면 침대 옆에서 같이 자요
    else if (SC.petBed && petStill > 4 && state === 'play' && b.sc === SC) { // 쿠션에서 쉬어요
      if (stepToward(b, SC.petBed.x, SC.petBed.y, dt, 90) < 3) { b.pose = 'sleep'; if (fresh(p, 'restDay')) { p.restDay = S.dayCount; addLove(p, 2); petSay('(쿠션에서 꾸벅꾸벅) 💤', 2.4); } }
    } else followOwner(b, player.x, player.y, player.dir, SC, dt, petCap(p), !player.moving);
    greetPets(p);
    // 🐾🐾 같이 다니는 펫: 앞 펫 뒤를 줄줄이 (앞장선 펫이 공놀이 · 재주 중이면 주인을 따라와요)
    let lead = PET.sc === SC && !BALL && !PET.trick && PET.pose !== 'sleep' ? PET : null, i = 0;
    for (const [k, q, tb] of teamPets()) {
      tb.hop = Math.max(0, tb.hop - dt); tb.heart = Math.max(0, tb.heart - dt);
      petHungerTick(k, q, dt);
      i++;
      if (state === 'sleep' && SC.bed && tb.sc === SC) { if (stepToward(tb, SC.bed.x + 18 + (i % 3) * 10, SC.bed.y + 10 + Math.floor(i / 3) * 10, dt, 100) < 3) tb.pose = 'sleep'; continue; }
      if (lead) followOwner(tb, lead.x, lead.y, lead.dir, SC, dt, petCap(q), !player.moving);
      else followOwner(tb, player.x, player.y, player.dir, SC, dt, petCap(q), !player.moving);
      lead = tb;
    }
  }
  for (const q of ON.peers.values()) {
    if (!q.pet || !peerVisible(q)) continue;
    if (!q.petB) q.petB = newPetBody(q.x, q.y);
    const b = q.petB; b.hop = Math.max(0, b.hop - dt); b.heart = Math.max(0, b.heart - dt);
    if (q.act === 'sleep' && b.sc === SC) { b.pose = 'sleep'; continue; }
    followOwner(b, q.x, q.y, q.dir || 0, SC, dt, q.run || q.bike ? 210 : 130, !q.mv);
    // 친구가 같이 데리고 다니는 펫들도 줄줄이
    if (!q.teamB) q.teamB = [];
    let lb = b;
    (q.team || []).forEach((pd, j) => {
      const tb = q.teamB[j] || (q.teamB[j] = newPetBody(q.x, q.y));
      tb.hop = Math.max(0, tb.hop - dt); tb.heart = Math.max(0, tb.heart - dt);
      if (q.act === 'sleep' && tb.sc === SC) tb.pose = 'sleep'; else followOwner(tb, lb.x, lb.y, lb.dir, SC, dt, q.run || q.bike ? 210 : 130, !q.mv);
      lb = tb;
    });
  }
}
// 🤝 친구 펫과 마주치면 서로 반겨요 (각자 화면에서 그려요)
function greetPets(p) {
  for (const q of ON.peers.values()) {
    const b = q.petB; if (!q.pet || !b || b.sc !== SC || !peerVisible(q) || PET.sc !== SC) continue;
    if (Math.hypot(b.x - PET.x, b.y - PET.y) > 56 || elapsed - (q.greetT ?? -99) < 25) continue;
    q.greetT = elapsed; PET.heart = b.heart = 1.6; PET.hop = b.hop = 0.35; sfx.pop();
    petSay(`킁킁~ ${escHtml(q.pet.n || '친구')} 안녕! 💕`, 2.4);
    if (fresh(p, 'greetDay')) { p.greetDay = S.dayCount; addLove(p, 2, '펫 친구 만나기'); }
  }
}
// 🎾 공 던지기
function throwBall() {
  const p = myPet();
  if (!p) { toast('🐾 함께 다니는 펫이 없어요'); return; }
  if (state !== 'play' || BALL || PET.sc !== SC) return;
  if (p.hunger < 25) { sfx.no(); petSay('배고파서 못 뛰겠어요… 🍖', 2.4); return; }
  const [vx, vy] = [[0, 1], [0, -1], [-1, 0], [1, 0]][player.dir] || [0, 1];
  let ex = player.x, ey = player.y;
  for (let i = 0; i < 18; i++) { const nx = ex + vx * 5, ny = ey + vy * 5; if (!free(nx, ny)) break; ex = nx; ey = ny; } // 벽 앞에서 멈춰요
  if (Math.hypot(ex - player.x, ey - player.y) < 20) { sfx.no(); toast('🎾 앞이 막혀서 던질 수 없어요. 넓은 쪽을 보고 던져요'); return; }
  BALL = { sx: player.x, sy: player.y - 10, ex, ey, t: 0, phase: 'fly' };
  PET.trick = null; sfx.pop(); say(player, pick(['물어 와~! 🎾', '간다~ 잡아 봐! 🎾', '받아라~! 🎾']), 1.6);
}
function updateFetch(p, b, dt) {
  const B = BALL;
  if (B.phase === 'fly') { B.t += dt; if (B.t >= 0.55) { B.phase = 'ground'; sfx.pop(); } }
  if (B.phase !== 'carry') { if (stepToward(b, B.ex, B.ey, dt, 170) < 5 && B.phase === 'ground') { B.phase = 'carry'; b.hop = 0.35; } return; }
  if (stepToward(b, player.x + 10, player.y + 2, dt, 150) < 14 || Math.hypot(b.x - player.x, b.y - player.y) > 240) {
    BALL = null; b.dir = 0; b.heart = 1.2; p.hunger = Math.max(0, p.hunger - 3);
    p.playN = p.playDay === S.dayCount ? (p.playN || 0) + 1 : 1; p.playDay = S.dayCount;
    if (p.playN <= 3) addLove(p, 3, '펫이랑 공놀이'); else persist();
    sfx.ding(); petSay(pick(['물어 왔어요! 또 던져 줘요~ 🎾', '헥헥, 재밌어요! 💗', '한 번 더! 한 번 더!']), 2);
  }
}
function ballPos() {
  const B = BALL; if (!B) return null;
  if (B.phase === 'fly') { const k = Math.min(1, B.t / 0.55); return { x: B.sx + (B.ex - B.sx) * k, y: B.sy + 10 + (B.ey - B.sy - 10) * k, z: 10 * (1 - k) + Math.sin(k * Math.PI) * 22 }; }
  if (B.phase === 'ground') return { x: B.ex, y: B.ey, z: 0 };
  const s = PET.dir === 2 ? -1 : PET.dir === 3 ? 1 : 0;
  return { x: PET.x + s * 6, y: PET.y, z: 7, held: true };
}
// 🎪 재주
function doTrick(id) {
  const p = myPet(), t = TRICKS.find((x) => x.id === id);
  if (!p || !t || PET.sc !== SC) return;
  if (p.love < t.love) { sfx.no(); toast(`💗 친밀도 ${t.love} 이 되면 배워요 (지금 ${p.love})`); return; }
  if (p.hunger < 20) { sfx.no(); petSay('배고파서 힘이 없어요… 🍖', 2.4); return; }
  BALL = null; PET.trick = { id, t: 0, dur: t.dur }; PET.pose = '';
  petSay(t.line, 1.8); sfx.select();
  if (fresh(p, 'trickDay')) { p.trickDay = S.dayCount; addLove(p, 2, '펫 재주 보기'); }
}
// 가끔 혼잣말 · 뛰어올라요
function petIdle(dt) {
  const p = myPet(); if (!p || state !== 'play' || PET.trick || BALL) return;
  if ((petChat -= dt) > 0) return;
  petChat = rr(35, 70);
  const h = S.clock / 60, night = h >= 21 || h < 5;
  const [k, q, b] = pick(outPets()); b.hop = 0.35; // 같이 다니는 펫 중 한 마리가 말해요
  sayAs(k, q.hunger < 25 ? '배고파요… 🍖' : night ? '(하품) 졸려요… 💤' : pick(PET_KINDS[k].say) + (q.love >= 60 ? ' 💗' : ''));
}
// 펫이 하는 말 (말풍선 자리는 펫 머리 위)
const petSpeaker = { get x() { return PET.x; }, get y() { return PET.y + 26; }, get hidden() { return !myPet() || PET.sc !== SC; } };
// 📊 시계 판에 펫 상태를 실시간으로 (이름 · 친밀도 · 배부름 · 지금 하는 일)
function petHudKey() { const p = myPet(); return p ? [S.petOn, p.n, p.c, p.love, p.hunger, PET.pose, PET.trick ? PET.trick.id : '', BALL ? 1 : 0, PET.sc === SC ? 1 : 0, ...teamPets().map(([k, q]) => k + q.hunger)].join(',') : ''; }
function petHud(touch) {
  const p = myPet(); if (!p) return '';
  const K = PET_KINDS[S.petOn], hungry = p.hunger < 25;
  const doing = PET.trick ? '🎪' : BALL ? '🎾' : PET.pose === 'sleep' ? '💤' : hungry ? '배고파요!' : PET.pose === 'sit' ? '기다려요' : '';
  const team = teamPets().map(([k, q]) => ` ${PET_KINDS[k].emoji}🍖<b class="${q.hunger < 25 ? 'low' : ''}">${q.hunger}</b>`).join(''); // 같이 다니는 펫들 배부름
  if (touch) return `<span class="pethud">${K.emoji}💗${p.love} 🍖<b class="${hungry ? 'low' : ''}">${p.hunger}</b>${team}</span>`;
  return `<br><span class="pethud">${K.emoji} ${escHtml(p.n)} 💗${p.love} 🍖<b class="${hungry ? 'low' : ''}">${p.hunger}</b>${doing ? ` <small>${doing}</small>` : ''}${team}</span>`;
}
function petSay(text, dur = 2) { const p = myPet(); if (p) say(petSpeaker, text, dur, escHtml(p.n)); }
keyHooks.push((code) => { if (code === 'KeyQ' && state === 'play' && myPet()) { throwBall(); return true; } return false; });
// 🎪 R: 배운 재주를 차례대로 부려요 (앉아 → 손! → 빙글빙글 …)
let trickNext = 0;
function quickTrick() {
  const p = myPet();
  if (!p) { toast('🐾 함께 다니는 펫이 없어요'); return; }
  if (PET.sc !== SC || PET.trick) return;
  const learned = TRICKS.filter((t) => p.love >= t.love);
  doTrick(learned[trickNext++ % learned.length].id);
}
keyHooks.push((code) => { if (code === 'KeyR' && state === 'play' && myPet()) { quickTrick(); return true; } return false; });

/* ---------- 그림 ---------- */
// pd: { k, c, h, nk } · b: 움직임 (dir · step · hop · pose · trick · heart)
function drawPet(g, x, y, pd, b, t) {
  const K = PET_KINDS[pd.k]; if (!K) return;
  const [, body, dark, belly, eye = '#2b1a12'] = K.colors[pd.c | 0] || K.colors[0];
  let dir = b.dir, step = b.step, lift = 0, pose = b.pose || '';
  const tr = b.trick;
  if (tr) {
    const k = tr.t; step = 0;
    if (tr.id === 'sit' || tr.id === 'paw') { pose = 'sit'; dir = 0; }
    if (tr.id === 'spin') dir = [0, 3, 1, 2][Math.floor(k * 10) % 4];
    if (tr.id === 'jump') { lift = Math.sin(Math.min(1, k / 0.8) * Math.PI) * 16; dir = [0, 3, 1, 2][Math.floor(k * 9) % 4]; }
    if (tr.id === 'dance') { dir = Math.floor(k * 4) % 2 ? 2 : 3; lift = Math.abs(Math.sin(k * 8)) * 3; step = Math.floor(k * 8) % 4; }
  }
  if (b.hop > 0) lift += Math.sin(Math.min(1, b.hop / 0.35) * Math.PI) * 6;
  shadow(g, x, y, 4);
  y -= lift;
  const s = dir === 2 ? -1 : dir === 3 ? 1 : 0, bob = step % 2 ? -1 : 0, sit = pose === 'sit';
  const wag = Math.sin(t * (step ? 14 : 6) + x) > 0 ? 1 : 0;
  let hx, hy, top, neck; // 소품 자리

  if (pose === 'sleep') { // 엎드려 쿨쿨
    disc(dark, x, y - 3, 6.5, g, 0.55); disc(body, x, y - 3, 5.5, g, 0.5);
    hx = x + 4; hy = y - 5;
    if (K.round) hx = x;
    else { disc(dark, hx, hy, 4, g, 0.85); disc(body, hx, hy, 3.2, g, 0.8); }
    if (K.ear === 'long') px(dark, hx - 3, hy - 3, 5, 2, g);
    px(K.round === 'penguin' ? '#2b1a12' : eye, hx - 2, hy, 2, 1, g); px(K.round === 'penguin' ? '#2b1a12' : eye, hx + 1, hy, 2, 1, g);
    drawPetAcc(g, hx, hy - 4, hy + 3, pd, 0, 0);
    const z = (t * 0.6 + x * 0.01) % 1; g.globalAlpha = 1 - z; g.fillStyle = '#5b6bb0'; g.font = '6px Galmuri11, monospace'; g.textAlign = 'left'; g.fillText('z', hx + 4 + z * 3, hy - 4 - z * 8); g.globalAlpha = 1;
    return;
  }
  if (K.round === 'chick') {
    px('#ff9f43', x - 2, y - 2 + (step === 1 ? -1 : 0), 1, 2, g); px('#ff9f43', x + 1, y - 2 + (step === 3 ? -1 : 0), 1, 2, g);
    hx = x + s; hy = y - 8 + bob + (sit ? 1 : 0);
    disc(dark, hx, hy, 4.5, g); disc(body, hx, hy, 3.6, g);
    px(dark, hx - 1, hy - 5, 2, 1, g);
    if (dir === 0) { px(eye, x - 2, hy - 1, 1, 2, g); px(eye, x + 2, hy - 1, 1, 2, g); px('#ff9f43', x, hy + 1, 1, 1, g); px('#ff9fb0', x - 3, hy + 1, 1, 1, g); px('#ff9fb0', x + 3, hy + 1, 1, 1, g); }
    else if (s) { px(eye, x + s * 2, hy - 1, 1, 2, g); px('#ff9f43', x + s * 4 + (s < 0 ? -1 : 0), hy, 2, 1, g); }
    px(dark, x - s * 3 - 1, y - 6 + bob - wag, 2, 2, g);
    top = hy - 4; neck = hy + 3;
  } else if (K.round === 'penguin') {
    px('#ff9f43', x - 3, y - 1 + (step === 1 ? -1 : 0), 2, 1, g); px('#ff9f43', x + 1, y - 1 + (step === 3 ? -1 : 0), 2, 1, g);
    const cy = y - 7 + bob + (sit ? 1 : 0);
    disc(dark, x, cy, 5.5, g, 1.25); disc(body, x, cy, 4.6, g, 1.2);
    if (dir !== 1) disc(belly, x + s * 2, cy + 1, 3.2, g, 1.15);
    px(dark, x - 6 - (step % 2), cy - 1, 2, 4, g); px(dark, x + 4 + (step % 2), cy - 1, 2, 4, g); // 날개
    hx = x; hy = cy - 3;
    if (dir === 0) { px('#2b1a12', x - 2, hy - 1, 1, 2, g); px('#2b1a12', x + 2, hy - 1, 1, 2, g); px('#ff9f43', x - 1, hy + 1, 2, 1, g); px('#ff9fb0', x - 4, hy + 1, 1, 1, g); px('#ff9fb0', x + 3, hy + 1, 1, 1, g); }
    else if (s) { px('#2b1a12', x + s * 2, hy - 1, 1, 2, g); px('#ff9f43', x + s * 5 + (s < 0 ? -1 : 0), hy, 2, 1, g); }
    top = hy - 5; neck = hy + 3;
  } else {
    // 다리
    if (sit) { px(dark, x - 3, y - 2, 2, 1, g); px(dark, x + 1, y - 2, 2, 1, g); }
    else { px(dark, x - 4, y - 2 + (step === 1 ? -1 : 0), 2, 2, g); px(dark, x + 2, y - 2 + (step === 3 ? -1 : 0), 2, 2, g); }
    const by = y - 5 + bob + (sit ? 1 : 0);
    // 날개 · 꼬리 (몸 뒤)
    if (K.wings) { const f = Math.sin(t * 8) > 0 ? 1 : 0; px(dark, x - 8, by - 5 - f, 3, 3, g); px(dark, x + 5, by - 5 - f, 3, 3, g); px(belly, x - 7, by - 4 - f, 1, 1, g); px(belly, x + 6, by - 4 - f, 1, 1, g); }
    if (dir !== 0) {
      const tx = x - s * 6 - (s ? 0 : 1);
      if (K.tail === 'wag') px(dark, tx + (s ? 0 : wag), by - 2 - wag, 2, 2, g);
      if (K.tail === 'up') { px(dark, tx, by - 5, 2, 6, g); px(dark, tx - s + wag * s, by - 7, 2, 2, g); }
      if (K.tail === 'bush') { const bx = s ? x - s * 5 - (s > 0 ? 3 : 0) : x - 2; px(dark, bx, by - 5 - wag, 4, 5, g); px(body, bx + 1, by - 4 - wag, 2, 3, g); px('#ffffff', s ? (s < 0 ? bx + 2 : bx) : bx + 1, by - 7 - wag, 2, 2, g); }
      if (K.tail === 'puff') disc('#ffffff', x - s * 5, by + 1, 1.8, g);
      if (K.tail === 'spike') { px(dark, tx - (s < 0 ? 0 : 1), by, 3, 2, g); px(dark, tx - s * 2, by - 2, 2, 2, g); px(belly, tx - s * 3, by - 3, 1, 1, g); }
      if (K.tail === 'mane') for (let i = 0; i < 3; i++) px(RAINBOW[(i + wag) % 5], x - s * (4 + i) - (s > 0 ? 1 : s ? 0 : 1), by - 4 + i * 2, 2, 2, g);
    }
    disc(dark, x - s, by, 5, g, 0.8); disc(body, x - s, by, 4, g, 0.75);
    if (dir === 0) disc(belly, x, by + 1, 2.5, g, 0.8);
    // 머리
    hx = x + s * 3; hy = y - 11 + bob + (sit ? 1 : 0);
    if (K.ear === 'point' || K.ear === 'unicorn') for (const e of [-1, 1]) { px(dark, hx + e * 3 - 1, hy - 5, 2, 3, g); px(dark, hx + e * 3 - (e < 0 ? 1 : 0), hy - 6, 1, 1, g); }
    if (K.ear === 'bigpoint') for (const e of [-1, 1]) { px(dark, hx + e * 3 - 1, hy - 7, 3, 4, g); px(dark, hx + e * 3, hy - 8, 1, 1, g); if (dir !== 1) px('#ffffff', hx + e * 3, hy - 5, 1, 2, g); }
    if (K.ear === 'round') for (const e of [-1, 1]) { disc(dark, hx + e * 3, hy - 4.5, 2.2, g); disc('#ffb4c8', hx + e * 3, hy - 4.5, 1.1, g); }
    if (K.ear === 'long') for (const e of [-1, 1]) { const w = wag && step ? 1 : 0; px(dark, hx + e * 2 - (e < 0 ? 1 : 0), hy - 11 + w, 2, 8, g); px(body, hx + e * 2 - (e < 0 ? 1 : 0), hy - 10 + w, 1, 6, g); if (dir !== 1) px('#ffb4c8', hx + e * 2, hy - 9 + w, 1, 4, g); }
    disc(dark, hx, hy, 4.5, g, 0.9); disc(body, hx, hy, 3.6, g, 0.85);
    if (K.ear === 'flop') for (const e of [-1, 1]) if (!s || e === -s) px(dark, hx + e * 4 - (e < 0 ? 1 : 0), hy - 3, 2, 4, g);
    if (K.ear === 'horn2') for (const e of [-1, 1]) { px('#fff2a8', hx + e * 2 - (e < 0 ? 1 : 0), hy - 6, 1, 3, g); px('#e8c060', hx + e * 2 - (e < 0 ? 1 : 0), hy - 4, 1, 1, g); }
    if (K.ear === 'unicorn') { px('#ffd84a', hx - (s < 0 ? 1 : 0) + s, hy - 8, 1, 4, g); px('#fff3b0', hx + s, hy - 9, 1, 1, g); for (let i = 0; i < 3; i++) px(RAINBOW[i], hx - s * 3 - 2 + i * (s ? 0 : 2), hy - 4 + (s ? i * 2 : 0), 2, 2, g); }
    if (pd.k === 'cat' && dir !== 1) { px(dark, hx - 1, hy - 3, 1, 1, g); px(dark, hx + 1, hy - 3, 1, 1, g); }
    if (dir === 0) {
      const blink = Math.sin(t * 1.7 + x) > 0.98;
      px(eye, hx - 2, hy - (blink ? 0 : 1), 1, blink ? 1 : 2, g); px(eye, hx + 2, hy - (blink ? 0 : 1), 1, blink ? 1 : 2, g);
      if (pd.k === 'dog') { px(belly, hx - 1, hy + 1, 3, 2, g); px('#2b1a12', hx, hy + 1, 1, 1, g); }
      else if (pd.k === 'fox') { px('#ffffff', hx - 2, hy + 1, 5, 2, g); px('#2b1a12', hx, hy + 1, 1, 1, g); }
      else px(['hamster', 'bunny', 'unicorn'].includes(pd.k) ? '#ff9fb0' : '#2b1a12', hx, hy + 1, 1, 1, g);
      if (['hamster', 'bunny', 'unicorn', 'dragon'].includes(pd.k)) { px('#ffc0c8', hx - 4, hy + 1, 1, 1, g); px('#ffc0c8', hx + 4, hy + 1, 1, 1, g); }
    } else if (s) { px(eye, hx + s * 2, hy - 1, 1, 2, g); px('#2b1a12', hx + s * 4, hy + 1, 1, 1, g); }
    top = hy - 4; neck = hy + 3;
    if (tr && tr.id === 'paw') { px(dark, x + 3, hy + 2, 3, 2, g); px(body, x + 4, hy + 2, 2, 1, g); } // 손!
  }
  drawPetAcc(g, hx, top, neck, pd, s, dir);
  if (tr && tr.id === 'dance') { g.fillStyle = '#7a5ad6'; g.font = '7px Galmuri11, monospace'; g.textAlign = 'center'; g.fillText('♪', x + Math.sin(tr.t * 5) * 8, top - 4 - (tr.t * 6) % 6); }
  if (b.heart > 0) { const hy2 = top - 5 - (1.6 - b.heart) * 5; g.globalAlpha = Math.min(1, b.heart * 2); px('#ff6b9a', hx - 2, hy2, 2, 2, g); px('#ff6b9a', hx + 1, hy2, 2, 2, g); px('#ff6b9a', hx - 1, hy2 + 2, 3, 1, g); px('#ff6b9a', hx, hy2 + 3, 1, 1, g); g.globalAlpha = 1; }
}
function drawPetAcc(g, hx, top, neck, pd, s, dir) {
  const h = pd.h, nk = pd.nk;
  if (nk) {
    if (dir === 1) px(nk === 'pscarf' ? '#e0435a' : nk === 'pbowtie' ? '#3b6ad6' : nk === 'pheart' ? '#ffffff' : '#e0435a', hx - 3, neck, 6, 1, g);
    else if (nk === 'pbell') { px('#e0435a', hx - 3, neck, 6, 1, g); px('#ffd84a', hx - 1 + s, neck + 1, 2, 2, g); }
    else if (nk === 'pscarf') { px('#e0435a', hx - 3, neck, 6, 2, g); px('#c0303f', hx + (s ? -s * 3 : 1), neck + 1, 2, 3, g); }
    else if (nk === 'pbowtie') { px('#3b6ad6', hx - 3 + s, neck, 2, 2, g); px('#3b6ad6', hx + 1 + s, neck, 2, 2, g); px('#2f4fa0', hx - 1 + s, neck, 2, 2, g); }
    else if (nk === 'pheart') { px('#ffffff', hx - 3, neck, 6, 1, g); px('#ff6b9a', hx - 1 + s, neck + 1, 3, 2, g); px('#ff6b9a', hx + s, neck + 3, 1, 1, g); }
  }
  if (h === 'pribbon') { px('#ff6b8a', hx + 1, top - 1, 2, 2, g); px('#ff6b8a', hx + 4, top - 1, 2, 2, g); px('#d94a6a', hx + 3, top - 1, 1, 2, g); }
  else if (h === 'pflower') { px('#ffd84a', hx - 4, top, 2, 2, g); px('#ff8fb1', hx - 1, top - 1, 2, 2, g); px('#9fd6ff', hx + 2, top, 2, 2, g); }
  else if (h === 'phat') { px('#3b2f3f', hx - 4, top, 8, 1, g); px('#3b2f3f', hx - 2, top - 4, 5, 4, g); px('#e0435a', hx - 2, top - 1, 5, 1, g); }
  else if (h === 'pcrown') { px('#e9b54a', hx - 3, top - 2, 6, 2, g); px('#e9b54a', hx - 3, top - 4, 1, 2, g); px('#e9b54a', hx, top - 4, 1, 2, g); px('#e9b54a', hx + 2, top - 4, 1, 2, g); px('#d9455f', hx - 1, top - 2, 1, 1, g); }
}

drawHooks.push((list) => {
  const p = myPet();
  if (p && PET.sc === SC && !['title', 'mini', 'fireworks'].includes(state)) {
    const pd = petLook(S.petOn, p);
    list.push({ y: PET.y, draw: (g) => drawPet(g, Math.round(PET.x), Math.round(PET.y), pd, PET, elapsed) });
    const bp = ballPos();
    if (bp) list.push({ y: bp.held ? PET.y + 0.1 : bp.y, draw: (g) => { if (!bp.held) shadow(g, bp.x, bp.y, 2); const bx = Math.round(bp.x), by = Math.round(bp.y - bp.z); disc('#c8e04a', bx, by - 2, 2.5, g); px('#ffffff', bx - 2, by - 3, 4, 1, g); } });
  }
  if (p && !['title', 'mini', 'fireworks'].includes(state)) for (const [k, q, b] of teamPets()) if (b.sc === SC) { const pd = petLook(k, q); list.push({ y: b.y, draw: (g) => drawPet(g, Math.round(b.x), Math.round(b.y), pd, b, elapsed) }); }
  for (const q of ON.peers.values()) if (q.pet && q.petB && peerVisible(q) && q.petB.sc === SC) {
    const b = q.petB; list.push({ y: b.y, draw: (g) => drawPet(g, Math.round(b.x), Math.round(b.y), q.pet, b, elapsed) });
    (q.team || []).forEach((pd, j) => { const tb = q.teamB && q.teamB[j]; if (tb && tb.sc === SC) list.push({ y: tb.y, draw: (g) => drawPet(g, Math.round(tb.x), Math.round(tb.y), pd, tb, elapsed) }); });
  }
});

/* ---------- 펫 가게 (잡화점) ---------- */
function adoptPet(k) {
  const K = PET_KINDS[k];
  if (S.pets[k]) { if (S.petOn === k) return; S.petOn = k; cleanTeam(); BALL = null; persist(); PET.sc = null; sfx.select(); setTimeout(() => petSay(pick(K.say)), 300); return; }
  if (K.lock && !K.lock()) { sfx.no(); toast(`🔒 ${K.emoji} ${K.name}: ${K.hint}`, 3.5); return; }
  if (S.coins < K.price) { sfx.no(); toast(`코인이 ${K.price - S.coins}개 더 필요해요 🪙`); return; }
  S.coins -= K.price;
  S.pets = { ...S.pets, [k]: { n: K.def, love: 10, hunger: 80, c: 0, h: '', nk: '' } }; S.petOn = k; cleanTeam(); BALL = null; persist();
  PET.sc = null; PET.hop = 0.35; sfx.fanfare(); addXP(10, '펫 데려오기');
  toast(`🐾 ${K.emoji} ${K.def}이(가) 가족이 되었어요! Esc → 🐾 내 펫 에서 이름 · 털 색을 바꾸고 돌봐 줄 수 있어요`, 4.5);
  setTimeout(() => petSay(pick(K.say), 2.5), 600);
}
function openPetShop() {
  sfx.ok();
  openMenu({
    title: '🐾 펫 친구 데려오기',
    desc: () => `함께 다닐 펫을 골라요. 졸졸 따라다니고, 돌봐 주면 점점 친해져서 재주도 배워요.<br>데려온 펫은 Esc → 🐾 내 펫 에서 여러 마리를 같이 데리고 다닐 수도 있어요. 내 코인 🪙 ${S.coins}`,
    items: () => [
      ...Object.entries(PET_KINDS).map(([k, K]) => {
        const own = S.pets[k], locked = !own && K.lock && !K.lock();
        return { label: `${locked ? '🔒' : K.emoji} ${own ? escHtml(own.n) : K.name}${K.rare ? ' ✨' : ''}`, right: S.petOn === k ? '✅ 앞장서 있어요' : S.petTeam.includes(k) ? '🐾 같이 다니는 중 · 앞장세우기' : own ? '앞장세워 데리고 다니기' : locked ? K.hint : `🪙${K.price}`, dim: locked || (!own && S.coins < K.price), act: () => { adoptPet(k); return true; } };
      }),
      { label: '🎀 펫 소품 가게', right: '리본 · 모자 · 목걸이', act: () => { setTimeout(openPetItemShop, 0); return false; } },
      { label: '나가기', act: () => false },
    ],
  });
}
function openPetItemShop() {
  openMenu({
    title: '🎀 펫 소품 가게',
    desc: () => `산 소품은 모든 펫이 같이 써요. Esc → 🐾 내 펫 → 🎀 소품 입히기<br>내 코인 🪙 ${S.coins}`,
    items: () => [
      ...Object.entries(PET_ITEMS).map(([id, it]) => {
        const own = S.petItems.includes(id);
        return { label: `${it.emoji} ${it.name}`, right: own ? '✅ 갖고 있어요' : `🪙${it.price} · ${it.slot === 'h' ? '머리' : '목'}`, dim: !own && S.coins < it.price, act: () => {
          if (own) { toast('Esc → 🐾 내 펫 → 🎀 소품 입히기 에서 입혀요'); return true; }
          if (S.coins < it.price) { sfx.no(); toast(`코인이 ${it.price - S.coins}개 더 필요해요 🪙`); return true; }
          S.coins -= it.price; S.petItems = [...S.petItems, id];
          const p = myPet(); if (p && !p[it.slot]) p[it.slot] = id; // 펫이 있으면 바로 입혀 줘요
          persist(); sfx.coin(); addXP(2, '쇼핑'); toast(`${it.emoji} ${it.name}을(를) 샀어요!${p && p[it.slot] === id ? ` ${escHtml(p.n)}에게 입혀 줬어요` : ''}`, 3); return true;
        } };
      }),
      { label: '← 펫 가게로', act: () => { setTimeout(openPetShop, 0); return false; } },
    ],
  });
}

/* ---------- 🐾 내 펫 (Esc 메뉴) ---------- */
// 펫 돌보기 (앞장선 펫 · 같이 다니는 펫 공용)
function petStroke(k) {
  const p = S.pets[k], b = petBodyOf(k); b.hop = 0.35; b.heart = 1.2; b.pose = '';
  if (fresh(p, 'petDay')) { p.petDay = S.dayCount; addLove(p, 5, '펫 쓰다듬기'); } else persist();
  sfx.pop(); setTimeout(() => sayAs(k, pick(PET_KINDS[k].say) + ' 💗'), 100);
}
function petTreat(k, quiet = false) {
  const p = S.pets[k], b = petBodyOf(k);
  if (p.hunger >= 100) { if (!quiet) { sfx.no(); sayAs(k, '(배불러서 꾸벅…) 💤'); } return false; }
  if (S.coins < PET_TREAT) { if (!quiet) { sfx.no(); toast('코인이 모자라요 🪙'); } return false; }
  S.coins -= PET_TREAT; p.hunger = Math.min(100, p.hunger + 35); b.hop = 0.35; if (!quiet) sfx.coin();
  if (fresh(p, 'fedDay')) { p.fedDay = S.dayCount; addLove(p, 8, '펫 간식'); } else persist();
  setTimeout(() => sayAs(k, pick(['냠냠! 맛있어요 😋', '와앙~ 꿀맛! 💗', '(우물우물) 😋'])), 100 + Math.random() * 500); return true;
}
function petShareFood(k, food) {
  const p = S.pets[k], b = petBodyOf(k);
  if (p.hunger >= 100) { sfx.no(); sayAs(k, '(배불러서 꾸벅…) 💤'); return; }
  bagAdd(food, -1); renderBar(); p.hunger = Math.min(100, p.hunger + 25); b.hop = 0.35; persist(); sfx.pop();
  setTimeout(() => sayAs(k, `${FOODS[food].emoji} 나눠 줘서 고마워요! 💗`), 100);
}
// 🦴 다 같이 간식 (배부른 펫은 빼고)
function treatAll() {
  const hungry = outPets().filter(([, p]) => p.hunger < 100);
  if (!hungry.length) { sfx.no(); toast('🐾 모두 배불러요!'); return; }
  const cost = hungry.length * PET_TREAT;
  if (S.coins < cost) { sfx.no(); toast(`🦴 ${hungry.length}마리 간식에 코인 ${cost}개가 필요해요 (지금 🪙${S.coins})`, 3); return; }
  for (const [k] of hungry) petTreat(k, true);
  sfx.coin(); renderBar(); toast(`🦴 ${hungry.length}마리에게 간식을 나눠 줬어요 (🪙${cost})`, 2.6);
}
// 같이 데리고 다니기 · 집에서 쉬게 하기
function petJoin(k) {
  if (!S.pets[k] || k === S.petOn || S.petTeam.includes(k)) return;
  if (!myPet()) { S.petOn = k; PET.sc = null; } else { S.petTeam = [...S.petTeam, k]; const b = teamBody(k); b.sc = null; }
  cleanTeam(); BALL = null; persist(); sfx.select();
  const n = outPets().length;
  setTimeout(() => sayAs(k, pick(PET_KINDS[k].say)), 300);
  if (n > 1) toast(`🐾 이제 ${n}마리가 함께 다녀요! 같이 다니는 펫은 모두 배가 고파지니 간식을 챙겨 주세요 🦴`, 3.6);
}
function petRest(k) {
  if (k === S.petOn) { S.petOn = null; BALL = null; cleanTeam(); PET.sc = null; } else S.petTeam = S.petTeam.filter((x) => x !== k);
  persist(); toast(`🏡 ${escHtml(S.pets[k].n)}이(가) 집에서 쉬어요`, 2.4);
}
function petLead(k) { // ⭐ 앞장세우기: 지금 앞장선 펫은 같이 다니는 줄로
  if (k === S.petOn || !S.pets[k]) return;
  const old = S.petOn, ob = { ...PET }, nb = teamBody(k);
  S.petTeam = S.petTeam.map((x) => (x === k ? old : x)).filter(Boolean); S.petOn = k;
  Object.assign(PET, { x: nb.x, y: nb.y, dir: nb.dir, sc: nb.sc, pose: '', trick: null, anchor: null });
  if (old) Object.assign(teamBody(old), { x: ob.x, y: ob.y, dir: ob.dir, sc: ob.sc, pose: '', trick: null, anchor: null });
  cleanTeam(); BALL = null; persist(); sfx.select(); setTimeout(() => petSay(pick(PET_KINDS[k].say)), 200);
}
function openTeamPet(k) {
  const p = S.pets[k]; if (!p) return;
  const K = PET_KINDS[k];
  openMenu({
    title: `${K.emoji} ${escHtml(p.n)} (같이 다니는 중)`,
    desc: () => `💗 친밀도 ${petLoveTxt(p.love)} ${p.love}/100 · 🍖 배부름 ${petBar(p.hunger)} ${p.hunger}${p.hunger < 25 ? ' <b>배고파요!</b>' : ''}<br>공놀이 · 재주 · 털 색 · 소품 · 이름은 앞장세우면 할 수 있어요`,
    items: () => {
      const food = bagFoodForPet(), list = [];
      list.push({ label: '🤲 쓰다듬기', right: fresh(p, 'petDay') ? '친밀도 +5' : '', act: () => { petStroke(k); return true; } });
      list.push({ label: '🦴 간식 주기', right: p.hunger >= 100 ? '배불러요' : `🪙${PET_TREAT} · 🍖+35${fresh(p, 'fedDay') ? ' · 💗+8' : ''}`, dim: p.hunger >= 100 || S.coins < PET_TREAT, act: () => { petTreat(k); return true; } });
      if (food) list.push({ label: '🍙 가방 음식 나눠 주기', right: `${FOODS[food].emoji} ${FOODS[food].name} · 🍖+25`, dim: p.hunger >= 100, act: () => { petShareFood(k, food); return true; } });
      list.push({ label: '⭐ 앞장세우기', right: '맨 앞에서 공놀이 · 재주', act: () => { petLead(k); setTimeout(openPetMenu, 0); return false; } });
      list.push({ label: '🏡 집에서 쉬게 하기', act: () => { petRest(k); setTimeout(openPetMenu, 0); return false; } });
      list.push({ label: '← 내 펫', act: () => { setTimeout(openPetMenu, 0); return false; } });
      return list;
    },
  });
}
function bagFoodForPet() { return Object.keys(S.bag || {}).filter((k) => FOODS[k] && S.bag[k] > 0).sort((a, b) => FOODS[a].price - FOODS[b].price)[0]; }
function openPetMenu() {
  if (!myPet() && !Object.keys(S.pets).length) { toast('🐾 아직 펫이 없어요. 🛍️ 잡화점에서 데려올 수 있어요', 3); return; }
  sfx.ok();
  openMenu({
    title: myPet() ? `${PET_KINDS[S.petOn].emoji} ${escHtml(myPet().n)}` : '🐾 내 펫',
    desc: () => {
      const p = myPet();
      if (!p) return '모두 집에서 쉬고 있어요. 데리고 나갈 펫을 골라요.';
      const K = PET_KINDS[S.petOn], learned = TRICKS.filter((t) => p.love >= t.love).length;
      const tn = S.petTeam.length;
      return `💗 친밀도 ${petLoveTxt(p.love)} ${p.love}/100 · 🍖 배부름 ${petBar(p.hunger)} ${p.hunger}${p.hunger < 25 ? ' <b>배고파요!</b>' : ''}${tn ? `<br>🐾 ${tn + 1}마리가 함께 다녀요 — 같이 다니는 펫은 모두 배가 고파져요` : ''}<br>${K.name} · ${K.colors[p.c][0]} · 🎪 재주 ${learned}/${TRICKS.length}${isTouch() ? '' : ' · <kbd>Q</kbd> 공 던지기 · <kbd>R</kbd> 재주'}<br>오늘: ${p.petDay === S.dayCount ? '쓰다듬기 ✓' : '쓰다듬기 ·'} ${p.fedDay === S.dayCount ? '간식 ✓' : '간식 ·'} 공놀이 ${p.playDay === S.dayCount ? Math.min(3, p.playN || 0) : 0}/3`;
    },
    items: () => {
      const p = myPet(), list = [];
      if (p) {
        const food = bagFoodForPet();
        const k0 = S.petOn, all = outPets(), hungryN = all.filter(([, q]) => q.hunger < 100).length;
        if (all.length > 1) list.push({ label: `🦴 다 같이 간식 주기 (${all.length}마리)`, right: hungryN ? `🪙${hungryN * PET_TREAT} · 🍖+35 × ${hungryN}` : '모두 배불러요', dim: !hungryN || S.coins < hungryN * PET_TREAT, act: () => { treatAll(); return true; } });
        list.push({ label: '🤲 쓰다듬기', right: fresh(p, 'petDay') ? '친밀도 +5' : '', act: () => { petStroke(k0); return true; } });
        list.push({ label: `🦴 간식 주기${all.length > 1 ? ` (${escHtml(p.n)})` : ''}`, right: p.hunger >= 100 ? '배불러요' : `🪙${PET_TREAT} · 🍖+35${fresh(p, 'fedDay') ? ' · 💗+8' : ''}`, dim: p.hunger >= 100 || S.coins < PET_TREAT, act: () => { petTreat(k0); return true; } });
        if (food) list.push({ label: '🍙 가방 음식 나눠 주기', right: `${FOODS[food].emoji} ${FOODS[food].name} · 🍖+25`, dim: p.hunger >= 100, act: () => { petShareFood(k0, food); return true; } });
        list.push({ label: '🎾 공 던지기', right: isTouch() ? '바라보는 쪽으로' : 'Q · 바라보는 쪽으로', act: () => { setTimeout(throwBall, 120); return false; } });
        list.push({ label: '🎪 재주 부리기', right: `${isTouch() ? '' : 'R · '}${TRICKS.filter((t) => p.love >= t.love).length}/${TRICKS.length}`, act: () => { setTimeout(openTrickMenu, 0); return false; } });
        list.push({ label: '🎨 털 색 바꾸기', right: `${PET_KINDS[S.petOn].colors[p.c][0]} → ${PET_KINDS[S.petOn].colors[(p.c + 1) % PET_COLOR_N][0]}`, act: () => { p.c = (p.c + 1) % PET_COLOR_N; persist(); sfx.select(); PET.hop = 0.35; return true; } });
        list.push({ label: '🎀 소품 입히기', right: [p.h, p.nk].filter(Boolean).map((id) => PET_ITEMS[id].emoji).join(' ') || (S.petItems.length ? '' : '펫 소품 가게에서 사요'), act: () => { setTimeout(openPetDress, 0); return false; } });
        list.push({ label: '✏️ 이름 바꾸기', right: escHtml(p.n), act: () => {
          setTimeout(() => {
            let v = null; try { v = window.prompt('펫 이름 (8글자까지)', p.n); } catch (e) { v = null; }
            if (v == null) return;
            p.n = cleanPetName(v, S.petOn); persist(); petSay(`${escHtml(p.n)}! 마음에 들어요 💕`, 2.4);
          }, 0);
          return false;
        } });
        list.push({ label: '🏡 집에서 쉬게 하기', right: S.petTeam.length ? '다음 펫이 앞장서요' : '', act: () => { petRest(k0); if (!myPet()) toast('🐾 모두 집에서 쉬어요. 다시 데려오려면 Esc → 🐾 내 펫', 3); return false; } });
        if (S.petTeam.length > 0) list.push({ label: '🏡 모두 집에서 쉬게 하기', act: () => { S.petOn = null; S.petTeam = []; BALL = null; persist(); toast('🐾 모두 집에서 쉬어요. 다시 데려오려면 Esc → 🐾 내 펫', 3); return false; } });
      }
      for (const [k, q] of teamPets()) list.push({ label: `${PET_KINDS[k].emoji} ${escHtml(q.n)}`, right: `🐾 같이 다니는 중 · 💗${q.love} · 🍖${q.hunger}${q.hunger < 25 ? ' 배고파요!' : ''}`, act: () => { setTimeout(() => openTeamPet(k), 0); return false; } });
      for (const [k, q] of Object.entries(S.pets)) if (k !== S.petOn && !S.petTeam.includes(k)) list.push({ label: `${PET_KINDS[k].emoji} ${escHtml(q.n)} ${myPet() ? '같이 데리고 다니기' : '데리고 다니기'}`, right: `🏡 집에서 쉬는 중 · 💗${q.love} · 🍖${q.hunger}`, act: () => { petJoin(k); return true; } });
      list.push({ label: '닫기', act: () => false });
      return list;
    },
  });
}
function openTrickMenu() {
  const p = myPet(); if (!p) return;
  openMenu({
    title: '🎪 재주 부리기',
    desc: () => `친밀도가 오르면 재주를 하나씩 배워요. 배고프면(🍖20 아래) 재주를 안 부려요.<br>💗 지금 친밀도 ${p.love} · 🍖 ${p.hunger}`,
    items: () => [
      ...TRICKS.map((t) => ({ label: p.love >= t.love ? t.name : `🔒 ${t.name.slice(t.name.indexOf(' ') + 1)}`, right: p.love >= t.love ? '' : `💗${t.love} 필요`, dim: p.love < t.love, act: () => { if (p.love < t.love) { doTrick(t.id); return true; } setTimeout(() => doTrick(t.id), 120); return false; } })),
      { label: '← 내 펫', act: () => { setTimeout(openPetMenu, 0); return false; } },
    ],
  });
}
function openPetDress() {
  const p = myPet(); if (!p) return;
  openMenu({
    title: '🎀 소품 입히기',
    desc: () => (S.petItems.length ? '머리 · 목에 하나씩 입힐 수 있어요. 한 번 더 누르면 벗어요.' : '아직 펫 소품이 없어요. 🛍️ 잡화점 → 🐾 펫 친구 → 🎀 펫 소품 가게'),
    items: () => [
      ...S.petItems.filter((id) => PET_ITEMS[id]).map((id) => { const it = PET_ITEMS[id], on = p[it.slot] === id; return { label: `${it.emoji} ${it.name}`, right: on ? '✅ 입었어요' : it.slot === 'h' ? '머리' : '목', act: () => { p[it.slot] = on ? '' : id; persist(); sfx.select(); PET.hop = 0.35; return true; } }; }),
      { label: '← 내 펫', act: () => { setTimeout(openPetMenu, 0); return false; } },
    ],
  });
}
