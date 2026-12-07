/* =========================================================
   📱 휴대폰 · 태블릿 터치 조작
   - 왼쪽 아래 조이스틱 = 방향키 (끝까지 밀면 달리기)
   - 오른쪽 아래 버튼 = E(이용하기) · Space(낚시 · 미니게임) · 메뉴 등
   - 버튼은 키보드를 누른 것처럼 키 신호를 보내서, 모든 화면이 키보드와 똑같이 움직여요
   - 메뉴 · 가방 칸 · 대화창 · 안내 문구는 손가락으로 눌러도 돼요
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
    <div id="tbtns">
      <div id="tctx"></div>
      <div class="trow">
        <button class="tb small" data-k="Escape" title="메뉴 · 닫기">☰</button>
        <button class="tb small" data-k="KeyN" title="지도">🗺️</button>
        <button class="tb small" data-k="KeyT" title="채팅">💬</button>
      </div>
      <div class="trow">
        <button class="tb small" data-k="KeyB" title="자전거">🚲</button>
        <button class="tb small" data-k="KeyF" title="먹기 · 꾸미기">🍙</button>
        <button class="tb small" data-k="KeyP" title="사진">📸</button>
      </div>
      <div class="trow big">
        <button class="tb mid" data-k="Space" title="낚시 · 미니게임">B</button>
        <button class="tb main" data-k="KeyE" title="말 걸기 · 이용하기">A</button>
      </div>
    </div>`;
  document.body.appendChild(pad);

  // ---- 버튼: 누르는 동안 키를 누른 것처럼 ----
  const press = (b) => { b.classList.add('on'); sendKey(b.dataset.k); };
  const release = (b) => { b.classList.remove('on'); sendKey(b.dataset.k, 'keyup'); };
  pad.addEventListener('pointerdown', (e) => { const b = e.target.closest('.tb'); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); press(b); });
  pad.addEventListener('pointerup', (e) => { const b = e.target.closest('.tb'); if (b) release(b); });
  pad.addEventListener('pointercancel', (e) => { const b = e.target.closest('.tb'); if (b) release(b); });

  // ---- 조이스틱 ----
  const joy = $('joy'), knob = $('joyKnob');
  let joyId = null, held = new Set();
  const setDirs = (want) => {
    for (const k of held) if (!want.has(k)) { held.delete(k); sendKey(k, 'keyup'); }
    for (const k of want) if (!held.has(k)) { held.add(k); sendKey(k); }
  };
  const joyMove = (e) => {
    const r = joy.getBoundingClientRect(), R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
    const d = Math.hypot(dx, dy), lim = R * 0.62;
    if (d > lim) { dx = (dx / d) * lim; dy = (dy / d) * lim; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const want = new Set();
    if (d > R * 0.18) {
      const nx = dx / Math.max(d, 1), ny = dy / Math.max(d, 1);
      if (nx > 0.38) want.add('ArrowRight'); if (nx < -0.38) want.add('ArrowLeft');
      if (ny > 0.38) want.add('ArrowDown'); if (ny < -0.38) want.add('ArrowUp');
      if (d > R * 0.58 && state === 'play') want.add('ShiftLeft'); // 끝까지 밀면 달려요
    }
    setDirs(want);
  };
  const joyEnd = () => { joyId = null; knob.style.transform = ''; setDirs(new Set()); joy.classList.remove('on'); };
  joy.addEventListener('pointerdown', (e) => { e.preventDefault(); joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joy.classList.add('on'); joyMove(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
  joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
  // 메뉴에서는 조이스틱을 계속 밀고 있으면 한 칸씩 계속 움직여요
  let joyRep = 0;
  setInterval(() => { if (state !== 'menu' || !held.size) { joyRep = 0; return; } if (++joyRep > 3) for (const k of held) if (k.startsWith('Arrow')) sendKey(k); }, 110);

  // ---- 화면별 추가 버튼 ----
  const CTX = {
    job: [['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4']],
    deco: [['Tab', '다음 ▶'], ['KeyQ', '↻ 돌리기'], ['KeyP', '넣기/꺼내기'], ['Enter', '✔ 저장']],
    skydeco: [['Tab', '다음 ▶'], ['KeyP', '넣기/꺼내기'], ['Enter', '✔ 저장']],
    photo: [['KeyQ', '➖ 멀리'], ['KeyR', '➕ 가까이'], ['Space', '📷 찰칵'], ['KeyP', '✕ 나가기']],
  };
  const ctxBox = $('tctx');
  let ctxKey = '';
  const renderCtx = () => {
    const key = state === 'mini' && mini && mini.noGeneric ? 'job' : state;
    if (key === ctxKey) return; ctxKey = key;
    const list = CTX[key] || [];
    ctxBox.innerHTML = list.map(([k, t]) => `<button class="tb ctx" data-k="${k}">${t}</button>`).join('');
    document.body.classList.toggle('t-photo', key === 'photo');
    pad.classList.toggle('hidden', key === 'title');
  };
  setInterval(renderCtx, 150);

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
  $('bar').addEventListener('click', (e) => {
    const s = e.target.closest('.slot'); if (!s) return;
    const i = [...$('bar').children].indexOf(s);
    if (i === barSel) tapKey('KeyF'); else tapKey(`Digit${i + 1}`); // 고른 칸을 한 번 더 누르면 먹어요
  });
  $('title').addEventListener('click', () => { if (state === 'title') startGame(); });
  $('title').querySelector('.start').innerHTML = '화면을 눌러 시작하기';
  $('title').querySelector('.small').textContent = '왼쪽 조이스틱으로 걷고, A 버튼으로 말 걸기 · 이용하기';
  // 채팅 입력창 밖을 누르면 (글자를 안 썼으면) 채팅을 닫아요
  chatBox.addEventListener('blur', () => setTimeout(() => { if (chatOpen() && !chatBox.value.trim()) closeChat(); }, 150));
  // 휴대폰에선 처음에 채팅창을 접어 둬요 (온라인 표시를 누르면 펼쳐져요)
  if (save.get('chatHidden', null) === null) setChatHidden(true);
  // 조작 안내는 처음엔 접어 두고 (화면이 작아서) H 동그라미로 열어요
  if (save.get('helpOpen', null) === null) save.set('helpOpen', false);
  // 안내 문구를 터치 조작으로
  $('help').innerHTML = '🕹️ 왼쪽 조이스틱 걷기 (끝까지 밀면 달리기)<br>🅰️ 말 걸기 · 이용하기 · 고르기 · 🅱️ 낚시 · 미니게임<br>☰ 메뉴 · 🗺️ 지도 · 💬 채팅 · 🚲 자전거 · 🍙 먹기(집에선 가구) · 📸 사진<br>가방 칸을 두 번 누르면 먹어요 · 메뉴는 손가락으로 눌러도 돼요<br><span class="x">H 동그라미로 이 안내 접기</span>';
  $('help').addEventListener('click', () => setHelp(false));
  // 두 손가락 확대 · 더블탭 확대 막기
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  let lastTap = 0;
  document.addEventListener('touchend', (e) => { const now = Date.now(); if (now - lastTap < 320 && !e.target.closest('input, textarea')) e.preventDefault(); lastTap = now; }, { passive: false });
}
