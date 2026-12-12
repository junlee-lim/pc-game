/* =========================================================
   🎵 배경음악 — 외부 파일 없이 코드로 연주하는 도트 게임풍 음악
   장소와 시간마다 곡이 달라요 (포근섬 낮 · 밤, 집 안, 섬마다 한 곡씩).
   곡이 바뀔 땐 천천히 넘어가요. 효과음 소리를 끄면 음악도 꺼지고,
   Esc 메뉴에서 음악만 따로 끌 수도 있어요.
   ========================================================= */
let musicOn = save.get('music', true);
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI 번호 → 주파수
// 곡: 빠르기(bpm), 으뜸음(MIDI), 음계, 코드 진행(음계 몇 번째 음), 악기, 멜로디 리듬, 메아리
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PENTA = [0, 2, 4, 7, 9, 12, 14];
const SONGS = {
  day: { bpm: 100, root: 60, scale: MAJ, prog: [0, 5, 3, 4, 0, 3, 4, 0], lead: 'square', leadVol: 0.022, rhythm: 'x.x.x.xxx...x.x.', arp: 'triangle', bass: 'triangle', seed: 3 },
  night: { bpm: 70, root: 65, scale: MAJ, prog: [0, 3, 5, 4, 0, 3, 1, 4], lead: 'sine', leadVol: 0.03, rhythm: 'x.....x.x.......', arp: 'sine', bass: 'sine', seed: 7, echo: 0.35 },
  home: { bpm: 84, root: 67, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'triangle', leadVol: 0.03, rhythm: 'x...x.x.x...x...', arp: 'sine', bass: 'sine', seed: 11, box: true, echo: 0.2 },
  palm: { bpm: 108, root: 62, scale: PENTA, prog: [0, 3, 4, 0, 0, 3, 4, 3], lead: 'triangle', leadVol: 0.034, rhythm: 'x..x..x.x.x..x..', arp: 'square', bass: 'triangle', seed: 5, swing: true },
  mush: { bpm: 84, root: 57, scale: MIN, prog: [0, 5, 6, 4, 0, 5, 3, 4], lead: 'triangle', leadVol: 0.032, rhythm: 'x...x..xx...x...', arp: 'sine', bass: 'triangle', seed: 13, echo: 0.3 },
  star: { bpm: 66, root: 64, scale: MAJ, prog: [0, 5, 3, 4, 0, 5, 1, 4], lead: 'sine', leadVol: 0.034, rhythm: 'x.......x...x...', arp: 'sine', bass: 'sine', seed: 17, echo: 0.45, bell: true },
  berry: { bpm: 116, root: 65, scale: MAJ, prog: [0, 4, 0, 4, 3, 0, 4, 0], lead: 'square', leadVol: 0.02, rhythm: 'x.x.xx.xx.x.x...', arp: 'triangle', bass: 'square', seed: 19 },
  sky: { bpm: 76, root: 69, scale: PENTA, prog: [0, 3, 4, 3, 0, 3, 4, 0], lead: 'sine', leadVol: 0.034, rhythm: 'x...x...x.x.....', arp: 'triangle', bass: 'sine', seed: 23, echo: 0.4, bell: true },
  snow: { bpm: 72, root: 72, scale: MAJ, prog: [0, 3, 4, 0, 5, 3, 1, 4], lead: 'sine', leadVol: 0.03, rhythm: 'x...x...x.x.....', arp: 'sine', bass: 'sine', seed: 31, echo: 0.4, bell: true },
  bamboo: { bpm: 70, root: 62, scale: PENTA, prog: [0, 2, 3, 0, 4, 3, 2, 0], lead: 'sine', leadVol: 0.034, rhythm: 'x.....x.x...x...', arp: 'triangle', bass: 'sine', seed: 37, echo: 0.35 },
  garden: { bpm: 104, root: 67, scale: MAJ, prog: [0, 3, 4, 0, 0, 5, 3, 4], lead: 'triangle', leadVol: 0.03, rhythm: 'x.x.x...x.xx....', arp: 'triangle', bass: 'triangle', seed: 43 },
  fossil: { bpm: 96, root: 57, scale: PENTA, prog: [0, 3, 0, 4, 0, 3, 4, 0], lead: 'square', leadVol: 0.02, rhythm: 'x..x..x...x.x...', arp: 'triangle', bass: 'triangle', seed: 53, swing: true },
  candy: { bpm: 124, root: 72, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'square', leadVol: 0.018, rhythm: 'x.xxx.x.x.xxx...', arp: 'square', bass: 'triangle', seed: 61 },
  ghost: { bpm: 80, root: 57, scale: MIN, prog: [0, 5, 3, 4, 0, 5, 6, 4], lead: 'triangle', leadVol: 0.03, rhythm: 'x..x....x..x....', arp: 'sine', bass: 'triangle', seed: 67, echo: 0.45 },
  oasis: { bpm: 92, root: 62, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 0, 4, 0, 1, 3, 0], lead: 'triangle', leadVol: 0.032, rhythm: 'x.x..x..x.x..x..', arp: 'triangle', bass: 'triangle', seed: 71, swing: true },
  light: { bpm: 84, root: 64, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 1, 4], lead: 'sine', leadVol: 0.034, rhythm: 'x...x.x.x.......', arp: 'sine', bass: 'sine', seed: 79, echo: 0.3 },
  sea: { bpm: 72, root: 62, scale: MAJ, prog: [0, 5, 3, 4, 5, 3, 1, 4], lead: 'sine', leadVol: 0.034, rhythm: 'x.....x...x.....', arp: 'sine', bass: 'sine', seed: 29, echo: 0.5, bubble: true },
};
// 곡마다 8마디 멜로디를 정해 둬요 (늘 같은 멜로디가 나오도록 고정 난수)
for (const [id, s] of Object.entries(SONGS)) {
  let sd = s.seed * 977;
  const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  s.melody = s.prog.map((deg, bar) => {
    let pos = 2 + Math.floor(r() * 3); // 화음 안의 음에서 시작해 조금씩 움직여요
    return [...s.rhythm].map((c, i) => {
      if (c !== 'x') return null;
      const strong = i % 4 === 0;
      pos += strong ? [0, 2, -2][Math.floor(r() * 3)] : [1, -1, 1, 2, -1][Math.floor(r() * 5)];
      pos = clamp(pos, 0, 8);
      if (bar % 4 === 3 && i >= 12) pos = 4; // 마디 끝은 쉬어 가는 음으로
      return pos;
    });
  });
  s.id = id;
}
const MU = { cur: null, want: null, step: 0, next: 0, gain: null, out: null, timer: 0, lastT: 0 };
function musicNode() {
  if (!actx) return null;
  if (!MU.out) {
    MU.out = actx.createGain(); MU.out.gain.value = musicOn && soundOn ? 1 : 0; MU.out.connect(actx.destination);
    // 메아리 (별빛섬 · 바닷속 같은 곳)
    MU.delay = actx.createDelay(1); MU.fb = actx.createGain(); MU.wet = actx.createGain();
    MU.delay.delayTime.value = 0.33; MU.fb.gain.value = 0.35; MU.wet.gain.value = 0;
    MU.delay.connect(MU.fb).connect(MU.delay); MU.delay.connect(MU.wet).connect(MU.out);
  }
  return MU.out;
}
function playNote(f, t, d, type, vol, dest, echo = 0) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(vol * 0.55, t + d * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(dest); if (echo) g.connect(MU.delay);
  o.start(t); o.stop(t + d + 0.05);
}
function scheduleStep(s, dest, t) {
  const spb = 60 / s.bpm / 4; // 16분음표 하나
  const bar = Math.floor(MU.step / 16) % s.prog.length, i = MU.step % 16;
  const deg = s.prog[bar], sc = s.scale, L = sc.length;
  const tone = (k) => s.root + sc[((k % L) + L) % L] + 12 * Math.floor(k / L); // 음계 k번째 음
  const chord = [deg, deg + 2, deg + 4];
  const swing = s.swing && i % 2 ? spb * 0.18 : 0;
  const tt = t + swing;
  // 베이스: 첫 박 · 셋째 박
  if (i === 0 || i === 8) playNote(NOTE(tone(deg) - 24 + (i === 8 && s.scale !== PENTA ? 7 : 0)), tt, spb * 6, s.bass, 0.05, dest);
  // 화음 펼치기 (작게)
  if (i % 2 === 0) { const k = chord[(i / 2) % 3] + (i >= 8 ? 0 : 0); playNote(NOTE(tone(k) - 12), tt, spb * 2.2, s.arp, s.box ? 0.02 : 0.014, dest, s.echo ? 1 : 0); }
  // 멜로디
  const m = s.melody[bar][i];
  if (m != null) {
    const n = tone(deg + m - 2) + (s.bell ? 12 : 0);
    const len = (() => { let k = 1; while (i + k < 16 && s.rhythm[i + k] === '.') k++; return Math.min(k, 6); })();
    playNote(NOTE(n), tt, spb * len * 0.95, s.lead, s.leadVol, dest, s.echo ? 1 : 0);
    if (s.bell) playNote(NOTE(n + 12), tt, spb * 2, 'sine', s.leadVol * 0.3, dest, 1);
  }
  // 바닷속: 보글보글 물방울
  if (s.bubble && Math.random() < 0.08) { const f = 900 + Math.random() * 900; const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, tt); o.frequency.exponentialRampToValueAtTime(f * 1.8, tt + 0.08); g.gain.setValueAtTime(0.012, tt); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.1); o.connect(g).connect(dest); o.start(tt); o.stop(tt + 0.12); }
  // 살짝 톡톡 리듬 (낮 · 섬)
  if (!s.echo && i % 4 === 2) { const n = actx.createOscillator(), g = actx.createGain(); n.type = 'square'; n.frequency.setValueAtTime(1800, tt); g.gain.setValueAtTime(0.004, tt); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.03); n.connect(g).connect(dest); n.start(tt); n.stop(tt + 0.04); }
}
function pickSong() {
  if (state === 'title') return null;
  if (SC.id === 'sea') return 'sea';
  if (!SC.outdoor) return 'home';
  if (SC.island) return SONGS[SC.id] ? SC.id : 'day';
  return nightAmount() > 0.6 ? 'night' : 'day';
}
function switchSong(id) {
  const out = musicNode(); if (!out) return;
  const now = actx.currentTime;
  if (MU.gain) { const g = MU.gain; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 1.2); setTimeout(() => g.disconnect(), 1500); }
  MU.cur = id; MU.gain = null;
  if (!id) return;
  const s = SONGS[id];
  MU.gain = actx.createGain(); MU.gain.gain.setValueAtTime(0, now); MU.gain.gain.linearRampToValueAtTime(1, now + 1.6); MU.gain.connect(out);
  MU.wet.gain.setTargetAtTime(s.echo || 0, now, 0.5); MU.fb.gain.setTargetAtTime(s.echo ? 0.38 : 0, now, 0.5);
  MU.step = 0; MU.next = now + 0.15;
}
function updateMusic() {
  if (!actx || actx.state !== 'running') return;
  const out = musicNode();
  const vol = musicOn && soundOn ? 1 : 0;
  if (Math.abs(out.gain.value - vol) > 0.01) out.gain.setTargetAtTime(vol, actx.currentTime, 0.2);
  const want = vol ? pickSong() : null;
  if (want !== MU.cur) {
    // 낮 ↔ 밤처럼 잠깐 바뀌었다 돌아오는 건 무시하도록 조금 기다려요
    if (MU.want !== want) { MU.want = want; MU.wantT = performance.now(); }
    if (!MU.cur || performance.now() - MU.wantT > 700) switchSong(want);
  }
  if (!MU.cur || !MU.gain) return;
  const s = SONGS[MU.cur], spb = 60 / s.bpm / 4;
  if (MU.next < actx.currentTime - 0.5) MU.next = actx.currentTime + 0.05; // 탭을 오래 떠나 있었으면 다시 맞춰요
  while (MU.next < actx.currentTime + 0.25) { scheduleStep(s, MU.gain, MU.next); MU.next += spb; MU.step++; }
}
// 화면이 안 보일 때도 음악이 끊기지 않게, 프레임과 따로 돌려요
setInterval(updateMusic, 60);
function setMusic(on) { musicOn = on; save.set('music', on); if (on && soundOn) { try { actx = actx || new AudioContext(); actx.resume(); } catch {} } }
// 처음 키를 누르거나 화면을 누를 때 소리를 깨워요 (브라우저가 그 전엔 소리를 막아요)
const wakeAudio = () => { try { actx = actx || new AudioContext(); if (actx.state !== 'running') actx.resume(); } catch {} };
addEventListener('keydown', wakeAudio); addEventListener('pointerdown', wakeAudio);
