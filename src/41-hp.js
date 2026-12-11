/* =========================================================
   💪 체력 — 걷고 달리면 조금씩 줄고, 음식을 먹거나 집 침대에서 자면 차요
   체력이 다 떨어지면 달릴 수 없고 천천히 걸어요
   ========================================================= */
const HP = { saveT: 0, warned: 0, pop: null };
S.hp = clamp(+S.hp || 0, 0, 100);
const hpTired = () => S.hp <= 0;
function updateHP(dt) {
  if (state !== 'play' || SC.id === 'house') return; // 집 안에서는 줄지 않아요
  const rate = !player.moving ? 0.025 : riding ? 0.07 : player.running && !hpTired() ? 0.3 : 0.12;
  S.hp = Math.max(0, S.hp - rate * dt);
  if ((HP.saveT += dt) > 8) { HP.saveT = 0; save.set('hp', Math.round(S.hp * 10) / 10); }
  if (S.hp <= 30 && HP.warned < 1) { HP.warned = 1; toast('💪 체력이 줄었어요. 🍙 음식을 먹거나 집 🛏️ 침대에서 자면 다시 차요', 4); }
  if (S.hp <= 0 && HP.warned < 2) { HP.warned = 2; say(player, '헥헥… 너무 지쳤어 😵', 2.5); toast('😵 체력이 바닥났어요! 달릴 수 없어요 · 가방의 음식을 F 로 먹어 보세요', 4.5); }
}
function gainHP(n, why = '') {
  const before = S.hp; S.hp = Math.min(100, S.hp + n); save.set('hp', Math.round(S.hp * 10) / 10);
  if (S.hp > 30) HP.warned = 0; else if (S.hp > 0) HP.warned = Math.min(HP.warned, 1);
  const got = Math.round(S.hp - before);
  if (got > 0) HP.pop = { text: `❤️ +${got}${why ? ' · ' + why : ''}`, until: performance.now() + 1800 };
}
// 먹은 것에 따라 차는 양: 비싼 음식일수록 많이 (재료는 조금)
const eatHP = (k) => { const f = FOODS[k]; gainHP(f ? clamp(10 + f.price * 3, 12, 40) : 8, '냠냠'); };
