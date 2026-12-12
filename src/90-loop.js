/* =========================================================
   🔁 메인 루프
   ========================================================= */
let last = performance.now();
// 어느 단계에서 오류가 나면 어디서 났는지 적어서 오류 화면을 띄워요
const run = (name, fn) => { try { fn(); } catch (e) { reportErr(name, e); } };
function frame() {
  if (crashed) return; // 오류 화면이 뜨면 게임을 멈춰요
  requestAnimationFrame(frame);
  // 브라우저마다 화면 시각을 다르게 줄 수 있어서(Edge 등) 늘 같은 시계로 재요. 시간이 거꾸로 가지 않게 0 ~ 0.05초로 묶어요
  const now = performance.now();
  const dt = clamp((now - last) / 1000, 0, 0.05) || 0; last = now; elapsed += dt;
  run('player', () => {
    if (state === 'title') { // 시작 화면에선 마을을 천천히 둘러봐요
      player.x = CX * T + Math.sin(elapsed * 0.15) * 160; player.y = CY * T + Math.cos(elapsed * 0.11) * 90;
    } else updatePlayer(dt);
  });
  run('updateNPCs', () => updateNPCs(dt));
  run('updateClock', () => updateClock(dt));
  run('updateHP', () => updateHP(dt));
  run('findNear', () => findNear());
  run('updateOnline', () => updateOnline(dt));
  run('updatePets', () => { updatePets(dt); petIdle(dt); });
  run('updateFade', () => updateFade(dt));
  run('render', () => render());
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  run('fadeDraw', () => fadeDraw());
  run('Mini', () => { if (state === 'mini') updateMini(dt); });
  run('Deco', () => { if (state === 'deco') updateDeco(dt); });
  run('Fishing', () => { if (state === 'fish') updateFishing(dt); });
  run('Stars', () => { if (state === 'stars') updateStars(dt); });
  run('Wish', () => { if (state === 'wish') updateWish(dt); });
  run('SkyDeco', () => { if (state === 'skydeco') updateSkyDeco(dt); });
  run('Fireworks', () => { if (state === 'fireworks') updateFireworks(dt); });
  run('updateFun', () => updateFun(dt));
  run('updateHangout', () => updateHangout(dt));
  run('updateOnHang', () => updateOnHang(dt));
  run('updateOnPlay', () => updateOnPlay(dt));
  run('updatePose', () => updatePose(dt));
  run('updateIslands', () => updateIslands(dt));
  run('updateSeasons', () => updateSeasons(dt));
  run('updateBugs', () => updateBugs(dt));
  run('updateMinimap', () => updateMinimap(dt));
  run('checkSize', () => checkSize());
  run('updateHUD', () => updateHUD());
  run('updateBubbles', () => updateBubbles());
}
// 시작 화면에서는 플레이어를 숨겨 둬요
const realStart = { ...startPos };
const _startGame = startGame;
startGame = function () { player.x = realStart.x; player.y = realStart.y; player.dir = 0; _startGame(); };
window.__px = { S, player, npcs, ON, get state() { return state; }, warp: (tx, ty) => { player.x = tx * T + 8; player.y = ty * T + 8; }, peek: (e) => eval(e) };
document.fonts.ready.then(() => requestAnimationFrame(frame));
