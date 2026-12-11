/* =========================================================
   🔁 메인 루프
   ========================================================= */
let last = performance.now();
// 한 단계에서 오류가 나도 다음 단계 · 다음 화면은 계속 돌아가요
const run = (name, fn) => { try { fn(); } catch (e) { reportErr(name, e); } };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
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
  run('updateOnPlay', () => updateOnPlay(dt));
  run('updateIslands', () => updateIslands(dt));
  run('updateSeasons', () => updateSeasons(dt));
  run('updateBugs', () => updateBugs(dt));
  run('updateMinimap', () => updateMinimap(dt));
  run('updateHUD', () => updateHUD());
  run('updateBubbles', () => updateBubbles());
}
// 시작 화면에서는 플레이어를 숨겨 둬요
const realStart = { ...startPos };
const _startGame = startGame;
startGame = function () { player.x = realStart.x; player.y = realStart.y; player.dir = 0; _startGame(); };
window.__px = { S, player, npcs, ON, get state() { return state; }, warp: (tx, ty) => { player.x = tx * T + 8; player.y = ty * T + 8; }, peek: (e) => eval(e) };
document.fonts.ready.then(() => requestAnimationFrame(frame));
