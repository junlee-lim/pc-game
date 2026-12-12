/* =========================================================
   🎂 내 생일 (진짜 생일 + 마을 생일)
   - 진짜 생일(월 · 일): 기기 날짜가 내 생일이면 마을 모두가 축하해 줘요 (1년에 한 번)
   - 마을 생일(계절 · 날): 마을 달력은 계절마다 30일 · 1년 120일이에요
   - 생일엔 동물 친구에게 말을 걸면 축하해 주고 선물(코인 · 간식)을 줘요 (친구마다 하루 한 번)
   - 생일엔 내 캐릭터가 고깔모자를 쓰고, 진짜 생일엔 색종이 가루가 흩날려요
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
    desc: () => `<kbd>←</kbd><kbd>→</kbd> 로 바꿔 보세요<br>🗓️ <b>진짜 생일</b>: 그날이 되면 마을 모두가 축하해 줘요<br>🌸 <b>마을 생일</b>: 마을 달력(계절마다 30일)에서 돌아올 때마다 친구들이 선물을 줘요`,
    items: () => [
      row('🗓️ 진짜 생일 · 월', () => `${cur.m}월`, (d) => { cur.m = wrap(cur.m + d, 1, 12); fixDay(); }),
      row('🗓️ 진짜 생일 · 일', () => `${cur.d}일`, (d) => { cur.d = wrap(cur.d + d, 1, MONTH_DAYS[cur.m - 1]); }),
      row('🌸 마을 생일 · 계절', () => `${SEASONS[cur.gs][1]} ${SEASONS[cur.gs][0]}`, (d) => { cur.gs = (cur.gs + d + 4) % 4; }),
      row('🌸 마을 생일 · 날', () => `${cur.gd}일`, (d) => { cur.gd = wrap(cur.gd + d, 1, SEASON_DAYS); }),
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
    throwConfetti(10, 1.4);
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
  if (isMyRealBday()) throwConfetti(3, 0.6); // 진짜 생일엔 선물 받을 때도 색종이 🎊
  setTimeout(() => toast(`🎁 ${n.name}가 생일 선물로 🪙${coins}와 ${FOODS[food].emoji} ${FOODS[food].name}을(를) 줬어요`, 3.6), 900);
  return MY_BDAY_LINES[n.name] || ['생일 축하해! 🎉'];
}

/* ---------- 🥳 생일엔 내 캐릭터도 고깔모자 ---------- */
// 진짜 생일 · 마을 생일 모두 고깔모자를 써요 (온라인 친구에게도 보여요)
let myBdayCache = { t: 0, on: false };
function isMyBdayToday() {
  const now = performance.now();
  if (now - myBdayCache.t > 1000) myBdayCache = { t: now, on: isMyRealBday() || isMyGameBday() };
  return myBdayCache.on;
}
function myEq() { return isMyBdayToday() ? { ...S.equipped, hat: 'party' } : S.equipped; }

/* ---------- 🎊 색종이 가루 (진짜 생일) ---------- */
const confettiCv = document.createElement('canvas');
confettiCv.id = 'confetti';
confettiCv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:30;image-rendering:pixelated';
document.body.appendChild(confettiCv);
const CONFETTI_COL = ['#ff8fb1', '#ffd166', '#7fd8be', '#8ec5ff', '#c8a2ff', '#ff9f68', '#ffffff'];
let confetti = [], confettiUntil = 0, confettiRaf = 0;
// sec 동안 위에서 색종이가 흩날려요 (많을수록 amount 를 크게)
function throwConfetti(sec = 8, amount = 1) {
  confettiUntil = Math.max(confettiUntil, performance.now() + sec * 1000);
  const W = innerWidth;
  for (let i = 0; i < 90 * amount; i++) confetti.push(newConfetto(W, -Math.random() * innerHeight * 0.8));
  if (!confettiRaf) { let last = performance.now(); const step = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; confettiRaf = drawConfetti(dt, now) ? requestAnimationFrame(step) : 0; }; confettiRaf = requestAnimationFrame(step); }
}
function newConfetto(W, y) {
  return { x: Math.random() * W, y, vx: (Math.random() - 0.5) * 40, vy: 50 + Math.random() * 70, s: 4 + Math.random() * 4, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 8, sw: Math.random() * 6.28, c: pick(CONFETTI_COL) };
}
function drawConfetti(dt, now) {
  const W = innerWidth, H = innerHeight;
  if (confettiCv.width !== W || confettiCv.height !== H) { confettiCv.width = W; confettiCv.height = H; }
  const g = confettiCv.getContext('2d'); g.clearRect(0, 0, W, H);
  const more = now < confettiUntil;
  for (const p of confetti) {
    p.sw += dt * 3; p.a += p.va * dt;
    p.x += (p.vx + Math.sin(p.sw) * 30) * dt; p.y += p.vy * dt;
    if (p.y > H + 10 && more) Object.assign(p, newConfetto(W, -10));
    g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(p.a);
    g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * Math.abs(Math.cos(p.sw)) / 2 - 1, p.s, p.s * Math.abs(Math.cos(p.sw)) + 2);
    g.restore();
  }
  confetti = confetti.filter((p) => p.y <= H + 10);
  if (!confetti.length) { g.clearRect(0, 0, W, H); return false; }
  return true;
}
