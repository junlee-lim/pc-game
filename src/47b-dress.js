/* =========================================================
   👗 동물 친구 꾸며 주기 (💗 하트 3개부터 · 단짝이면 표정 · 안경도)
   - 내 소품(모자 · 얼굴 · 손)을 빌려서 씌워 줘요. 내 소품은 그대로 내 거예요
   - 좋아하는 소품이면 기뻐하고 조금 더 친해져요 (하루 한 번) · 싫어하는 건 "음… 이건 좀…" 하고 안 써요
   - 꾸민 모습은 내 화면에서만 보여요 (동물 친구는 각자의 게임에 따로 있어요)
   ========================================================= */
if (!S.npcStyle) S.npcStyle = save.get('npcStyle', {}); // { 모모: { hat, face, hand, exp, glasses } }
if (!S.dressKnown) S.dressKnown = save.get('dressKnown', {}); // 알아낸 좋아하는 소품 { 모모: ['ribbon'] }
const DRESS_LV = 3, DRESS_FACE_LV = 5;
const NPC_DRESS = {
  모모: { likes: ['ribbon', 'catmask', 'fishbag', 'starband'], dislikes: ['tigermask', 'pandamask'], like: ['꺄~ 이거 너무 좋아! 💕', '헤헤, 나 귀엽지? 😸'], no: ['으… 이건 별로야 😾', '이건 나랑 안 어울려!'] },
  콩이: { likes: ['straw', 'balloon', 'melonhat', 'knithat'], dislikes: ['ghostmask', 'hahoe'], like: ['헤헤, 소풍 가는 기분이야!', '우와, 맛있어 보… 아니 멋있어! 😋'], no: ['이건 먹을 수도 없잖아~', '으앙, 이건 좀 불편해…'] },
  보리: { likes: ['flower', 'blossom', 'bunnymask', 'parasol'], dislikes: ['dokkaebi', 'heromask'], like: ['어, 어울려…? 고마워 ☺️', '귀, 귀가 저절로 쫑긋해져 🐰'], no: ['이, 이건 좀 무서워…', '미안… 이건 못 쓰겠어 🥺'] },
  솜이: { likes: ['crown', 'ribbon', 'masquerade', 'parasol'], dislikes: ['frogmask', 'glasses'], like: ['흥, 당연히 잘 어울리지 👑', '…나쁘지 않네. 고마워.'], no: ['…이건 내 스타일 아니야.', '털 망가져. 다른 거.'] },
  두부: { likes: ['melonhat', 'straw', 'beret', 'knithat'], dislikes: ['foxmask', 'helmet'], like: ['오~ 이거 편하고 좋다~ 🍉', '하암… 이거 쓰고 낮잠 자고 싶다~'], no: ['음… 이건 좀… 😅', '이건 좀 답답해~'] },
};
// 싫어하는 소품은 친구마다 서로 달라요 (겹치지 않아요)
const DRESS_SLOTS = [['hat', '🎩 머리'], ['face', '🎭 얼굴'], ['hand', '🎈 손']];
const npcStyleOf = (name) => S.npcStyle[name] || (S.npcStyle[name] = {});
const itemName = (id) => { const it = SHOP_ITEMS.find((i) => i.id === id); return it ? `${it.emoji} ${it.name}` : ''; };
// 꾸민 표정 · 안경을 친구 생김새에 입혀요 (원래 생김새는 따로 기억해 둬요)
function applyNpcLook(n) {
  if (!n.baseLook) n.baseLook = { ...n.look };
  const st = S.npcStyle[n.name] || {};
  n.look = { ...n.baseLook, face: st.exp || 'basic', glasses: st.glasses || 'none' };
}
npcs.forEach(applyNpcLook);
// 소품: 생일엔 고깔모자가 먼저예요
function dressEq(n) {
  const st = S.npcStyle[n.name] || {}, eq = {};
  for (const [s] of DRESS_SLOTS) if (st[s] && SHOP_ITEMS.some((i) => i.id === st[s])) eq[s] = st[s];
  if (isBirthday(n.name)) eq.hat = 'party';
  return eq;
}

function openDressMenu(n) {
  if (friendLv(n.name) < DRESS_LV) { sfx.no(); toast(`👗 ${n.name}와(과) 💗 하트 ${DRESS_LV}개가 되면 꾸며 줄 수 있어요`); return; }
  sfx.ok();
  const st = npcStyleOf(n.name), lv = friendLv(n.name), known = S.dressKnown[n.name] || [];
  openMenu({
    title: `👗 ${n.name} 꾸며 주기`,
    desc: () => `내 소품을 빌려서 씌워 줘요 (내 소품은 그대로 내 거예요)<br>좋아하는 소품이면 기뻐하고 💗 더 친해져요 (하루 한 번)`
      + (known.length ? `<br>💖 좋아하는 소품: ${known.map(itemName).join(' · ')}` : '')
      + (lv < DRESS_FACE_LV ? `<br><small>💗 단짝(하트 ${DRESS_FACE_LV}개)이 되면 표정 · 안경도 바꿔 줄 수 있어요</small>` : ''),
    items: () => [
      ...DRESS_SLOTS.map(([s, label]) => ({ label, right: itemName(st[s]) || '없음', act: () => { setTimeout(() => openDressSlot(n, s, label), 0); return false; } })),
      ...(lv >= DRESS_FACE_LV ? [
        { label: '😊 표정', right: (LOOK_FACES.find((f) => f[0] === (st.exp || 'basic')) || LOOK_FACES[0])[1], act: () => { setTimeout(() => openDressLook(n, 'exp', '😊 표정', LOOK_FACES), 0); return false; } },
        { label: '👓 안경', right: (LOOK_GLASSES.find((f) => f[0] === (st.glasses || 'none')) || LOOK_GLASSES[0])[1], act: () => { setTimeout(() => openDressLook(n, 'glasses', '👓 안경', LOOK_GLASSES), 0); return false; } },
      ] : []),
      { label: '✨ 원래대로', dim: !Object.values(st).some(Boolean), act: () => { S.npcStyle[n.name] = {}; applyNpcLook(n); persist(); say(n, '원래 모습도 좋지~', 2.2, n.name); return false; } },
      { label: '◀ 뒤로 가기', act: () => { setTimeout(() => talkTo(n), 0); return false; } },
    ],
  });
}
function openDressSlot(n, slot, label) {
  const st = npcStyleOf(n.name), mine = S.owned.filter((id) => { const it = SHOP_ITEMS.find((i) => i.id === id); return it && it.slot === slot; });
  const known = S.dressKnown[n.name] || [];
  openMenu({
    title: `👗 ${n.name} · ${label}`,
    desc: () => (mine.length ? '골라서 씌워 줘요. 친구가 어떻게 반응하는지 봐요!' : '이 자리에 쓸 소품이 없어요. 잡화점이나 축제에서 구해 보세요!'),
    items: () => [
      ...mine.map((id) => ({ label: itemName(id), right: st[slot] === id ? '✅ 쓰는 중' : known.includes(id) ? '💖 좋아해요' : '', act: () => { dressUp(n, slot, id); return false; } })),
      ...(st[slot] ? [{ label: '🙅 벗기기', act: () => { st[slot] = null; persist(); say(n, '휴~ 가볍다!', 2, n.name); return false; } }] : []),
      { label: '◀ 뒤로 가기', act: () => { setTimeout(() => openDressMenu(n), 0); return false; } },
    ],
  });
}
// 소품을 씌워 주면 친구가 반응해요
function dressUp(n, slot, id) {
  const st = npcStyleOf(n.name), P = NPC_DRESS[n.name] || { likes: [], dislikes: [], like: ['고마워!'], no: ['음… 이건 좀…'] };
  if (st[slot] === id) return;
  if (P.dislikes.includes(id)) { sfx.no(); say(n, pick(P.no), 2.8, n.name); return; }
  st[slot] = id; persist(); sparkle(n.x, n.y - 26);
  if (P.likes.includes(id)) {
    sfx.fanfare(); say(n, pick(P.like), 3, n.name);
    const known = S.dressKnown[n.name] || (S.dressKnown[n.name] = []);
    if (!known.includes(id)) { known.push(id); toast(`💖 ${n.name}은(는) ${itemName(id)}을(를) 좋아해요!`, 2.8); }
    const key = `dress_${n.name}`;
    if (S.visited[key] !== dayKey()) { S.visited[key] = dayKey(); if (addFriendship(n, 3)) setTimeout(() => toast(`💗 ${n.name}와(과) 더 친해졌어요`, 2.4), 1200); }
    persist();
  } else { sfx.select(); say(n, pick(['고마워! 어때?', '오, 이런 것도 괜찮네!', '헤헤, 새로운 느낌이야']), 2.6, n.name); }
}
function openDressLook(n, key, title, list) {
  const st = npcStyleOf(n.name);
  openMenu({
    title: `👗 ${n.name} · ${title}`, desc: () => '단짝이라서 특별히 바꿔 줄 수 있어요 💗',
    items: () => [
      ...list.map(([id, name]) => ({ label: name, right: (st[key] || (key === 'exp' ? 'basic' : 'none')) === id ? '✅ 지금' : '', act: () => { st[key] = id; applyNpcLook(n); persist(); sfx.select(); return true; } })),
      { label: '◀ 뒤로 가기', act: () => { setTimeout(() => openDressMenu(n), 0); say(n, '어때? 잘 어울려? ✨', 2.2, n.name); return false; } },
    ],
  });
}
