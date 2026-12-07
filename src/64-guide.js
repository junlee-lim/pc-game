/* =========================================================
   🌱 처음 온 날 안내
   처음 시작한 사람에게만 모모가 세 가지를 알려 줘요. 다 하면 작은 선물!
   ① 분수 옆 게시판에서 오늘의 할 일 보기  ② 마을 친구에게 말 걸기  ③ 남쪽 선착장에서 물고기 낚기
   (이미 놀던 사람에게는 나오지 않아요)
   ========================================================= */
const GUIDE_STEPS = [
  { id: 'board', text: '📋 게시판에서 오늘의 할 일 보기', hint: '분수 옆 게시판' },
  { id: 'talk', text: '🐱 마을 친구에게 말 걸기', hint: '동물 친구 옆에서 E' },
  { id: 'fish', text: '🎣 물고기 한 마리 낚기', hint: '남쪽 선착장 끝' },
];
const GUIDE = { on: false, done: save.get('guide', null) || {} };
// 처음 시작하는 사람인지는 내 모습을 아직 안 골랐는지로 알아봐요
const GUIDE_NEW = !S.look && !GUIDE.done.end;
const guideBox = document.createElement('div');
guideBox.id = 'guide'; guideBox.className = 'panel hidden';
document.body.appendChild(guideBox);
function renderGuide() {
  const n = GUIDE_STEPS.filter((s) => GUIDE.done[s.id]).length;
  guideBox.innerHTML = `<div class="g-title">🌱 처음 온 날 <b>${n}/3</b></div>` + GUIDE_STEPS.map((s) => `<div class="g-step${GUIDE.done[s.id] ? ' ok' : ''}">${GUIDE.done[s.id] ? '✅' : '⬜'} ${s.text}${GUIDE.done[s.id] ? '' : `<small>${s.hint}</small>`}</div>`).join('');
}
function guideTalk(lines) {
  const n = npcByName('모모');
  if (!n || state !== 'play') { toast(lines.join(' '), 5); return; }
  talk = { n, lines, i: 0 }; state = 'talk'; showTalk();
}
function startGuide() {
  GUIDE.on = true; renderGuide(); guideBox.classList.remove('hidden');
  guideTalk(['어서 와! 포근마을에 온 걸 환영해 🌼', '처음엔 딱 세 가지만 해 볼래? 화면에 적어 둘게!', '① 분수 옆 게시판에서 오늘의 할 일 보기\n② 마을 친구에게 말 걸기\n③ 남쪽 선착장에서 물고기 낚기', '다 하면 내가 작은 선물을 줄게~ 🎁']);
}
function guideEv(id) {
  if (!GUIDE.on || GUIDE.done[id]) return;
  GUIDE.done[id] = true; save.set('guide', GUIDE.done); renderGuide();
  sfx.ding();
  if (GUIDE_STEPS.every((s) => GUIDE.done[s.id])) {
    GUIDE.on = false; GUIDE.done.end = true; save.set('guide', GUIDE.done);
    S.coins += 20; persist(); addXP(10, '처음 온 날');
    setTimeout(() => {
      guideBox.classList.add('hidden');
      const go = () => (state === 'play' ? guideTalk(['세 가지 다 했구나! 대단해 👏', '이건 선물이야 🪙20! 이제 마을 어디든 마음대로 놀러 다녀 봐~', '매일 아침 게시판에 새 할 일이 올라오니까 잊지 말고 들러 줘! 🌼']) : setTimeout(go, 500));
      go();
    }, 2500);
  }
}
// 각 단계는 원래 하던 일을 할 때 저절로 체크돼요
const openDaily0 = openDaily;
openDaily = (away) => { if (!away) guideEv('board'); return openDaily0(away); };
const talkTo0 = talkTo;
talkTo = (n) => { guideEv('talk'); return talkTo0(n); };
// 내 모습을 고르고 마을에 들어오면 시작해요
if (GUIDE_NEW) {
  const wait = setInterval(() => { if (state === 'play' && S.look) { clearInterval(wait); setTimeout(() => { if (state === 'play') startGuide(); else { const w2 = setInterval(() => { if (state === 'play') { clearInterval(w2); startGuide(); } }, 300); } }, 1200); } }, 300);
} else if (!GUIDE.done.end && Object.keys(GUIDE.done).length) { GUIDE.on = true; renderGuide(); const w = setInterval(() => { if (state !== 'title') { clearInterval(w); guideBox.classList.remove('hidden'); } }, 300); }
