/* =========================================================
   다 모은 뒤에도 계속 할 거리
   🎋 붓글씨: 획 긋기 미니게임 → 족자 등급 ⭐~⭐⭐⭐ (금 족자 6장 → 🖌️ 명필 붓) + 📜 오늘의 글자 (하루 한 번 🪙5)
   🔭 천문대: 🪐 행성 퀴즈 (하루 한 번 3문제 · 다 맞힌 날 7번 → 토성 고리 머리띠)
             + 🌌 밤에 천체 망원경으로 오늘 밤 행성 찾기 (하루 한 번 🪙3 · 처음 찾으면 도감)
   ========================================================= */
SHOP_ITEMS.push({ id: 'mybrush', name: '명필 붓', emoji: '🖌️', price: 0, slot: 'hand' }, { id: 'saturnband', name: '토성 고리 머리띠', emoji: '🪐', price: 0, slot: 'hat' });

/* ---------- 🎋 붓글씨 ---------- */
const CALLI_DAY = [['하늘', '☁️'], ['바다', '🌊'], ['사랑', '💗'], ['친구', '🤝'], ['행복', '🍀'], ['노을', '🌇'], ['별', '⭐'], ['꽃', '🌼'], ['바람', '🍃'], ['구름', '☁️'],
  ['달', '🌙'], ['눈', '❄️'], ['비', '☔'], ['나무', '🌳'], ['마음', '💝'], ['미소', '😊'], ['가족', '🏡'], ['여름', '🌻'], ['가을', '🍁'], ['겨울', '⛄']];
const calliToday = () => CALLI_DAY[(S.dayCount * 7 + 3) % CALLI_DAY.length];
const calliGrades = () => roomGet('calliG', {});
const calliGrade = (w) => calliGrades()[w] || (roomGet('calli', []).includes(w) ? 1 : 0); // 예전에 쓴 족자는 ⭐1부터
const starText = (n, max = 3) => '⭐'.repeat(n) + '☆'.repeat(Math.max(0, max - n));
openCalli = function () {
  const got = roomGet('calli', []), [tw, te] = calliToday(), todayDone = isleToday('calliDay');
  const golds = CALLI.filter(([w]) => calliGrade(w) >= 3).length;
  openMenu({
    title: '🖌️ 붓글씨 쓰기', side: true,
    desc: () => `획마다 먹물이 ✨알맞을 때 붓을 그어요. 잘 쓸수록 족자 등급이 올라가요 (⭐⭐⭐ 금 족자)<br>족자 ${got.length}/${CALLI.length} · 금 족자 ${golds}/${CALLI.length}${S.owned.includes('mybrush') ? ' · 🖌️ 명필 붓을 받았어요' : ' · 모두 금 족자면 🖌️ 명필 붓'}`,
    items: () => [
      { label: `📜 오늘의 글자: ${te} ${tw}`, right: todayDone ? '✅ 오늘은 받았어요' : '⭐⭐ 이상이면 🪙5', act: () => { setTimeout(() => startMini(calliGame(tw, te, true)), 50); return false; } },
      ...CALLI.map(([w, e]) => ({ label: `${e} ${w}`, right: got.includes(w) ? starText(calliGrade(w)) : '아직 안 걸었어요', act: () => { setTimeout(() => startMini(calliGame(w, e, false)), 50); return false; } })),
      { label: '그만두기', act: () => false },
    ],
  });
};
function calliGame(word, emoji, daily) {
  const W = 640, H = 400, N = Math.max(4, word.length * 3); // 한 글자에 세 획
  const L = miniLv('calli');
  const g = { lvId: 'calli', title: `🖌️ "${word}" 쓰기`, k: 0, marks: [], needle: 0, dir: 1, t: 0, speed: 0.9 + (L - 1) * 0.18, band: 0.16 - (L - 1) * 0.015, center: rr(0.3, 0.7), msg: '먹물이 ✨ 구간에 오면 Space!', wait: 0, result: null, drops: [] };
  g.finish = () => {
    const pts = g.marks.reduce((a, m) => a + m, 0), quit = g.k < N;
    const grade = quit ? 0 : pts >= N * 2 - 1 ? 3 : pts >= N ? 2 : pts >= 2 ? 1 : 0;
    const got = roomGet('calli', []), isWall = CALLI.some(([w]) => w === word);
    const prev = isWall ? calliGrade(word) : 0, up = isWall && grade > prev;
    const dayPay = daily && grade >= 2 && !isleToday('calliDay');
    g.result = {
      up: grade >= 3,
      title: quit ? '붓을 내려놓았어요' : grade ? `"${word}" ${starText(grade)}` : '먹물이 번져 버렸어요… 🫧',
      text: quit ? '다음에 다시 써 봐요' : [isWall ? (up ? `족자가 ${starText(grade)}(으)로 올라갔어요!` : got.includes(word) ? `지금 족자는 ${starText(prev)} 그대로예요` : '') : '', dayPay ? '오늘의 글자 🪙5' : daily && grade < 2 && !isleToday('calliDay') ? '오늘의 글자는 ⭐⭐ 이상이어야 해요' : ''].filter(Boolean).join(' · ') || '연습이 됐어요',
      give: () => {
        if (!quit && grade) {
          if (!isleToday('calli')) { isleMark('calli'); addXP(5, '붓글씨'); }
          if (isWall) {
            const first = !got.includes(word); if (first) got.push(word);
            if (up) calliGrades()[word] = grade;
            if (first && got.length === CALLI.length) { S.coins += 20; setTimeout(() => { sfx.fanfare(); toast('🖌️ 족자 여섯 장을 모두 걸었어요! 판다 스님이 🪙20을 주셨어요', 4); }, 900); }
            if (CALLI.every(([w]) => calliGrade(w) >= 3) && !S.owned.includes('mybrush')) setTimeout(() => { sfx.fanfare(); gainWear('mybrush', '🎋 금 족자 여섯 장! 판다 스님이 '); }, 1800);
          }
          if (dayPay) { isleMark('calliDay'); S.coins += 5; }
          sfx.ding(); say(player, grade >= 3 ? `"${word}" 정말 반듯하다! ${emoji}` : `"${word}" ${emoji} 썼다!`, 2.4);
        } else if (!quit) say(player, '붓에 먹물이 너무 많았나 봐… 🫧', 2.2);
        persist(); renderBar();
      },
    };
  };
  g.key = (code) => {
    if (!['Space', 'Enter', 'KeyE'].includes(code) || g.wait > 0 || g.k >= N) return;
    const d = Math.abs(g.needle - g.center), m = d <= g.band * 0.4 ? 2 : d <= g.band ? 1 : 0;
    g.marks.push(m); g.k++;
    if (m === 2) { beep(660, 0.08, 'triangle', 0.05); g.msg = pick(['✨ 힘찬 획!', '✨ 반듯해요!', '✨ 멋진 획!']); }
    else if (m === 1) { beep(520, 0.08, 'triangle', 0.04); g.msg = '좋아요, 쓱~'; }
    else { sfx.no(); g.msg = g.needle > g.center ? '앗, 먹물이 너무 많아요!' : '앗, 먹물이 모자라요!'; g.drops.push({ x: rr(170, 470), y: rr(150, 320), r: rr(6, 14) }); }
    g.center = rr(0.25, 0.75); g.wait = 0.35;
    if (g.k >= N) { g.wait = 1; g.msg = '다 썼어요!'; }
  };
  g.update = (dt) => {
    g.t += dt;
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0 && g.k >= N) g.finish(); return; }
    g.needle += g.dir * g.speed * dt; if (g.needle > 1) { g.needle = 1; g.dir = -1; } if (g.needle < 0) { g.needle = 0; g.dir = 1; }
  };
  g.draw = (c) => {
    c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#5b3a20'; c.fillRect(140, 20, 360, 10); c.fillRect(140, 330, 360, 10);
    c.fillStyle = '#fffaf0'; c.fillRect(150, 30, 340, 300);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const fs = word.length > 1 ? 150 : 220, font = `bold ${fs}px "Nanum Brush Script", "Gungsuh", serif`;
    c.font = font; c.fillStyle = 'rgba(43,26,18,0.12)';
    if (word.length > 1) { c.fillText(word[0], 320, 110); c.fillText(word[1], 320, 255); } else c.fillText(word, 320, 180);
    // 쓴 만큼 위에서부터 진하게
    const shown = g.k / N; c.save(); c.beginPath(); c.rect(150, 30, 340, 300 * shown); c.clip();
    c.fillStyle = '#2b1a12'; if (word.length > 1) { c.fillText(word[0], 320, 110); c.fillText(word[1], 320, 255); } else c.fillText(word, 320, 180);
    c.restore();
    c.fillStyle = 'rgba(43,26,18,0.75)'; for (const d of g.drops) { c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); c.beginPath(); c.arc(d.x + d.r, d.y - d.r * 0.6, d.r * 0.35, 0, 7); c.fill(); }
    c.font = '20px sans-serif'; c.fillStyle = '#000'; c.fillText(emoji, 470, 52);
    // 획 표시
    for (let i = 0; i < N; i++) { const m = g.marks[i]; c.fillStyle = m === 2 ? '#ffd84a' : m === 1 ? '#8fd07a' : m === 0 ? '#e0605a' : '#d8ccb0'; c.beginPath(); c.arc(320 - (N - 1) * 11 + i * 22, 352, 7, 0, 7); c.fill(); }
    // 먹물 게이지 (오른쪽 세로)
    const bx = 540, by = 60, bh = 260;
    c.fillStyle = '#fff'; c.fillRect(bx, by, 28, bh); c.strokeStyle = '#5b3a20'; c.lineWidth = 3; c.strokeRect(bx, by, 28, bh);
    const yOf = (v) => by + bh - v * bh;
    c.fillStyle = 'rgba(255,216,74,0.7)'; c.fillRect(bx + 2, yOf(g.center + g.band), 24, g.band * 2 * bh);
    c.fillStyle = 'rgba(255,246,176,1)'; c.fillRect(bx + 2, yOf(g.center + g.band * 0.4), 24, g.band * 0.8 * bh);
    c.fillStyle = '#2b1a12'; c.fillRect(bx - 6, yOf(g.needle) - 2, 40, 4);
    c.font = '12px Galmuri11, monospace'; c.fillStyle = '#5b3a20'; c.fillText('먹물', bx + 14, by - 12);
    c.font = '16px Galmuri11, monospace'; c.fillText(g.msg, 320, 382);
    // 붓
    c.save(); c.translate(80, 220 + Math.sin(g.t * 2) * 6); c.rotate(-0.5); c.fillStyle = '#c98a52'; c.fillRect(-4, -70, 8, 70); c.fillStyle = '#2b1a12'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, 22); c.fill(); c.restore();
  };
  g.info = () => `Space: 획 긋기 (먹물이 ✨노란 구간일 때) · ${g.k}/${N}획`;
  return g;
}

/* ---------- 🪐 행성 퀴즈 ---------- */
const PQUIZ = [
  ['태양과 가장 가까운 행성은?', 0], ['가장 뜨거운 행성은?', 1], ['우리가 사는 행성은?', 2], ['붉은 흙으로 덮인 행성은?', 3],
  ['가장 큰 행성은?', 4], ['예쁜 고리가 있는 행성은?', 5], ['옆으로 누워서 도는 행성은?', 6], ['태양에서 가장 먼 행성은?', 7],
  ['지구보다 큰 폭풍(빨간 점)이 있는 행성은?', 4], ['두꺼운 구름에 싸여 있는 행성은?', 1], ['아주 큰 화산이 있는 행성은?', 3], ['바람이 아주 세게 부는 행성은?', 7],
  ['낮엔 아주 뜨겁고 밤엔 아주 추운, 태양 옆 행성은?', 0], ['물과 공기가 있어서 생물이 사는 행성은?', 2], ['고리가 얼음과 돌 조각으로 된 행성은?', 5],
];
const QUIZ_WIN_N = 7;
function openPlanetQuiz() {
  if (roomGet('planets', []).length < PLANETS.length) { sfx.no(); say(player, '행성 모형 여덟 개를 먼저 다 살펴봐야 퀴즈를 낼 수 있대!', 2.6); return; }
  if (isleToday('pquiz')) { say(player, '별님 박사: "오늘 퀴즈는 끝! 내일 또 내 주마~" 🔭', 2.6); return; }
  const qs = PQUIZ.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  let n = 0;
  const ask = () => {
    const [q, a] = qs[n]; const others = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i !== a).sort(() => Math.random() - 0.5).slice(0, 2);
    const ch = [a, ...others].sort(() => Math.random() - 0.5);
    openMenu({ title: `🪐 행성 퀴즈 (${n + 1}/3)`, side: true, desc: () => `<b>${q}</b><br>다 맞히면 🪙6 · 다 맞힌 날 ${roomGet('quizWins', 0)}/${QUIZ_WIN_N}${S.owned.includes('saturnband') ? ' (🪐 머리띠 받음)' : ' → 🪐 토성 고리 머리띠'}<br>하루 한 번 · 틀리면 오늘은 끝`,
      items: () => ch.map((i) => ({ label: `${PLANETS[i][0]}`, act: () => {
        if (i !== a) { isleMark('pquiz'); sfx.no(); setTimeout(() => roomTalk('🔭 별님 박사', [`아깝구나! 정답은 ${PLANETS[a][0]}이란다.`, PLANETS[a][2], '내일 또 도전하렴~']), 0); return false; }
        sfx.ding(); n++;
        if (n < 3) { setTimeout(ask, 0); return false; }
        isleMark('pquiz'); S.isle.quizWins = roomGet('quizWins', 0) + 1; S.coins += 6; addXP(5, '행성 퀴즈'); persist(); renderBar(); sfx.fanfare();
        const w = S.isle.quizWins;
        setTimeout(() => roomTalk('🔭 별님 박사', ['세 문제 모두 정답! 꼬마 천문학자로구나 🪙6', ...(w >= QUIZ_WIN_N && !S.owned.includes('saturnband') ? ['오늘까지 일곱 번이나 다 맞혔구나! 이 머리띠를 선물하마 🪐'] : [`다 맞힌 날 ${Math.min(w, QUIZ_WIN_N)}/${QUIZ_WIN_N}`])]), 0);
        if (w >= QUIZ_WIN_N && !S.owned.includes('saturnband')) setTimeout(() => gainWear('saturnband', '🔭 별님 박사가 '), 2400);
        return false;
      } })) });
  };
  sfx.ok(); ask();
}

/* ---------- 🌌 천체 망원경: 오늘 밤 행성 찾기 ---------- */
const SKY_TARGETS = [0, 1, 3, 4, 5, 6, 7]; // 지구는 우리가 서 있는 곳이라 빼요
const skyTonight = () => SKY_TARGETS[(S.dayCount * 5 + 1) % SKY_TARGETS.length];
function openSkyScope() {
  if (!isNight()) { sfx.no(); say(player, '행성은 밤하늘에서만 보여요. 어두워지면 다시 오자! 🌙', 2.4); return; }
  doPose('look', { dir: 1, dur: 0.7, done: () => {
    const p = skyTonight(), fresh = !isleToday('skyfind');
    Object.assign(SCOPE, { mode: 'sky', sg: fresh ? [p] : null, planet: p, pan: 0, sx: (Math.random() < 0.5 ? -1 : 1) * rr(0.45, 0.9), t: 0, hold: 0, found: false, last: elapsed });
    state = 'scope'; sfx.ok();
    $('prompt').innerHTML = fresh ? `🔭 오늘 밤엔 <b>${PLANETS[p][0]}</b>이(가) 떴대요! <kbd>←</kbd><kbd>→</kbd> 망원경을 돌려 찾아봐요 · <kbd>Esc</kbd> 그만 보기` : `🔭 오늘 밤 ${PLANETS[p][0]}은(는) 벌써 찾았어요 · <kbd>←</kbd><kbd>→</kbd> 둘러보기 · <kbd>Esc</kbd> 그만 보기`;
    $('prompt').classList.remove('hidden');
  } });
}
function skyFound() {
  const p = SCOPE.planet, seen = roomGet('skySeen', []), first = !seen.includes(p);
  SCOPE.found = true; isleMark('skyfind');
  if (first) seen.push(p);
  S.coins += 3; addXP(first ? 6 : 2, '행성 관측'); persist(); renderBar(); sfx.ding();
  toast(`🔭 ${PLANETS[p][0]}을(를) 찾았어요! 🪙3${first ? ` · 새 행성 관측 ${seen.length}/${SKY_TARGETS.length}` : ''}`, 3.4);
  if (first && seen.length >= SKY_TARGETS.length && !S.isle.skyDone) { S.isle.skyDone = true; S.coins += 20; persist(); renderBar(); setTimeout(() => { sfx.fanfare(); toast('🌌 지구 말고 일곱 행성을 모두 망원경으로 찾았어요! 별님 박사가 🪙20을 줬어요', 4); }, 2200); }
  $('prompt').innerHTML = `🔭 ${PLANETS[p][0]} 찾았다! · <kbd>←</kbd><kbd>→</kbd> 더 둘러보기 · <kbd>Esc</kbd> 그만 보기`;
}
const SKY_SIZE = [5, 8, 8, 6, 18, 14, 10, 10];
function drawSkyLens(g, cx, cy, R, U, off, t) {
  const sky = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R); sky.addColorStop(0, '#1a1850'); sky.addColorStop(1, '#05061a');
  g.fillStyle = sky; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  // 은하수
  g.save(); g.translate(cx + off * 0.5, cy); g.rotate(-0.4); const mw = g.createLinearGradient(0, -30 * U, 0, 30 * U); mw.addColorStop(0, 'rgba(180,160,255,0)'); mw.addColorStop(0.5, 'rgba(200,190,255,0.22)'); mw.addColorStop(1, 'rgba(180,160,255,0)'); g.fillStyle = mw; g.fillRect(-4 * R, -30 * U, 8 * R, 60 * U); g.restore();
  g.fillStyle = '#ffffff';
  for (const [x, y, r, o] of SKYSTARS) { const W2 = R * 4.4, sx = ((x * W2 + off) % W2 + W2) % W2 + cx - W2 / 2; if (Math.abs(sx - cx) > R) continue; g.globalAlpha = 0.45 + Math.sin(t * r * 2 + o) * 0.4; const s = r > 1.6 ? 1.6 * U : 0.9 * U; g.fillRect(sx, cy - R + y * 2.4 * R, s, s); }
  g.globalAlpha = 1;
  if (SCOPE.planet == null) return;
  const i = SCOPE.planet, [, col] = PLANETS[i], x = cx + (SCOPE.sx - SCOPE.pan) * R * 2.2, y = cy - 10 * U + Math.sin(t * 0.3) * 2 * U, r = SKY_SIZE[i] * U;
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(x, y, r * 2.2, 0, 7); g.fill();
  if (i === 5) { g.strokeStyle = '#e8d8a8'; g.lineWidth = 2.4 * U; g.beginPath(); g.ellipse(x, y, r * 2, r * 0.55, -0.25, Math.PI, 0); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + r * 0.35, y + r * 0.2, r * 0.85, 0, 7); g.fill();
  if (i === 4) { g.fillStyle = 'rgba(160,100,60,0.5)'; g.fillRect(x - r, y - r * 0.35, r * 2, r * 0.18); g.fillRect(x - r, y + r * 0.2, r * 2, r * 0.15); g.fillStyle = '#c8503a'; g.beginPath(); g.ellipse(x + r * 0.35, y + r * 0.35, r * 0.25, r * 0.15, 0, 0, 7); g.fill(); }
  if (i === 5) { g.strokeStyle = '#e8d8a8'; g.lineWidth = 2.4 * U; g.beginPath(); g.ellipse(x, y, r * 2, r * 0.55, -0.25, 0, Math.PI); g.stroke(); }
  if (i === 6) { g.strokeStyle = 'rgba(200,240,255,0.6)'; g.lineWidth = U; g.beginPath(); g.ellipse(x, y, r * 0.4, r * 1.6, 0, 0, 7); g.stroke(); }
  if (SCOPE.found) { g.fillStyle = '#ffffff'; g.font = `${Math.round(9 * U)}px Galmuri11, monospace`; g.textAlign = 'center'; g.fillText(PLANETS[i][0], x, y + r + 12 * U); }
}
