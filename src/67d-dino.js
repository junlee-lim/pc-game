/* =========================================================
   🦕 화석섬 공룡 — 뼈 8조각을 다 찾으면 박물관에 전시하고 그 공룡 인형을 받아요.
   목 긴 공룡 → 티라노 → 트리케라톱스 → 스테고사우루스 순서로, 그 뒤엔 무작위 공룡이 또 나와요.
   다시 완성하면 반짝(황금) 인형 · 코인. 인형은 집에 놓는 가구이면서 손에 드는 소품이에요.
   저장: S.isle.dinoCur (지금 찾는 공룡) · S.isle.dinoDone { id: 완성 횟수 } · S.isle.fossils (지금 공룡의 찾은 조각)
   ========================================================= */
const DINOS = [
  { id: 'neck', name: '목 긴 공룡', emoji: '🦕', col: '#7fc08a', dark: '#4f9a5a', names: {}, fact: '나뭇잎을 먹는 순한 공룡이에요. 긴 목으로 높은 나무 꼭대기 잎도 냠냠!' },
  { id: 'trex', name: '티라노사우루스', emoji: '🦖', col: '#e0784a', dark: '#a8502a', names: { arm: '짧은 앞다리', claw: '날카로운 이빨' }, fact: '이빨이 바나나만큼 컸대요! 그런데 앞다리는 아주 짧아서 손뼉을 못 쳤을지도 몰라요 👏' },
  { id: 'trike', name: '트리케라톱스', emoji: '🦏', col: '#d8b050', dark: '#a88030', names: { neck: '목 방패', claw: '뿔 세 개' }, fact: '얼굴에 뿔이 세 개! 목 뒤의 커다란 방패로 몸을 지켰어요 🛡️' },
  { id: 'stego', name: '스테고사우루스', emoji: '🦎', col: '#8a9ad6', dark: '#5a6aa8', names: { ribs: '등판', claw: '꼬리 가시' }, fact: '등에 커다란 판이 줄지어 있었어요. 뇌는 호두만큼 작았대요 🌰' },
];
for (const [k, d] of [['dinoCur', 0], ['dinoDone', {}]]) if (S.isle[k] === undefined) S.isle[k] = d;
const curDinoI = () => clamp(S.isle.dinoCur | 0, 0, DINOS.length - 1);
const curDino = () => DINOS[curDinoI()];
const partName = (k, d = curDino()) => d.names[k] || (FOSSIL_PARTS.find(([p]) => p === k) || [, k])[1];

/* ---------- 🧸 공룡 인형 (가구 + 손에 드는 소품) ---------- */
function drawDinoPlush(g, x, y, i, shiny, s = 1) {
  const d = DINOS[i], c = shiny ? '#ffd84a' : d.col, k = shiny ? '#d8a020' : d.dark, P = (cc, dx, dy, w, h) => px(cc, x + dx * s, y + dy * s, w * s, h * s, g);
  P(k, -4, -2, 2, 2); P(k, 1, -2, 2, 2); P(c, -5, -6, 9, 4); // 다리 · 몸
  if (d.id === 'neck') { P(c, 2, -11, 2, 6); P(c, 2, -12, 4, 2); P('#2b1a12', 4, -12, 1, 1); P(c, -8, -5, 3, 2); }
  if (d.id === 'trex') { P(c, 1, -10, 5, 4); P('#ffffff', 4, -7, 2, 1); P('#2b1a12', 3, -9, 1, 1); P(c, 2, -5, 2, 1); P(c, -8, -5, 3, 2); }
  if (d.id === 'trike') { P(k, 1, -10, 2, 5); P(c, 3, -8, 4, 3); P('#fff6e6', 6, -10, 1, 2); P('#fff6e6', 4, -10, 1, 2); P('#2b1a12', 4, -7, 1, 1); P(c, -7, -5, 2, 2); }
  if (d.id === 'stego') { for (let j = 0; j < 3; j++) P(k, -4 + j * 3, -8, 2, 2); P(c, 4, -6, 3, 2); P('#2b1a12', 5, -6, 1, 1); P(c, -8, -5, 3, 1); P('#fff6e6', -9, -6, 1, 1); }
  P('#ff8fb1', -2, -4, 2, 1); // 볼터치 같은 바느질
  if (shiny && Math.sin(elapsed * 5 + x) > 0.6) P('#ffffff', 5, -14, 1, 1);
}
DINOS.forEach((d, i) => {
  for (const shiny of [false, true]) {
    const id = `plush_${d.id}${shiny ? '_g' : ''}`, name = `${shiny ? '반짝 ' : ''}${d.name} 인형`;
    FURNITURE.push({ id, name, emoji: shiny ? '🌟' : d.emoji, price: 0, prize: true });
    FURN_ART[id] = () => art(28, 30, 14, 28, (g) => { shadow(g, 14, 28, 8); drawDinoPlush(g, 14, 27, i, shiny, 2); });
    FURN_DEFAULT[id] = [-5.6 + i * 1.3, shiny ? -2.6 : -3.4];
    SHOP_ITEMS.push({ id, name, emoji: shiny ? '🌟' : d.emoji, price: 0, slot: 'hand' });
  }
});
const DINO_HAND = (g, id, x, y) => { const m = /^plush_(\w+?)(_g)?$/.exec(id); if (!m) return false; const i = DINOS.findIndex((d) => d.id === m[1]); if (i < 0) return false; drawDinoPlush(g, x, y, i, !!m[2]); return true; };

/* ---------- 🦴 공룡마다 다른 뼈대 ---------- */
const _neckSkeleton = drawSkeleton;
drawSkeleton = function (g, x, y, has) { const d = curDino(); if (d.id === 'neck') return _neckSkeleton(g, x, y, has); drawBones(g, x, y, d.id, has); };
function drawBones(g, x, y, id, has) {
  px('#8a6a4a', x - 34, y - 3, 68, 3, g); px('#a8885a', x - 34, y - 3, 68, 1, g);
  const B = '#f4ecd8', D = '#c8b898', R = (c, dx, dy, w, h) => px(c, x + dx, y + dy, w, h, g);
  const chain = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) R(i % 2 ? D : B, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 3, 3); };
  const P = {
    trex: {
      leg: () => { R(B, -8, -24, 3, 21); R(B, 2, -24, 3, 21); R(B, -11, -4, 6, 2); R(B, -1, -4, 6, 2); },
      arm: () => { R(B, 10, -30, 2, 5); R(B, 11, -26, 3, 1); },
      spine: () => chain(-14, -32, 10, -36, 9), ribs: () => { for (let i = 0; i < 5; i++) R(B, -8 + i * 4, -32, 2, 8 - Math.abs(i - 2)); },
      neck: () => chain(10, -36, 16, -42, 3),
      skull: () => { R(B, 14, -52, 14, 9); R('#3b2a1a', 18, -50, 2, 2); R(B, 16, -43, 12, 3); },
      tail: () => chain(-14, -32, -34, -14, 8), claw: () => { for (let i = 0; i < 5; i++) R('#ffffff', 17 + i * 2.2, -44, 1, 2); },
    },
    trike: {
      leg: () => { for (const lx of [-12, -4, 8, 14]) R(B, lx, -16, 3, 13); },
      arm: () => { R(D, 8, -18, 3, 3); R(D, 14, -18, 3, 3); },
      spine: () => chain(-14, -22, 12, -24, 9), ribs: () => { for (let i = 0; i < 6; i++) R(B, -10 + i * 4, -22, 2, 7 - Math.abs(i - 2.5)); },
      neck: () => { R(D, 14, -36, 4, 14); R(B, 15, -35, 2, 12); },
      skull: () => { R(B, 17, -30, 12, 8); R('#3b2a1a', 22, -28, 2, 2); R(B, 27, -25, 4, 3); },
      tail: () => chain(-14, -22, -30, -10, 6), claw: () => { R('#ffffff', 23, -36, 2, 6); R('#ffffff', 27, -35, 2, 5); R('#ffffff', 29, -26, 3, 2); },
    },
    stego: {
      leg: () => { for (const lx of [-12, -5, 6, 12]) R(B, lx, -16, 3, 13); },
      arm: () => { R(D, 6, -17, 3, 2); R(D, 12, -17, 3, 2); },
      spine: () => { for (let i = 0; i < 9; i++) R(i % 2 ? D : B, -14 + i * 3, -24 - Math.sin(i / 2.6) * 6, 3, 3); },
      ribs: () => { for (let i = 0; i < 5; i++) { const px0 = -12 + i * 5, h = 6 + (2 - Math.abs(i - 2)) * 2; R(B, px0, -32 - h + 4, 4, h); } },
      neck: () => chain(12, -24, 18, -20, 3), skull: () => { R(B, 18, -22, 8, 5); R('#3b2a1a', 22, -21, 1, 1); },
      tail: () => chain(-14, -24, -30, -12, 6), claw: () => { R('#ffffff', -31, -18, 1, 4); R('#ffffff', -28, -19, 1, 4); },
    },
  }[id];
  for (const [k] of FOSSIL_PARTS) { if (has.includes(k)) P[k](); else { g.globalAlpha = 0.18; P[k](); g.globalAlpha = 1; } }
}

/* ---------- 🎉 뼈대 완성 → 전시 · 인형 · 다음 공룡 ---------- */
function completeDino() {
  const d = curDino(), n = (S.isle.dinoDone[d.id] || 0) + 1; S.isle.dinoDone[d.id] = n;
  const give = (id) => { if (!S.furniture.includes(id)) { S.furniture.push(id); if (typeof rebuildMyHouse === 'function') try { rebuildMyHouse(); } catch {} } if (!S.owned.includes(id)) S.owned.push(id); };
  let lines;
  if (n === 1) { give(`plush_${d.id}`); S.coins += 30; lines = [`${d.emoji} ${d.name} 뼈대를 완성했구먼! 박물관 전시실에 멋지게 세워 두겠네.`, `고마움의 뜻으로 ${d.name} 인형과 🪙30을 주지. 인형은 집에 놓아도 되고 손에 들고 다녀도 된다네!`]; }
  else if (n === 2) { give(`plush_${d.id}_g`); S.coins += 20; lines = [`오오! ${d.name}를 또 찾아냈어? 이번 뼈는 유난히 반짝이는구먼 ✨`, `특별한 반짝 ${d.name} 인형과 🪙20일세!`]; }
  else { S.coins += 30; lines = [`${d.name} 뼈대가 벌써 ${n}개째! 다른 박물관에 빌려줘야겠구먼 허허`, '빌려준 값으로 🪙30을 주겠네.']; }
  // 다음 공룡: 아직 못 만난 공룡이 있으면 순서대로, 다 만났으면 무작위
  const next = DINOS.findIndex((x) => !S.isle.dinoDone[x.id]);
  S.isle.dinoCur = next >= 0 ? next : pick(DINOS.map((_, i) => i).filter((i) => i !== curDinoI()));
  S.isle.fossils = []; persist(); renderBar(); sfx.fanfare(); addXP(15, '공룡 완성');
  roomTalk('🐢 거북 박사', [...lines, `이제 새로운 뼈가 묻혀 있다는 소문이 있네… 이번엔 ${curDino().emoji} ${curDino().name}일세! ✖ 자리를 파 보게.`]);
}
// 예전 저장: 목 긴 공룡을 이미 다 모았다면 인형을 주고 다음 공룡으로
if (S.isle.fossilDone && !S.isle.dinoDone.neck && S.isle.fossils.length >= FOSSIL_PARTS.length) {
  S.isle.dinoDone.neck = 1; S.isle.fossils = []; S.isle.dinoCur = 1; S.isle.dinoGift = 1;
  for (const id of ['plush_neck']) { if (!S.furniture.includes(id)) S.furniture.push(id); if (!S.owned.includes(id)) S.owned.push(id); }
  persist();
}
ISL_EXTRA.fossil = (I) => { if (S.isle.dinoGift) setTimeout(() => { if (SC.id !== 'fossil' || !S.isle.dinoGift) return; S.isle.dinoGift = 0; persist(); toast('🦕 목 긴 공룡 뼈대는 박물관 전시실로 옮겼어요! 거북 박사가 공룡 인형을 집으로 보내 줬어요. 이번엔 🦖 티라노 뼈를 찾아요', 5); }, 3500); };

/* ---------- 🏛️ 박물관 전시실 ---------- */
function drawDinoPedestal(g, x, y, i, t) {
  const d = DINOS[i], n = S.isle.dinoDone[d.id] || 0;
  shadow(g, x, y, 14); px('#d8ccb0', x - 13, y - 8, 26, 8, g); px('#ece4d0', x - 13, y - 9, 26, 2, g); px('#b8ac90', x - 11, y - 4, 22, 1, g);
  if (!n) { g.globalAlpha = 0.25; drawDinoPlush(g, x, y - 9, i, false, 2); g.globalAlpha = 1; g.fillStyle = '#8a7a6a'; emo(g, '❓', x, y - 22, 8); return; }
  drawDinoPlush(g, x, y - 9, i, n >= 2, 2);
  if (n >= 2) { g.fillStyle = '#c8a020'; g.font = '6px Galmuri11, sans-serif'; g.textAlign = 'center'; g.fillText(`×${n}`, x + 11, y - 1); }
}
function openDinoHall() {
  sfx.ok();
  openMenu({ title: '🏛️ 공룡 전시실', side: true, desc: () => `지금 찾는 공룡: ${curDino().emoji} ${curDino().name} (뼈 ${S.isle.fossils.length}/${FOSSIL_PARTS.length})<br>전시한 공룡을 골라서 이야기를 들어 봐요`,
    items: () => [...DINOS.map((d) => { const n = S.isle.dinoDone[d.id] || 0; return { label: n ? `${d.emoji} ${d.name}` : '❓ 아직 못 찾은 공룡', right: n ? `완성 ${n}번${n >= 2 ? ' · 🌟 반짝 인형' : ''}` : '', dim: !n, act: () => { if (!n) { sfx.no(); return true; } setTimeout(() => roomTalk(`${d.emoji} ${d.name}`, [d.fact, `(완성한 횟수: ${n}번)`]), 0); return false; } }; }), { label: '그만 보기', act: () => false }] });
}
