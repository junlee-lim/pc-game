/* =========================================================
   🪵 화면 UI — 시계 · 가방 막대 · 대화 · 메뉴 · 도움말
   ========================================================= */
let hudKey = '';
function updateHUD() {
  const se = SEASONS[S.season] || SEASONS[1];
  const now = performance.now(), pop = [xpPop && now < xpPop.until ? xpPop.text : '', HP.pop && now < HP.pop.until ? HP.pop.text : ''].filter(Boolean).join(' · ');
  const hp = Math.ceil(S.hp), key = `${S.season}|${S.seasonDay}|${clockText()}|${S.coins}|${S.level}|${S.xp}|${hp}|${pop}|${petHudKey()}`;
  placeBag();
  if (key !== hudKey) {
    hudKey = key;
    const xpW = S.level >= MAX_LEVEL ? 100 : Math.min(100, (S.xp / xpNeed(S.level)) * 100), sky = nightAmount() > 0.5 ? '🌙' : sunsetAmount() > 0.3 ? '🌇' : '☀️', hpCls = hp <= 0 ? 'zero' : hp <= 30 ? 'low' : '';
    if (document.body.classList.contains('touch')) // 휴대폰: 두 줄로 작게
      $('clock').innerHTML = `<div class="l1"><span class="day">${se[1]}${se[0]} ${S.seasonDay}일</span> ${sky}${clockText()} 🪙<span class="coin">${S.coins}</span></div><div class="l2"><span class="lv">⭐${S.level >= MAX_LEVEL ? 'MAX' : S.level}</span><span class="xpbar"><i style="width:${xpW}%"></i></span><span class="hpl">💪</span><span class="hpbar ${hpCls}"><i style="width:${hp}%"></i></span>${petHud(true)}</div><span class="xppop">${pop}</span>`;
    else $('clock').innerHTML = `<span class="day">${se[1]} ${se[0]} ${S.seasonDay}일째</span><br>${nightAmount() > 0.5 ? '🌙' : sunsetAmount() > 0.3 ? '🌇' : '☀️'} ${clockText()}<br>🪙 <span class="coin">${S.coins}</span> 코인<br><span class="lv">⭐ Lv.${S.level}${S.level >= MAX_LEVEL ? ' (최고)' : ''}</span> <span class="xpbar"><i style="width:${S.level >= MAX_LEVEL ? 100 : Math.min(100, (S.xp / xpNeed(S.level)) * 100)}%"></i></span><br><span class="hpl">💪 체력</span> <span class="hpbar ${hp <= 0 ? 'zero' : hp <= 30 ? 'low' : ''}" title="체력 ${hp}/100"><i style="width:${hp}%"></i></span>${petHud(false)}<span class="xppop">${pop}</span>`;
  }
  // 상호작용 안내
  const pr = $('prompt');
  if (['deco', 'fish', 'stars', 'scope', 'wish', 'rest', 'sleep', 'skydeco', 'fireworks', 'ride', 'bath', 'photo', 'savecode', 'hangout', 'onhang', 'name', 'lookout'].includes(state)) return; // 이럴 땐 안내가 따로 있어요
  if (near && state === 'play') { const t = `<kbd>E</kbd> ${escHtml(near.label)}`; if (pr.innerHTML !== t) pr.innerHTML = t; pr.classList.remove('hidden'); }
  else pr.classList.add('hidden');
}

/* ---------- 🎒 가방 (왼쪽 위 H 안내 밑 · 누르면 가방 창이 열려요) ---------- */
let barKey = '';
// 가방: 음식 · 재료 다음에, 갖고 있지만 지금 안 쓰고 있는 소품(👒 🎀 …)이 들어 있어요
const wornNow = () => Object.values(S.equipped || {});
function barItems() {
  const info = BAG_INFO();
  const food = Object.entries(S.bag).filter(([k, n]) => n > 0 && info[k]).map(([k, n]) => ({ k, n, ...info[k] }));
  const wear = S.owned.filter((id) => !wornNow().includes(id)).map((id) => SHOP_ITEMS.find((i) => i.id === id)).filter(Boolean).map((it) => ({ k: 'w:' + it.id, n: 0, wear: it, name: it.name, emoji: it.emoji }));
  return [...food, ...wear];
}
// 소품을 얻으면 바로 쓰지 않고 가방에 넣어요
function gainWear(id, msg) {
  const it = SHOP_ITEMS.find((i) => i.id === id);
  if (!it || S.owned.includes(id)) return false;
  S.owned.push(id); persist(); renderBar();
  toast(`${msg || ''}${it.emoji} ${it.name}을(를) 가방에 넣었어요! 🎒 가방을 열어 골라 쓰세요`, 3.6);
  return true;
}
function renderBar() {
  const n = barItems().reduce((a, it) => a + (it.wear ? 1 : it.n), 0);
  const key = String(n);
  if (key === barKey) return; barKey = key;
  $('bar').innerHTML = `<button type="button" class="bagbtn" title="가방 열기 (I)">🎒${n ? `<small>${n > 99 ? '99+' : n}</small>` : ''}</button>`;
}
// 가방은 H 안내(접혀 있으면 H 동그라미) 바로 밑에 붙어 있어요
function placeBag() {
  const h = $('help'), r = (h.classList.contains('hidden') ? helpDot : h).getBoundingClientRect();
  if (!r.height) return;
  const top = Math.round(r.bottom + 10) + 'px', left = Math.round(r.left) + 'px';
  const st = $('bar').style; if (st.top !== top) st.top = top; if (st.left !== left) st.left = left;
}
// 가방 창: 먹을 것을 고르면 먹고, 소품을 고르면 써요
function useBagItem(it) {
  if (it.wear) { S.equipped[it.wear.slot] = it.wear.id; persist(); sfx.select(); say(player, `${it.emoji} 어때? 잘 어울리지?`, 2.4); renderBar(); return; } // 소품 쓰기 (쓰던 건 가방으로)
  if (!(S.bag[it.k] > 0)) return;
  const home = homemadeN(it.k) > 0; if (home) S.homemade[it.k] = homemadeN(it.k) - 1; // 직접 만든 것부터 먹어요
  bagAdd(it.k, -1); eatHP(it.k, home); sfx.coin(); say(player, (FOODS[it.k] && FOODS[it.k].line) || `${it.emoji} 냠냠!`, 2.6); renderBar();
  if (FOODS[it.k]) daily('eat');
}
function openBag() {
  if (state !== 'play') return;
  sfx.select();
  openMenu({
    title: '🎒 내 가방',
    desc: () => (barItems().length ? '먹을 것을 고르면 먹고, 소품을 고르면 머리 · 얼굴 · 손에 써요.' : '가방이 텅 비어 있어요. 먹자골목에서 음식을 사 보세요!'),
    items: () => [
      ...barItems().map((it) => ({ label: `${it.emoji} ${escHtml(it.name)}`, right: it.wear ? '소품 · 쓰기' : `${it.n}개${homemadeN(it.k) ? ` (🧑‍🍳 손수 ${homemadeN(it.k)})` : ''} · 먹기`, act: () => { useBagItem(it); return true; } })),
      { label: '닫기', act: () => false },
    ],
  });
}
$('bar').addEventListener('click', (e) => { if (e.target.closest('.bagbtn')) openBag(); });
keyHooks.push((code) => {
  if (state !== 'play') return false;
  if (code === 'KeyI') { openBag(); return true; } // 가방은 I 로만 (F 는 집 · 하늘섬 꾸미기)
  return false;
});

/* ---------- 말풍선 (머리 위) ---------- */
const bubbles = [];
function say(c, text, dur = 2.8, who = '') {
  for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].c === c) { bubbles[i].el.remove(); bubbles.splice(i, 1); }
  const el = document.createElement('div'); el.className = 'bubble';
  el.innerHTML = (who ? `<span class="who">${who}</span>` : '') + text;
  $('labels').appendChild(el);
  bubbles.push({ c, el, until: performance.now() + dur * 1000 });
}
function updateBubbles() {
  const now = performance.now();
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    if (now > b.until || (b.c.hidden)) { b.el.remove(); bubbles.splice(i, 1); continue; }
    const s = toScreen(b.c.x, b.c.y - 46);
    b.el.style.left = s.x + 'px'; b.el.style.top = s.y + 'px';
  }
}

/* ---------- 대화창 ---------- */
let talk = null;
// 동물 친구에게 말 걸기(talkTo)는 47-friends.js 에 있어요
function showTalk() {
  $('talk').classList.remove('hidden');
  $('talkWho').textContent = talk.n.name;
  $('talkHearts').textContent = FRIEND_INFO[talk.n.name] ? hearts(talk.n.name) : ''; // 할머니 · 책 · 도마뱀은 하트 없이
  $('talkLine').textContent = talk.lines[talk.i];
  sfx.talk();
}
function nextTalk() {
  talk.i++;
  if (talk.i >= talk.lines.length) { talk.n.talk = 1.5; talk = null; $('talk').classList.add('hidden'); state = 'play'; return; }
  showTalk();
}

/* ---------- 메뉴 ---------- */
let menu = null;
function openMenu(m) {
  menu = { index: 0, ...m, prev: state };
  state = 'menu';
  $('menu').classList.toggle('side', !!m.side);
  $('menu').classList.remove('hidden'); renderMenu();
}
function closeMenu() {
  if (!menu) return;
  const m = menu; menu = null; renderBar(); // 옷장에서 갈아입으면 가방 개수도 바뀌어요
  $('menu').classList.add('hidden'); $('menu').classList.remove('side');
  state = 'play';
  m.onClose && m.onClose();
}
function renderMenu() {
  const items = menu.items();
  menu.index = clamp(menu.index, 0, items.length - 1);
  $('menu').innerHTML = `<h2>${menu.title}</h2>${menu.desc ? `<p class="desc">${menu.desc()}</p>` : ''}<ul>${items.map((it, i) => `<li class="${i === menu.index ? 'sel' : ''} ${it.dim ? 'dim' : ''}"><span>${i === menu.index ? '▶ ' : ''}${it.label}</span><span class="right">${it.right || ''}</span></li>`).join('')}</ul><div class="foot"><kbd>↑</kbd><kbd>↓</kbd> 고르기 · <kbd>Enter</kbd> 선택 · <kbd>Esc</kbd> 닫기</div>`;
  fitMenu();
}
// 📏 메뉴가 화면보다 길면 글씨 · 칸을 촘촘하게 줄여서 스크롤(슬라이드)이 안 생기게 해요
function fitMenu() {
  const el = $('menu'), over = () => el.scrollHeight > el.clientHeight + 1;
  el.classList.remove('compact', 'tight', 'cols');
  if (over()) el.classList.add('compact');
  if (over()) el.classList.add('tight');
  const n = menu.items().length;
  if (over() && n > 5) { el.classList.add('cols'); el.querySelector('ul').style.gridTemplateRows = `repeat(${Math.ceil(n / 2)}, auto)`; } // 그래도 길면 두 줄로 나란히 (위→아래, 왼쪽 줄 다음 오른쪽 줄)
  const sel = el.querySelector('li.sel'); if (sel && over()) sel.scrollIntoView({ block: 'nearest' }); // 그래도 길면 고른 줄이 보이게
}
addEventListener('resize', () => { if (menu) fitMenu(); });

function menuKey(code) {
  const items = menu.items(), it = items[menu.index];
  if (code === 'ArrowUp') { menu.index = (menu.index - 1 + items.length) % items.length; sfx.select(); renderMenu(); }
  else if (code === 'ArrowDown') { menu.index = (menu.index + 1) % items.length; sfx.select(); renderMenu(); }
  else if ((code === 'ArrowLeft') && it.prev) { it.prev(); sfx.select(); renderMenu(); }
  else if ((code === 'ArrowRight') && it.next) { it.next(); sfx.select(); renderMenu(); }
  else if (code === 'Enter' || code === 'Space' || code === 'KeyE') { const keep = it.act(); if (keep && menu) renderMenu(); else closeMenu(); }
  else if (code === 'Escape') closeMenu();
}

/* ---------- 먹자골목에서 사기 ---------- */
function buyFood(k) {
  const f = FOODS[k];
  openMenu({
    title: `${f.emoji} ${f.name}`,
    desc: () => `한 개 🪙${f.price} · 내 코인 🪙${S.coins}<br>산 음식은 가방에 들어가요. 🎒 가방(<kbd>I</kbd>)을 열어 먹을 수 있어요.`,
    items: () => [
      { label: '한 개 사기', right: `🪙${f.price}`, dim: S.coins < f.price, act: () => {
        if (S.coins < f.price) { sfx.no(); toast(`코인이 ${f.price - S.coins}개 더 필요해요 🪙`); return true; }
        S.coins -= f.price; bagAdd(k, 1); sfx.coin(); toast(`${f.emoji} ${f.name}을(를) 가방에 넣었어요!`); renderBar(); return true;
      } },
      { label: '그만 보기', act: () => false },
    ],
  });
}

/* ---------- 낮잠 ---------- */
// 낮 → 노을 → 밤 → 아침 순서로 다음 때까지 자요 (3D 버전과 같아요)
// 낮잠 자는 동안은 해먹에 가로로 누운 모습으로 그려요
const HAMMOCK = { x: 14 * T + 8, y: 27 * T + 14 }; // 해먹 그림의 발밑 기준점 (20-map.js 와 같아요)
let napping = false;
function drawNapper(g, lk = look, eq = myEq()) {
  const cx = HAMMOCK.x, cy = HAMMOCK.y - 15; // 해먹 천 가운데
  g.save(); g.translate(cx, cy); g.rotate(-Math.PI / 2); // 머리가 왼쪽으로 가게 눕혀요
  drawCritter(g, 0, 9, lk, 0, 0, 0, eq);
  g.restore();
  for (let i = 0; i < 26; i++) { const yy = cy - 4 + Math.sin((i / 26) * Math.PI) * 2; px(i % 6 < 3 ? '#ff8fb1' : '#fff3d6', cx - 4 + i, yy, 1, 8, g); px('#d96a8f', cx - 4 + i, yy + 8, 1, 1, g); } // 이불처럼 덮인 해먹 천
  const t = elapsed;
  for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; g.globalAlpha = 1 - ph; g.fillStyle = '#ffffff'; g.font = `${5 + k * 2}px sans-serif`; g.fillText('z', cx - 12 + ph * 6 + k * 3, cy - 8 - ph * 14 - k * 3); }
  g.globalAlpha = 1;
}
drawHooks.push((list) => { if (napping && SC === OUTDOOR) list.push({ y: HAMMOCK.y + 1, draw: drawNapper }); });
function napHammock() {
  const mate = [...ON.peers.values()].find((p) => peerVisible(p) && p.act === 'nap');
  if (mate) { sfx.no(); toast(`😴 ${mate.name}님이 해먹에서 자고 있어요. 일어나면 누워요!`, 2.8); return; } // 해먹은 하나
  state = 'busy'; sfx.ok(); say(player, '하암… 쿨쿨 💤', 2.2);
  napping = true; player.hide = true; riding = false;
  const h = S.clock / 60;
  const target = h >= 6.5 && h < 16.5 ? 17 * 60 + 15 : h >= 16.5 && h < 19.5 ? 20 * 60 : 7 * 60;
  const total = (((target - S.clock) % 1440) + 1440) % 1440;
  let done = 0;
  const id = setInterval(() => {
    const stepMin = Math.min(total / 30, total - done); done += stepMin; advanceClock(stepMin);
    if (done >= total - 0.01) { clearInterval(id); state = 'play'; napping = false; player.hide = false; toast(target === 7 * 60 ? '🌅 상쾌한 아침이 밝았어요' : target === 20 * 60 ? '🌙 별이 반짝이는 밤이 되었어요' : '🌇 어느새 노을이 지고 있어요', 3); persist(); }
  }, 50);
}

/* ---------- 내 모습 바꾸기 ---------- */
function openLookMenu(first = false) {
  const before = { ...look }, cur = { ...look };
  const idx = (list, v) => Math.max(0, list.findIndex((o) => o[0] === v));
  const step = (list, key, d) => { cur[key] = list[(idx(list, cur[key]) + d + list.length) % list.length][0]; look = { ...cur }; };
  const row = (emoji, title, list, key) => ({ label: `${emoji} ${title}`, right: `◀ ${list[idx(list, cur[key])][1]} ▶`, prev: () => step(list, key, -1), next: () => step(list, key, 1), act: () => { step(list, key, 1); sfx.select(); return true; } });
  let saved = false;
  openMenu({
    side: true,
    title: first ? '🐻 반가워요! 내 모습을 골라 볼까요?' : '🐻 내 모습 바꾸기',
    desc: () => '<kbd>←</kbd><kbd>→</kbd> 로 바꿔 보세요. 온라인 친구들에게도 이 모습으로 보여요!',
    items: () => [
      { label: '✏️ 이름', right: escHtml(ON.name), act: () => { const keep = { ...cur }; setTimeout(() => openNameBox(false, () => { look = { ...keep }; openLookMenu(first); }), 0); return false; } },
      { label: '🎂 내 생일', right: S.myBday ? `${S.myBday.m}월 ${S.myBday.d}일` : '정하기', act: () => { const keep = { ...cur }; naming = true; setTimeout(() => { naming = false; openMyBdayMenu(false, () => { look = { ...keep }; openLookMenu(first); }); }, 0); return false; } },
      row('🎨', '몸 색', LOOK_COLORS, 'color'), row('👂', '귀 모양', LOOK_EARS, 'ears'), row('🌸', '볼터치', LOOK_ACCENTS, 'accent'),
      row('😊', '표정', LOOK_FACES, 'face'), row('👓', '안경', LOOK_GLASSES, 'glasses'),
      { label: '🎲 아무거나!', act: () => { for (const [k, l] of [['color', LOOK_COLORS], ['ears', LOOK_EARS], ['accent', LOOK_ACCENTS], ['face', LOOK_FACES], ['glasses', LOOK_GLASSES]]) cur[k] = pick(l)[0]; look = { ...cur }; sfx.select(); return true; } },
      { label: '✅ 이걸로 할래요', act: () => { saved = true; S.look = { ...cur }; persist(); sfx.ok(); setTimeout(() => say(player, first ? '안녕! 오늘은 뭐 하고 놀까? 🌼' : '짠~ 어때요? ✨', 3), 200); return false; } },
    ],
    onClose: () => { if (saved || naming) return; look = before; if (first) { S.look = { ...before }; persist(); } },
  });
}

/* ---------- ✏️ 이름 짓기 (처음 시작할 때 · 내 모습 바꾸기에서) ---------- */
let naming = false;
const nameBox = document.createElement('div');
nameBox.id = 'nameBox'; nameBox.className = 'panel hidden';
nameBox.innerHTML = '<h2>✏️ 이름을 지어 주세요</h2><p class="desc">마을 친구들과 온라인 친구들에게 이 이름으로 보여요 (12글자까지)</p><input maxlength="12" autocomplete="off" spellcheck="false"><div class="btns"><button type="button" class="ok">✅ 이걸로 할래요</button><button type="button" class="no">그대로 둘래요</button></div>';
document.body.appendChild(nameBox);
const nameInput = nameBox.querySelector('input');
let nameThen = null;
function openNameBox(first, then) {
  naming = true; nameThen = then; keys.clear(); state = 'name';
  nameBox.querySelector('h2').textContent = first ? '🌼 반가워요! 이름이 뭐예요?' : '✏️ 이름 바꾸기';
  nameBox.querySelector('.no').textContent = first ? `"${ON.name}"(으)로 할래요` : '그대로 둘래요';
  nameInput.value = first ? '' : ON.name; nameInput.placeholder = ON.name;
  nameBox.classList.remove('hidden'); setTimeout(() => nameInput.focus(), 30);
}
function closeNameBox(ok) {
  const v = nameInput.value.replace(/[<>\u0000-\u001f]/g, '').trim();
  if (ok && v && v !== ON.name) setOnlineName(v);
  nameBox.classList.add('hidden'); nameInput.blur(); keys.clear(); naming = false; state = 'play';
  sfx.ok(); const f = nameThen; nameThen = null; if (f) f();
}
nameInput.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); closeNameBox(true); }
  else if (e.code === 'Escape') { e.preventDefault(); closeNameBox(false); }
});
nameBox.querySelector('.ok').addEventListener('click', () => closeNameBox(true));
nameBox.querySelector('.no').addEventListener('click', () => closeNameBox(false));

/* ---------- Esc 메뉴 ---------- */
// 자주 쓰는 것만 앞에 두고, 소리 · 저장 코드 같은 건 ⚙️ 설정 안에 모아 둬요
function openPauseMenu() {
  sfx.ok();
  ensureDaily();
  const left = S.daily.tasks.filter((t) => !t.claimed).length;
  openMenu({
    title: '🌼 포근마을 메뉴',
    items: () => [
      { label: '📋 오늘의 할 일', right: left ? `${S.daily.tasks.length - left}/${S.daily.tasks.length}` : '다 했어요!', act: () => { setTimeout(() => openDaily(true), 0); return false; } },
      { label: '🏠 내 집 가기', right: inMyHouse() ? '지금 집이에요' : '어디서든 바로', act: () => { setTimeout(goHome, 0); return false; } },
      { label: '🐻 내 모습 바꾸기', right: '색 · 귀 모양', act: () => { setTimeout(() => openLookMenu(), 0); return false; } },
      { label: '🐾 내 펫', right: myPet() ? `${PET_KINDS[S.petOn].emoji} ${escHtml(myPet().n)}` : Object.keys(S.pets).length ? '집에서 쉬는 중' : '잡화점에서 데려와요', act: () => { setTimeout(openPetMenu, 0); return false; } },
      { label: '👗 옷장 (소품 입기)', right: `${S.owned.length}개`, act: () => { setTimeout(() => openCloset(), 0); return false; } },
      { label: '📖 도감', right: 'G', act: () => { setTimeout(() => openDex('fish', openPauseMenu), 0); return false; } },
      { label: '📒 친구 수첩', right: 'K', act: () => { setTimeout(() => openFriendBook(openPauseMenu), 0); return false; } },
      { label: '📸 사진 찍기', right: 'P', act: () => { setTimeout(startPhoto, 0); return false; } },
      { label: '⚙️ 설정', right: '소리 · 저장 코드 · 설치', act: () => { setTimeout(openSettings, 0); return false; } },
      { label: '🚪 처음 화면으로', right: '저장하고 나가기', act: () => { setTimeout(goTitle, 0); return false; } },
      { label: '닫기', act: () => false },
    ],
  });
}
function openSettings() {
  openMenu({
    title: '⚙️ 설정',
    desc: () => '진행 상황은 이 브라우저에 자동으로 저장돼요. 다른 기기에서 이어 하려면 저장 코드를 옮겨 주세요.',
    items: () => [
      { label: soundOn ? '🔊 소리 끄기' : '🔇 소리 켜기', right: 'M', act: () => { soundOn = !soundOn; save.set('sound', soundOn); return true; } },
      { label: musicOn ? '🎵 배경음악 끄기' : '🎵 배경음악 켜기', right: soundOn ? '' : '(소리가 꺼져 있어요)', act: () => { setMusic(!musicOn); sfx.select(); return true; } },
      { label: '❓ 조작 안내 보기/숨기기', right: 'H', act: () => { setHelp($('help').classList.contains('hidden')); return false; } },
      ...(typeof ON !== 'undefined' && ON.url ? [{ label: '🌐 온라인 이름 바꾸기', right: escHtml(ON.name), act: () => { setTimeout(() => openChat('/이름 '), 0); return false; } }] : []),
      ...(typeof ON !== 'undefined' && ON.url ? [{ label: '🚪 친구가 우리 집에 놀러 오기', right: save.get('doorOpen', true) ? '🟢 열어 두기' : '🔒 닫아 두기', act: () => { save.set('doorOpen', !save.get('doorOpen', true)); sfx.select(); return true; } }] : []),
      { label: '💾 저장 코드 만들기', right: '다른 기기로 옮기기', act: () => { setTimeout(() => showSaveBox('export'), 0); return false; } },
      { label: '📥 저장 코드 불러오기', right: '다른 기기에서 이어 하기', act: () => { setTimeout(() => showSaveBox('import'), 0); return false; } },
      ...(typeof appMenuItems === 'function' ? appMenuItems() : []),
      { label: '🗑️ 처음부터 다시 하기', right: '모든 진행 지우기', act: () => { setTimeout(openResetMenu, 0); return false; } },
      { label: '◀ 메뉴로', act: () => { setTimeout(openPauseMenu, 0); return false; } },
    ],
  });
}
// 🗑️ 처음부터 다시 하기: 실수로 누르지 않게 두 번 물어봐요. 소리 · 음악 설정만 남겨요
const RESET_KEEP = ['sound', 'music'];
function openResetMenu(step = 1) {
  openMenu({
    title: step === 1 ? '🗑️ 처음부터 다시 하기' : '⚠️ 정말 지울까요?',
    desc: () => step === 1
      ? `이 브라우저에 저장된 <b>모든 진행</b>이 지워져요: 레벨 ${S.level} · 🪙${S.coins} · 집과 가구 · 가방 · 도감 · 친구 호감도 · 하늘섬 · 펫 …<br>지우기 전에 <b>💾 저장 코드 만들기</b>로 백업해 두면 나중에 되돌릴 수 있어요`
      : '<b>되돌릴 수 없어요!</b> (저장 코드로 백업했다면 📥 저장 코드 불러오기로 되돌릴 수 있어요)<br>지우면 마을이 처음 모습으로 다시 열려요',
    items: () => step === 1 ? [
      { label: '◀ 아니요, 그대로 둘래요', act: () => { setTimeout(openSettings, 0); return false; } },
      { label: '💾 먼저 저장 코드 만들기', act: () => { setTimeout(() => showSaveBox('export'), 0); return false; } },
      { label: '🗑️ 네, 지울래요', act: () => { sfx.no(); setTimeout(() => openResetMenu(2), 0); return false; } },
    ] : [
      { label: '◀ 아니요, 취소', act: () => { setTimeout(openSettings, 0); return false; } },
      { label: '🗑️ 모두 지우고 처음부터', act: () => { resetAllSave(); return false; } },
    ],
  });
}
function resetAllSave() {
  persist = () => {}; save.set = () => {}; // 새로고침 전에 다시 저장되지 않게
  try {
    const keys = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('pogeun:') && !RESET_KEEP.includes(k.slice(7))) keys.push(k); }
    for (const k of keys) localStorage.removeItem(k);
  } catch { toast('이 브라우저에선 지울 수 없어요 (사생활 보호 모드인지 확인해 주세요)', 3.5); return; }
  state = 'busy'; toast('🌱 모두 지웠어요! 마을을 처음부터 다시 여는 중…', 3); sfx.fanfare();
  setTimeout(() => location.reload(), 900);
}

/* ---------- 도움말 ---------- */
$('help').innerHTML = '<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> 걷기 · <kbd>Shift</kbd> 달리기 · <kbd>Space</kbd> 점프 · <kbd>E</kbd> 말 걸기 · 이용하기<br><kbd>I</kbd> 🎒 가방 열기(먹기 · 쓰기) · <kbd>T</kbd> 채팅 · <kbd>B</kbd> 자전거 · <kbd>Esc</kbd> 메뉴<br><kbd>N</kbd> 지도 · <kbd>G</kbd> 도감 · <kbd>K</kbd> 친구 수첩(🌐 온라인 친구와 노는 법) · <kbd>F</kbd> 집 가구 배치 · 하늘섬 꾸미기 · <kbd>P</kbd> 사진<br><kbd>Q</kbd> 🎾 펫 공 던지기 · <kbd>R</kbd> 🎪 펫 재주 · 메뉴를 열면 시간이 멈춰요<br><span class="x"><kbd>H</kbd> 로 이 안내 접기</span>';
// 안내를 접으면 그 자리에 작은 동그라미 H 가 남아요 (누르거나 H 키로 다시 펼쳐요)
const helpDot = document.createElement('button');
helpDot.id = 'helpDot'; helpDot.className = 'hidden'; helpDot.type = 'button'; helpDot.title = '조작 안내 펼치기 (H)'; helpDot.textContent = 'H';
document.body.appendChild(helpDot);
helpDot.addEventListener('click', () => setHelp(true));
function setHelp(show) {
  $('help').classList.toggle('hidden', !show);
  helpDot.classList.toggle('hidden', show || state === 'title');
  save.set('helpOpen', show);
}

/* ---------- 키 입력 ---------- */
// 오른쪽 숫자 패드도 위쪽 숫자 줄처럼 써요 (NumLock 이 꺼져 화살표로 쓰면 화살표로)
const normKey = (e) => {
  const c = e.code;
  if (/^Numpad\d$/.test(c)) return /^Arrow/.test(e.key) ? e.key : 'Digit' + c.slice(6);
  if (c === 'NumpadEnter') return 'Enter';
  return c;
};
addEventListener('keydown', (e) => {
  const code = normKey(e);
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) e.preventDefault();
  keys.add(code);
  if (e.repeat && !['ArrowUp', 'ArrowDown'].includes(code)) return;
  if (state === 'title') { if (code === 'Enter' || code === 'Space') startGame(); return; }
  if (state === 'menu') { menuKey(code); return; }
  if (state === 'mini') { miniKey(code); return; }
  if (state === 'deco') { decoKey(code); return; }
  if (state === 'bigmap') { if (['KeyN', 'Escape', 'Enter', 'KeyE', 'Space'].includes(code)) closeBigMap(); return; }
  if (state === 'fish') { fishKey(code); return; }
  if (state === 'stars') { starsKey(code); return; }
  if (state === 'scope') { scopeKey(code); return; }
  if (state === 'lookout') { lookoutKey(code); return; }
  if (state === 'wish') { wishKey(code); return; }
  if (state === 'skydeco') { skyDecoKey(code); return; }
  if (state === 'fireworks') { if (['Escape', 'KeyE'].includes(code)) endFireworks(true); return; }
  if (state === 'rest') { if (restT > 0.8) endRest(); return; }
  if (state === 'hangout') { hangKey(code); return; }
  if (state === 'onhang') { ohKey(code); return; }
  if (funKey(code)) return;
  if (state === 'talk') { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(code)) nextTalk(); return; }
  if (state !== 'play') return;
  for (const h of keyHooks) if (h(code, e)) return;
  if (code === 'KeyE' || code === 'Enter') { if (near) near.action(); return; }
  if (code === 'Space') { hop(); return; }
  if (code === 'Escape') { openPauseMenu(); return; }
  if (code === 'KeyH') { setHelp($('help').classList.contains('hidden')); sfx.select(); return; }
  if (code === 'KeyM') { soundOn = !soundOn; save.set('sound', soundOn); toast(soundOn ? '🔊 소리 켜짐' : '🔇 소리 꺼짐', 1.4); }
});
addEventListener('keyup', (e) => keys.delete(normKey(e)));
addEventListener('blur', () => keys.clear());

/* ---------- 🚪 처음 화면으로 (저장하고 타이틀로) ---------- */
function goTitle() {
  persist(); keys.clear();
  if (follower) setFollower(null);
  state = 'title';
  $('title').classList.remove('hidden');
  ['clock', 'bar', 'help', 'place', 'prompt'].forEach((id) => $(id) && $(id).classList.add('hidden'));
  helpDot.classList.add('hidden'); guideBox.classList.add('hidden'); mmCanvas.classList.add('hidden');
  sfx.ok(); toast('💾 저장했어요. 다시 시작하면 이어서 놀 수 있어요', 3);
}

/* ---------- 📱 휴대폰은 가로로 ---------- */
// 안드로이드: 시작할 때 전체 화면 + 가로 고정 (아이폰은 막혀 있어서 안내만 보여 줘요)
function goLandscape() {
  if (!document.body.classList.contains('touch')) return;
  const lock = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch {} };
  const el = document.documentElement, standalone = matchMedia('(display-mode: standalone)').matches;
  if (!standalone && !document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(lock, lock);
  else lock();
}
// 세로로 들고 있으면 "가로로 돌려 주세요" 안내 (세로로 할래요를 누르면 이번엔 안 보여요)
const rotateTip = document.createElement('div');
rotateTip.id = 'rotateTip';
rotateTip.innerHTML = '<div class="box panel"><div class="ph">📱</div><h2>휴대폰을 가로로 돌려 주세요 🔄</h2><p>가로로 하면 마을이 더 넓게 보이고 조작도 편해요</p><p class="small">돌려도 그대로라면 화면 회전 잠금을 꺼 주세요<br>(아이폰: 제어 센터의 🔒 자물쇠 버튼 · 안드로이드: 빠른 설정의 자동 회전)</p><button type="button">세로로 그냥 할래요</button></div>';
document.body.appendChild(rotateTip);
rotateTip.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.add('portrait-ok'); });

function startGame() {
  state = 'play'; goLandscape();
  $('title').classList.add('hidden');
  if (GUIDE.on) guideBox.classList.remove('hidden');
  ['clock', 'bar'].forEach((id) => $(id).classList.remove('hidden'));
  setHelp(save.get('helpOpen', true));
  mmCanvas.classList.remove('hidden');
  sfx.ok(); renderBar();
  if (!S.look) setTimeout(() => openNameBox(true, () => openMyBdayMenu(true, () => openLookMenu(true))), 500);
  else { setTimeout(() => say(player, '안녕! 오늘은 뭐 하고 놀까? 🌼', 3), 500); setTimeout(checkMyBday, 2500); }
  if (document.body.classList.contains('touch') && !save.get('touchTip', false)) { save.set('touchTip', true); setTimeout(() => toast('🕹️ 왼쪽 조이스틱으로 걷고 A 버튼으로 이용해요 · 왼쪽 위 H 를 누르면 조작 안내가 나와요', 5), 1200); }
  if (save.get('helpOpen', true)) setTimeout(() => { if (!$('help').classList.contains('hidden')) { setHelp(false); toast('조작 안내는 왼쪽 위 H 동그라미(또는 H 키)로 다시 볼 수 있어요', 3); } }, 20000);
}
