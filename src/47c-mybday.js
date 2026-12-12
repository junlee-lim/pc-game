/* =========================================================
   🎂 내 생일 (진짜 생일 + 마을 생일)
   - 진짜 생일(월 · 일): 기기 날짜가 내 생일이면 마을 모두가 축하해 줘요 (1년에 한 번)
   - 마을 생일(계절 · 날): 마을 달력은 12일이 1년이라 자주 돌아와요
   - 생일엔 동물 친구에게 말을 걸면 축하해 주고 선물(코인 · 간식)을 줘요 (친구마다 하루 한 번)
   - 처음 시작할 때 고르고, 내 모습 바꾸기(🎂 내 생일)에서 언제든 바꿀 수 있어요
   ========================================================= */
if (S.myBday === undefined) S.myBday = save.get('myBday', null); // { m, d, gs, gd } · 안 정했으면 null
if (!S.myBdayGot) S.myBdayGot = save.get('myBdayGot', {}); // 친구별로 선물 받은 날 { 모모: 'g12' }
if (!S.myBdayDone) S.myBdayDone = save.get('myBdayDone', {}); // 축하 알림 본 날 { real: 2026, game: 12 }
const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const myBdayText = (b = S.myBday) => (b ? `${b.m}월 ${b.d}일 · 마을 ${SEASONS[b.gs][1]} ${SEASONS[b.gs][0]} ${b.gd}일` : '아직 안 정했어요');
function isMyRealBday() { const b = S.myBday, t = new Date(); return !!b && t.getMonth() + 1 === b.m && t.getDate() === b.d; }
function isMyGameBday() { const b = S.myBday; return !!b && b.gs === S.season && b.gd === S.seasonDay; }
// 오늘 받은 축하를 구분하는 열쇠: 진짜 생일이면 그 해, 아니면 마을 날짜
function myBdayKey() { return isMyRealBday() ? `r${new Date().getFullYear()}` : isMyGameBday() ? `g${S.dayCount}` : null; }

/* ---------- 🗓️ 생일 고르기 ---------- */
function openMyBdayMenu(first = false, then = null) {
  const cur = { ...(S.myBday || { m: 1, d: 1, gs: S.season, gd: S.seasonDay }) };
  const fixDay = () => { cur.d = Math.min(cur.d, MONTH_DAYS[cur.m - 1]); };
  const wrap = (v, lo, hi) => (v < lo ? hi : v > hi ? lo : v);
  const row = (label, right, d) => ({ label, right: `◀ ${right()} ▶`, prev: () => d(-1), next: () => d(1), act: () => { d(1); sfx.select(); return true; } });
  let done = false;
  openMenu({
    side: true,
    title: first ? '🎂 생일이 언제예요?' : '🎂 내 생일',
    desc: () => `<kbd>←</kbd><kbd>→</kbd> 로 바꿔 보세요<br>🗓️ <b>진짜 생일</b>: 그날이 되면 마을 모두가 축하해 줘요<br>🌸 <b>마을 생일</b>: 마을 달력(12일이 1년)에서 돌아올 때마다 친구들이 선물을 줘요`,
    items: () => [
      row('🗓️ 진짜 생일 · 월', () => `${cur.m}월`, (d) => { cur.m = wrap(cur.m + d, 1, 12); fixDay(); }),
      row('🗓️ 진짜 생일 · 일', () => `${cur.d}일`, (d) => { cur.d = wrap(cur.d + d, 1, MONTH_DAYS[cur.m - 1]); }),
      row('🌸 마을 생일 · 계절', () => `${SEASONS[cur.gs][1]} ${SEASONS[cur.gs][0]}`, (d) => { cur.gs = (cur.gs + d + 4) % 4; }),
      row('🌸 마을 생일 · 날', () => `${cur.gd}일`, (d) => { cur.gd = wrap(cur.gd + d, 1, 3); }),
      { label: '✅ 이걸로 할래요', act: () => { done = true; S.myBday = { ...cur }; persist(); sfx.ok(); toast(`🎂 내 생일: ${myBdayText()}`, 3); return false; } },
      { label: first ? '나중에 정할래요' : '◀ 뒤로 가기', act: () => false },
    ],
    onClose: () => { if (then) setTimeout(then, 0); if (done) setTimeout(checkMyBday, 600); },
  });
}

/* ---------- 🎉 생일 축하 ---------- */
// 하루(진짜 생일은 1년)에 한 번 알려 줘요
function checkMyBday() {
  if (!S.myBday) return;
  const year = new Date().getFullYear();
  if (isMyRealBday() && S.myBdayDone.real !== year) {
    S.myBdayDone.real = year; S.coins += 50; renderBar(); persist(); sfx.fanfare();
    toast(`🎉 생일 축하해요, ${ON.name}! 오늘은 진짜 생일이에요 · 마을에서 🪙50을 보냈어요 🎂`, 5.5);
    setTimeout(() => toast('🐻 동물 친구들에게 말을 걸어 보세요. 선물을 준비했대요!', 4), 5800);
    say(player, '오늘 내 생일이야! 🎂', 3);
  } else if (isMyGameBday() && S.myBdayDone.game !== S.dayCount) {
    S.myBdayDone.game = S.dayCount; persist(); sfx.fanfare();
    toast(`🎂 오늘은 내 마을 생일이에요! 동물 친구들에게 말을 걸어 보세요`, 4.5);
  }
}
NEW_DAY_HOOKS.push(() => setTimeout(checkMyBday, 6500));

const MY_BDAY_LINES = {
  모모: ['생일 축하해~! 냥냥! 🎉', '오늘의 주인공은 너야! 😸'],
  콩이: ['생일 축하해! 맛있는 거 같이 먹자 🍰', '케이크는 내가 반 먹어도 돼? 헤헤 😋'],
  보리: ['새, 생일 축하해…! 🥺💕', '이거… 내가 준비했어. 받아 줄래?'],
  솜이: ['…생일 축하해. 특별히 챙겨 주는 거야 👑', '흥, 오늘은 네가 제일 반짝이네.'],
  두부: ['생일 축하해~ 오늘은 푹 쉬어~ 🎂', '하암… 너 생일이라 낮잠도 참았어~'],
};
// 동물 친구에게 말을 걸면 축하 + 선물 (친구마다 생일 하루에 한 번) · 축하했으면 true
function myBdayGreet(n) {
  const key = myBdayKey();
  if (!key || S.myBdayGot[n.name] === key) return false;
  S.myBdayGot[n.name] = key;
  const lv = friendLv(n.name), coins = 5 + lv * 3;
  const food = pick(['tteok', 'fish', 'cotton', 'bingsu']);
  S.coins += coins; bagAdd(food, 1); renderBar();
  addFriendship(n, 2, true); persist(); sfx.fanfare();
  setTimeout(() => toast(`🎁 ${n.name}가 생일 선물로 🪙${coins}와 ${FOODS[food].emoji} ${FOODS[food].name}을(를) 줬어요`, 3.6), 900);
  return MY_BDAY_LINES[n.name] || ['생일 축하해! 🎉'];
}
