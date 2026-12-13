/* =========================================================
   🌱 하루 생활 — 레벨 · 오늘의 할 일 · 우체통 · 잡화점 · 옷장 · 특산물 가게 · 텃밭 · 수박
   (저장 형식은 3D 버전과 같아서 두 버전을 오가도 이어져요)
   ========================================================= */

/* ---------- ⭐ 레벨 ---------- */
function addXP(n, why = '') {
  if (!n) return;
  if (S.level >= MAX_LEVEL) { S.level = MAX_LEVEL; S.xp = 0; xpPop = { text: `+${n} XP · ⭐ 최고 레벨`, until: performance.now() + 1800 }; return; }
  S.xp += n;
  while (S.level < MAX_LEVEL && S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++;
    const lv = S.level, reward = lv * 10;
    S.coins += reward;
    setTimeout(() => { sfx.fanfare(); toast(`⭐ 레벨 ${lv}! 축하 보상 🪙${reward}${LEVEL_UNLOCKS[lv] ? ` · 새로 열림: ${LEVEL_UNLOCKS[lv]}` : ''}`, 4.5); say(player, `레벨 ${lv}! 야호~ ⭐`, 2.4); }, 500);
  }
  if (S.level >= MAX_LEVEL) { S.xp = 0; setTimeout(() => { sfx.fanfare(); toast(`🏆 최고 레벨 ${MAX_LEVEL} 달성! 포근 마을의 전설이 되었어요 ✨`, 6); }, 5000); }
  persist();
  xpPop = { text: `+${n} XP${why ? ' · ' + why : ''}`, until: performance.now() + 1800 };
}
let xpPop = null;
if (S.level > MAX_LEVEL) { S.level = MAX_LEVEL; S.xp = 0; }

/* ---------- 📋 오늘의 할 일 ----------
   레벨에 맞춰 골라요: 처음엔 쉬운 것만, 레벨이 오를수록 목표가 많아지고 새 할 일이 열려요.
   그날 정해진 목표 · 보상은 할 일에 같이 저장해요 (도중에 레벨이 올라도 그대로) */
const dailyDef = (id) => DAILY_POOL.find((d) => d.id === id);
const taskN = (t) => t.n || (dailyDef(t.id) || {}).n || ((dailyDef(t.id) || {}).ns || [1, 1])[1];
const taskText = (t) => { const d = dailyDef(t.id); return d ? d.text.replace('{n}', taskN(t)) : '?'; };
function ensureDaily() {
  if (S.daily && S.daily.day === S.dayCount) return;
  const lv = S.level, tier = dailyTier(lv);
  // 도트 마을에서 할 수 있는 것 중, 지금 레벨에 열린 것만 골라요. 새로 열린 할 일(최근 2레벨)이 하나는 끼도록
  const open = DAILY_POOL.filter((d) => d.px && d.id !== 'island1' && d.lv <= lv).sort(() => Math.random() - 0.5); // 섬 다녀오기는 섬 할 일이 대신해요
  const fresh = open.filter((d) => d.lv > 1 && d.lv >= lv - 1);
  const town = [...(fresh.length ? [fresh[0]] : []), ...open.filter((d) => d !== fresh[0])].slice(0, DAILY_N - DAILY_ISL_N);
  // 🏝️ 다른 섬 할 일: 서로 다른 섬에서 두 개
  const isl = [];
  for (const d of DAILY_POOL.filter((d) => d.isl && d.lv <= lv).sort(() => Math.random() - 0.5)) if (isl.length < DAILY_ISL_N && !isl.some((x) => x.isl === d.isl)) isl.push(d);
  const pool = [...town, ...isl];
  S.daily = { day: S.dayCount, lv, reward: dailyReward(lv), bonusR: dailyBonus(lv), tasks: pool.map((d) => ({ id: d.id, n: d.ns[tier], prog: 0, claimed: false })), bonus: false };
  persist();
}
function daily(ev, n = 1) {
  ensureDaily();
  let changed = false;
  for (const t of S.daily.tasks) {
    const d = dailyDef(t.id), need = taskN(t);
    if (!d || d.ev !== ev || t.prog >= need) continue;
    t.prog = Math.min(need, t.prog + n); changed = true;
    if (t.prog >= need) setTimeout(() => { sfx.ok(); toast(`📋 할 일 완료! ${taskText(t)} — 광장 게시판에서 보상을 받아요`, 3.2); }, 400);
  }
  if (changed) persist();
}
NEW_DAY_HOOKS.push(() => { ensureDaily(); setTimeout(() => toast('📋 오늘의 할 일이 새로 올라왔어요 (광장 게시판)', 3), 3000); });
// away: 메뉴에서 볼 때 (보상은 광장 게시판에서만 받아요)
function openDaily(away = false) {
  ensureDaily(); sfx.ok();
  const R = () => S.daily.reward || DAILY_REWARD, B = () => S.daily.bonusR || DAILY_BONUS; // 예전 저장은 원래 보상
  openMenu({
    title: `📋 오늘의 할 일 (${SEASONS[S.season][0]} ${S.seasonDay}일째)`,
    desc: () => `⭐ Lv.${S.daily.lv || S.level} 할 일 · 하나 끝낼 때마다 🪙${R().coins} · ⭐${R().xp}XP, 모두 끝내면 보너스 🪙${B().coins} · ⭐${B().xp}XP!<br>레벨이 오르면 할 일이 어려워지고 보상도 커져요. 내일 아침 6시에 새 할 일이 올라와요.${away ? '<br>🎁 보상은 <b>광장 게시판</b>(분수 옆)에서 받아요.' : ''}`,
    items: () => [
      ...S.daily.tasks.map((t) => {
        const need = taskN(t), done = t.prog >= need;
        return {
          label: `${t.claimed ? '✅' : done ? '🎁' : '⬜'} ${taskText(t)}`,
          right: t.claimed ? '받았어요' : done ? '보상 받기!' : `${t.prog}/${need}`, dim: !done || t.claimed,
          act: () => { if (!done || t.claimed) return true; if (away) { sfx.no(); toast('🎁 보상은 광장 게시판(분수 옆)에서 받아요'); return true; } t.claimed = true; S.coins += R().coins; persist(); sfx.coin(); addXP(R().xp, '오늘의 할 일'); return true; },
        };
      }),
      { label: S.daily.bonus ? '✅ 보너스 받았어요' : '🌟 모두 끝내기 보너스', right: S.daily.bonus ? '' : `${S.daily.tasks.filter((t) => t.claimed).length}/${S.daily.tasks.length}`, dim: S.daily.bonus || !S.daily.tasks.every((t) => t.claimed),
        act: () => { if (S.daily.bonus || !S.daily.tasks.every((t) => t.claimed)) return true; if (away) { sfx.no(); toast('🎁 보상은 광장 게시판(분수 옆)에서 받아요'); return true; } S.daily.bonus = true; S.coins += B().coins; persist(); sfx.fanfare(); addXP(B().xp, '모두 완료!'); toast(`🌟 오늘 할 일을 모두 끝냈어요! 🪙${B().coins}`, 3); return true; } },
      { label: '닫기', act: () => false },
    ],
  });
}

/* ---------- 📮 우체통 부탁 ---------- */
let pendingLetter = null;
function makeLetter() {
  const npc = pick(FRIENDS).name;
  const kinds = [
    () => { const k = pick(['tteok', 'fish', 'cotton', 'bingsu']); const f = FOODS[k]; return { type: 'food', key: k, text: `먹자골목 ${f.name}이(가) 너무 먹고 싶어… 하나만 사서 가져다줄래? ${f.emoji}`, short: `${f.emoji} ${f.name} 전해주기` }; },
    () => ({ type: 'melon', key: 'melon', text: '해바라기 밭 어딘가에 수박이 숨어 있대! 하나 가져다줄 수 있어? 🍉', short: '🍉 수박 전해주기' }),
    () => { const c = pick(CROPS.filter((c) => c.lv <= S.level)); return { type: 'food', key: c.id, text: `텃밭에서 키운 ${c.emoji} ${c.name}을(를) 먹어 보고 싶어! 하나 나눠 줄래?`, short: `${c.emoji} ${c.name} 전해주기` }; },
  ];
  return { npc, reward: Math.floor(rr(6, 10)), ...pick(kinds)() };
}
function questReady(q) {
  if (!q) return false;
  if (q.type === 'food' || q.type === 'melon') return (S.bag[q.key] || 0) > 0;
  if (q.type === 'fish') return (S.fishDex[q.key] || 0) > q.base;
  if (q.type === 'bug') return (S.bugDex[q.key] || 0) > q.base;
  return false;
}
function openMailbox() {
  sfx.ok();
  const q = S.quest;
  if (q) {
    openMenu({
      title: '📮 진행 중인 부탁',
      desc: () => `<b>${q.npc}</b>의 편지: "${q.text}"<br>${questReady(q) ? `✅ 준비 완료! ${q.npc}에게 말을 걸어 전해 주세요.` : q.type === 'fish' ? '🎣 낚시로 새로 잡아 오면 돼요.' : q.type === 'bug' ? '🐞 곤충을 새로 잡아 오면 돼요.' : `아직 준비가 덜 됐어요.${whereText(q.key) ? `<br>🛍️ ${whereText(q.key)}` : ''}`}`,
      items: () => [
        { label: '알겠어요!', act: () => false },
        { label: '이 부탁은 포기할래요', act: () => { S.quest = null; persist(); toast('부탁을 취소했어요. 우체통에 새 편지가 올 거예요'); return false; } },
      ],
    });
    return;
  }
  if (S.questDay === S.dayCount) { openMenu({ title: '📮 우체통', desc: () => '오늘 편지는 이미 받았어요.<br>내일 아침 6시에 새 편지가 와요 💌', items: () => [{ label: '알겠어요', act: () => false }] }); return; }
  if (!pendingLetter) pendingLetter = makeLetter();
  const L = pendingLetter;
  openMenu({
    title: '📮 편지가 왔어요!',
    desc: () => `<b>${L.npc}</b>: "${L.text}"<br>보답: 🪙 ${L.reward}개`,
    items: () => [
      { label: '부탁 들어주기 💌', act: () => { S.quest = L; S.questDay = S.dayCount; pendingLetter = null; persist(); sfx.ok(); toast(`💌 ${L.npc}의 부탁을 받았어요!`); return false; } },
      { label: '다른 편지 보기', act: () => { pendingLetter = makeLetter(); setTimeout(openMailbox, 0); return false; } },
      { label: '다음에 할게요', act: () => false },
    ],
  });
}
// 동물 친구에게 말을 걸면 부탁부터 확인해요 (true 면 대화 대신 처리)
function questTalk(n) {
  const q = S.quest;
  if (!q || q.npc !== n.name) return false;
  if (!questReady(q)) { say(n, `${q.short.replace(/(전해주기|보여주기)$/, '')}… 기다리고 있을게! 😊`, 3, n.name); n.talk = 2; return true; }
  if (q.type === 'food' || q.type === 'melon') bagAdd(q.key, -1);
  S.coins += q.reward; S.questsDone++; S.quest = null;
  addFriendship(n, 4, true); // 부탁 들어주기는 특별해서 하루 한도와 상관없이
  persist(); renderBar(); sfx.fanfare(); addXP(20, '부탁 완료');
  say(n, pick(['우와, 진짜 고마워! 최고야 💖', '정말? 너무 기뻐! 고마워~ 🥰', '역시 넌 믿음직해! 💕']), 3.4, n.name); n.talk = 3;
  toast(`💌 부탁 완료! 🪙${q.reward}개를 받았어요 (지금까지 ${S.questsDone}번 도와줬어요)`, 3.5);
  return true;
}

/* ---------- 🛍️ 잡화점 · 👗 옷장 ---------- */
function openShop() {
  sfx.ok();
  openMenu({
    title: '🛍️ 포근 잡화점',
    desc: () => `산 소품은 🎒 가방에 들어가요. 🎒 가방(<kbd>I</kbd>)을 열어 쓰거나, <kbd>Esc</kbd> 메뉴의 👗 옷장에서 갈아입어요.<br>내 코인 🪙 ${S.coins}`,
    items: () => [
      ...SHOP_ITEMS.filter((it) => it.price > 0).map((it) => {
        const own = S.owned.includes(it.id), on = S.equipped[it.slot] === it.id;
        return {
          label: `${it.emoji} ${it.name}`, right: own ? (on ? '✅ 착용 중' : '🎒 가방에 있어요') : `🪙${it.price}`, dim: !own && S.coins < it.price,
          act: () => {
            if (!own) {
              if (S.coins < it.price) { sfx.no(); toast(`코인이 ${it.price - S.coins}개 더 필요해요 🪙`); return true; }
              S.coins -= it.price; sfx.coin(); addXP(3, '쇼핑'); gainWear(it.id, '🛍️ '); return true;
            }
            toast(on ? `${it.emoji} 지금 쓰고 있어요` : `${it.emoji} 가방에 있어요. 🎒 가방을 열어 골라 쓰세요`); return true;
          },
        };
      }),
      { label: '🐾 펫 친구 데려오기', right: Object.keys(S.pets).length ? `${Object.keys(S.pets).length}마리` : '🪙40~', act: () => { setTimeout(openPetShop, 0); return false; } },
      { label: '나가기', act: () => false },
    ],
  });
}
function openCloset() {
  sfx.ok();
  openMenu({
    title: '👗 내 옷장',
    desc: () => (S.owned.length ? '갖고 있는 소품을 골라 입어 보세요.' : '아직 소품이 없어요. 잡화점에서 골라 보세요!'),
    items: () => [
      ...SHOP_ITEMS.filter((it) => S.owned.includes(it.id)).map((it) => ({ label: `${it.emoji} ${it.name}`, right: S.equipped[it.slot] === it.id ? '✅ 착용 중' : '입기', act: () => { S.equipped[it.slot] = S.equipped[it.slot] === it.id ? null : it.id; persist(); sfx.select(); return true; } })),
      { label: '🧺 모두 벗기', act: () => { S.equipped = {}; persist(); return true; } },
      { label: '닫기', act: () => false },
    ],
  });
}

/* ---------- 🧺 섬 특산물 가게 (선착장 앞) ---------- */
function openMarket() {
  sfx.ok();
  const sellable = () => Object.entries(S.bag).filter(([k, n]) => n > 0 && MARKET_PRICE[k]);
  openMenu({
    title: '🧺 섬 특산물 가게',
    desc: () => `텃밭 수확물 · 수박 · 다른 섬 특산물을 사 줘요.<br>내 코인 🪙 ${S.coins}`,
    items: () => [
      ...sellable().map(([k, n]) => { const i = BAG_INFO()[k]; return { label: `${i.emoji} ${i.name} 팔기`, right: `🪙${MARKET_PRICE[k]} · ${n}개`, act: () => { bagAdd(k, -1); S.coins += MARKET_PRICE[k]; persist(); sfx.coin(); daily('sell'); addXP(1); renderBar(); return true; } }; }),
      ...(sellable().length ? [{ label: '💰 모두 팔기', right: `🪙${sellable().reduce((s, [k, n]) => s + MARKET_PRICE[k] * n, 0)}`, act: () => {
        let sum = 0, cnt = 0; for (const [k, n] of sellable()) { sum += MARKET_PRICE[k] * n; cnt += n; delete S.bag[k]; }
        S.coins += sum; persist(); sfx.coin(); daily('sell', cnt); addXP(cnt, '판매'); renderBar(); toast(`💰 ${cnt}개를 팔아서 🪙${sum}을 받았어요!`); return true;
      } }] : [{ label: '팔 물건이 없어요 (텃밭에서 키워 보세요!)', dim: true, act: () => true }]),
      { label: '나가기', act: () => false },
    ],
  });
}

/* ---------- 🌱 내 텃밭 ---------- */
const cropOf = (p) => p && CROPS.find((c) => c.id === p.crop);
function plotLabel(i) {
  const p = S.garden[i];
  if (!p) return '🌱 빈 밭 — 씨앗 심기';
  const c = cropOf(p);
  if (!c) return '🌱 밭';
  if (p.rot) return `🗑️ 썩은 ${c.name} 치우기`;
  const w = p.wilt ? '🥀 시든 ' : '';
  if (p.stage >= c.days) return `${w}${c.emoji} ${c.name} 수확하기!${p.season === c.season && !p.wilt ? ' 🌟' : ''}`;
  if (p.water === S.dayCount) return `${w}${c.emoji} ${c.name} 자라는 중 (오늘 물 줬어요 · ${c.days - p.stage}일 남음)`;
  return `💧 ${w}${c.emoji} ${c.name}에 물 주기 (${c.days - p.stage}일 남음${p.dry ? ` · ${p.dry}일째 목말라요!` : ''})`;
}
const plotAt = (i) => { const p = PLOTS[i]; return p ? { x: p.x, y: p.y - 12 } : null; };
function plotAction(i) {
  const p = S.garden[i];
  if (!p) return openSeedMenu(i);
  const c = cropOf(p);
  if (p.rot) { S.garden[i] = null; persist(); doPose('dig', { at: plotAt(i), color: '#6b4a2a', done: () => { sfx.select(); say(player, `썩은 ${c.name}을(를) 치웠어… 다음엔 매일 물 주자 🥲`, 2.6); } }); return; }
  if (p.stage >= c.days) {
    const fresh = p.season === c.season && !p.wilt, n = p.wilt ? 1 : (Math.random() < 0.3 ? 2 : 1) * (fresh ? 2 : 1);
    S.garden[i] = null; persist();
    doPose('pick', { at: plotAt(i), side: 18, item: c.emoji, color: '#8fdc6a', done: () => { bagAdd(c.id, n); sfx.fanfare(); renderBar();
    say(player, p.wilt ? `${c.emoji} ${c.name} ${n}개 수확… 시들어서 조금밖에 못 땄어 🥀` : `${c.emoji} ${c.name} ${n}개 수확!${fresh ? ' 제철이라 주렁주렁~ 🌟' : ' 직접 키우니까 뿌듯해~'}`, 2.6);
    addXP(p.wilt ? 4 + c.days : 8 + c.days * 2, '수확'); daily('harvest'); } });
    return;
  }
  if (p.water === S.dayCount) { say(player, '오늘은 벌써 물을 줬어. 내일 또 주자 💧', 2); return; }
  p.water = S.dayCount; persist(); sfx.ok(); say(player, '쪼르르~ 쑥쑥 자라라! 💧', 1.8);
  doPose('water', { at: plotAt(i), side: 18, done: () => { plotSplash[i] = 1; addXP(2, '물 주기'); daily('water'); } });
}
function openSeedMenu(i) {
  sfx.ok();
  openMenu({
    title: '🌱 어떤 씨앗을 심을까요?',
    desc: () => `매일 물을 주면 하루에 한 단계씩 자라요. 다 자라면 선착장 앞 🧺 특산물 가게에 팔 수 있어요.<br>🌟 <b>제철</b> 작물을 심으면 수확이 두 배! 지금은 ${SEASONS[S.season][1]} ${SEASONS[S.season][0]}이에요.<br>내 코인 🪙 ${S.coins} · 레벨 ${S.level}`,
    items: () => [
      ...CROPS.map((c) => ({
        label: `${c.emoji} ${c.name} 씨앗${c.season === S.season ? ' 🌟제철' : ''}`, right: S.level < c.lv ? `🔒 Lv.${c.lv}` : `🪙${c.seed} · ${c.days}일 · 판매 🪙${c.sell}`, dim: S.level < c.lv || S.coins < c.seed,
        act: () => {
          if (S.level < c.lv) { sfx.no(); toast(`레벨 ${c.lv}이 되면 심을 수 있어요 ⭐`); return true; }
          if (S.coins < c.seed) { sfx.no(); toast('코인이 모자라요 🪙'); return true; }
          S.coins -= c.seed; S.garden[i] = { crop: c.id, stage: 0, water: S.dayCount, season: S.season }; persist(); sfx.ok(); doPose('dig', { at: plotAt(i), dur: 0.9, done: () => doPose('water', { at: plotAt(i), side: 18, dur: 0.9, done: () => { plotSplash[i] = 1; } }) });
          toast(`${c.emoji} ${c.name} 씨앗을 심고 물도 줬어요! 내일부터 매일 물을 주세요 💧`, 3.4); daily('water');
          return false;
        },
      })),
      { label: '그만두기', act: () => false },
    ],
  });
}
NEW_DAY_HOOKS.push(() => {
  // 물을 준 작물은 한 단계 자라요. 이틀 연속 못 받으면 시들어서(🥀) 수확이 1개로 줄고, 사흘이면 썩어서 버려야 해요
  let grew = 0, thirsty = 0, wilted = 0, rotted = 0;
  for (const p of S.garden) {
    if (!p || p.rot) continue; const c = cropOf(p); if (!c || p.stage >= c.days) continue; // 다 자란 건 물이 필요 없어요
    if (p.water === S.dayCount - 1) { p.stage++; p.dry = 0; grew++; continue; }
    p.dry = (p.dry || 0) + 1;
    if (p.dry >= 3) { p.rot = true; rotted++; } else if (p.dry >= 2) { if (!p.wilt) wilted++; p.wilt = true; } else thirsty++;
  }
  const msg = rotted ? `🤢 물을 사흘 못 받은 작물 ${rotted}개가 썩어 버렸어요… 텃밭에서 치워 주세요`
    : wilted ? `🥀 이틀째 물을 못 받은 작물 ${wilted}개가 시들었어요! 수확이 줄어요. 내일도 못 받으면 썩어요`
    : grew ? `🌱 텃밭 작물이 쑥 자랐어요!${thirsty ? ' (물을 못 받은 작물은 그대로 · 내일도 안 주면 시들어요)' : ''}`
    : thirsty ? '🌱 텃밭 작물이 목말라해요. 오늘도 안 주면 시들어요 💧' : '';
  if (msg) setTimeout(() => toast(msg, 4), 5000);
});
const plotSplash = [0, 0, 0, 0, 0, 0];
// 밭 한 칸 그리기 (x, y = 왼쪽 위, 28×26)
// row: null = 흙(+물 뿌리는 효과) · 9 / 20 = 그 줄의 작물만
function drawPlot(g, i, x, y, t, row = null) {
  const p = S.garden[i], c = cropOf(p), wet = p && p.water === S.dayCount;
  if (row === null) {
    px('#5a3018', x, y, 28, 26, g);
    px(wet ? '#6e4024' : '#8a5530', x + 1, y + 1, 26, 24, g);
    for (let r = 4; r < 24; r += 6) { px(wet ? '#5a331d' : '#6e4024', x + 2, y + r, 24, 2, g); px(wet ? '#7e4c2c' : '#a56a3e', x + 2, y + r + 2, 24, 1, g); }
    if (plotSplash[i] > 0) { for (let k = 0; k < 8; k++) px('#bfe8ff', x + 3 + ((k * 7 + t * 40) % 22), y + 4 + ((k * 5 + t * 30) % 18), 1, 2, g); plotSplash[i] -= 1 / 60; }
    return;
  }
  if (c && p.rot) { // 썩은 작물: 갈색으로 쓰러져 있어요
    for (const [ox, oy] of [[7, row], [20, row]]) { px('#5b4a2a', x + ox - 3, y + oy - 2, 7, 2, g); px('#3d3220', x + ox - 1, y + oy - 3, 3, 1, g); px('#7a8a3a', x + ox + 2, y + oy - 3, 1, 1, g); }
  } else if (c) {
    const k = Math.min(1, (p.stage + 1) / (c.days + 1)), ripe = p.stage >= c.days, W = p.wilt;
    for (const [ox, oy] of [[7, row], [20, row]]) {
      const h = 2 + Math.round(k * 7), bx = x + ox, by = y + oy;
      const g1 = W ? '#9a8a3a' : '#3f9a3a', g2 = W ? '#b8a248' : '#58b947', g3 = W ? '#a89040' : '#4fa83f'; // 시들면 누렇게
      px(g1, bx, by - h, 1, h, g); px(g2, bx - 2, by - h + (W ? 2 : 1), 2, 1, g); px(g2, bx + 1, by - h + (W ? 3 : 2), 2, 1, g);
      if (k > 0.5) { px(g3, bx - 3, by - h + (W ? 5 : 3), 3, 2, g); px(g3, bx + 1, by - h + (W ? 6 : 4), 3, 2, g); }
      if (ripe) { const bob = Math.sin(t * 3 + i + ox) > 0 ? 0 : 1; disc(c.color, bx, by - h - 1 + bob, 2, g); px('#ffffff', bx - 1, by - h - 2 + bob, 1, 1, g); }
    }
  }
}

/* ---------- 🍉 해바라기 밭 수박 (하루 하나) ---------- */
const melonSpot = () => (save.get('pxMelonDay', -1) === S.dayCount ? -1 : S.dayCount % MELON_SPOTS.length);
function drawMelon(g, x, y, t) {
  disc('rgba(30,50,20,.3)', x, y, 6, g, 0.4);
  disc('#2f7a2e', x, y - 5, 6, g, 0.8); for (let k = -4; k <= 4; k += 3) px('#58b947', x + k, y - 9, 1, 8, g);
  if (Math.sin(t * 4) > 0.6) px('#ffffff', x - 3, y - 8, 2, 1, g);
}
function pickMelon() {
  const ms = MELON_SPOTS[melonSpot()];
  save.set('pxMelonDay', S.dayCount);
  doPose('pick', { at: ms && { x: ms[0] * T + 8, y: ms[1] * T + 10 }, side: false, item: '🍉', color: '#5fb85a', done: () => { bagAdd('melon', 1); renderBar(); sfx.fanfare(); say(player, '🍉 우와, 수박이다! 시원하겠다~', 2.6); addXP(5, '수박 찾기'); } });
}

/* ---------- 🚲 자전거 대여소 ---------- */
// 빌릴 때 🪙10. 빌린 날 · 다음 날까지 반납하면 끝.
// 그 뒤로는 하루마다 연체료 🪙3이 쌓이고, 반납할 때 내요. 늦은 날만큼 다시 빌릴 수 없어요.
let riding = false;
const BIKE_RENT = 10, BIKE_LATE_FEE = 3;
if (S.bikeBanUntil == null) S.bikeBanUntil = save.get('bikeBanUntil', 0);
const bikeOverdue = () => (S.bikeRented ? S.dayCount - (S.bikeRentDay ?? S.dayCount) : 0);
const bikeLateDays = () => Math.max(0, bikeOverdue() - 1); // 반납 기한(다음 날)을 넘긴 날 수
const bikeBanLeft = () => Math.max(0, (S.bikeBanUntil || 0) - S.dayCount);
const bikeLabel = () => S.bikeRented ? (bikeLateDays() > 0 ? `🚲 자전거 반납하기 (⚠️ 연체료 🪙${bikeLateDays() * BIKE_LATE_FEE})` : '🚲 자전거 반납하기')
  : bikeBanLeft() > 0 ? `🚲 연체로 대여 금지 (${bikeBanLeft()}일 남음)` : `🚲 자전거 빌리기 (🪙${BIKE_RENT})`;
function bikeStand() {
  if (!S.bikeRented) {
    if (bikeBanLeft() > 0) { sfx.no(); toast(`🚫 지난번 반납이 늦어서 ${bikeBanLeft()}일 동안은 빌릴 수 없어요`, 3.5); return; }
    if (S.coins < BIKE_RENT) { sfx.no(); toast(`🪙 대여료 ${BIKE_RENT}개가 모자라요`); return; }
    S.coins -= BIKE_RENT; S.bikeRented = true; S.bikeRentDay = S.dayCount; S.bikeFee = 0; persist(); renderBar();
    riding = true; sfx.coin();
    toast(`🚲 🪙${BIKE_RENT}을 내고 자전거를 빌렸어요! B 키로 타고 내릴 수 있어요. 내일까지 반납해 주세요~`, 4.5);
    return;
  }
  const late = bikeLateDays(), fee = late * BIKE_LATE_FEE, paid = Math.min(fee, Math.max(0, S.coins));
  S.coins -= paid; S.bikeRented = false; S.bikeRentDay = null; S.bikeFee = 0;
  if (late > 0) S.bikeBanUntil = S.dayCount + late;
  persist(); renderBar();
  riding = false;
  if (late > 0) { sfx.no(); toast(`자전거를 반납했어요. ${late}일 늦어서 연체료 🪙${paid}${paid < fee ? ` (모자란 ${fee - paid}개는 봐줬어요)` : ''}을 냈어요. ${late}일 동안은 빌릴 수 없어요 🚫`, 5); }
  else { sfx.ding(); toast('제때 반납해 줘서 고마워요! 또 타러 와요~ 🚲', 3); }
}
NEW_DAY_HOOKS.push(() => {
  if (!S.bikeRented) return;
  const d = bikeOverdue(), late = bikeLateDays();
  if (d === 1) setTimeout(() => toast('🚲 자전거를 빌린 지 하루가 지났어요! 오늘 광장 옆 대여소에 반납해 주세요', 4.5), 3200);
  else if (late > 0) setTimeout(() => { sfx.no(); toast(`🚲 자전거 반납이 ${late}일 늦었어요… 연체료가 🪙${late * BIKE_LATE_FEE}개 쌓였어요. 늦은 날만큼 다시 못 빌려요!`, 5); }, 3200);
});
keyHooks.push((code) => {
  if (code !== 'KeyB') return false;
  if (!S.bikeRented) { toast('🚲 광장 북서쪽 자전거 대여소에서 빌릴 수 있어요'); return true; }
  riding = !riding; sfx.select();
  return true;
});
