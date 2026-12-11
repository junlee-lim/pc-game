/* =========================================================
   🔁 메인 루프
   ========================================================= */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  if (state === 'title') { // 시작 화면에선 마을을 천천히 둘러봐요
    player.x = CX * T + Math.sin(elapsed * 0.15) * 160; player.y = CY * T + Math.cos(elapsed * 0.11) * 90;
  } else updatePlayer(dt);
  updateNPCs(dt);
  updateClock(dt);
  updateHP(dt);
  findNear();
  updateOnline(dt);
  updateFade(dt);
  render();
  fadeDraw();
  if (state === 'mini') updateMini(dt);
  if (state === 'deco') updateDeco(dt);
  if (state === 'fish') updateFishing(dt);
  if (state === 'stars') updateStars(dt);
  if (state === 'wish') updateWish(dt);
  if (state === 'skydeco') updateSkyDeco(dt);
  if (state === 'fireworks') updateFireworks(dt);
  updateFun(dt);
  updateOnPlay(dt);
  updateIslands(dt);
  updateSeasons(dt);
  updateBugs(dt);
  updateMinimap(dt);
  updateHUD();
  updateBubbles();
  requestAnimationFrame(frame);
}
// 시작 화면에서는 플레이어를 숨겨 둬요
const realStart = { ...startPos };
const _startGame = startGame;
startGame = function () { player.x = realStart.x; player.y = realStart.y; player.dir = 0; _startGame(); };
window.__px = { S, player, npcs, ON, get state() { return state; }, warp: (tx, ty) => { player.x = tx * T + 8; player.y = ty * T + 8; }, peek: (e) => eval(e) };
document.fonts.ready.then(() => requestAnimationFrame(frame));
