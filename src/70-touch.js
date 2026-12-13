/* =========================================================
   📱 휴대폰 · 태블릿 터치 조작
   - 왼쪽 아래 조이스틱 = 방향키 (C 버튼을 켜면 달리기)
   - 오른쪽 아래 버튼 = E(이용하기) · Space(낚시 · 미니게임) · 메뉴 등
   - 버튼은 키보드를 누른 것처럼 키 신호를 보내서, 모든 화면이 키보드와 똑같이 움직여요
   - 메뉴 · 대화창 · 안내 문구는 손가락으로 눌러도 돼요
   ========================================================= */
const TOUCH = (() => {
  const q = new URLSearchParams(location.search).get('touch');
  if (q === '1') return true; if (q === '0') return false;
  return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
})();
const sendKey = (code, type = 'keydown') => dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
const tapKey = (code) => { sendKey(code); setTimeout(() => sendKey(code, 'keyup'), 60); };

if (TOUCH) {
  document.body.classList.add('touch');
  const pad = document.createElement('div');
  pad.id = 'touchPad';
  pad.innerHTML = `
    <div id="joy"><div id="joyKnob"></div></div>
    <div id="tsys">
      <button class="tb small" data-k="Escape" title="메뉴 · 닫기">☰</button>
      <button class="tb small" data-k="KeyN" title="지도">🗺️</button>
      <button class="tb small" data-k="KeyT" title="채팅">💬</button>
    </div>
    <div id="tbtns">
      <div id="tctx"></div>
      <div class="trow">
        <button class="tb small hidden" id="tbike" data-k="KeyB" title="자전거 타기 · 내리기">🚲</button>
        <button class="tb small" id="thome" title="내 집 가기">🏠</button>
        <button class="tb small" id="tbag" data-k="KeyI" title="가방 열기">🎒</button>
      </div>
      <div class="trow big">
        <button class="tb mid" id="trun" title="달리기 켜기 · 끄기">C</button>
        <button class="tb mid" data-k="Space" title="점프 · 낚시 · 미니게임">B</button>
        <button class="tb main" data-k="KeyE" title="말 걸기 · 이용하기">A</button>
      </div>
    </div>`;
  document.body.appendChild(pad);
  // 왼쪽 화면 아무 곳이나 누르면 그 자리에 조이스틱이 나와요 (패널 · 버튼 아래에 깔려 있어요)
  const zone = document.createElement('div');
  zone.id = 'joyZone';
  $('game').after(zone);

  // ---- 버튼: 누르는 동안 키를 누른 것처럼 ----
  const press = (b) => { b.classList.add('on'); if (b.dataset.k) sendKey(b.dataset.k); };
  const release = (b) => { b.classList.remove('on'); if (b.dataset.k) sendKey(b.dataset.k, 'keyup'); };
  pad.addEventListener('pointerdown', (e) => { const b = e.target.closest('.tb'); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); press(b); });
  pad.addEventListener('pointerup', (e) => { const b = e.target.closest('.tb'); if (b) release(b); });
  pad.addEventListener('pointercancel', (e) => { const b = e.target.closest('.tb'); if (b) release(b); });
  $('thome').addEventListener('click', () => goHome());
  // 🏃 C: 한 번 누르면 달리기 켜짐 (조이스틱을 조금만 밀어도 달려요) · 다시 누르면 꺼짐
  const runBtn = $('trun');
  runBtn.addEventListener('click', () => { JOY.run = !JOY.run; runBtn.classList.toggle('lit', JOY.run); sfx.select(); toast(JOY.run ? '🏃 달리기 켜짐! 조이스틱을 밀면 달려요 (C 다시 누르면 꺼져요)' : '🚶 달리기 꺼짐', 1.8); });

  // ---- 조이스틱 ----
  // 미는 방향과 세기를 그대로 써요 (JOY). 메뉴 · 미니게임용으로 방향키 신호도 같이 보내요
  const joy = $('joy'), knob = $('joyKnob');
  let joyId = null, held = new Set(), cx = 0, cy = 0;
  const setDirs = (want) => {
    for (const k of held) if (!want.has(k)) { held.delete(k); sendKey(k, 'keyup'); }
    for (const k of want) if (!held.has(k)) { held.add(k); sendKey(k); }
  };
  const joyMove = (e) => {
    const R = joy.offsetWidth / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy), lim = R * 0.7;
    if (d > lim) { dx = (dx / d) * lim; dy = (dy / d) * lim; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const m = Math.min(1, d / lim), nx = dx / Math.max(d, 1), ny = dy / Math.max(d, 1);
    JOY.on = true; JOY.m = m; JOY.x = nx; JOY.y = ny;
    const want = new Set();
    if (m > 0.3) { // 방향키 신호는 메뉴 · 미니게임용 (8방향)
      if (nx > 0.42) want.add('ArrowRight'); if (nx < -0.42) want.add('ArrowLeft');
      if (ny > 0.42) want.add('ArrowDown'); if (ny < -0.42) want.add('ArrowUp');
    }
    setDirs(want);
  };
  const placeJoy = (x, y) => { // 조이스틱 판을 손가락 자리로 (화면 밖으로 안 나가게)
    const R = joy.offsetWidth / 2;
    cx = clamp(x, R + 6, innerWidth - R - 6); cy = clamp(y, R + 6, innerHeight - R - 6);
    joy.style.left = `${cx - R}px`; joy.style.top = `${cy - R}px`; joy.style.bottom = 'auto';
  };
  const joyStart = (e, float) => {
    e.preventDefault(); if (joyId !== null) return;
    joyId = e.pointerId; try { e.target.setPointerCapture(e.pointerId); } catch {} joy.classList.add('on');
    if (float) placeJoy(e.clientX, e.clientY);
    else { const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    joyMove(e);
  };
  const joyEnd = (e) => {
    if (e && e.pointerId !== undefined && e.pointerId !== joyId) return;
    joyId = null; knob.style.transform = ''; setDirs(new Set()); joy.classList.remove('on');
    JOY.on = false; JOY.m = 0; joy.style.left = joy.style.top = joy.style.bottom = ''; // 제자리로
  };
  for (const el of [joy, zone]) {
    el.addEventListener('pointerdown', (e) => joyStart(e, el === zone));
    el.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
    el.addEventListener('pointerup', joyEnd); el.addEventListener('pointercancel', joyEnd); el.addEventListener('lostpointercapture', joyEnd);
  }
  // 메뉴에서는 조이스틱을 계속 밀고 있으면 한 칸씩 계속 움직여요
  let joyRep = 0;
  setInterval(() => { if (state !== 'menu' || !held.size) { joyRep = 0; return; } if (++joyRep > 3) for (const k of held) if (k.startsWith('Arrow')) sendKey(k); }, 110);

  // ---- 화면별 추가 버튼 ----
  const CTX = {
    job: [['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4']],
    coop: [['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4']],
    deco: [['Tab', '다음 ▶'], ['KeyQ', '↻ 돌리기'], ['KeyP', '넣기/꺼내기'], ['KeyZ', '🪜 층'], ['Enter', '✔ 저장']],
    skydeco: [['Tab', '다음 ▶'], ['KeyP', '넣기/꺼내기'], ['Enter', '✔ 저장']],
    savecode: [['Enter', '✔ 확인'], ['Escape', '✕ 닫기']],
    photo: [['KeyQ', '➖ 멀리'], ['KeyR', '➕ 가까이'], ['Space', '📷 찰칵'], ['KeyP', '✕ 나가기']],
  };
  const ctxBox = $('tctx');
  // 메뉴 · 큰 지도를 볼 땐 조이스틱과 버튼을 숨기고, 오른쪽 위 ✕ 로 닫아요
  const closeBtn = document.createElement('button');
  closeBtn.id = 'tclose'; closeBtn.type = 'button'; closeBtn.className = 'tb hidden'; closeBtn.textContent = '✕ 닫기';
  document.body.appendChild(closeBtn);
  closeBtn.addEventListener('click', () => tapKey('Escape'));
  let ctxKey = '';
  const renderCtx = () => {
    const key = state === 'mini' && mini && mini.noGeneric ? (mini.coopKeys ? 'coop' : 'job') : state;
    if (key === ctxKey) return; ctxKey = key;
    const cover = key === 'menu' || key === 'bigmap';
    if (cover && joyId !== null) joyEnd();
    closeBtn.classList.toggle('hidden', !cover);
    const list = CTX[key] || [];
    ctxBox.innerHTML = list.map(([k, t]) => `<button class="tb ctx" data-k="${k}">${t}</button>`).join('');
    document.body.classList.toggle('t-photo', key === 'photo');
    pad.classList.toggle('hidden', key === 'title' || cover);
    zone.classList.toggle('hidden', key === 'title' || cover);
    $('thome').classList.toggle('hidden', key !== 'play' && key !== 'menu');
  };
  // 🚲 버튼은 자전거를 빌렸을 때만 보여요
  const bikeBtn = $('tbike');
  setInterval(() => { renderCtx(); bikeBtn.classList.toggle('hidden', !S.bikeRented); }, 150);

  // ---- 손가락으로 바로 누르기 ----
  $('menu').addEventListener('click', (e) => {
    const li = e.target.closest('li'); if (!li || !menu) return;
    const i = [...$('menu').querySelectorAll('li')].indexOf(li);
    if (i < 0) return;
    if (menu.index !== i) { menu.index = i; renderMenu(); }
    menuKey('Enter');
  });
  $('talk').addEventListener('click', () => tapKey('KeyE'));
  $('prompt').addEventListener('click', () => { if (state === 'play') tapKey('KeyE'); else tapKey('Space'); });
  $('title').addEventListener('click', () => { if (state === 'title') startGame(); });
  $('title').querySelector('.start').innerHTML = '화면을 눌러 시작하기';
  $('title').querySelector('.small').textContent = '왼쪽 조이스틱으로 걷고, A 버튼으로 말 걸기 · 이용하기';
  // 채팅 입력창 밖을 누르면 (글자를 안 썼으면) 채팅을 닫아요
  chatBox.addEventListener('blur', () => setTimeout(() => { if (chatOpen() && !chatBox.value.trim()) closeChat(); }, 150));
  // ⌨️ 휴대폰 키보드가 올라오면 채팅 입력칸이 키보드 바로 위에 붙어요 (--kb = 키보드에 가려진 높이)
  const vv = window.visualViewport;
  const fitKeyboard = () => {
    const kb = vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0;
    document.body.style.setProperty('--kb', kb + 'px');
    // 아이폰은 키보드가 닫힌 뒤에도 화면이 위로 밀린 채 남아서 아래가 비어 보여요 → 제자리로
    if (!kb && !document.activeElement.matches('input, textarea') && (scrollX || scrollY)) scrollTo(0, 0);
  };
  if (vv) { vv.addEventListener('resize', fitKeyboard); vv.addEventListener('scroll', fitKeyboard); }
  document.addEventListener('focusout', () => setTimeout(fitKeyboard, 300));
  // 휴대폰에선 처음에 채팅창을 접어 둬요 (온라인 표시를 누르면 펼쳐져요)
  if (save.get('chatHidden', null) === null) setChatHidden(true);
  // 조작 안내는 처음엔 접어 두고 (화면이 작아서) H 동그라미로 열어요
  if (save.get('helpOpen', null) === null) save.set('helpOpen', false);
  // 안내 문구를 터치 조작으로
  $('help').innerHTML = '🕹️ 왼쪽 화면 아무 곳이나 누르고 밀면 걷기 (C 버튼을 켜면 달리기)<br>🅰️ 말 걸기 · 이용하기 · 고르기 · 🅱️ 점프 · 낚시 당기기 · 미니게임<br>☰ 메뉴(할 일 · 도감 · 친구 수첩 · 사진 · 설정) · 🗺️ 지도 · 💬 채팅 · 🏠 내 집 가기 · 🎒 가방 열기(먹기 · 소품 쓰기)<br>가구 배치는 집 책상 카탈로그 · 하늘섬 꾸미기는 안내판에서<br>🚲 버튼은 자전거를 빌리면 나와요<br><span class="x">H 동그라미로 이 안내 접기</span>';
  $('help').addEventListener('click', () => setHelp(false));
  // ---- 화면 안내에 나오는 키 이름을 터치 버튼 이름으로 ----
  // (예: "Space 당기기" → "B 당기기", "E 이용하기" → "A 이용하기", "B 키로 자전거" → "🚲 버튼으로")
  const KEY_NAME = { E: 'A', Enter: 'A', Space: 'B', Shift: 'C', Esc: '☰', B: '🚲', N: '🗺️', T: '💬', P: '📸', Q: '➖', R: '➕', Tab: '다음 ▶', I: '🎒' };
  const fixKbd = (root) => { for (const k of root.querySelectorAll ? root.querySelectorAll('kbd:not([data-t])') : []) { k.dataset.t = 1; const t = k.textContent.trim(); if (KEY_NAME[t]) k.textContent = KEY_NAME[t]; } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.tagName === 'KBD') fixKbd(n.parentNode); else fixKbd(n); } }).observe(document.body, { childList: true, subtree: true });
  fixKbd(document.body);
  const TEXT_FIX = [[/B 키로/g, '🚲 버튼으로'], [/Shift/g, 'C 버튼'], [/방향키로/g, '조이스틱으로'], [/H 키로/g, 'H 동그라미로'], [/Enter 로/g, 'A 버튼으로'], [/\(I\)/g, ''], [/ · 가구 배치\(F\)에서 Z 로/g, ' · 가구 배치에서 🪜 층 버튼으로'], [/ ?\(F\)/g, '']];
  const touchText = (t) => TEXT_FIX.reduce((a, [re, to]) => a.replace(re, to), String(t));
  const toast0 = toast;
  toast = (text, dur) => toast0(touchText(text), dur);
  window.touchText = touchText;
  // 두 손가락 확대 · 더블탭 확대 막기
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  let lastTap = 0;
  document.addEventListener('touchend', (e) => { const now = Date.now(); if (now - lastTap < 320 && !e.target.closest('input, textarea, #bar, #menu, #talk, #prompt')) e.preventDefault(); lastTap = now; }, { passive: false });
}
