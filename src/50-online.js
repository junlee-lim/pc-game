/* =========================================================
   🌐 온라인 — 3D 버전과 같은 서버 · 같은 약속(프로토콜)을 써요
   - 채팅 · 귓속말 · 선물은 3D 버전 친구와도 주고받을 수 있어요
   - 캐릭터는 같은 2D 마을(isl 'px:…')에 있는 사람끼리만 보여요
   ========================================================= */
const ISLAND_ID = 'px:main';
const ON = {
  url: (() => {
    const q = new URLSearchParams(location.search).get('server');
    if (q) return q;
    if (location.protocol === 'https:' || location.protocol === 'http:') return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
    return null;
  })(),
  ws: null, id: 0, connected: false, everConnected: false, retry: 2, peers: new Map(),
  name: save.get('nick', null) || `포근이${Math.floor(100 + Math.random() * 900)}`,
  sendT: 0, beatT: 0, last: '', lastX: 0, lastY: 0,
};
save.set('nick', ON.name);

/* ---------- 화면 요소 ---------- */
const mk = (tag, id, cls, html = '') => { const e = document.createElement(tag); e.id = id; e.className = cls; e.innerHTML = html; document.body.appendChild(e); return e; };
const onBadge = mk('div', 'onlineBadge', 'panel hidden');
const chatBox = mk('input', 'chatInput', 'panel hidden');
chatBox.maxLength = 60; chatBox.autocomplete = 'off'; chatBox.spellcheck = false;
const whisperTag = mk('div', 'whisperTag', 'hidden');
const chatLog = mk('div', 'chatLog', 'panel hidden', '<div class="cl-head"><span class="cl-title">💬 채팅</span><button type="button" class="cl-x" title="채팅창 닫기">✕</button></div><div class="cl-friends"></div><div class="cl-msgs"></div>');
const clFriends = chatLog.querySelector('.cl-friends'), clMsgs = chatLog.querySelector('.cl-msgs'), clTitle = chatLog.querySelector('.cl-title');
const LOG_MAX = 50, LOG_SHOW = 6, logLines = [];
let chatHidden = save.get('chatHidden', false), unread = 0, whisperTo = null;
const chatOpen = () => !chatBox.classList.contains('hidden');

function addLog(name, text, sys = false, extra = {}) {
  const d = new Date();
  logLines.push({ name, text, sys, ...extra, time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` });
  if (logLines.length > LOG_MAX) logLines.shift();
  if (chatHidden && !sys) { unread++; refreshBadge(); }
  renderLog();
}
function setChatHidden(h) { chatHidden = h; save.set('chatHidden', h); if (!h) unread = 0; renderLog(); refreshBadge(); }
function peerPlace(p) {
  if (p.hid) return '처음 화면';
  if (ACT_ICON[p.act] && p.act !== 'follow') return `${ACT_ICON[p.act]} ${ACT_NAME[p.act]}`;
  if (String(p.isl).startsWith('px:')) { const id = p.isl.slice(3), d = ISL_DEFS[id]; const where = d ? `${d.emoji} ${d.name}` : '🌼 포근섬'; return p.room ? `🏠 집 안 (${where})` : where; }
  return '🌼 포근마을';
}
const lookDot = (l) => `<i class="dot" style="background:${css((l && l.color) ?? 0xfff1df)}"></i>`;
let lastFriendsHtml = '';
function renderFriends() {
  const peers = [...ON.peers.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  clTitle.textContent = `💬 채팅 · 👥 ${peers.length + 1}명`;
  const html = `<span class="fr">${lookDot(look)}${escHtml(ON.name)} <small>(나)</small></span>` +
    (peers.length ? peers.map((p) => `<span class="fr" data-pid="${p.id}" title="눌러서 귓속말">${lookDot(p.look)}${escHtml(p.name)} <small>${escHtml(peerPlace(p))}</small></span>`).join('') : '<span class="fr none">아직 접속한 친구가 없어요</span>');
  if (html !== lastFriendsHtml) { lastFriendsHtml = html; clFriends.innerHTML = html; }
}
function renderLog() {
  const open = chatOpen();
  chatLog.classList.toggle('open', open);
  chatLog.classList.toggle('hidden', !ON.url || !ON.everConnected || (chatHidden && !open) || state === 'title');
  renderFriends();
  const tag = (l) => `<b${l.pid ? ` data-pid="${l.pid}" title="눌러서 귓속말"` : ''} class="${l.name === ON.name ? 'me' : ''}">${escHtml(l.name)}</b>`;
  const lines = open ? logLines : logLines.slice(-LOG_SHOW);
  clMsgs.innerHTML = lines.length ? lines.map((l) => l.sys ? `<div class="sys"><span class="t">${l.time}</span>${escHtml(l.text)}</div>`
    : l.wh === 'to' ? `<div class="wh"><span class="t">${l.time}</span>🤫 ${tag(l)}님에게 귓속말: ${escHtml(l.text)}</div>`
    : l.wh === 'from' ? `<div class="wh"><span class="t">${l.time}</span>🤫 ${tag(l)}님의 귓속말: ${escHtml(l.text)}</div>`
    : `<div><span class="t">${l.time}</span>${tag(l)} ${escHtml(l.text)}</div>`).join('') : '<div class="sys">아직 대화가 없어요. <kbd>T</kbd> 를 눌러 말을 걸어 보세요!</div>';
  clMsgs.scrollTop = clMsgs.scrollHeight;
}
function refreshBadge() {
  if (!ON.url) { onBadge.classList.add('hidden'); return; }
  onBadge.classList.toggle('hidden', state === 'title');
  onBadge.classList.toggle('clickable', chatHidden);
  const tail = chatHidden ? (unread ? ` · <span class="new">💬 새 메시지 ${unread}</span>` : ' · 💬 채팅 보기') : '';
  const touch = document.body.classList.contains('touch'); // 휴대폰에선 짧게 (누르면 채팅창 열고 닫기)
  const waking = () => (ON.everConnected ? (touch ? '🌐 다시 연결 중…' : '🌐 서버에 다시 연결하는 중…') : typeof wakeText === 'function' ? wakeText(touch) : '🌐 연결 중…');
  if (touch) onBadge.innerHTML = ON.connected ? `🌐 <b>${ON.peers.size + 1}</b>명${unread ? ` <span class="new">💬${unread}</span>` : ''}` : waking();
  else onBadge.innerHTML = ON.connected ? `🌐 온라인 <b>${ON.peers.size + 1}</b>명 · ${escHtml(ON.name)} · <kbd>T</kbd> 채팅${tail}` : waking();
}
chatLog.addEventListener('mousedown', (e) => { if (chatOpen()) e.preventDefault(); });
chatLog.addEventListener('click', (e) => {
  const el = e.target.closest('[data-pid]'); if (!el) return;
  const pid = +el.dataset.pid;
  if (!ON.peers.has(pid)) { toast('그 친구는 지금 없어요'); return; }
  if (!chatOpen()) openChat('', pid); else { setWhisper(whisperTo === pid ? null : pid); chatBox.focus(); }
  sfx.select();
});
chatLog.querySelector('.cl-x').addEventListener('click', () => { if (chatOpen()) closeChat(); setChatHidden(true); toast('💬 채팅창을 숨겼어요. T 나 온라인 표시를 누르면 다시 보여요', 3); });
onBadge.addEventListener('click', () => { if (chatHidden) setChatHidden(false); else if (document.body.classList.contains('touch')) setChatHidden(true); });

/* ---------- 채팅 입력 ---------- */
function setWhisper(pid) {
  const p = pid ? ON.peers.get(pid) : null;
  whisperTo = p ? p.id : null;
  whisperTag.classList.toggle('hidden', !p || !chatOpen());
  if (p) whisperTag.innerHTML = `🤫 <b>${escHtml(p.name)}</b>님에게만 귓속말`;
  chatBox.classList.toggle('whisper', !!p);
  chatBox.placeholder = TOUCH ? (p ? `${p.name}님에게 귓속말 (자판의 보내기)` : '하고 싶은 말 (자판의 보내기 · /이름 새이름)') : p ? `${p.name}님에게 귓속말 (Enter 보내기 · Esc 닫기)` : '하고 싶은 말 (Enter 보내기 · Esc 닫기 · /이름 새이름)';
}
function openChat(prefill = '', pid = null) {
  if (state !== 'play') return;
  if (chatHidden) setChatHidden(false);
  keys.clear(); state = 'chat';
  chatBox.value = prefill; chatBox.classList.remove('hidden');
  setWhisper(pid); chatBox.focus(); renderLog();
}
function closeChat() { chatBox.classList.add('hidden'); chatBox.blur(); keys.clear(); setWhisper(null); if (state === 'chat') state = 'play'; renderLog(); }
chatBox.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.code === 'Escape') { e.preventDefault(); closeChat(); return; }
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  const text = chatBox.value.trim(), to = whisperTo;
  closeChat();
  if (!text) return;
  const nm = text.match(/^\/(이름|name)\s+(.+)$/i);
  if (nm) { setOnlineName(nm[2]); return; }
  const wm = text.match(/^\/(귓|w)\s+(\S+)\s+(.+)$/i);
  if (wm) { const p = [...ON.peers.values()].find((q) => q.name === wm[2]); if (!p) { sfx.no(); toast(`"${wm[2]}" 이름의 친구가 없어요`); return; } sendWhisper(p.id, wm[3]); return; }
  if (to) { sendWhisper(to, text); return; }
  say(player, escHtml(text), 4.5);
  if (ON.connected) addLog(ON.name, text.slice(0, 60));
  netSend({ t: 'chat', text });
  if (!ON.connected) toast(ON.url ? '🌐 아직 서버에 연결되지 않았어요' : '🌐 온라인 서버로 접속해야 친구에게 보여요');
});
chatBox.addEventListener('blur', () => { if (chatOpen()) closeChat(); });
// T: 키 누름 자체를 막아야 채팅창에 't' 가 같이 써지지 않아요
addEventListener('keydown', (e) => {
  if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || state !== 'play') return;
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  e.preventDefault(); e.stopPropagation();
  openChat();
  setTimeout(() => { if (/^[tTㅅ]$/.test(chatBox.value)) chatBox.value = ''; }, 0);
}, true);
function sendWhisper(pid, text) {
  const p = ON.peers.get(pid);
  if (!ON.connected || !p) { sfx.no(); toast('🤫 그 친구가 떠나서 귓속말을 못 보냈어요'); return; }
  text = text.slice(0, 60);
  netSend({ t: 'whisper', to: pid, text });
  addLog(p.name, text, false, { pid, wh: 'to' });
}
function setOnlineName(v) {
  const name = String(v).replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 12);
  if (!name) return;
  ON.name = name; save.set('nick', name); netSend({ t: 'name', name });
  toast(`🌐 이제 "${name}"(으)로 보여요`); refreshBadge(); renderLog();
}

/* ---------- 다른 친구들 ---------- */
function makePeer(d) {
  const tag = document.createElement('div'); tag.className = 'name-tag'; $('labels').appendChild(tag);
  const p = { id: d.id, name: '', tag, x: d.x || 0, y: d.y || 0, tx: d.x || 0, ty: d.y || 0, dir: 0, step: 0, st: 0, mv: false, run: false, isl: '', room: '', hid: false, look: { ...DEFAULT_LOOK }, eq: {} };
  ON.peers.set(d.id, p); applyPeer(p, d); return p;
}
function removePeer(id) {
  const p = ON.peers.get(id); if (!p) return;
  p.tag.remove(); p.hidden = true;
  ON.peers.delete(id);
}
function applyPeer(p, d) {
  if (typeof d.name === 'string' && d.name !== p.name) { p.name = d.name; p.tag.textContent = d.name + (ACT_ICON[p.act] ? ` ${ACT_ICON[p.act]}` : ''); }
  if (typeof d.x === 'number') {
    if (Math.hypot(d.x - p.tx, d.y - p.ty) > 120) { p.x = d.x; p.y = d.y; }
    p.tx = d.x; p.ty = d.y; p.mv = d.mv; p.run = d.run; p.isl = d.isl || ''; p.room = d.room || ''; p.hid = d.hid;
    if (String(p.isl).startsWith('px:')) p.dir = clamp(Math.round(d.r) || 0, 0, 3);
    const act = typeof d.act === 'string' ? d.act : '';
    if (act !== p.act) { p.act = act; p.tag.textContent = p.name + (ACT_ICON[act] ? ` ${ACT_ICON[act]}` : ''); }
    applyPeerPose(p, d.po); // 🙆 활동 모습 (59-pose.js)
  }
  if (d.look) p.look = validLook(d.look);
  if (d.eq) p.eq = validEq(d.eq);
  const cleanPd = (q) => (q && PET_KINDS[q.k] ? { k: q.k, n: String(q.n || '').slice(0, 8), c: clamp(q.c | 0, 0, PET_COLOR_N - 1), h: PET_ITEMS[q.h] && PET_ITEMS[q.h].slot === 'h' ? q.h : '', nk: PET_ITEMS[q.nk] && PET_ITEMS[q.nk].slot === 'nk' ? q.nk : '' } : null);
  if ('pet' in d) p.pet = cleanPd(d.pet);
  if ('team' in d) p.team = Array.isArray(d.team) ? d.team.slice(0, 8).map(cleanPd).filter(Boolean) : []; // 🐾🐾 같이 다니는 펫들
}
// 같은 도트 마을에서, 같은 장면(바깥 '' · 같은 집)에 있을 때 보여요
const peerVisible = (p) => !p.hid && p.isl === curIslId() && p.room === SC.roomId;
const POSE_ACTS = ['bath', 'rest', 'ride', 'sleep', 'nap']; // 온천 · 의자 · 회전목마 · 침대는 그 자리 모습으로 따로 그려요
drawHooks.push((list) => { for (const p of ON.peers.values()) if (peerVisible(p) && !POSE_ACTS.includes(p.act) && !(p.pose && p.pose.kind === 'inside')) list.push({ y: p.y, c: p }); });
// 해먹에서 낮잠 자는 친구도 해먹에 누운 모습으로
drawHooks.push((list) => { if (SC !== OUTDOOR || napping) return; for (const p of ON.peers.values()) if (peerVisible(p) && p.act === 'nap') { list.push({ y: HAMMOCK.y + 1, draw: (g) => drawNapper(g, p.look, p.eq) }); break; } });
nearHooks.push((fx, fy) => {
  let best = null;
  for (const p of ON.peers.values()) { if (!peerVisible(p)) continue; const d = Math.hypot(p.x - fx, p.y - fy); if (d < 20 && (!best || d < best.d)) best = { d, label: `💬 ${p.name}님과 놀기`, action: () => openPeerMenu(p) }; }
  return best;
});
function updatePeers(dt) {
  for (const p of ON.peers.values()) {
    const k = 1 - Math.exp(-10 * dt);
    p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k;
    if (p.mv) { p.st += dt * (p.run ? 92 : 58) / 9; p.step = Math.floor(p.st) % 4; } else { p.step = 0; p.st = 0; }
    p.bike = p.act === 'bike' || p.act === 'jump'; // 자전거 탄 친구는 자전거째로 보여요
    p.jt = p.act === 'jump' || p.act === 'hop' ? (p.jt || 0) + dt : 0; p.lift = p.act === 'jump' ? Math.max(0, Math.sin(Math.min(p.jt / 0.65, 1) * Math.PI) * 22) : p.act === 'hop' ? Math.max(0, Math.sin(Math.min(p.jt / 0.42, 1) * Math.PI) * 10) : 0;
    if (p.pose) p.lift += poseLift(p.pose);
    const vis = peerVisible(p) && state !== 'title';
    p.hidden = !vis;
    if (!vis) { p.tag.style.display = 'none'; continue; }
    const s = toScreen(p.x, p.y - (p.act === 'sleep' ? 58 : 34) - (p.look.ears === 'bunny' ? 8 : 0)); // 누워 자면 베개 위로 머리가 올라가요
    const show = s.x > -50 && s.x < innerWidth + 50 && s.y > -50 && s.y < innerHeight + 50;
    p.tag.style.display = show ? '' : 'none';
    if (show) { p.tag.style.left = s.x + 'px'; p.tag.style.top = s.y + 'px'; }
  }
}

/* ---------- 친구 옆에서 E: 선물 · 인사 · 귓속말 ---------- */
// 🌐 온라인 친구와 노는 법 (친구 수첩 · Esc 메뉴 · 친구 메뉴에서 볼 수 있어요)
function openOnlineGuide(back) {
  sfx.ok();
  const E = document.body.classList.contains('touch') ? '<b>A 버튼</b>' : '<kbd>E</kbd>';
  openMenu({
    title: '🌐 온라인 친구와 노는 법',
    desc: () => `같은 주소로 들어온 친구는 이름표를 달고 마을에 보여요 (지금 ${ON.peers.size}명).<br>`
      + `친구 가까이 가서 ${E} 를 누르면 메뉴가 나와요.<br><br>`
      + '<b>🎮 같이 놀기</b><br>'
      + '✊ <b>가위바위보</b> — 진 사람의 🪙1 이 이긴 사람에게 가요 (둘 다 코인이 있어야 해요)<br>'
      + '🧑‍🍳 <b>함께 아르바이트</b> — 포장마차 창구 두 개를 하나씩 맡아 60초 동안 손님을 받아요. 내 창구가 비면 친구 창구를 도와줄 수 있고, 번 돈은 반씩 나눠요 (하루 아르바이트 횟수를 같이 써요)<br>'
      + '🎣 <b>낚시 대회</b> — 2분 동안 각자 🎣 선착장 끝에서 낚아요. 점수 = 물고기 값 + 1 (장화 0점), 이기면 🏆<br><br>'
      + '🎁 <b>선물하기</b> — 가방의 음식 · 소품을 줄 수 있어요<br>'
      + '🏡 <b>집에 놀러 가기</b> — 친구가 꾸민 집 그대로 구경해요 (친구가 문을 닫아 두면 못 가요)<br>'
      + '☁️ <b>하늘섬 구경 가기</b> — 친구가 놓은 기념품과 친구가 그린 그림이 있는 하늘섬으로 가요 (구경만 · 🚀 우주선이나 돌아가기 표지판으로 나와요)<br>'
      + '🍵 <b>탁자에서 같이 놀기</b> — 친구 집에 놀러 가서 방 가운데 탁자 앞에서 ' + E + ' → 차 마시기 · 간식 나눠 먹기 · 주사위 말판 놀이 · 노래 부르기<br>'
      + '🚶 <b>따라가기</b> — 친구 뒤를 졸졸 따라 걸어요 (내가 움직이면 멈춰요)<br>'
      + `💬 <b>채팅</b> — ${document.body.classList.contains('touch') ? '💬 버튼' : '<kbd>T</kbd>'} · 채팅창에서 친구 이름을 누르면 🤫 귓속말`,
    items: () => [...(back ? [{ label: '◀ 뒤로', act: () => { setTimeout(back, 0); return false; } }] : []), { label: '닫기', act: () => false }],
  });
}
function openPeerMenu(p) {
  sfx.ok();
  const play = peerPlayItems(p), follow = play.find((i) => i.follow), games = play.filter((i) => !i.follow);
  openMenu({
    title: `💬 ${escHtml(p.name)}`, desc: () => '무엇을 할까요?',
    items: () => [
      { label: '🎮 같이 놀기', right: '가위바위보 · 아르바이트 · 낚시 대회', act: () => { setTimeout(() => openMenu({ title: `🎮 ${escHtml(p.name)}님과 같이 놀기`, items: () => [...games, { label: '◀ 뒤로', act: () => { setTimeout(() => openPeerMenu(p), 0); return false; } }] }), 0); return false; } },
      { label: '🎁 선물하기', right: '음식 · 소품', act: () => { setTimeout(() => openGiftMenu(p), 0); return false; } },
      ...(SC.outdoor ? [{ label: `🏡 집에 놀러 가기`, act: () => { requestVisit(p); return false; } }, { label: '☁️ 하늘섬 구경 가기', right: '친구가 꾸민 기념품 · 그림', act: () => { requestSkyVisit(p); return false; } }] : []),
      { label: '👋 인사 · 🤫 귓속말', act: () => { setTimeout(() => openMenu({ title: `💬 ${escHtml(p.name)}`, items: () => [
        { label: '👋 인사하기', act: () => { say(player, '안녕~ 👋', 2.5); netSend({ t: 'emo', e: '👋' }); return false; } },
        { label: '🤫 귓속말 보내기', act: () => { setTimeout(() => openChat('', p.id), 0); return false; } },
        { label: '◀ 뒤로', act: () => { setTimeout(() => openPeerMenu(p), 0); return false; } },
      ] }), 0); return false; } },
      ...(follow ? [follow] : []),
      { label: '❓ 같이 노는 법', act: () => { setTimeout(() => openOnlineGuide(() => openPeerMenu(p)), 0); return false; } },
      { label: '닫기', act: () => false },
    ],
  });
}
const giftPending = new Map(); let giftSeq = 1;
const giftName = (kind, key) => { if (kind === 'item') { const it = SHOP_ITEMS.find((i) => i.id === key); return it ? `${it.emoji} ${it.name}` : null; } const i = BAG_INFO()[key]; return i ? `${i.emoji} ${i.name}` : null; };
const pendingCount = (kind, key) => [...giftPending.values()].filter((g) => g.kind === kind && g.key === key).length;
function openGiftMenu(p) {
  const list = () => [
    ...Object.entries(S.bag).filter(([k, n]) => n - pendingCount('bag', k) > 0 && giftName('bag', k)).map(([k, n]) => ({ kind: 'bag', key: k, right: `${n - pendingCount('bag', k)}개` })),
    ...S.owned.filter((id) => !pendingCount('item', id) && giftName('item', id)).map((id) => ({ kind: 'item', key: id, right: Object.values(S.equipped).includes(id) ? '착용 중' : '소품' })),
  ];
  openMenu({
    title: `🎁 ${escHtml(p.name)}님에게 선물하기`,
    desc: () => (list().length ? '하나 골라 주세요. 친구가 받으면 내 가방에서 빠져요.' : '선물할 게 없어요. 먹자골목에서 음식을 사 보세요!'),
    items: () => [...list().map((g) => ({ label: giftName(g.kind, g.key), right: g.right, act: () => { sendGift(p, g.kind, g.key); return false; } })), { label: '닫기', act: () => false }],
  });
}
function sendGift(p, kind, key) {
  if (!ON.connected || !ON.peers.has(p.id)) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  const gid = giftSeq++, name = giftName(kind, key);
  const timer = setTimeout(() => { if (giftPending.delete(gid)) toast(`🎁 ${p.name}님이 대답이 없어요. 선물은 그대로 갖고 있을게요`, 3); }, 8000);
  giftPending.set(gid, { kind, key, name, peer: p.name, timer });
  netSend({ t: 'gift', to: p.id, gid, kind, key });
  say(player, `${name.split(' ')[0]} 이거 받아~ 🎁`, 2.5);
}
function onGiftRes(m) {
  const g = giftPending.get(m.gid); if (!g) return;
  giftPending.delete(m.gid); clearTimeout(g.timer);
  if (!m.ok) { sfx.no(); toast(m.why === 'already' ? `🎁 ${g.peer}님은 ${g.name}을(를) 이미 갖고 있대요` : `🎁 ${g.peer}님에게 선물을 못 줬어요`, 3); return; }
  if (g.kind === 'bag') bagAdd(g.key, -1);
  else { S.owned = S.owned.filter((id) => id !== g.key); for (const [s, id] of Object.entries(S.equipped)) if (id === g.key) S.equipped[s] = null; persist(); }
  sfx.coin(); renderBar();
  toast(`🎁 ${g.peer}님에게 ${g.name}을(를) 선물했어요!`, 3); daily('gift'); addXP(3, '선물'); addLog('', `🎁 ${g.peer}님에게 ${g.name}을(를) 선물했어요`, true);
}
function onGift(m) {
  const p = ON.peers.get(m.from);
  const reply = (ok, why = '') => netSend({ t: 'giftres', to: m.from, gid: m.gid, ok, why });
  const name = giftName(m.kind, m.key);
  if (!p || !name) { reply(false, 'bad'); return; }
  if (m.kind === 'item') { if (S.owned.includes(m.key)) { reply(false, 'already'); return; } S.owned.push(m.key); persist(); }
  else bagAdd(m.key, 1);
  reply(true); sfx.coin(); renderBar();
  if (!p.hidden) say(p, '🎁', 2.5);
  toast(`🎁 ${p.name}님에게 ${name}을(를) 받았어요!`, 3.5); addLog('', `🎁 ${p.name}님에게 ${name}을(를) 받았어요`, true);
}

/* ---------- 🏡 온라인 친구 집에 놀러 가기 (3D 버전 친구와도 돼요) ---------- */
let visitPending = null;
function requestVisit(p) {
  if (!ON.connected) { sfx.no(); toast('🌐 친구와 연결되어 있지 않아요'); return; }
  if (visitPending) return;
  visitPending = { id: p.id, name: p.name, timer: setTimeout(() => { visitPending = null; toast(`🏠 ${p.name}님이 대답이 없어요`, 2.5); }, 8000) };
  netSend({ t: 'visit', to: p.id });
  say(player, '똑똑~ 놀러 가도 돼? 🏠', 2.5);
}
function onVisit(m) {
  const p = ON.peers.get(m.from); if (!p) return;
  if (!save.get('doorOpen', true)) { netSend({ t: 'visitres', to: m.from, ok: false, why: 'closed' }); return; }
  netSend({ t: 'visitres', to: m.from, ok: true, house: { houseLv: S.houseLv, furniture: S.furniture, layout: S.layout, f2: !!S.floor2, style: S.homeStyle } });
  sfx.ding(); toast(`🏠 ${p.name}님이 우리 집에 놀러 와요! (집에 가면 만날 수 있어요)`, 3.5);
  addLog('', `🏠 ${p.name}님이 우리 집에 놀러 왔어요`, true);
}
function onVisitRes(m) {
  const v = visitPending; if (!v || v.id !== m.from) return;
  clearTimeout(v.timer); visitPending = null;
  if (!m.ok) { sfx.no(); toast(m.why === 'closed' ? `🏠 ${v.name}님 집 문이 닫혀 있어요` : `🏠 ${v.name}님 집에 갈 수 없어요`, 3); return; }
  if (state !== 'play' || !SC.outdoor) return;
  // 받은 집 정보는 믿지 말고 아는 가구만 골라 써요
  const h = m.house || {}, ids = new Set(FURNITURE.map((f) => f.id)), layout = {};
  for (const [k, L] of Object.entries(h.layout || {})) if (ids.has(k) && Array.isArray(L)) layout[k] = [clamp(+L[0] || 0, -10, 10), clamp(+L[1] || 0, -6.5, 6.5), +L[2] || 0, !!L[3], L[4] ? 1 : 0];
  const data = { houseLv: clamp(Math.round(+h.houseLv) || 1, 1, 3), furniture: (h.furniture || []).filter((id) => ids.has(id)), layout, f2: !!h.f2, style: homeStyleOf(h.style) };
  roomOwner = { ...data, name: v.name, hostId: v.id };
  if (riding) riding = false;
  const sc = buildHouseRoom(data, roomOwner);
  goScene(sc, sc.door.x, sc.door.y - 14, 1, () => { say(player, `${v.name}님 집 구경 왔어요~ 🏠`, 3); addXP(3, '친구 집 놀러 가기'); });
}

/* ---------- 서버 연결 ---------- */
function myState() {
  const mv = Math.hypot(player.x - ON.lastX, player.y - ON.lastY) > 0.3;
  ON.lastX = player.x; ON.lastY = player.y;
  return { x: Math.round(player.x * 10) / 10, y: Math.round(player.y * 10) / 10, z: 0, r: player.dir, mv, run: player.running && mv, isl: curIslId(), hid: state === 'title', room: SC.roomId, eq: myEq(), look, act: myAct(), po: myPoseNet(), pet: myPet() ? { ...petLook(S.petOn, myPet()), n: myPet().n } : null, team: teamPets().slice(0, 8).map(([k, q]) => ({ ...petLook(k, q), n: q.n })) };
}
function netSend(m) { if (ON.connected && ON.ws.readyState === 1) ON.ws.send(JSON.stringify(m)); }
function connectOnline() {
  if (!ON.url) return;
  let ws; try { ws = new WebSocket(ON.url); } catch { return; }
  ON.ws = ws;
  ws.onopen = () => { ON.connected = true; ON.retry = 2; ws.send(JSON.stringify({ t: 'hello', name: ON.name, st: myState() })); };
  ws.onmessage = (ev) => {
    let m; try { m = JSON.parse(ev.data); } catch { return; }
    if (m.t === 'welcome') {
      ON.id = m.id; for (const id of [...ON.peers.keys()]) removePeer(id);
      m.players.forEach(makePeer);
      if (!ON.everConnected && state !== 'title') toast(`🌐 온라인에 접속했어요! 지금 ${m.players.length + 1}명이 놀고 있어요`, 3);
      ON.everConnected = true;
    } else if (m.t === 'join') { makePeer(m); if (state !== 'title') toast(`👋 ${m.name}님이 놀러 왔어요 · 가까이 가서 E 로 같이 놀아요 (노는 법: 📒 친구 수첩)`, 3.6); addLog('', `👋 ${m.name}님이 들어왔어요`, true); }
    else if (m.t === 'leave') { const p = ON.peers.get(m.id); if (p) addLog('', `${p.name}님이 나갔어요`, true); removePeer(m.id); }
    else if (m.t === 'st' || m.t === 'name') { const p = ON.peers.get(m.id); if (p && m.t === 'name' && m.name !== p.name) addLog('', `${p.name}님이 이름을 ${m.name}(으)로 바꿨어요`, true); if (p) applyPeer(p, m); }
    else if (m.t === 'chat' || m.t === 'emo') { const p = ON.peers.get(m.id); if (p && !p.hidden) say(p, escHtml(m.t === 'chat' ? m.text : m.e), m.t === 'chat' ? 5 : 2.5, m.t === 'chat' ? escHtml(p.name) : ''); if (p && m.t === 'chat') addLog(p.name, m.text, false, { pid: p.id }); }
    else if (m.t === 'whisper') { const p = ON.peers.get(m.from); if (p && m.text) { addLog(p.name, m.text, false, { pid: p.id, wh: 'from' }); sfx.select(); if (chatHidden) toast(`🤫 ${p.name}님의 귓속말: ${m.text}`, 3.5); } }
    else if (m.t === 'whisperfail') toast('🤫 친구가 떠나서 귓속말을 못 보냈어요');
    else if (m.t === 'gift') onGift(m);
    else if (m.t === 'giftres') onGiftRes(m);
    else if (m.t === 'visit') onVisit(m);
    else if (m.t === 'visitres') onVisitRes(m);
    else if (m.t === 'skyvisit') onSkyVisit(m);
    else if (m.t === 'skyres') onSkyRes(m);
    else if (ONPLAY[m.t]) ONPLAY[m.t](m);
    else if (m.t === 'full') toast('🌐 서버가 꽉 찼어요. 잠시 뒤에 다시 들어올게요', 3);
    refreshBadge();
  };
  ws.onclose = () => {
    if (ON.connected && state !== 'title') toast('🌐 서버와 연결이 끊겼어요. 다시 연결하는 중…', 3);
    ON.connected = false; for (const id of [...ON.peers.keys()]) removePeer(id);
    refreshBadge(); setTimeout(connectOnline, ON.retry * 1000); ON.retry = Math.min(ON.retry * 2, 30);
  };
}
let badgeT = 0;
function updateOnline(dt) {
  if (ON.connected) {
    ON.sendT -= dt; ON.beatT -= dt;
    if (ON.sendT <= 0) { ON.sendT = 0.1; const st = myState(), key = JSON.stringify(st); if (key !== ON.last || ON.beatT <= 0) { ON.last = key; ON.beatT = 2; netSend({ t: 'st', ...st }); } }
  }
  updatePeers(dt);
  if ((badgeT -= dt) <= 0) {
    badgeT = 0.5; refreshBadge();
    const shouldHide = !ON.url || !ON.everConnected || (chatHidden && !chatOpen()) || state === 'title';
    if (chatLog.classList.contains('hidden') !== shouldHide) renderLog(); else renderFriends();
  }
}
connectOnline();
