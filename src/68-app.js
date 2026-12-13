/* =========================================================
   📲 홈 화면에 추가 (앱처럼 쓰기) · 🌙 잠든 서버 깨우기
   - 서버 주소로 들어오면 서비스 워커(sw.js)가 게임 화면을 저장해 둬요.
     다음부터는 서버가 자고 있어도 바로 열리고, 그동안 서버가 깨어나면 온라인에 자동으로 연결돼요.
   - Esc 메뉴의 "📲 홈 화면에 추가" 로 휴대폰 · 컴퓨터에 앱처럼 설치해요.
   - 무료 서버는 15분 동안 아무도 없으면 잠들어요. 깨어나는 동안(30초~1분) 시작 화면과 온라인 표시에 알려 줘요.
   ========================================================= */
const IS_WEB = location.protocol === 'https:' || location.protocol === 'http:';
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (IS_WEB && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
// 옛날에 저장해 둔 화면으로 열렸는데 새 버전이 받아졌으면 알려 줘요 (다시 열면 새 버전)
if (IS_WEB && 'serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => {
  if (e.data !== 'pogeun-updated') return;
  setTimeout(() => toast('🆕 새 버전이 나왔어요! 게임을 껐다 다시 열면 바뀌어요', 6), 1500);
});

// ---- 설치 ----
let installPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
addEventListener('appinstalled', () => { installPrompt = null; toast('📲 홈 화면에 포근마을을 추가했어요!', 3); });
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function appMenuItems() {
  if (!IS_WEB || STANDALONE) return [];
  return [{ label: '📲 홈 화면에 추가', right: '앱처럼 바로 열기', act: () => { setTimeout(installApp, 0); return false; } }];
}
function installApp() {
  if (installPrompt) {
    installPrompt.prompt();
    installPrompt.userChoice.then((r) => { if (r.outcome !== 'accepted') toast('다음에 또 추가할 수 있어요 (Esc 메뉴)', 2.5); }).catch(() => {});
    installPrompt = null; return;
  }
  const how = IOS
    ? 'Safari 아래쪽(아이패드는 위쪽)의 <b>공유 버튼</b> (네모에 위 화살표) 을 누르고<br><b>"홈 화면에 추가"</b> 를 골라 주세요.'
    : document.body.classList.contains('touch')
      ? '브라우저 오른쪽 위 <b>⋮ 메뉴</b> 를 누르고<br><b>"앱 설치"</b> 나 <b>"홈 화면에 추가"</b> 를 골라 주세요.'
      : '주소창 오른쪽의 <b>설치 아이콘</b> (모니터에 아래 화살표) 을 누르거나<br>브라우저 <b>⋮ 메뉴 → "포근마을 설치"</b> 를 골라 주세요.';
  openMenu({ title: '📲 홈 화면에 추가하기', desc: () => `${how}<br><br>추가하면 아이콘을 눌러 주소창 없이 바로 열 수 있어요.<br>서버가 자고 있어도 저장된 화면으로 금방 열려요.`, items: () => [{ label: '알겠어요', act: () => false }] });
}

// ---- 🌙 서버 깨우기 ----
const WAKE = { t0: performance.now(), shownTip: false };
const wakeSec = () => Math.floor((performance.now() - WAKE.t0) / 1000);
function wakeText(short) {
  const s = wakeSec();
  const dots = '.'.repeat(1 + (s % 3));
  if (s < 3) return short ? '🌐 연결 중…' : '🌐 온라인 마을에 연결하는 중…';
  if (s < 90) return short ? `🌙 깨우는 중${dots} ${s}초` : `🌙 온라인 마을을 깨우는 중${dots} ${s}초 (보통 1분 안에 깨어나요)`;
  return short ? '🌙 서버가 자는 중' : '🌙 서버가 아직 자고 있어요 · 혼자 놀다 보면 저절로 연결돼요';
}
function updateWake() {
  if (!ON.url) return;
  const tn = $('titleNet');
  if (state === 'title') {
    tn.classList.remove('hidden');
    tn.innerHTML = ON.connected ? `🌐 온라인 마을 준비 완료! 지금 <b>${ON.peers.size + 1}명</b>이 놀고 있어요` : `${wakeText(false)}<br>먼저 들어가서 놀고 있어도 돼요. 깨어나면 저절로 연결돼요!`;
  }
  // 게임을 시작했는데 아직 못 깨웠으면 한 번 알려 줘요
  if (state !== 'title' && !ON.everConnected && !WAKE.shownTip && wakeSec() >= 4) { WAKE.shownTip = true; toast('🌙 온라인 마을(무료 서버)이 자고 있어서 깨우는 중이에요. 혼자 놀다 보면 저절로 연결돼요!', 4.5); }
  // 깨우는 동안엔 자주 다시 두드려요 (원래는 2 → 4 → … 30초까지 점점 늘어나요)
  if (!ON.everConnected && ON.retry > 4) ON.retry = 4;
}
setInterval(updateWake, 500);
// 웹소켓보다 먼저 가벼운 요청으로 서버를 깨워요
if (IS_WEB && ON.url && !new URLSearchParams(location.search).get('server')) fetch('healthz', { cache: 'no-store' }).catch(() => {});
