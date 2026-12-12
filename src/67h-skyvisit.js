/* =========================================================
   ☁️ 온라인 친구 하늘섬 구경 가기
   친구에게 물어보고(문이 열려 있으면) 친구가 놓은 기념품 · 친구가 그린 그림 그대로
   하늘섬을 보여 줘요. 구경만 할 수 있어요 (꾸미기는 내 하늘섬에서).
   ========================================================= */
const SKY_ART_MAX = 24; // 한 번에 보내는 그림 수 (서버가 받는 크기)
let skyPending = null;
function requestSkyVisit(p) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (skyPending) return;
  skyPending = { id: p.id, name: p.name, timer: setTimeout(() => { skyPending = null; toast(`☁️ ${p.name}님이 대답이 없어요`, 2.5); }, 8000) };
  netSend({ t: 'skyvisit', to: p.id });
  say(player, '하늘섬 구경 가도 돼? ☁️', 2.5);
}
function onSkyVisit(m) {
  const p = ON.peers.get(m.from); if (!p) return;
  if (!save.get('doorOpen', true)) { netSend({ t: 'skyres', to: m.from, ok: false, why: 'closed' }); return; }
  const art = S.myArt.filter((a) => S.skyItems.includes(a.id)).slice(-SKY_ART_MAX).map((a) => ({ id: a.id, name: a.name, px: a.px }));
  const layout = {}; for (const [k, L] of Object.entries(S.skyLayout || {})) if (Array.isArray(L)) layout[k] = [+L[0] || 0, +L[1] || 0, +L[2] || 0, !!L[3]];
  netSend({ t: 'skyres', to: m.from, ok: true, sky: { items: S.skyItems.slice(0, 60), layout, art } });
  sfx.ding(); toast(`☁️ ${p.name}님이 내 하늘섬을 구경하러 와요!`, 3.5);
  addLog('', `☁️ ${p.name}님이 내 하늘섬을 구경하러 왔어요`, true);
}
function skyArtFromPx(pxs) {
  return art(24, 28, 12, 26, (g) => {
    shadow(g, 12, 26, 8); px('#c8c0d8', 4, 22, 16, 4, g); px('#e8e0f4', 5, 22, 14, 1, g);
    for (let i = 0; i < MYART_N * MYART_N; i++) { const c = MYART_PAL[parseInt(pxs[i], 16) || 0]; if (c) px(c, 2 + (i % MYART_N), 2 + Math.floor(i / MYART_N), 1, 1, g); }
  });
}
function onSkyRes(m) {
  const v = skyPending; if (!v || v.id !== m.from) return;
  clearTimeout(v.timer); skyPending = null;
  if (!m.ok || !m.sky) { sfx.no(); toast(m.why === 'closed' ? `☁️ ${v.name}님이 문을 닫아 두었어요` : `☁️ ${v.name}님 하늘섬에 갈 수 없어요`, 3); return; }
  if (state !== 'play' || !SC.outdoor) return;
  // 받은 정보는 믿지 말고 아는 것만 골라 써요
  const h = m.sky, art = (Array.isArray(h.art) ? h.art : []).filter((a) => a && /^[a-z0-9_]{1,20}$/i.test(a.id) && /^[0-9a-f]{400}$/i.test(a.px)).slice(0, SKY_ART_MAX);
  const known = new Set([...SOUVENIRS.map((s) => s.id), ...art.map((a) => a.id)]);
  const layout = {}; for (const [k, L] of Object.entries(h.layout || {})) if (known.has(k) && Array.isArray(L)) layout[k] = [clamp(+L[0] || 0, -17, 17), clamp(+L[1] || 0, -11, 11), +L[2] || 0, !!L[3]];
  startSkyVisit({ name: v.name, hostId: v.id, items: (h.items || []).filter((id) => known.has(id)), layout, art });
}
function startSkyVisit(d) {
  if (SKYV) endSkyVisit(true);
  if (riding) riding = false;
  const sc = islandScene('sky');
  const objs = d.art.map((a, i) => ({ souvenir: 'v:' + a.id, vid: a.id, slot: MYART_SLOTS[i % MYART_SLOTS.length], x: 0, y: 0, ...skyArtFromPx(a.px) }));
  for (const o of objs) sc.tall.push(o);
  SKYV = { ...d, objs, arrived: false };
  if (!sc.skyVisitSign) { // 친구 하늘섬에서 나가는 표지판 (구경할 때만 보여요)
    sc.skyVisitSign = true;
    sc.inter.push({ x: sc.arrive.x - 2.5 * T, y: sc.arrive.y + 4, get r() { return SKYV ? 20 : 0; }, get label() { return SKYV ? `🏠 ${SKYV.name}님 하늘섬에서 나오기 (내 하늘섬으로)` : ''; }, action: () => { const n = SKYV && SKYV.name; endSkyVisit(); sfx.select(); toast(`☁️ ${n}님 하늘섬 구경 끝! 여긴 내 하늘섬이에요`, 2.8); } });
  }
  refreshSky(sc);
  goScene(sc, sc.arrive.x, sc.arrive.y, 1, () => {
    if (SKYV) SKYV.arrived = true;
    say(player, `${d.name}님 하늘섬 구경 왔어요~ ☁️`, 3); addXP(3, '친구 하늘섬 구경');
    const n = d.art.length; toast(`☁️ ${d.name}님의 하늘섬이에요! 기념품 ${d.items.filter((id) => SOUVENIRS.some((s) => s.id === id)).length}개${n ? ` · 그림 ${n}개` : ''} (구경만 할 수 있어요)`, 4);
  });
}
function endSkyVisit(quiet = false) {
  const V = SKYV; if (!V) return;
  const sc = ISL_SCENES.sky; SKYV = null;
  if (sc) { sc.tall = sc.tall.filter((o) => !V.objs.includes(o)); refreshSky(sc); }
}
// 하늘섬을 떠나면 구경도 끝
drawHooks.push(() => { if (SKYV && SKYV.arrived && SC.id !== 'sky') endSkyVisit(); });
// 화면 위에 "누구의 하늘섬" 표시
screenHooks.push((g) => {
  if (!SKYV || SC.id !== 'sky' || state === 'title') return;
  const text = `☁️ ${SKYV.name}님의 하늘섬`, fs = Math.round(7 * SCALE);
  g.font = `${fs}px Galmuri11, monospace`; const w = g.measureText(text).width + fs * 1.4, x = cv.width / 2 - w / 2, y = fs * 10.5;
  g.fillStyle = 'rgba(255,250,240,0.92)'; g.fillRect(x, y, w, fs * 1.8); g.strokeStyle = '#8a6ad6'; g.lineWidth = Math.max(2, SCALE * 0.6); g.strokeRect(x, y, w, fs * 1.8);
  g.fillStyle = '#5b3a8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, y + fs * 0.95);
});
