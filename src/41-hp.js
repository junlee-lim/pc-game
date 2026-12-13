/* =========================================================
   💪 체력 — 걷고 달리면(자전거 포함) 조금씩 줄고, 음식을 먹거나 집 침대에서 자면 차요
   체력이 다 떨어지면 달릴 수 없고 천천히 걸어요.
   바닥난 채로 계속 돌아다니면 😵 쓰러져요 → 집에서 깨어나요 (병원비 코인 · 시간이 흘러요)
   ========================================================= */
const HP = { saveT: 0, warned: 0, pop: null, zeroT: 0 };
const FAINT_AFTER = 20; // 체력 0 으로 이만큼(초) 돌아다니면 쓰러져요
const faintFee = () => (S.coins <= 0 ? 0 : Math.round(S.coins * 0.1)); // 병원비: 가진 코인의 10%
S.hp = clamp(+S.hp || 0, 0, 100);
const hpTired = () => S.hp <= 0;
function updateHP(dt) {
  if (state !== 'play' || SC.id === 'house') return; // 집 안에서는 줄지 않아요
  const rate = !player.moving ? 0.025 : (riding || player.running) && !hpTired() ? 0.3 : 0.12; // 자전거도 달리기만큼 체력이 빨리 줄어요
  S.hp = Math.max(0, S.hp - rate * dt);
  if ((HP.saveT += dt) > 8) { HP.saveT = 0; save.set('hp', Math.round(S.hp * 10) / 10); }
  if (S.hp <= 30 && HP.warned < 1) { HP.warned = 1; toast('💪 체력이 줄었어요. 🍙 음식을 먹거나 집 🛏️ 침대에서 자면 다시 차요', 4); }
  if (S.hp <= 0 && HP.warned < 2) { HP.warned = 2; say(player, '헥헥… 너무 지쳤어 😵', 2.5); toast('😵 체력이 바닥났어요! 달릴 수 없어요 · 이대로 계속 돌아다니면 쓰러져요! 🎒 가방(I)의 음식을 먹어 보세요', 5); }
  // 바닥난 채로 돌아다니면 점점 쓰러질 것 같아요
  if (S.hp > 0) HP.zeroT = 0;
  else if (player.moving) {
    HP.zeroT += dt;
    if (HP.zeroT > FAINT_AFTER / 2 && HP.warned < 3) { HP.warned = 3; say(player, '어지러워… 🥴', 2.5); toast(`🥴 눈앞이 빙글빙글… 곧 쓰러지겠어요! 음식을 먹거나 집에서 쉬어요 (쓰러지면 병원비 🪙${faintFee()})`, 4.5); }
    if (HP.zeroT >= FAINT_AFTER) faint();
  }
}
// 😵 쓰러지기: 이웃이 집까지 데려다줘요. 병원비를 내고, 3시간이 흘러요
function faint() {
  HP.zeroT = 0; state = 'busy'; riding = false;
  say(player, '털썩… 😵', 1.5); sfx.no();
  setTimeout(() => {
    fadeDir = 1;
    fadeFn = () => {
      if (follower) setFollower(null);
      roomOwner = null;
      const sc = buildHouseRoom(S, null);
      if (SC.onLeave) SC.onLeave();
      SC = sc; if (sc.onEnter) sc.onEnter();
      player.x = sc.bed.x + 22; player.y = sc.bed.y + 12; player.dir = 0;
      const fee = faintFee();
      S.coins -= fee; advanceClock(180); S.hp = 0; gainHP(40, '푹 쉬었어요'); HP.warned = 0; persist(); renderBar();
      fadeDir = -1; state = 'play';
      setTimeout(() => {
        sfx.no();
        openMenu({
          title: '😵 길에서 쓰러졌어요…',
          desc: () => `너무 지쳐서 쓰러진 걸 이웃이 발견하고 집까지 데려다줬어요.<br>🏥 병원비 <b>🪙${fee}</b>을(를) 냈어요 · ⏰ 3시간 동안 잠들어 있었어요 · 💪 체력 40<br>체력이 줄면 🍙 음식을 먹거나 🛏️ 침대에서 푹 자요!`,
          items: () => [{ label: '다음엔 조심할게요…', act: () => false }],
        });
      }, 500);
    };
  }, 900);
}
function gainHP(n, why = '') {
  const before = S.hp; S.hp = Math.min(100, S.hp + n); save.set('hp', Math.round(S.hp * 10) / 10);
  if (S.hp > 30) HP.warned = 0; else if (S.hp > 0) HP.warned = Math.min(HP.warned, 1);
  const got = Math.round(S.hp - before);
  if (got > 0) HP.pop = { text: `❤️ +${got}${why ? ' · ' + why : ''}`, until: performance.now() + 1800 };
}
// 먹은 것에 따라 차는 양: 비싼 음식일수록 많이 (재료는 조금)
// homemade: 직접 만든 음식은 체력이 더 차요 (HOMEMADE_HP)
// 🍙 먹거나 마시는 모습 (못 움직이게 막진 않아요)
const DRINKS = /🥤|🧋|🍵|🥛|🍼|🫖|☕|🧃|🍹|🥥|🍶/;
function eatPose(k) { const f = FOODS[k]; if (!f || (typeof POSE !== 'undefined' && POSE.kind)) return; const dr = DRINKS.test(f.emoji); doPose(dr ? 'drink' : 'eat', { lock: false, item: f.emoji, color: dr ? (/🥛|🍼/.test(f.emoji) ? '#ffffff' : /🍵|🫖/.test(f.emoji) ? '#9cc860' : '#ffb4c8') : null, dur: 1.2 }); }
const eatHP = (k, homemade = false) => { eatPose(k); const f = FOODS[k]; const base = f ? f.hp ?? clamp(10 + f.price * 3, 12, 40) : 8; gainHP(base + (homemade ? HOMEMADE_HP : 0), homemade ? '손수 만든 맛' : '냠냠'); };
// 가방 속 직접 만든 음식 개수 (가방에 있는 개수보다 많을 수 없어요)
if (!S.homemade) S.homemade = save.get('homemade', {});
const homemadeN = (k) => Math.min(S.homemade[k] || 0, S.bag[k] || 0);
