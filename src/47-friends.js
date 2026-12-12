/* =========================================================
   💗 동물 친구 — 이야기 · 선물 · 산책 · 생일 · 친구 수첩(K)
   3D 버전과 같은 규칙 · 같은 저장(friends, friendDay, giftDay, favKnown, bdayGift)이에요.
   ========================================================= */
const FRIEND_INFO = {
  모모: { intro: '장난꾸러기 고양이', fav: 'fish', dislike: 'tteok', lines: [
    ['흥, 낯선 얼굴이네? …그래도 반가워.', '난 모모야. 생선… 아니 붕어빵 좋아해!'],
    ['또 왔어? 헤헤, 심심했는데 잘됐다!', '우리 숨바꼭질 할래? 내가 이길걸~'],
    ['너랑 노는 게 제일 재밌어! 😸', '오늘은 어디 가? 나도 데려가~'],
    ['넌 내 제일 친한 친구야. 비밀인데… 사실 나 겁이 많아.', '단짝이랑 보내는 하루는 언제나 반짝반짝해 ✨'] ] },
  콩이: { intro: '먹보 곰돌이', fav: 'tteok', dislike: 'cotton', lines: [
    ['어, 안녕! 혹시 먹을 거 있어? 헤헤…', '난 콩이! 매운 거 진짜 좋아해 🌶️'],
    ['떡볶이 냄새 맡았어? 나 지금 배고파~', '먹자골목 아줌마랑 나랑 친해!'],
    ['너랑 먹으면 뭐든 두 배로 맛있어! 😋', '다음엔 같이 먹자골목 가자!'],
    ['내 마지막 떡 하나… 너한테 줄게. 진심이야!', '넌 맛있는 것보다 소중한 친구야 🐻💕'] ] },
  보리: { intro: '수줍은 토끼', fav: 'cotton', dislike: 'tteok', lines: [
    ['아, 안녕… (귀가 쫑긋)', '나, 나는 보리야… 잘 부탁해.'],
    ['오늘 구름이 솜사탕 같다… 그치?', '너랑 얘기하면 덜 떨려.'],
    ['네가 오면 귀가 저절로 쫑긋해져 🐰', '같이 구름 구경할래?'],
    ['예전엔 말 거는 것도 무서웠는데… 이젠 네가 제일 편해.', '우리 오래오래 친구 하자 💗'] ] },
  솜이: { intro: '새침한 흰 고양이', fav: 'bingsu', dislike: 'fish', lines: [
    ['…뭐야? 털 망가지니까 너무 가까이 오지 마.', '난 솜이. 시원한 게 좋아.'],
    ['흠, 오늘은 좀 봐줄게.', '빙수 먹을 때 팥 많이 넣는 편이야? 나도.'],
    ['너라면… 쓰다듬어도 괜찮아. 조금만!', '오늘 같이 있어 줘서 고마워.'],
    ['다른 애들한텐 비밀이야. 넌 특별해.', '단짝이니까, 내 빙수 한 입 줄게 🍧'] ] },
  두부: { intro: '느긋한 곰', fav: 'melon', dislike: 'bingsu', lines: [
    ['하암… 안녕~ 나는 두부야.', '천천히 가도 괜찮아~'],
    ['수박 먹고 낮잠 자는 게 최고지~', '바람 소리 들려? 좋다…'],
    ['너랑 있으면 마음이 말랑말랑해져~', '같이 해먹에 누워 있고 싶다…'],
    ['서두르지 않아도 넌 이미 최고의 친구야.', '오늘도 내 옆에 있어 줘서 고마워~ 🍉'] ] },
};
const VISIT_LV = 2; // 💗 하트 2개부터 친구 집에 놀러 갈 수 있어요
const FRIEND_BDAY = { 모모: [0, 14], 콩이: [1, 23], 보리: [2, 7], 솜이: [3, 18], 두부: [1, 5] }; // [계절, 날]
const bdayText = (name) => { const [s, d] = FRIEND_BDAY[name]; return `${SEASONS[s][1]} ${SEASONS[s][0]} ${d}일`; };
const isBirthday = (name) => { const b = FRIEND_BDAY[name]; return !!b && b[0] === S.season && b[1] === S.seasonDay; };
for (const k of ['favKnown', 'giftDay', 'bdayGift', 'visited', 'friendGain']) if (!S[k]) S[k] = save.get(k, {});
// 3D 버전과 같은 '하루' 열쇠 (낮/밤을 따로 세요)
function todNow() { const h = (S.clock % 1440) / 60; if (h >= 6.5 && h < 16.5) return 0; if (h >= 16.5 && h < 18) return (h - 16.5) / 1.5; if (h >= 18 && h < 19.5) return 1 + (h - 18) / 1.5; if (h >= 4.5 && h < 6.5) return 2 - (h - 4.5); return 2; }
const dayKey = () => `${S.season}-${S.seasonDay}-${todNow() > 1.5 ? 'n' : 'd'}`;
const bagName = (k) => { const i = BAG_INFO()[k]; return i ? `${i.emoji} ${i.name}` : k; };
const npcByName = (name) => npcs.find((n) => n.name === name);

/* ---------- 호감도 ---------- */
// 하루에 한 친구와 친해질 수 있는 양에 한도가 있어요 (매일 조금씩 만나야 친해져요 · 하트 5개까지 약 3주)
const FRIEND_DAY_CAP = 6;
const friendGainToday = (name) => { const g = S.friendGain[name]; return g && g.d === S.dayCount ? g.n : 0; };
function addFriendship(n, pts, bonus = false) { // bonus: 생일 선물 · 부탁 완료 · 소원처럼 특별한 일은 한도와 상관없이
  if (!bonus) {
    pts = Math.min(pts, FRIEND_DAY_CAP - friendGainToday(n.name));
    if (pts <= 0) return 0;
    S.friendGain[n.name] = { d: S.dayCount, n: friendGainToday(n.name) + pts };
  }
  const before = friendLv(n.name);
  S.friends[n.name] = clamp((S.friends[n.name] || 0) + pts, 0, 100); persist();
  const after = friendLv(n.name);
  if (after > before) setTimeout(() => friendLevelUp(n, after), 1200);
  return pts;
}
function friendLevelUp(n, lv) {
  const info = FRIEND_INFO[n.name];
  sfx.fanfare(); addXP(10, '친구');
  let msg = `💗 ${n.name}와(과) 더 친해졌어요! ${hearts(n.name)}`;
  if (lv === 1) msg += ' · 이제 집에 놀러 갈 수 있어요 🏡';
  else if (lv === 2) { S.favKnown[n.name] = true; S.coins += 5; msg += ` · ${n.name}는 ${bagName(info.fav)}을(를) 제일 좋아한대요 (+5🪙) · ${whereText(info.fav)}`; }
  else if (lv === 3) msg += ' · 이제 "같이 산책하자"로 함께 걸을 수 있어요!';
  else if (lv === 4) { S.coins += 10; msg += ` · ${n.name}가 고맙다며 🪙10개를 줬어요`; }
  else if (lv === 5) {
    if (!S.owned.includes('bffheart')) { S.owned.push('bffheart'); renderBar(); msg = `🎉 ${n.name}와(과) 단짝이 되었어요! 💗 단짝 하트 스티커를 받아서 🎒 가방에 넣었어요`; }
    else { S.coins += 10; msg = `🎉 ${n.name}와(과) 단짝이 되었어요! (+10🪙)`; }
  }
  persist(); toast(msg, 4.5);
  say(n, ['', '우리 좀 친해진 것 같아! 😊', '있잖아… 너 좋은 친구야!', '같이 산책 갈래? 🚶', '너한테 고마운 게 많아 💕', '이제 우린 단짝이야! 💗💗'][lv], 3.2, n.name);
}

/* ---------- 말 걸기 메뉴 ---------- */
function talkTo(n) {
  if (questTalk(n)) return; // 우체통 부탁을 들고 왔으면 그것부터
  const lv = friendLv(n.name), info = FRIEND_INFO[n.name];
  const gifts = () => Object.keys(S.bag).filter((k) => S.bag[k] > 0 && BAG_INFO()[k] && !(S.quest && S.quest.key === k && S.quest.npc !== n.name));
  n.talk = 999; sfx.ok();
  openMenu({
    title: `${isBirthday(n.name) ? '🎂 ' : ''}${n.name} <small style="font-weight:normal;color:#8a5a33">${info.intro}</small>`,
    desc: () => `${hearts(n.name)}${S.favKnown[n.name] ? ` · 좋아하는 것: ${bagName(info.fav)}<br><small>🛍️ ${whereText(info.fav)}</small>` : ''}${isBirthday(n.name) ? '<br>🎂 오늘은 생일이에요! 선물을 주면 두 배로 기뻐해요' : ''}`,
    items: () => [
      { label: '💬 이야기하기', act: () => { setTimeout(() => chatWith(n), 0); return false; } },
      { label: '🎁 선물하기', right: gifts().length ? `${gifts().length}가지` : '가방이 비었어요', dim: !gifts().length, act: () => { if (!gifts().length) { toast('가방에 선물할 게 없어요. 먹자골목이나 텃밭에서 구해 보세요!'); return true; } setTimeout(() => openNpcGift(n, gifts), 0); return false; } },
      { label: '🛍️ 좋아하는 건 어디서 구해?', act: () => { askWhere(n); return false; } },
      ...(lv >= 3 ? [follower === n ? { label: '👋 산책 그만하기', act: () => { setFollower(null); return false; } } : { label: '🚶 같이 산책하자', act: () => { setFollower(n); return false; } }] : []),
      ...(lv >= DRESS_LV ? [{ label: '👗 꾸며 주기', right: lv >= DRESS_FACE_LV ? '소품 · 표정 · 안경' : '소품', act: () => { setTimeout(() => openDressMenu(n), 0); return false; } }] : []),
      ...(lv >= VISIT_LV && SC.outdoor ? [{ label: `🏡 ${n.name}네 집에 놀러 가기`, act: () => { setTimeout(() => visitFriendHouse(n.name), 0); return false; } }] : []),
      { label: '닫기', act: () => false },
    ],
    onClose: () => { if (n.talk > 2) n.talk = 1.2; },
  });
}
function chatWith(n) {
  const info = FRIEND_INFO[n.name];
  const tier = [0, 0, 1, 2, 2, 3][friendLv(n.name)];
  let lines = chatLines(n, tier); // 단계별 여러 대사 + 상황 대사 (47d-chat.js)
  if (isBirthday(n.name) && S.bdayGift[n.name] !== S.dayCount) lines = [pick(['헤헤, 오늘 내 생일이야! 🎂', '오늘 무슨 날인지 알아? 바로 내 생일! 🎉'])];
  const myB = myBdayGreet(n); if (myB) lines = [...myB]; // 🎂 내 생일엔 축하 + 선물 (47c-mybday.js)
  if (S.friendDay[n.name] !== S.dayCount) { S.friendDay[n.name] = S.dayCount; daily('talk'); addXP(2, '대화'); if (addFriendship(n, 2)) lines.push(`(${n.name}와(과) 조금 더 친해졌어요 💗)`); }
  talk = { n, lines, i: 0 }; n.talk = 999; state = 'talk'; showTalk();
}
function openNpcGift(n, gifts) {
  openMenu({
    title: `🎁 ${n.name}에게 무엇을 줄까요?`,
    desc: () => (S.favKnown[n.name] ? `${n.name}는 ${bagName(FRIEND_INFO[n.name].fav)}을(를) 제일 좋아해요<br><small>🛍️ ${whereText(FRIEND_INFO[n.name].fav)}</small>` : `좋아하는 걸 주면 훨씬 기뻐해요. 무엇을 좋아할까요?<br><small>💡 힌트: ${whereText(FRIEND_INFO[n.name].fav, true)}에서 구할 수 있대요</small>`),
    items: () => [...gifts().map((k) => ({ label: bagName(k), right: `${S.bag[k]}개`, act: () => { giveGiftTo(n, k); return false; } })), { label: '그만두기', act: () => false }],
    onClose: () => { if (n.talk > 2) n.talk = 1.2; },
  });
}
function giveGiftTo(n, key) {
  const info = FRIEND_INFO[n.name];
  bagAdd(key, -1); renderBar();
  const seasonal = (FOODS[key] && !['tteok', 'fish', 'cotton', 'bingsu'].includes(key)) || !!EXTRA_BAG[key];
  const firstToday = S.giftDay[n.name] !== S.dayCount;
  S.giftDay[n.name] = S.dayCount;
  let pts, line;
  if (key === info.fav) { pts = 5; S.favKnown[n.name] = true; if (firstToday) S.favGiftDay[n.name] = S.dayCount; line = `꺄아! ${bagName(key)}! 내가 세상에서 제일 좋아하는 거야!! 💖`; sfx.fanfare(); }
  else if (key === 'bouquet') { pts = 5; line = `우와, ${bagName(key)}! 향기 좋다… 나 주는 거야? 최고야! 💐`; sfx.fanfare(); }
  else if (key === info.dislike) { pts = 1; line = `아… ${bagName(key)}… 고, 고마워… (별로 안 좋아하나 봐요)`; sfx.select(); }
  else { pts = seasonal ? 4 : 3; line = seasonal ? `${bagName(key)}! 여기선 쉽게 못 보는 거잖아! 고마워 ✨` : `${bagName(key)}? 나 주는 거야? 고마워~ 💕`; sfx.ding(); }
  if (!firstToday) { pts = 0; line += ' (오늘 벌써 선물 받았는데…! 내일 또 줘~)'; }
  if (isBirthday(n.name) && S.bdayGift[n.name] !== S.dayCount) {
    S.bdayGift[n.name] = S.dayCount; addFriendship(n, 10, true); S.coins += 15;
    line = `🎂 생일 선물?! ${bagName(key)}… 정말 고마워! 최고의 생일이야!! 💖`;
    setTimeout(() => toast(`🎂 ${n.name}가 답례로 🪙15와 생일 케이크 한 조각의 마음을 줬어요`, 3.6), 1500); sfx.fanfare();
  }
  daily('gift'); addXP(4, '선물'); S.coins += 1; persist();
  say(n, line, 3.6, n.name); n.talk = 3;
  if (pts && !addFriendship(n, pts)) setTimeout(() => toast(`💗 오늘은 ${n.name}와(과) 충분히 친해졌어요. 내일 또 만나요!`, 3), 1800);
}

/* ---------- 🚶 같이 산책하기 ---------- */
let follower = null;
function setFollower(n) {
  if (follower) { follower.follow = false; follower.tx = null; follower.wait = 2; follower.home = follower.homeOrig || follower.home; }
  follower = n;
  if (n) { n.follow = true; n.walkT = 0; n.homeOrig = n.homeOrig || n.home; say(n, pick(['좋아! 어디 갈까? 🚶', '같이 가자~!', '두근두근, 산책이다!']), 2.6, n.name); toast(`🚶 ${n.name}와(과) 함께 걷는 중이에요. 다시 말을 걸면 헤어질 수 있어요`, 3.4); }
}
function updateFollower(n, dt) {
  // 내 뒤쪽 조금 옆에서 따라와요
  const back = [[0, -14], [0, 14], [14, 0], [-14, 0]][player.dir];
  const tx = player.x + back[0] + 6, ty = player.y + back[1];
  const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
  if (d > 260) { n.x = tx; n.y = ty; return; }
  if (d < 4) { n.step = 0; n.st = 0; n.dir = dirOf(player.x - n.x, player.y - n.y); return; }
  n.dir = dirOf(dx, dy);
  if (!move(n, dx / d, dy / d, Math.min(d * 3, riding ? 150 : 100), dt)) { n.x += dx * 0.1; n.y += dy * 0.1; } // 걸리면 살짝 빠져나와요
  n.walkT = (n.walkT || 0) + dt;
  if (n.walkT > 60) { n.walkT = 0; addFriendship(n, 1); say(n, pick(['같이 걸으니까 좋다~', '헤헤, 재밌다!', '다음엔 어디 갈까?', '바람이 시원해~']), 2.4, n.name); }
}

/* ---------- 🎂 생일 ---------- */
NEW_DAY_HOOKS.push(() => {
  const b = npcs.find((n) => isBirthday(n.name));
  if (b) setTimeout(() => { sfx.fanfare(); toast(`🎂 오늘은 ${b.name}의 생일이에요! 선물을 주면 아주 기뻐할 거예요`, 4.5); }, 4800);
});
// 생일인 친구는 고깔모자를 써요 (그릴 때 eq.hat 대신)
function npcEq(n) { return dressEq(n); } // 👗 꾸며 준 소품 (생일엔 고깔모자) — 47b-dress.js

/* ---------- 📒 친구 수첩 (K) ---------- */
// back: 돌아갈 곳 (Esc 메뉴에서 열면 메뉴로, K 로 열면 창을 닫아요)
let friendBookBack = null;
function openFriendBook(back) {
  if (back !== undefined) friendBookBack = typeof back === 'function' ? back : null;
  sfx.ok();
  openMenu({
    title: '📒 친구 수첩',
    desc: () => `하트를 모으면: 2개 좋아하는 것 알기 · 친구 집 놀러 가기 · 3개 같이 산책 · 꾸며 주기 · 5개 단짝!<br>하루에 친해질 수 있는 양이 정해져 있어요. 매일 말 걸고 선물하면 조금씩 친해져요<br>이름을 고르면 좋아하는 것과 🛍️ 어디서 구하는지 볼 수 있어요<br>🎂 내 생일: ${myBdayText()}${isMyRealBday() || isMyGameBday() ? ' (오늘!)' : ''}`,
    items: () => [
      ...npcs.map((n) => ({ label: `${isBirthday(n.name) ? '🎂 ' : ''}${n.name} · ${FRIEND_INFO[n.name].intro}`, right: `${S.favKnown[n.name] ? BAG_INFO()[FRIEND_INFO[n.name].fav].emoji + ' ' : ''}${hearts(n.name)}`,
        act: () => { setTimeout(() => openFriendPage(n), 0); return false; } })),
      { label: '🌐 온라인 친구와 노는 법', act: () => { setTimeout(() => openOnlineGuide(() => openFriendBook()), 0); return false; } },
      { label: '◀ 뒤로 가기', act: () => { if (friendBookBack) setTimeout(friendBookBack, 0); return false; } },
    ],
  });
}
// 다음 하트까지 · 오늘 친해진 정도
function friendHeartProgress(name) {
  const pts = S.friends[name] || 0, lv = friendLv(name), used = friendGainToday(name);
  const next = lv >= 5 ? '💗 단짝이에요!' : `다음 하트까지 ${HEART_STEPS[lv + 1] - pts}점`;
  return `${next} · 오늘 ${'💗'.repeat(used)}${'·'.repeat(Math.max(0, FRIEND_DAY_CAP - used))} ${used >= FRIEND_DAY_CAP ? '(오늘은 다 친해졌어요)' : ''}`;
}
// 친구 한 명 자세히: 생일 · 좋아하는 것 · 어디서 구하는지 · 싫어하는 것
function openFriendPage(n) {
  const info = FRIEND_INFO[n.name], known = S.favKnown[n.name];
  openMenu({
    title: `📒 ${n.name} <small style="font-weight:normal;color:#8a5a33">${info.intro}</small>`,
    desc: () => `${hearts(n.name)} · 🎂 생일 ${bdayText(n.name)}${isBirthday(n.name) ? ' (오늘!)' : ''}<br>${friendHeartProgress(n.name)}<br>`
      + (known ? `💖 좋아하는 것: <b>${bagName(info.fav)}</b><br>🛍️ ${whereText(info.fav)}<br>💦 싫어하는 것: ${bagName(info.dislike)}`
        : `💖 좋아하는 것: ??? <small>(하트 2개가 되거나 맞는 선물을 주면 알 수 있어요)</small><br>💡 힌트: <b>${whereText(info.fav, true)}</b>에서 구할 수 있대요`)
      + ((S.dressKnown[n.name] || []).length ? `<br>👗 좋아하는 소품: ${S.dressKnown[n.name].map(itemName).join(' · ')}` : friendLv(n.name) >= DRESS_LV ? '<br>👗 꾸며 주기에서 좋아하는 소품을 찾아봐요' : ''),
    items: () => [{ label: '◀ 뒤로 가기', right: '수첩으로', act: () => { setTimeout(() => openFriendBook(), 0); return false; } }],
  });
}
// "좋아하는 건 어디서 구해?" — 친해졌으면 알려 주고, 아니면 힌트만
function askWhere(n) {
  const info = FRIEND_INFO[n.name], known = S.favKnown[n.name];
  if (known) { say(n, `${bagName(info.fav)}! ${whereText(info.fav)}에서 구할 수 있어 💕`, 4, n.name); toast(`🛍️ ${bagName(info.fav)} — ${whereText(info.fav)}`, 4.5); }
  else { say(n, pick(['에헤헤… 아직 비밀이야!', '음~ 우리 조금 더 친해지면 알려 줄게!']), 3, n.name); toast(`💡 힌트: ${n.name}가 좋아하는 건 ${whereText(info.fav, true)}에서 구할 수 있대요`, 4.5); }
  n.talk = 2;
}
keyHooks.push((code) => { if (code === 'KeyK') { openFriendBook(null); return true; } return false; });
