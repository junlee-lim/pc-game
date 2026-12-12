/* =========================================================
   🐾 펫 친구 — 잡화점에서 데려와요. 졸졸 따라다니고, 쓰다듬고 간식을 주면 더 친해져요
   온라인 친구에게도 내 펫이 같이 보여요 (자리는 각자 화면에서 친구 뒤를 따라가게 그려요)
   ========================================================= */
const PET_KINDS = {
  dog: { name: '강아지', emoji: '🐶', price: 60, def: '멍멍이', body: '#e2b07a', dark: '#8a5a33', belly: '#fff3e0', ear: 'flop', tail: 'wag', say: ['멍멍! 🐾', '왈왈~!', '멍! (꼬리 살랑)'] },
  cat: { name: '고양이', emoji: '🐱', price: 60, def: '야옹이', body: '#f2a65a', dark: '#b8692a', belly: '#fff3e0', ear: 'point', tail: 'up', say: ['야옹~ 🐾', '냥!', '그르릉… 😽'] },
  chick: { name: '병아리', emoji: '🐥', price: 40, def: '삐약이', body: '#ffd84a', dark: '#e0a82a', belly: '#fff2a8', ear: 'none', tail: 'none', say: ['삐약삐약! 🐣', '삐약~', '삐! 삐!'] },
  hamster: { name: '햄스터', emoji: '🐹', price: 45, def: '쪼꼬', body: '#f6efe6', dark: '#b39c88', belly: '#ffd9a0', ear: 'round', tail: 'none', say: ['찍찍! 🌻', '(볼 빵빵) 찍~', '찍찍찍!'] },
};
const PET_TREAT = 3; // 간식 값 🪙
S.pets = save.get('pets', {}); // { dog: { n: 이름, love: 0~100, petDay, fedDay } }
S.petOn = save.get('petOn', null); // 지금 데리고 다니는 펫
const myPet = () => (S.petOn && S.pets[S.petOn] ? S.pets[S.petOn] : null);
const petLoveTxt = (v) => '💗'.repeat(Math.floor(v / 20)) + '🤍'.repeat(5 - Math.floor(v / 20));
const cleanPetName = (s, k) => String(s || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 8) || PET_KINDS[k].def;

// 펫 한 마리의 움직임 (내 펫 · 친구 펫 공용)
const newPetBody = (x, y) => ({ x, y, dir: 0, step: 0, st: 0, hop: 0, sc: null, idle: 0 });
const PET = newPetBody(0, 0);
function movePet(b, ox, oy, odir, sc, dt, fast) {
  const [vx, vy] = [[0, 1], [0, -1], [-1, 0], [1, 0]][odir] || [0, 1];
  const tx = ox - vx * 16 + (vy ? 10 : 0), ty = oy - vy * 12 + 1; // 주인 뒤 살짝 옆
  const d = Math.hypot(tx - b.x, ty - b.y);
  if (b.sc !== sc || d > 220) { b.x = tx; b.y = ty; b.sc = sc; b.dir = odir; return; } // 장면이 바뀌면 바로 옆으로
  if (d > 6) {
    const sp = Math.min(d * 4, fast ? 210 : 130) * dt;
    const mx = (tx - b.x) / d, my = (ty - b.y) / d;
    b.x += mx * sp; b.y += my * sp;
    b.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 2 : 3) : my < 0 ? 1 : 0;
    b.st += sp / 5; b.step = Math.floor(b.st) % 4; b.idle = 0;
  } else { b.step = 0; b.idle += dt; if (b.idle > 1.2) b.dir = odir === 1 ? 0 : b.dir; }
  b.hop = Math.max(0, b.hop - dt);
}
function updatePets(dt) {
  if (myPet() && state !== 'title') movePet(PET, player.x, player.y, player.dir, SC, dt, riding || player.running);
  for (const p of ON.peers.values()) {
    if (!p.pet || !peerVisible(p)) continue;
    if (!p.petB) p.petB = newPetBody(p.x, p.y);
    movePet(p.petB, p.x, p.y, p.dir || 0, SC, dt, p.run || p.bike);
  }
}

function drawPet(g, x, y, k, dir, step, t, hop) {
  const P = PET_KINDS[k]; if (!P) return;
  y -= Math.sin(Math.min(1, hop / 0.35) * Math.PI) * 6;
  const bob = step % 2 ? -1 : 0, s = dir === 2 ? -1 : dir === 3 ? 1 : 0;
  shadow(g, x, y, 4);
  // 다리
  if (k === 'chick') { px('#ff9f43', x - 2, y - 2 + (step === 1 ? -1 : 0), 1, 2, g); px('#ff9f43', x + 1, y - 2 + (step === 3 ? -1 : 0), 1, 2, g); }
  else { px(P.dark, x - 4, y - 2 + (step === 1 ? -1 : 0), 2, 2, g); px(P.dark, x + 2, y - 2 + (step === 3 ? -1 : 0), 2, 2, g); }
  // 꼬리 (몸 뒤)
  const wag = Math.sin(t * (step ? 14 : 6)) > 0 ? 1 : 0;
  if (P.tail === 'wag' && dir !== 0) px(P.dark, x - s * 6 - (s ? 0 : 1) + (s ? 0 : wag), y - 7 + bob - wag, 2, 2, g);
  if (P.tail === 'up' && dir !== 0) { px(P.dark, x - s * 6 - (s ? 0 : 1), y - 10 + bob, 2, 6, g); px(P.dark, x - s * 7 - (s ? 0 : 1) + wag * s, y - 12 + bob, 2, 2, g); }
  // 몸
  const big = k === 'hamster' ? 5.5 : k === 'chick' ? 4 : 5;
  disc(P.dark, x - s, y - 5 + bob, big, g, 0.8); disc(P.body, x - s, y - 5 + bob, big - 1, g, 0.75);
  if (dir === 0 && k !== 'chick') disc(P.belly, x, y - 4 + bob, 2.5, g, 0.8);
  if (k === 'chick') { // 병아리는 몸과 머리가 하나
    const hy = y - 8 + bob;
    disc(P.dark, x + s, hy, 4.5, g); disc(P.body, x + s, hy, 3.6, g);
    px(P.dark, x + s - 1, hy - 5, 2, 1, g); // 머리털
    if (dir === 0) { px('#2b1a12', x - 2, hy - 1, 1, 2, g); px('#2b1a12', x + 2, hy - 1, 1, 2, g); px('#ff9f43', x, hy + 1, 1, 1, g); px('#ff9fb0', x - 3, hy + 1, 1, 1, g); px('#ff9fb0', x + 3, hy + 1, 1, 1, g); }
    else if (s) { px('#2b1a12', x + s * 2, hy - 1, 1, 2, g); px('#ff9f43', x + s * 4 + (s < 0 ? 0 : 0), hy, 2, 1, g); }
    px(P.dark, x - s * 3 - 1, y - 6 + bob - wag, 2, 2, g); // 날개
    return;
  }
  // 머리
  const hx = x + s * 3, hy = y - 11 + bob;
  if (P.ear === 'point') for (const e of [-1, 1]) { px(P.dark, hx + e * 3 - 1, hy - 5, 2, 3, g); px(P.dark, hx + e * 3 - (e < 0 ? 1 : 0), hy - 6, 1, 1, g); }
  if (P.ear === 'round') for (const e of [-1, 1]) { disc(P.dark, hx + e * 3, hy - 4.5, 2.2, g); disc('#ffb4c8', hx + e * 3, hy - 4.5, 1.1, g); }
  disc(P.dark, hx, hy, 4.5, g, 0.9); disc(P.body, hx, hy, 3.6, g, 0.85);
  if (P.ear === 'flop') for (const e of [-1, 1]) if (!s || e === -s) px(P.dark, hx + e * 4 - (e < 0 ? 1 : 0), hy - 3, 2, 4, g);
  if (k === 'cat' && dir !== 1) { px(P.dark, hx - 1, hy - 3, 1, 1, g); px(P.dark, hx + 1, hy - 3, 1, 1, g); } // 줄무늬
  if (dir === 0) {
    const blink = Math.sin(t * 1.7 + x) > 0.98;
    px('#2b1a12', hx - 2, hy - (blink ? 0 : 1), 1, blink ? 1 : 2, g); px('#2b1a12', hx + 2, hy - (blink ? 0 : 1), 1, blink ? 1 : 2, g);
    px(k === 'hamster' ? '#ff9fb0' : '#2b1a12', hx, hy + 1, 1, 1, g);
    if (k === 'hamster') { px('#ffd0c0', hx - 4, hy + 1, 2, 2, g); px('#ffd0c0', hx + 3, hy + 1, 2, 2, g); }
    if (k === 'dog') px(P.belly, hx - 1, hy + 1, 3, 2, g), px('#2b1a12', hx, hy + 1, 1, 1, g);
  } else if (s) { px('#2b1a12', hx + s * 2, hy - 1, 1, 2, g); px('#2b1a12', hx + s * 4, hy + 1, 1, 1, g); }
}
// 펫이 하는 말 (말풍선 자리는 펫 머리 위)
const petSpeaker = { get x() { return PET.x; }, get y() { return PET.y + 26; }, get hidden() { return !myPet() || PET.sc !== SC; } };
function petSay(text, dur = 2) { const p = myPet(); if (p) say(petSpeaker, text, dur, p.n); }

const PET_HIDE_STATES = ['title', 'mini', 'fireworks'];
drawHooks.push((list) => {
  const pet = myPet();
  if (pet && PET.sc === SC && !PET_HIDE_STATES.includes(state)) list.push({ y: PET.y, draw: (g) => drawPet(g, Math.round(PET.x), Math.round(PET.y), S.petOn, PET.dir, PET.step, elapsed, PET.hop) });
  for (const p of ON.peers.values()) if (p.pet && p.petB && peerVisible(p) && p.petB.sc === SC) { const b = p.petB; list.push({ y: b.y, draw: (g) => drawPet(g, Math.round(b.x), Math.round(b.y), p.pet.k, b.dir, b.step, elapsed, b.hop) }); }
});

/* ---------- 데려오기 (잡화점) · 돌보기 (Esc 메뉴) ---------- */
function adoptPet(k) {
  const P = PET_KINDS[k];
  if (S.pets[k]) { S.petOn = k; persist(); PET.sc = null; sfx.select(); setTimeout(() => petSay(pick(P.say)), 300); return; }
  if (S.coins < P.price) { sfx.no(); toast(`코인이 ${P.price - S.coins}개 더 필요해요 🪙`); return; }
  S.coins -= P.price;
  S.pets = { ...S.pets, [k]: { n: P.def, love: 10, petDay: -1, fedDay: -1 } }; S.petOn = k; persist();
  PET.sc = null; PET.hop = 0.35; sfx.fanfare(); addXP(10, '펫 데려오기');
  toast(`🐾 ${P.emoji} ${P.def}이(가) 가족이 되었어요! Esc → 🐾 내 펫 에서 이름을 바꾸고 돌봐 줄 수 있어요`, 4.5);
  setTimeout(() => petSay(pick(P.say), 2.5), 600);
}
function openPetShop() {
  sfx.ok();
  openMenu({
    title: '🐾 펫 친구 데려오기',
    desc: () => `함께 다닐 펫을 골라요. 졸졸 따라다니고, 쓰다듬고 간식을 주면 점점 더 친해져요.<br>데려온 펫은 언제든 바꿔 데리고 다닐 수 있어요. 내 코인 🪙 ${S.coins}`,
    items: () => [
      ...Object.entries(PET_KINDS).map(([k, P]) => {
        const own = S.pets[k];
        return { label: `${P.emoji} ${own ? escHtml(own.n) : P.name}`, right: S.petOn === k ? '✅ 함께 있어요' : own ? '데리고 다니기' : `🪙${P.price}`, dim: !own && S.coins < P.price, act: () => { adoptPet(k); return true; } };
      }),
      { label: '나가기', act: () => false },
    ],
  });
}
function openPetMenu() {
  const pet = myPet();
  if (!pet) {
    const owned = Object.keys(S.pets);
    if (!owned.length) { toast('🐾 아직 펫이 없어요. 🛍️ 잡화점에서 데려올 수 있어요', 3); return; }
  }
  sfx.ok();
  openMenu({
    title: pet ? `${PET_KINDS[S.petOn].emoji} ${escHtml(pet.n)}` : '🐾 내 펫',
    desc: () => {
      const p = myPet();
      if (!p) return '집에서 쉬고 있어요. 데리고 나갈 펫을 골라요.';
      return `친밀도 ${petLoveTxt(p.love)} (${p.love}/100)<br>${p.petDay === S.dayCount ? '오늘 쓰다듬어 줬어요 ✓' : '오늘 아직 안 쓰다듬었어요'} · ${p.fedDay === S.dayCount ? '간식 먹었어요 ✓' : '간식을 기다려요'}`;
    },
    items: () => {
      const p = myPet();
      const list = [];
      if (p) {
        list.push({ label: '🤲 쓰다듬기', right: p.petDay === S.dayCount ? '' : '친밀도 +5', act: () => {
          PET.hop = 0.35;
          if (p.petDay !== S.dayCount) { p.petDay = S.dayCount; p.love = Math.min(100, p.love + 5); addXP(3, '펫 쓰다듬기'); }
          persist(); sfx.pop(); setTimeout(() => petSay(pick(PET_KINDS[S.petOn].say) + ' 💗'), 100); return true;
        } });
        list.push({ label: '🦴 간식 주기', right: p.fedDay === S.dayCount ? '오늘은 배불러요' : `🪙${PET_TREAT} · 친밀도 +8`, dim: p.fedDay === S.dayCount || S.coins < PET_TREAT, act: () => {
          if (p.fedDay === S.dayCount) { sfx.no(); petSay('(배불러서 꾸벅…) 💤'); return true; }
          if (S.coins < PET_TREAT) { sfx.no(); toast('코인이 모자라요 🪙'); return true; }
          S.coins -= PET_TREAT; p.fedDay = S.dayCount; p.love = Math.min(100, p.love + 8); persist(); sfx.coin(); PET.hop = 0.35; addXP(3, '펫 간식');
          setTimeout(() => petSay('냠냠! 맛있어요 😋'), 100);
          if (p.love >= 100) toast(`💗 ${p.n}와(과) 최고의 단짝이 되었어요!`, 3);
          return true;
        } });
        list.push({ label: '✏️ 이름 바꾸기', right: escHtml(p.n), act: () => {
          setTimeout(() => {
            let v = null; try { v = window.prompt('펫 이름 (8글자까지)', p.n); } catch (e) { v = null; }
            if (v == null) return;
            p.n = cleanPetName(v, S.petOn); persist(); petSay(`${p.n}! 마음에 들어요 💕`, 2.4);
          }, 0);
          return false;
        } });
        list.push({ label: '🏡 집에서 쉬게 하기', act: () => { S.petOn = null; persist(); toast('🐾 펫이 집에서 쉬어요. 다시 데려오려면 Esc → 🐾 내 펫', 3); return false; } });
      }
      for (const [k, q] of Object.entries(S.pets)) if (k !== S.petOn) list.push({ label: `${PET_KINDS[k].emoji} ${escHtml(q.n)} 데리고 다니기`, act: () => { S.petOn = k; persist(); PET.sc = null; setTimeout(() => petSay(pick(PET_KINDS[k].say)), 300); return true; } });
      list.push({ label: '닫기', act: () => false });
      return list;
    },
  });
}
// 펫이 가끔 혼잣말 · 뛰어올라요
let petChat = 20;
function petIdle(dt) {
  const p = myPet(); if (!p || state !== 'play') return;
  petChat -= dt;
  if (petChat <= 0) {
    petChat = rr(35, 70);
    const h = S.clock / 60, night = h >= 21 || h < 5;
    PET.hop = 0.35;
    petSay(night ? '(하품) 졸려요… 💤' : p.love >= 60 ? pick(PET_KINDS[S.petOn].say) + ' 💗' : pick(PET_KINDS[S.petOn].say));
  }
}
