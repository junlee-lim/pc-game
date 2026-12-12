/* =========================================================
   🎨 나만의 기념품 (도트 그림판) · ✏️ 글자 입력 상자
   - 별빛 기념품 가게의 기념품 8가지를 모두 사면 열려요
   - 하나에 🪙100, 4개까지. 20×20 칸에 직접 그리면 하늘섬에 놓을 수 있어요
   - 그린 그림은 내 화면(내 저장)에만 있어요
   ========================================================= */
if (!S.myArt) S.myArt = save.get('myArt', []); // [{ id, name, px: 400글자 }]
const MYART_N = 20, MYART_PRICE = 100; // 개수 제한 없이 그릴 때마다 🪙100
const MYART_PAL = ['', '#2b1a12', '#ffffff', '#e8233a', '#ff8fb1', '#ff9f43', '#ffd84a', '#8fe08a', '#3f9a3a', '#7fd3ff', '#3f6fd8', '#8f6bd6', '#c8b0ff', '#8a5530', '#9a9aa8', '#ffd6b0'];
const MYART_SLOTS = [[-4, -8], [4, -8], [-16, 0], [16, 0]];
const myArtSouvenirs = () => S.myArt.map((a, i) => ({ id: a.id, name: a.name, emoji: '🎨', price: 0, custom: true, slot: MYART_SLOTS[i % MYART_SLOTS.length] }));
function myArtArt(id) {
  const a = S.myArt.find((x) => x.id === id);
  return art(24, 28, 12, 26, (g) => {
    shadow(g, 12, 26, 8); px('#c8c0d8', 4, 22, 16, 4, g); px('#e8e0f4', 5, 22, 14, 1, g); // 받침대
    if (a) for (let i = 0; i < MYART_N * MYART_N; i++) { const c = MYART_PAL[parseInt(a.px[i], 16) || 0]; if (c) px(c, 2 + (i % MYART_N), 2 + Math.floor(i / MYART_N), 1, 1, g); }
  });
}

/* ---------- ✏️ 글자 입력 상자 (소원 · 그림 이름 등) ---------- */
const askBox = document.createElement('div');
askBox.id = 'askBox'; askBox.className = 'panel hidden';
askBox.innerHTML = '<h2></h2><p class="desc"></p><input autocomplete="off" spellcheck="false"><div class="btns"><button type="button" class="ok"></button><button type="button" class="no">그만두기</button></div>';
document.body.appendChild(askBox);
const askInput = askBox.querySelector('input');
let askThen = null;
function askText({ title, desc = '', max = 30, placeholder = '', ok = '✅ 좋아요', value = '' }, then) {
  naming = true; keys.clear(); state = 'name'; askThen = then;
  askBox.querySelector('h2').textContent = title; askBox.querySelector('.desc').textContent = desc; askBox.querySelector('.ok').textContent = ok;
  askInput.maxLength = max; askInput.placeholder = placeholder; askInput.value = value;
  askBox.classList.remove('hidden'); setTimeout(() => askInput.focus(), 30);
}
function closeAsk(okd) {
  const v = askInput.value.replace(/[<>\u0000-\u001f]/g, '').trim();
  askBox.classList.add('hidden'); askInput.blur(); keys.clear(); naming = false; state = 'play';
  const f = askThen; askThen = null; if (f) f(okd ? v : null);
}
askInput.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); closeAsk(true); }
  else if (e.code === 'Escape') { e.preventDefault(); closeAsk(false); }
});
askBox.querySelector('.ok').addEventListener('click', () => closeAsk(true));
askBox.querySelector('.no').addEventListener('click', () => closeAsk(false));

/* ---------- 🎨 도트 그림판 ---------- */
const artBox = document.createElement('div');
artBox.id = 'artBox'; artBox.className = 'panel hidden';
artBox.innerHTML = `<h2>🎨 나만의 기념품 그리기</h2>
<div class="row"><canvas class="board"></canvas>
<div class="side"><div class="pal"></div>
<div class="tools"><button type="button" data-t="pen" class="on">✏️ 연필</button><button type="button" data-t="erase">🧽 지우개</button><button type="button" data-t="fill">🪣 채우기</button><button type="button" data-a="undo">↩️ 되돌리기</button><button type="button" data-a="clear">🗑️ 모두 지우기</button></div>
<input class="nm" maxlength="10" placeholder="기념품 이름 (10글자까지)" autocomplete="off" spellcheck="false">
<div class="btns"><button type="button" class="ok">✅ 완성!</button><button type="button" class="no">그만두기</button></div></div></div>`;
document.body.appendChild(artBox);
const AB = { px: [], col: 1, tool: 'pen', undo: [], then: null, drawing: false, cell: 14 };
const abCv = artBox.querySelector('.board'), abG = abCv.getContext('2d'), abName = artBox.querySelector('.nm');
artBox.querySelector('.pal').innerHTML = MYART_PAL.map((c, i) => i ? `<button type="button" data-c="${i}" style="background:${c}"></button>` : '').join('');
function abDraw() {
  const n = MYART_N, k = AB.cell;
  abG.clearRect(0, 0, abCv.width, abCv.height);
  for (let i = 0; i < n * n; i++) { const x = (i % n) * k, y = Math.floor(i / n) * k; abG.fillStyle = AB.px[i] ? MYART_PAL[AB.px[i]] : ((i % n) + Math.floor(i / n)) % 2 ? '#f4ecdc' : '#fffaf0'; abG.fillRect(x, y, k, k); }
  abG.strokeStyle = 'rgba(91,46,20,.12)'; abG.lineWidth = 1;
  for (let i = 0; i <= n; i++) { abG.beginPath(); abG.moveTo(i * k + 0.5, 0); abG.lineTo(i * k + 0.5, n * k); abG.stroke(); abG.beginPath(); abG.moveTo(0, i * k + 0.5); abG.lineTo(n * k, i * k + 0.5); abG.stroke(); }
  artBox.querySelectorAll('.pal button').forEach((b) => b.classList.toggle('on', +b.dataset.c === AB.col && AB.tool !== 'erase'));
  artBox.querySelectorAll('.tools [data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === AB.tool));
}
function abFit() {
  const room = Math.min(innerHeight * (innerHeight < 500 ? 0.72 : 0.62), innerWidth * (innerWidth < 640 ? 0.5 : 0.42), 320);
  AB.cell = Math.max(8, Math.floor(room / MYART_N)); abCv.width = abCv.height = AB.cell * MYART_N; abDraw();
}
const abCellAt = (e) => { const r = abCv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * MYART_N), y = Math.floor(((e.clientY - r.top) / r.height) * MYART_N); return x >= 0 && y >= 0 && x < MYART_N && y < MYART_N ? y * MYART_N + x : -1; };
function abFill(i, to) { const from = AB.px[i]; if (from === to) return; const st = [i]; while (st.length) { const j = st.pop(); if (AB.px[j] !== from) continue; AB.px[j] = to; const x = j % MYART_N; if (x > 0) st.push(j - 1); if (x < MYART_N - 1) st.push(j + 1); if (j >= MYART_N) st.push(j - MYART_N); if (j < MYART_N * (MYART_N - 1)) st.push(j + MYART_N); } }
function abPaint(e, first) {
  const i = abCellAt(e); if (i < 0) return;
  if (first) { AB.undo.push(AB.px.slice()); if (AB.undo.length > 30) AB.undo.shift(); }
  if (AB.tool === 'fill') { if (first) abFill(i, AB.col); }
  else AB.px[i] = AB.tool === 'erase' ? 0 : AB.col;
  abDraw();
}
abCv.addEventListener('pointerdown', (e) => { e.preventDefault(); AB.drawing = true; abCv.setPointerCapture(e.pointerId); abPaint(e, true); });
abCv.addEventListener('pointermove', (e) => { if (AB.drawing && AB.tool !== 'fill') abPaint(e, false); });
addEventListener('pointerup', () => { AB.drawing = false; });
artBox.querySelector('.pal').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; AB.col = +b.dataset.c; if (AB.tool === 'erase') AB.tool = 'pen'; sfx.select(); abDraw(); });
artBox.querySelector('.tools').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; sfx.select();
  if (b.dataset.t) AB.tool = b.dataset.t;
  else if (b.dataset.a === 'undo') { if (AB.undo.length) AB.px = AB.undo.pop(); }
  else if (b.dataset.a === 'clear') { AB.undo.push(AB.px.slice()); AB.px.fill(0); }
  abDraw();
});
abName.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); abName.blur(); } });
function openArtBoard(init, name, then) {
  naming = true; keys.clear(); state = 'name'; AB.then = then; AB.undo = []; AB.tool = 'pen';
  AB.px = init ? [...init].map((ch) => parseInt(ch, 16) || 0) : Array(MYART_N * MYART_N).fill(0);
  abName.value = name || ''; artBox.classList.remove('hidden'); abFit();
}
function closeArtBoard(ok) {
  if (ok && !AB.px.some((v) => v)) { sfx.no(); toast('🎨 아직 아무것도 안 그렸어요!'); return; }
  artBox.classList.add('hidden'); abName.blur(); keys.clear(); naming = false; state = 'play';
  const f = AB.then; AB.then = null;
  if (f) f(ok ? { px: AB.px.map((v) => v.toString(16)).join(''), name: abName.value.replace(/[<>\u0000-\u001f]/g, '').trim() } : null);
}
artBox.querySelector('.ok').addEventListener('click', () => closeArtBoard(true));
artBox.querySelector('.no').addEventListener('click', () => closeArtBoard(false));
addEventListener('keydown', (e) => { if (!artBox.classList.contains('hidden') && e.code === 'Escape' && e.target !== abName) { e.preventDefault(); closeArtBoard(false); } });
addEventListener('resize', () => { if (!artBox.classList.contains('hidden')) abFit(); });

/* ---------- 가게 · 하늘섬과 잇기 ---------- */
function placeMyArt(id) { // 하늘섬 장면이 이미 지어졌으면 바로 놓아요
  const sc = ISL_SCENES.sky; if (!sc) return;
  if (!skyObjs[id]) { const o = { souvenir: id, x: 0, y: 0, ...myArtArt(id) }; sc.tall.push(o); skyObjs[id] = o; }
  else Object.assign(skyObjs[id], myArtArt(id));
  refreshSky(sc);
}
function myArtShopItems() {
  const allBought = SOUVENIRS.every((v) => S.skyItems.includes(v.id));
  if (!allBought) return [{ label: '🎨 나만의 기념품 만들기', right: `🔒 기념품 ${SOUVENIRS.filter((v) => S.skyItems.includes(v.id)).length}/${SOUVENIRS.length}`, dim: true, act: () => { sfx.no(); toast('🎨 기념품 8가지를 모두 사면 내가 그린 기념품을 만들 수 있어요!', 3.2); return true; } }];
  const redraw = (a) => setTimeout(() => openArtBoard(a.px, a.name, (r) => { if (!r) return; a.px = r.px; a.name = r.name || a.name; persist(); placeMyArt(a.id); sfx.fanfare(); toast(`🎨 ${a.name}을(를) 다시 그렸어요!`, 2.6); }), 0);
  return [
    // 🪙 낼 때마다 몇 개든 새로 그릴 수 있어요
    { label: '🎨 나만의 기념품 새로 그리기', right: `🪙 ${MYART_PRICE}${S.myArt.length ? ` (지금 ${S.myArt.length}개)` : ''}`, dim: S.coins < MYART_PRICE, act: () => {
      if (S.coins < MYART_PRICE) { sfx.no(); toast(`코인이 ${MYART_PRICE - S.coins}개 더 필요해요 🪙`); return true; }
      setTimeout(() => openArtBoard(null, '', (r) => {
        if (!r) { toast('그리기를 그만뒀어요. 코인은 그대로예요'); return; }
        if (S.coins < MYART_PRICE) { sfx.no(); toast('코인이 모자라요 🪙'); return; }
        const id = 'my' + Date.now().toString(36);
        S.coins -= MYART_PRICE; S.myArt.push({ id, name: r.name || `내 그림 ${S.myArt.length + 1}`, px: r.px }); S.skyItems.push(id); persist(); renderBar();
        placeMyArt(id); sfx.fanfare(); toast(`🎨 나만의 기념품 완성! 하늘섬에 놓였어요 ☁️ (🪙${MYART_PRICE})`, 3.4);
      }), 0); return false;
    } },
    ...(S.myArt.length ? [{ label: '🖌️ 내가 그린 기념품 다시 그리기', right: `공짜 · ${S.myArt.length}개`, act: () => {
      setTimeout(() => openMenu({ title: '🖌️ 어떤 그림을 다시 그릴까요?', desc: () => '다시 그리기는 공짜예요', items: () => [
        ...S.myArt.map((a) => ({ label: `🎨 ${a.name}`, act: () => { redraw(a); return false; } })),
        { label: '그만두기', act: () => false },
      ] }), 0); return false;
    } }] : []),
  ];
}
