/* =========================================================
   🎨 도트 그림 — 바닥 타일, 물건, 동물 친구
   외부 이미지 없이 전부 코드로 그려요.
   ========================================================= */
const PAL = {
  grass: ['#6fbf4a', '#69b746', '#76c650'], grassDark: '#4f9a3a', grassLight: '#97d968',
  dirt: ['#d9a066', '#d29a5e', '#ddaa70'], dirtDark: '#b8834d', dirtLight: '#e9bb86',
  stone: ['#cfc7b6', '#c6bead', '#d8d1c1'], stoneLine: '#a89f8c', stoneLight: '#e6e0d2',
  sea: '#3f93d4', seaLight: '#7cc4ec', seaDark: '#2f75b5', lake: '#4fa8dc',
  sand: ['#f0d9a0', '#ead19a', '#f4dfaa'], sandDark: '#d9bd80',
  wood: '#b5652b', woodDark: '#5b2e14', woodMid: '#8a4a20', woodLight: '#d58a48',
  plank: ['#c98a52', '#bf8149'], spring: '#7fd0d8',
};
const G = { GRASS: 0, DIRT: 1, STONE: 2, SEA: 3, FARM: 4, SAND: 5, LAKE: 6, DECK: 7, SPRING: 8, CLOUD: 9, VOID: 10, MEADOW: 11 };
// 계절마다 바뀌는 풀 색 (setSeasonPalette 로 바꿔요)
const GRASS_SEASON = [
  { grass: ['#86cf62', '#7fc85b', '#8fd66a'], dark: '#5fa845', light: '#b0e488' },
  { grass: ['#6fbf4a', '#69b746', '#76c650'], dark: '#4f9a3a', light: '#97d968' },
  { grass: ['#b9c062', '#b0b85a', '#c2c86b'], dark: '#8a8f3c', light: '#d8d28a' },
  { grass: ['#eef3fa', '#e6edf7', '#f4f7fc'], dark: '#c8d4e6', light: '#ffffff' },
];
let TREE_SEASON = 1; // 나무 색 계절 (0 봄 · 1 여름 · 2 가을 · 3 겨울)
function setSeasonPalette(i) { const s = GRASS_SEASON[i] || GRASS_SEASON[1]; PAL.grass = s.grass; PAL.grassDark = s.dark; PAL.grassLight = s.light; TREE_SEASON = i; }

/* ---------- 바닥 한 칸 ---------- */
function drawTile(g, k, x, y, X, Y, at, wave) {
  if (k === G.GRASS) {
    px(PAL.grass[(x * 7 + y * 13) % 3], X, Y, T, T, g);
    for (let i = 0; i < 5; i++) { const a = 1 + rnd() * 14, b = 1 + rnd() * 13; px(PAL.grassDark, X + a, Y + b, 1, 2, g); px(PAL.grassLight, X + a + 1, Y + b, 1, 1, g); }
  } else if (k === G.CLOUD) {
    px((x + y) % 3 ? '#f7fbff' : '#eef6ff', X, Y, T, T, g);
    for (let i = 0; i < 3; i++) disc('#ffffff', X + 3 + rnd() * 10, Y + 3 + rnd() * 10, 2, g);
    if (rnd() < 0.3) px('#ffe9a8', X + rnd() * 14, Y + rnd() * 14, 1, 1, g);
  } else if (k === G.VOID) {
    return;
  } else if (k === G.MEADOW) {
    px(['#a8dc8a', '#a0d684', '#b0e292'][(x + y) % 3], X, Y, T, T, g);
    for (let i = 0; i < 4; i++) { const a = 1 + rnd() * 14, b = 1 + rnd() * 13; px('#7fbf63', X + a, Y + b, 1, 2, g); }
    if (rnd() < 0.15) px('#ffffff', X + rnd() * 14, Y + rnd() * 14, 1, 1, g);
  } else if (k === G.DIRT) {
    px(PAL.dirt[(x * 5 + y * 3) % 3], X, Y, T, T, g);
    for (let i = 0; i < 6; i++) px(rnd() < 0.5 ? PAL.dirtDark : PAL.dirtLight, X + rnd() * 15, Y + rnd() * 15, 2, 1, g);
  } else if (k === G.STONE) {
    px(PAL.stone[(x + y) % 3], X, Y, T, T, g);
    px(PAL.stoneLine, X, Y + 7, T, 1, g); px(PAL.stoneLine, X + (y % 2 ? 4 : 11), Y, 1, 7, g); px(PAL.stoneLine, X + (y % 2 ? 11 : 4), Y + 8, 1, 8, g);
    px(PAL.stoneLight, X + 1, Y + 1, 3, 1, g); px(PAL.stoneLight, X + 9, Y + 9, 2, 1, g);
  } else if (k === G.SAND) {
    px(PAL.sand[(x * 3 + y) % 3], X, Y, T, T, g);
    for (let i = 0; i < 4; i++) px(PAL.sandDark, X + rnd() * 15, Y + rnd() * 15, 1, 1, g);
  } else if (k === G.SEA || k === G.LAKE || k === G.SPRING) {
    const base = k === G.SEA ? PAL.sea : k === G.LAKE ? PAL.lake : PAL.spring;
    px(base, X, Y, T, T, g);
    // 물결 (두 장을 번갈아 보여 줘서 출렁여요)
    const s = (x * 31 + y * 17) % 7;
    for (let i = 0; i < 2; i++) { const wx = (s * 3 + i * 7 + (wave ? 3 : 0)) % 12, wy = (s * 5 + i * 8 + (wave ? 2 : 0)) % 14; px(k === G.SPRING ? '#bff0f2' : PAL.seaLight, X + wx, Y + wy, 4, 1, g); }
    if (k === G.SEA && ((x + y) % 5 === 0)) px(PAL.seaDark, X + 3, Y + 11, 6, 1, g);
  } else if (k === G.FARM) {
    px('#8a5530', X, Y, T, T, g);
    for (let r = 2; r < 16; r += 5) { px('#6e4024', X, Y + r, T, 2, g); px('#a56a3e', X, Y + r + 2, T, 1, g); }
  } else if (k === G.DECK) {
    px(PAL.plank[0], X, Y, T, T, g);
    for (let i = 0; i < T; i += 4) { px(PAL.plank[1], X, Y + i, T, 1, g); px(PAL.woodMid, X, Y + i + 3, T, 1, g); }
    px(PAL.woodDark, X + ((x * 5) % 13), Y + 1, 1, 1, g);
  }
  // 이웃이 다르면 테두리
  const nb = (dx, dy) => at(x + dx, y + dy);
  const isWater = (k2) => k2 === G.SEA || k2 === G.LAKE || k2 === G.SPRING;
  if (k === G.CLOUD) { if (nb(0, 1) === G.VOID) { px('#d8e8f8', X, Y + T - 4, T, 4, g); px('#c4d8ee', X, Y + T - 1, T, 1, g); } return; }
  if (isWater(k)) {
    const shore = k === G.SEA ? PAL.sand[0] : '#c9b98a';
    if (!isWater(nb(0, -1))) { px(shore, X, Y, T, 2, g); px('#ffffff', X, Y + 2, T, 1, g); }
    if (!isWater(nb(-1, 0))) { px(shore, X, Y, 2, T, g); px('#e8f6ff', X + 2, Y, 1, T, g); }
    if (!isWater(nb(1, 0))) { px(shore, X + T - 2, Y, 2, T, g); px('#e8f6ff', X + T - 3, Y, 1, T, g); }
    if (!isWater(nb(0, 1))) px(PAL.seaDark, X, Y + T - 2, T, 2, g);
  } else if (k !== G.GRASS && k !== G.DECK) {
    if (nb(0, -1) === G.GRASS) for (let i = 0; i < T; i += 2) px(PAL.grass[1], X + i, Y, 2, 1 + ((i * 7) % 3 === 0), g);
    if (nb(-1, 0) === G.GRASS) for (let i = 0; i < T; i += 2) px(PAL.grass[1], X, Y + i, 1 + ((i * 5) % 3 === 0), 2, g);
    if (nb(1, 0) === G.GRASS) for (let i = 0; i < T; i += 2) px(PAL.grass[1], X + T - 1, Y + i, 1, 2, g);
    if (nb(0, 1) === G.GRASS) for (let i = 0; i < T; i += 3) px(PAL.grassDark, X + i, Y + T - 1, 2, 1, g);
  }
}

/* ---------- 물건 그리기 (각자 작은 캔버스에, 발 위치 기준) ---------- */
// art(w, h, ax, ay, fn): 크기 w×h 캔버스에 그리고, (ax, ay) 가 땅에 닿는 점이에요
function art(w, h, ax, ay, fn) { const [c, g] = makeCanvas(w, h); fn(g); return { img: c, ax, ay }; }
const shadow = (g, cx, cy, r) => disc('rgba(30,50,20,.32)', cx, cy, r, g, 0.4);

const ART = {
  tree(kind = 'apple') {
    let pal = { apple: ['#3f9a3a', '#58b947', '#2f7a2e'], cherry: ['#e98aa6', '#f5a9c0', '#c9637f'], pine: ['#2f7a4a', '#3f9a5a', '#225e3a'], orange: ['#e0a040', '#f0c060', '#b87a2a'] }[kind];
    // 계절: 봄엔 꽃이 피고, 가을엔 단풍, 겨울엔 눈이 쌓여요
    if (TREE_SEASON === 2 && kind !== 'pine') pal = kind === 'cherry' ? ['#e8663d', '#ff9f43', '#c0502a'] : ['#e8a23a', '#ffc14d', '#c4782a'];
    if (TREE_SEASON === 3 && kind !== 'pine') pal = ['#dfe8f4', '#ffffff', '#b8c8dc'];
    return art(32, 50, 16, 46, (g) => {
      shadow(g, 16, 46, 9);
      px('#6b3d1e', 13, 30, 6, 16, g); px('#8a5530', 14, 30, 2, 16, g); px('#5a3018', 12, 44, 8, 2, g);
      if (kind === 'pine') {
        for (let i = 0; i < 4; i++) { const w = 6 + i * 3, yy = 6 + i * 7; for (let r = 0; r < 9; r++) px(r < 2 ? (TREE_SEASON === 3 ? '#ffffff' : pal[1]) : pal[r > 6 ? 2 : 0], 16 - w * (r / 9) - 1, yy + r, w * 2 * (r / 9) + 2, 1, g); }
        return;
      }
      disc(pal[2], 16, 20, 14, g); disc(pal[0], 15, 18, 13, g); disc(pal[1], 11, 13, 6, g);
      for (let i = 0; i < 16; i++) px(pal[1], 4 + rnd() * 22, 6 + rnd() * 20, 2, 2, g);
      for (let i = 0; i < 12; i++) px(pal[2], 3 + rnd() * 24, 20 + rnd() * 10, 2, 1, g);
      if (kind === 'apple' && TREE_SEASON !== 3) for (let i = 0; i < 4; i++) { const a = 6 + rnd() * 18, b = 10 + rnd() * 16; px(TREE_SEASON === 0 ? '#ffc4d8' : '#e8423a', a, b, 3, 3, g); px(TREE_SEASON === 0 ? '#ffffff' : '#ff9a8a', a, b, 1, 1, g); }
      if (TREE_SEASON === 0 && kind === 'apple') for (let i = 0; i < 8; i++) px('#ffd6e4', 4 + rnd() * 22, 6 + rnd() * 20, 2, 2, g);
    });
  },
  bush(c = '#4fa83f') {
    return art(20, 16, 10, 14, (g) => { shadow(g, 10, 14, 7); disc('#2f7a2e', 10, 9, 8, g, 0.72); disc(c, 9, 8, 7, g, 0.68); for (let i = 0; i < 6; i++) px('#7fd060', 3 + rnd() * 12, 4 + rnd() * 6, 2, 1, g); if (rnd() < 0.5) for (let i = 0; i < 3; i++) px('#ffd84a', 4 + rnd() * 11, 5 + rnd() * 6, 2, 2, g); });
  },
  rock() { return art(16, 12, 8, 11, (g) => { shadow(g, 8, 11, 6); disc('#8f8a80', 8, 7, 6, g, 0.7); disc('#b5afa3', 7, 6, 5, g, 0.6); px('#d8d2c6', 5, 4, 3, 1, g); }); },
  flower(c) {
    return art(16, 16, 8, 14, (g) => { for (let k = 0; k < 3; k++) { const a = 3 + rnd() * 10, b = 5 + rnd() * 6; px(PAL.grassDark, a, b + 2, 1, 3, g); px(c, a - 1, b, 3, 1, g); px(c, a, b - 1, 1, 3, g); px('#fff3a0', a, b, 1, 1, g); } });
  },
  sunflower() {
    return art(14, 30, 7, 28, (g) => { px('#3f8a35', 6, 10, 2, 18, g); px('#4fa83f', 2, 16, 4, 3, g); px('#4fa83f', 8, 20, 4, 3, g); disc('#f6c21c', 7, 7, 6, g); disc('#ffd84a', 7, 6, 5, g); disc('#7a4a1a', 7, 7, 2, g); px('#5a3010', 6, 6, 1, 1, g); });
  },
  house({ roof, wall = 0xf6e3c3, sign = '', w = 80 } = {}) {
    const R = [css(roof), shade(roof, 0.78)], W = [css(wall), shade(wall, 0.88)];
    return art(w + 8, 74, (w + 8) / 2, 70, (g) => {
      px('rgba(30,50,20,.3)', 2, 66, w + 4, 5, g);
      const L = 4, top = 30;
      px(W[0], L, top, w, 38, g); px(W[1], L, top + 32, w, 6, g);
      for (let i = 0; i < w; i += 8) px(W[1], L + i, top, 1, 32, g);
      const dx = L + w / 2 - 8;
      px(PAL.woodDark, dx, top + 12, 16, 26, g); px('#9a5a2c', dx + 2, top + 14, 12, 24, g); px('#7a4320', dx + 7, top + 14, 1, 24, g); px('#ffd166', dx + 11, top + 26, 2, 2, g);
      px('#d9b27a', dx - 2, top + 37, 20, 2, g);
      for (const wx of [L + 8, L + w - 22]) { px(PAL.woodDark, wx - 1, top + 9, 15, 15, g); px('#bfe6ff', wx, top + 10, 13, 13, g); px('#ffffff', wx + 2, top + 12, 3, 3, g); px(PAL.woodDark, wx + 6, top + 10, 1, 13, g); px(PAL.woodDark, wx, top + 16, 13, 1, g); px('#ff8fb1', wx - 1, top + 24, 15, 3, g); px('#ff6b8a', wx + 1, top + 23, 2, 1, g); px('#ffd84a', wx + 9, top + 23, 2, 1, g); }
      for (let r = 0; r < 15; r++) { const ww = w + 10 - r * 6; if (ww <= 4) break; px(r % 3 === 0 ? R[1] : R[0], L + w / 2 - ww / 2, top - r * 2, ww, 3, g); }
      px(R[1], L - 4, top - 2, w + 8, 4, g);
      px('#7a4a2a', L + w - 20, 0, 7, 12, g); px('#a8693a', L + w - 21, 0, 9, 3, g);
      if (sign) { px(PAL.woodDark, dx - 6, top + 1, 28, 9, g); px(PAL.wood, dx - 5, top + 2, 26, 7, g); px('#fff3d6', dx - 1, top + 5, 18, 1, g); }
    });
  },
  shop() { // 잡화점: 넓은 가게
    return art(120, 82, 60, 78, (g) => {
      px('rgba(30,50,20,.3)', 4, 74, 112, 5, g);
      px('#f9eedd', 6, 30, 108, 46, g); px('#e5d6bd', 6, 70, 108, 6, g);
      for (let i = 0; i < 108; i += 6) px('#e5d6bd', 6 + i, 30, 1, 40, g);
      for (let r = 0; r < 12; r++) { const ww = 118 - r * 9; px(r % 2 ? '#8f6bd6' : '#a383e6', 60 - ww / 2, 30 - r * 2.4, ww, 3, g); }
      for (let i = 0; i < 9; i++) px(i % 2 ? '#fff6e6' : '#8f6bd6', 8 + i * 12, 32, 12, 8, g);
      for (let i = 0; i < 9; i++) disc(i % 2 ? '#fff6e6' : '#8f6bd6', 14 + i * 12, 40, 5, g, 0.5);
      px(PAL.woodDark, 50, 48, 20, 28, g); px('#9a5a2c', 52, 50, 16, 26, g); px('#ffd166', 64, 62, 2, 2, g);
      for (const wx of [14, 82]) { px(PAL.woodDark, wx - 1, 47, 26, 20, g); px('#bfe6ff', wx, 48, 24, 18, g); px('#ff9fc0', wx + 3, 56, 5, 8, g); px('#ffd84a', wx + 10, 54, 5, 10, g); px('#8fd0f2', wx + 17, 57, 4, 7, g); px('#ffffff', wx + 2, 50, 3, 2, g); }
      px(PAL.woodDark, 34, 2, 52, 13, g); px(PAL.wood, 35, 3, 50, 11, g); // 간판 글씨는 drawSign 으로 따로 써요
    });
  },
  stall(stripe, goods) {
    return art(52, 42, 26, 40, (g) => {
      shadow(g, 26, 40, 24);
      px(PAL.woodMid, 4, 8, 3, 32, g); px(PAL.woodMid, 45, 8, 3, 32, g);
      px('#c98a52', 2, 24, 48, 14, g); px('#e8b77c', 2, 24, 48, 3, g); px(PAL.woodDark, 2, 37, 48, 3, g);
      for (let i = 0; i < 7; i++) px(i % 2 ? '#fff6e6' : stripe, i * 7.5, 4, 8, 10, g);
      for (let i = 0; i < 7; i++) disc(i % 2 ? '#fff6e6' : stripe, i * 7.5 + 4, 14, 4, g, 0.6);
      goods.forEach((c, i) => { disc(c, 10 + i * 11, 26, 3, g); px('#ffffff', 9 + i * 11, 25, 1, 1, g); });
    });
  },
  fence(vertical) {
    return vertical
      ? art(16, 20, 8, 18, (g) => { px(PAL.woodDark, 6, 0, 4, 18, g); px(PAL.wood, 7, 0, 2, 17, g); })
      : art(16, 18, 8, 16, (g) => { px(PAL.woodDark, 1, 2, 4, 14, g); px(PAL.woodDark, 11, 2, 4, 14, g); px(PAL.wood, 2, 2, 2, 13, g); px(PAL.wood, 12, 2, 2, 13, g); px(PAL.woodDark, 0, 5, 16, 3, g); px(PAL.wood, 0, 5, 16, 2, g); px(PAL.woodDark, 0, 10, 16, 3, g); px(PAL.wood, 0, 10, 16, 2, g); });
  },
  bench() { return art(26, 16, 13, 15, (g) => { shadow(g, 13, 15, 10); px(PAL.woodDark, 1, 3, 24, 3, g); px(PAL.wood, 1, 6, 24, 4, g); px(PAL.woodLight, 1, 6, 24, 1, g); px(PAL.woodDark, 3, 10, 3, 5, g); px(PAL.woodDark, 20, 10, 3, 5, g); }); },
  lamp() { return art(12, 34, 6, 32, (g) => { shadow(g, 6, 32, 4); px('#3b3b48', 5, 6, 2, 26, g); px('#3b3b48', 3, 30, 6, 2, g); px('#3b3b48', 1, 1, 10, 4, g); px('#ffe9a0', 2, 4, 8, 3, g); px('#3b3b48', 2, 7, 8, 1, g); }); },
  mailbox() { return art(16, 24, 8, 22, (g) => { shadow(g, 8, 22, 5); px(PAL.woodDark, 7, 9, 3, 13, g); px('#c2344a', 1, 1, 14, 10, g); px('#e0435a', 2, 1, 12, 8, g); px('#ff8f9f', 3, 2, 10, 2, g); px('#ffd166', 14, -1, 2, 7, g); px('#7a1f30', 4, 6, 8, 1, g); }); },
  board() { return art(30, 30, 15, 28, (g) => { shadow(g, 15, 28, 11); px(PAL.woodDark, 3, 10, 3, 18, g); px(PAL.woodDark, 24, 10, 3, 18, g); px(PAL.woodDark, 0, 1, 30, 18, g); px(PAL.wood, 1, 2, 28, 16, g); px('#fff3d6', 4, 4, 8, 10, g); px('#fff3d6', 14, 5, 9, 7, g); px('#ffe0ea', 16, 13, 8, 4, g); px('#d9455f', 7, 4, 2, 2, g); px('#3f9ad9', 18, 5, 2, 2, g); }); },
  sign(text = '') { return art(20, 22, 10, 20, (g) => { shadow(g, 10, 20, 5); px(PAL.woodDark, 9, 9, 2, 11, g); px(PAL.woodDark, 1, 0, 18, 11, g); px(PAL.wood, 2, 1, 16, 9, g); px('#fff3d6', 4, 3, 11, 1, g); px('#fff3d6', 4, 6, 8, 1, g); }); },
  hammock() {
    return art(56, 50, 28, 46, (g) => {
      for (const tx of [4, 46]) { shadow(g, tx + 3, 46, 5); px('#6b3d1e', tx, 14, 6, 32, g); disc('#3f9a3a', tx + 3, 10, 9, g); disc('#58b947', tx + 2, 8, 6, g); }
      for (let i = 0; i < 38; i++) { const yy = 26 + Math.sin((i / 38) * Math.PI) * 8; px(i % 6 < 3 ? '#ff8fb1' : '#fff3d6', 9 + i, yy, 1, 4, g); }
    });
  },
  tent(c) { return art(44, 40, 22, 38, (g) => { shadow(g, 22, 38, 18); for (let r = 0; r < 26; r++) { const w = 2 + r * 1.5; for (let i = 0; i < w; i += 4) px(((i / 4) | 0) % 2 ? '#fff6e6' : c, 22 - w / 2 + i, 8 + r, 4, 1, g); } px(PAL.woodDark, 18, 24, 8, 10, g); px('#ffd84a', 21, 2, 2, 7, g); px('#ff6b8a', 23, 2, 5, 3, g); }); },
  balloons() { return art(24, 40, 12, 38, (g) => { const cs = ['#ff6b8a', '#ffd84a', '#7cc4ec', '#b48cff']; for (let i = 0; i < 4; i++) { const bx = 4 + i * 5, by = 6 + (i % 2) * 6; px('#ffffff', bx, by + 6, 1, 32 - by, g); disc(cs[i], bx, by, 4, g, 1.2); px('#ffffff', bx - 2, by - 3, 1, 2, g); } }); },
  boat() { return art(44, 22, 22, 18, (g) => { px(PAL.woodDark, 2, 8, 40, 10, g); px(PAL.wood, 4, 8, 36, 8, g); px(PAL.woodLight, 4, 8, 36, 2, g); px('#ffffff', 8, 11, 28, 1, g); px('#d9455f', 6, 14, 32, 2, g); px(PAL.woodDark, 20, 0, 2, 9, g); px('#fff6e6', 22, 0, 9, 7, g); }); },
  crate() { return art(16, 16, 8, 15, (g) => { shadow(g, 8, 15, 6); px(PAL.woodDark, 1, 3, 14, 12, g); px(PAL.wood, 2, 4, 12, 10, g); px(PAL.woodDark, 2, 8, 12, 1, g); px(PAL.woodLight, 2, 4, 12, 1, g); }); },
  crop(c) { return art(16, 16, 8, 14, (g) => { px('#3f9a3a', 4, 6, 2, 8, g); px('#3f9a3a', 10, 7, 2, 7, g); px('#58b947', 2, 9, 3, 2, g); px('#58b947', 11, 10, 3, 2, g); disc(c, 5, 5, 2, g); disc(c, 11, 6, 2, g); }); },
};

/* ---------- 🚲 점프대 그림 ---------- */
ART.ramp = (dx, dy) => art(24, 20, 12, 16, (g) => {
  px('rgba(30,50,20,.3)', 2, 14, 20, 4, g);
  if (dy) { // 아래로 내려가는 길: 앞쪽이 높아요
    px('#8a5530', 4, 4, 16, 12, g); px('#c98a52', 5, 5, 14, 10, g);
    for (let i = 0; i < 4; i++) px('#a8693a', 5, 6 + i * 3, 14, 1, g);
    px('#ffd84a', 4, 14, 16, 2, g); px('#e0435a', 6, 14, 3, 2, g); px('#e0435a', 12, 14, 3, 2, g);
    return;
  }
  // 옆으로 가는 길: 진행 방향 쪽이 높아요 (dx > 0 이면 오른쪽이 높음)
  for (let i = 0; i < 18; i++) {
    const h = 2 + Math.round((dx > 0 ? i : 17 - i) * 0.55), x = 3 + i;
    px('#8a5530', x, 15 - h, 1, h + 1, g); px(i % 4 === 0 ? '#a8693a' : '#c98a52', x, 15 - h + 1, 1, Math.max(1, h - 1), g);
    if (i % 3 === 0) px('#e0435a', x, 15 - h, 1, 1, g); else px('#ffd84a', x, 15 - h, 1, 1, g);
  }
});

/* ---------- 움직이는 물건 ---------- */
function drawFountain(g, x, y, t) { // (x, y) = 가운데 아래
  disc('#a89f8c', x, y - 14, 27, g, 0.66); disc('#d8d1c1', x, y - 16, 26, g, 0.64); disc('#bdb4a1', x, y - 15, 22, g, 0.6);
  disc(PAL.seaDark, x, y - 15, 20, g, 0.56); disc('#58b0e4', x, y - 16, 18, g, 0.54);
  for (let i = 0; i < 6; i++) { const a = t * 1.5 + i; px('#bfe8ff', x + Math.cos(a) * 12, y - 16 + Math.sin(a) * 6, 3, 1, g); }
  px('#bdb4a1', x - 4, y - 36, 8, 20, g); px('#d8d1c1', x - 4, y - 36, 3, 20, g); disc('#d8d1c1', x, y - 36, 7, g, 0.45);
  for (let i = 0; i < 10; i++) { const p = (t * 1.1 + i / 10) % 1, a = (i / 10) * Math.PI * 2; px(i % 2 ? '#ffffff' : '#9fdcff', x + Math.cos(a) * p * 14, y - 40 - Math.sin(p * Math.PI) * 12 + p * 18, 2, 2, g); }
}
function drawSteam(g, x, y, t) {
  for (let i = 0; i < 5; i++) { const p = (t * 0.4 + i / 5) % 1; g.globalAlpha = 0.6 * (1 - p); disc('#ffffff', x + Math.sin(t + i * 2) * 6 + (i - 2) * 8, y - p * 26, 2 + p * 4, g); }
  g.globalAlpha = 1;
}

/* ---------- 동물 친구 (플레이어 · NPC · 온라인 친구 공용) ---------- */
// look: { color, ears, accent } (3D 버전과 같은 값), dir: 0 아래 1 위 2 왼쪽 3 오른쪽, step: 걷는 동작 0~3
function drawCritter(g, x, y, look, dir, step, t, eq) {
  look = look || DEFAULT_LOOK; eq = eq || {};
  const body = css(look.color), dark = shade(look.color, 0.55), cheek = css(look.accent), belly = shade(look.color, 1.35);
  const ears = look.ears;
  const bob = step % 2 ? -1 : 0;
  shadow(g, x, y, 6);
  const fl = step === 1 ? -2 : step === 3 ? 2 : 0;
  px(dark, x - 5, y - 3 + (dir < 2 ? fl * 0.5 : 0), 4, 3, g); px(dark, x + 1, y - 3 - (dir < 2 ? fl * 0.5 : 0), 4, 3, g);
  if (dir >= 2) { px(dark, x - 2 + fl, y - 3, 4, 3, g); }
  disc(dark, x, y - 9 + bob, 7, g, 0.85); disc(body, x, y - 9 + bob, 6, g, 0.8);
  if (dir !== 1) disc(belly, x + (dir === 2 ? -2 : dir === 3 ? 2 : 0), y - 8 + bob, 3, g, 0.9);
  if (ears === 'cat' && dir !== 0) px(dark, x + (dir === 2 ? 5 : dir === 3 ? -7 : -1), y - 12 + bob, 2, 6, g); // 꼬리
  px(dark, x - 8, y - 11 + bob + (step === 1 ? 1 : 0), 3, 5, g); px(dark, x + 5, y - 11 + bob + (step === 3 ? 1 : 0), 3, 5, g);
  // 들고 있는 것
  if (eq.hand === 'balloon') { px('#ffffff', x + 7, y - 30 + bob, 1, 20, g); disc('#ff6b8a', x + 7, y - 33 + bob, 4, g, 1.2); }
  if (eq.hand === 'fishbag') { px('#ffffff', x + 7, y - 16 + bob, 1, 4, g); disc('#bfe8ff', x + 7, y - 10 + bob, 3, g); px('#ff9f43', x + 6, y - 10 + bob, 2, 1, g); }
  if (eq.hand === 'parasol') { px(PAL.woodDark, x + 7, y - 30 + bob, 1, 20, g); for (let i = 0; i < 7; i++) px(i % 2 ? '#fff6e6' : '#ff8fb1', x - 2 + i * 3, y - 33 + bob + Math.abs(i - 3) * 0.6, 3, 3, g); }
  const hy = y - 21 + bob;
  if (ears === 'bunny') { for (const s of [-1, 1]) { px(dark, x + s * 4 - 2, hy - 15, 5, 10, g); px(body, x + s * 4 - 1, hy - 14, 3, 9, g); if (dir !== 1) px(cheek, x + s * 4, hy - 12, 1, 6, g); } }
  else if (ears === 'cat') { for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) px(dark, x + s * 5 - (s < 0 ? i : 4 - i) - 1, hy - 9 + i, i + 2, 1, g); px(body, x + s * 5 - 1, hy - 6, 2, 2, g); } }
  else { for (const s of [-1, 1]) { disc(dark, x + s * 6, hy - 6, 3, g); disc(body, x + s * 6, hy - 6, 2, g); if (dir !== 1) px(cheek, x + s * 6, hy - 6, 1, 1, g); } }
  disc(dark, x, hy, 8, g, 0.88); disc(body, x, hy, 7, g, 0.84);
  if (dir === 0) {
    const blink = Math.sin(t * 2.1 + x * 0.37) > 0.985;
    if (blink) { px('#2b1a12', x - 4, hy, 2, 1, g); px('#2b1a12', x + 3, hy, 2, 1, g); }
    else { px('#2b1a12', x - 4, hy - 1, 2, 3, g); px('#2b1a12', x + 3, hy - 1, 2, 3, g); px('#ffffff', x - 4, hy - 1, 1, 1, g); px('#ffffff', x + 3, hy - 1, 1, 1, g); }
    px(cheek, x - 6, hy + 2, 2, 1, g); px(cheek, x + 5, hy + 2, 2, 1, g); px('#2b1a12', x, hy + 2, 1, 1, g);
    if (eq.face === 'glasses') { px('#1e1e28', x - 6, hy - 2, 5, 3, g); px('#1e1e28', x + 2, hy - 2, 5, 3, g); px('#1e1e28', x - 1, hy - 1, 3, 1, g); }
  } else if (dir >= 2) {
    const s = dir === 2 ? -1 : 1;
    px('#2b1a12', x + s * 4 - (s < 0 ? 1 : 0), hy - 1, 2, 3, g); px(cheek, x + s * 5 - (s < 0 ? 1 : 0), hy + 2, 2, 1, g); px('#2b1a12', x + s * 7, hy + 1, 1, 1, g);
  }
  if (eq.face) drawFaceItem(g, x, hy, eq.face, dir);
  // 모자
  const hat = eq.hat;
  if (hat === 'party') { for (let i = 0; i < 9; i++) px(i % 3 === 0 ? '#ffd166' : '#ff8fb1', x - 4 + i * 0.45, hy - 7 - i, 9 - i, 1, g); disc('#ffffff', x, hy - 17, 1, g); }
  else if (hat === 'straw') { px('#c98a2e', x - 10, hy - 6, 20, 2, g); px('#e9b54a', x - 6, hy - 11, 12, 6, g); px('#d9455f', x - 6, hy - 7, 12, 2, g); px('#f3cf6a', x - 9, hy - 6, 18, 1, g); }
  else if (hat === 'crown' || hat === 'helmet') { px('#e9b54a', x - 5, hy - 10, 10, 4, g); for (let i = 0; i < 3; i++) px('#e9b54a', x - 5 + i * 4, hy - 13, 2, 3, g); px('#d9455f', x - 1, hy - 9, 2, 2, g); }
  else if (hat === 'ribbon' || hat === 'blossom' || hat === 'flower') { const c = hat === 'blossom' ? '#ffb4c8' : '#ff6b8a'; px(c, x + 2, hy - 9, 4, 4, g); px(c, x + 7, hy - 9, 4, 4, g); px(shade(0xff6b8a, 0.7), x + 5, hy - 8, 3, 2, g); }
  else if (hat === 'melonhat') { disc('#3f9a3a', x, hy - 7, 7, g, 0.5); disc('#e8423a', x, hy - 8, 6, g, 0.4); px('#2b1a12', x - 2, hy - 9, 1, 1, g); px('#2b1a12', x + 2, hy - 8, 1, 1, g); }
  else if (hat === 'beret') { disc('#d9622b', x - 1, hy - 7, 7, g, 0.45); px('#a8461c', x - 1, hy - 11, 2, 2, g); }
  else if (hat === 'knithat') { disc('#ff8fb1', x, hy - 6, 7, g, 0.6); px('#fff3d6', x - 7, hy - 5, 14, 2, g); disc('#ffffff', x, hy - 11, 2, g); }
  else if (hat === 'starband') { px('#7a5ad6', x - 7, hy - 7, 14, 2, g); px('#ffd84a', x - 1, hy - 11, 3, 3, g); px('#ffd84a', x - 2, hy - 10, 5, 1, g); }
  else if (hat) { px('#5d8fd6', x - 6, hy - 10, 12, 5, g); px('#3f6db0', x - 7, hy - 6, 14, 2, g); px('#ffffff', x - 1, hy - 12, 2, 2, g); }
}

/* ---------- 🎭 가면 · 얼굴 소품 (선글라스는 위에서 따로) ---------- */
const MASKS = {
  catmask: { base: '#fffaf2', ear: '#ff8fb1', mark: '#e0435a', eye: '#2b1a12' },
  foxmask: { base: '#fffaf2', ear: '#ff8f3d', mark: '#d9455f', eye: '#2b1a12' },
  pandamask: { base: '#ffffff', ear: '#2b2b33', mark: '#2b2b33', eye: '#ffffff' },
  tigermask: { base: '#ffb347', ear: '#ff9a1f', mark: '#3b2a25', eye: '#2b1a12' },
};
const MASK_TIE = { heromask: '#2b2b33', masquerade: '#7a3ad6', frogmask: '#3f8a3a' };
const MASK_DRAW = {
  bunnymask: (g, x, hy) => {
    for (const e of [-4, 2]) { px('#fffaf2', x + e, hy - 11, 2, 7, g); px('#ffb4c8', x + e + (e < 0 ? 1 : 0), hy - 10, 1, 5, g); }
    px('#fffaf2', x - 7, hy - 4, 14, 7, g); px('#fffaf2', x - 6, hy + 3, 12, 1, g);
    for (const ex of [x - 4, x + 3]) { px('#2b1a12', ex, hy - 1, 2, 2, g); px('#ffb4c8', ex - (ex < x ? 2 : -2), hy + 1, 2, 1, g); }
    px('#ff8fb1', x - 1, hy + 1, 2, 1, g); px('#c8a0a8', x, hy + 2, 1, 1, g);
  },
  frogmask: (g, x, hy) => {
    px('#7fd36a', x - 7, hy - 3, 14, 7, g);
    for (const ex of [x - 4, x + 4]) { disc('#7fd36a', ex, hy - 4, 2.6, g); disc('#ffffff', ex, hy - 4, 1.8, g); px('#2b1a12', ex, hy - 4, 1, 1, g); }
    px('#3f8a3a', x - 4, hy + 2, 8, 1, g); px('#3f8a3a', x - 5, hy + 1, 1, 1, g); px('#3f8a3a', x + 4, hy + 1, 1, 1, g);
    px('#ff9fb0', x - 6, hy, 2, 1, g); px('#ff9fb0', x + 4, hy, 2, 1, g);
  },
  heromask: (g, x, hy) => { px('#2b2b33', x - 7, hy - 3, 14, 4, g); for (const ex of [x - 4, x + 2]) { px('#ffffff', ex, hy - 2, 3, 2, g); px('#2b1a12', ex + 1, hy - 2, 1, 2, g); } px('#2b2b33', x + 6, hy - 2, 2, 1, g); px('#2b2b33', x + 7, hy - 1, 2, 1, g); },
  ghostmask: (g, x, hy) => {
    px('#f6f8ff', x - 7, hy - 5, 14, 9, g); px('#f6f8ff', x - 6, hy + 4, 3, 1, g); px('#f6f8ff', x - 1, hy + 4, 3, 1, g); px('#f6f8ff', x + 4, hy + 4, 2, 1, g);
    for (const ex of [x - 4, x + 2]) px('#2b2b38', ex, hy - 3, 2, 3, g);
    px('#2b2b38', x - 1, hy + 1, 2, 2, g); px('#c8d0f0', x - 7, hy - 5, 1, 9, g);
  },
  hahoe: (g, x, hy) => { // 웃는 하회탈
    px('#f0d5a0', x - 7, hy - 5, 14, 10, g); px('#f0d5a0', x - 5, hy + 5, 10, 1, g); px('#d8b880', x - 7, hy + 3, 14, 1, g);
    for (const ex of [x - 5, x + 2]) { px('#5b3a22', ex, hy - 3, 3, 1, g); px('#5b3a22', ex, hy - 1, 1, 1, g); px('#5b3a22', ex + 1, hy - 2, 1, 1, g); px('#5b3a22', ex + 2, hy - 1, 1, 1, g); } // 반달 눈
    px('#c87a5a', x - 6, hy + 1, 2, 1, g); px('#c87a5a', x + 4, hy + 1, 2, 1, g);
    px('#5b3a22', x - 4, hy + 2, 8, 1, g); px('#5b3a22', x - 5, hy + 1, 1, 1, g); px('#5b3a22', x + 4, hy + 1, 1, 1, g); px('#8a3a2a', x - 2, hy + 3, 4, 1, g); // 크게 웃는 입
  },
  dokkaebi: (g, x, hy) => {
    px('#ffd84a', x - 6, hy - 9, 2, 4, g); px('#ffd84a', x + 4, hy - 9, 2, 4, g); px('#fff3b0', x - 6, hy - 10, 1, 1, g); px('#fff3b0', x + 5, hy - 10, 1, 1, g); // 뿔
    px('#e0435a', x - 7, hy - 5, 14, 9, g); px('#b02a40', x - 7, hy - 5, 14, 1, g);
    for (const ex of [x - 5, x + 2]) { px('#ffffff', ex, hy - 2, 3, 2, g); px('#2b1a12', ex + 1, hy - 2, 1, 2, g); px('#2b1a12', ex - (ex < x ? 0 : 0), hy - 4, 3, 1, g); }
    px('#2b1a12', x - 4, hy + 1, 8, 2, g); px('#ffffff', x - 3, hy + 1, 1, 2, g); px('#ffffff', x + 2, hy + 1, 1, 2, g); // 송곳니
  },
  masquerade: (g, x, hy) => {
    px('#ffd84a', x - 8, hy - 4, 16, 5, g); px('#7a3ad6', x - 7, hy - 3, 14, 3, g); px('#9a5ae6', x - 7, hy - 3, 14, 1, g);
    for (const ex of [x - 4, x + 2]) { px('#2b1a12', ex, hy - 2, 3, 1, g); }
    px('#ff8fb1', x + 6, hy - 8, 2, 4, g); px('#ffb4c8', x + 7, hy - 11, 2, 4, g); px('#ff6b9a', x + 5, hy - 6, 1, 2, g); // 깃털
    px('#9fd6ff', x - 1, hy - 4, 2, 1, g); // 보석
  },
};
function drawFaceItem(g, x, hy, id, dir) {
  if (id === 'bffheart') { if (dir === 0 || dir === 3) { px('#ff6b9a', x + 3, hy + 1, 2, 2, g); px('#ff6b9a', x + 5, hy + 1, 2, 2, g); px('#ff6b9a', x + 4, hy + 3, 2, 1, g); } else if (dir === 2) { px('#ff6b9a', x - 7, hy + 1, 2, 2, g); px('#ff6b9a', x - 5, hy + 1, 2, 2, g); px('#ff6b9a', x - 6, hy + 3, 2, 1, g); } return; }
  if (MASK_DRAW[id]) { // 새 가면들: 앞모습을 그리고, 옆모습은 보이는 반쪽만 잘라서 보여요
    if (dir === 1) { px(MASK_TIE[id] || '#d9455f', x - 7, hy - 1, 14, 1, g); px(MASK_TIE[id] || '#d9455f', x - 1, hy - 2, 2, 3, g); return; }
    const s = dir === 2 ? -1 : dir === 3 ? 1 : 0;
    if (s) { g.save(); g.beginPath(); g.rect(s > 0 ? x - 2 : x - 12, hy - 14, 14, 24); g.clip(); }
    MASK_DRAW[id](g, x, hy);
    if (s) g.restore();
    return;
  }
  const M = MASKS[id]; if (!M) return;
  if (dir === 1) { px('#d9455f', x - 7, hy - 1, 14, 1, g); px(M.base, x - 2, hy - 3, 4, 3, g); return; } // 뒤에서 보면 끈 매듭만
  const s = dir === 2 ? -1 : dir === 3 ? 1 : 0;
  const L = s > 0 ? x - 2 : s < 0 ? x - 7 : x - 7, W = s ? 9 : 14; // 옆모습은 얼굴 반쪽만 덮어요
  px(M.base, L, hy - 4, W, 7, g); px(M.base, L + 1, hy + 3, W - 2, 1, g);
  // 귀 (가면 위쪽 모서리)
  for (const e of s ? [s > 0 ? x + 4 : x - 6] : [x - 7, x + 5]) { px(M.ear, e, hy - 6, 2, 2, g); px(M.ear, e + (e < x ? 0 : 0), hy - 7, 1, 1, g); }
  const eyes = s ? [x + s * 4 - (s < 0 ? 1 : 0)] : [x - 4, x + 3];
  if (id === 'pandamask') for (const ex of eyes) { px(M.mark, ex - 1, hy - 2, 3, 3, g); px(M.eye, ex, hy - 1, 1, 1, g); }
  else for (const ex of eyes) { px(M.eye, ex - 1, hy - 1, 3, 1, g); px(M.eye, ex, hy - 2, 1, 1, g); } // 웃는 눈 구멍
  if (id === 'catmask') { for (const ex of eyes) { px(M.mark, ex - (ex < x ? 3 : -2), hy + 1, 2, 1, g); px(M.mark, ex - (ex < x ? 3 : -2), hy + 2, 2, 1, g); } if (!s) px(M.ear, x, hy + 1, 1, 1, g); }
  if (id === 'foxmask') { for (const ex of eyes) px(M.mark, ex - (ex < x ? 1 : -1), hy - 4, 2, 1, g); if (!s) { px(M.mark, x, hy - 4, 1, 2, g); px('#2b1a12', x, hy + 2, 1, 1, g); } }
  if (id === 'tigermask') { px(M.mark, L, hy - 2, 2, 1, g); px(M.mark, L + W - 2, hy - 2, 2, 1, g); px(M.mark, L, hy + 1, 2, 1, g); px(M.mark, L + W - 2, hy + 1, 2, 1, g); if (!s) { px(M.mark, x - 1, hy - 4, 2, 2, g); px('#fff3d6', x - 2, hy + 1, 4, 2, g); px('#2b1a12', x, hy + 1, 1, 1, g); } }
}

/* ---------- 🚲 자전거 ---------- */
function drawBikeSide(g, x, y, s, t, moving) { // s: -1 왼쪽 · 1 오른쪽
  const spin = moving ? Math.floor(t * 12) % 2 : 0;
  for (const wx of [x - 8, x + 8]) { disc('#3b2f2f', wx, y - 5, 5, g); disc('#d8d2c6', wx, y - 5, 3, g); px('#3b2f2f', wx - (spin ? 0 : 2), y - 5 - (spin ? 2 : 0), spin ? 1 : 5, spin ? 5 : 1, g); }
  px('#7cc4ec', x - 8, y - 6, 16, 2, g); px('#7cc4ec', x - 2, y - 12, 2, 7, g); px('#7cc4ec', x + 5 * s, y - 13, 2, 8, g);
  px('#5b2e14', x - 4, y - 13, 6, 2, g); px('#d8d2c6', x + 4 * s, y - 15, 5, 1, g);
  px('#e8c49a', x + 9 * s - 3, y - 13, 6, 4, g); px('#ff8fb1', x + 9 * s - 2, y - 15, 2, 2, g); px('#ffd166', x + 9 * s, y - 15, 2, 2, g);
}
function drawBikeFront(g, x, y, t, moving) {
  const k = moving && Math.floor(t * 12) % 2 ? 1 : 0;
  px('#3b2f2f', x - 1, y - 10, 3, 10 - k, g); px('#7cc4ec', x - 1, y - 14, 3, 4, g); px('#d8d2c6', x - 7, y - 15, 15, 2, g);
}
// 🪧 가게 이름 간판: (x, y) = 간판 아래쪽 가운데. 지붕 위에 걸어요
function drawSign(g, x, y, text, color = '#fff3d6') {
  g.font = 'bold 7px Galmuri11, monospace';
  const w = Math.ceil(g.measureText(text).width) + 8, h = 11, l = Math.round(x - w / 2), t = Math.round(y - h);
  px('#5b2e14', l + 3, t + h, 2, 2, g); px('#5b2e14', l + w - 5, t + h, 2, 2, g); // 다리
  px('rgba(30,20,10,.25)', l + 1, t + 1, w, h, g);
  px('#5b2e14', l, t, w, h, g); px('#9a5a2c', l + 1, t + 1, w - 2, h - 2, g); px(color, l + 2, t + 2, w - 4, h - 4, g);
  g.fillStyle = '#5b2e14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, t + h / 2 + 0.5);
}
function drawRider(g, x, y, look, dir, step, t, eq, onBike) {
  if (!onBike) return drawCritter(g, x, y, look, dir, step, t, eq);
  const moving = step !== 0;
  disc('rgba(30,50,20,.32)', x, y, 10, g, 0.35);
  if (dir >= 2) { drawBikeSide(g, x, y, dir === 2 ? -1 : 1, t, moving); drawCritter(g, x, y - 8, look, dir, 0, t, eq); }
  else if (dir === 1) { drawCritter(g, x, y - 8, look, dir, 0, t, eq); drawBikeFront(g, x, y, t, moving); }
  else { drawBikeFront(g, x, y, t, moving); drawCritter(g, x, y - 8, look, dir, 0, t, eq); }
}
ART.bikeStand = () => art(64, 46, 32, 42, (g) => {
  px('rgba(30,50,20,.3)', 2, 40, 60, 4, g);
  px('#e9e2f2', 2, 34, 60, 6, g);
  px(PAL.woodMid, 4, 6, 3, 34, g); px(PAL.woodMid, 57, 6, 3, 34, g);
  for (let i = 0; i < 8; i++) px(i % 2 ? '#ffffff' : '#9fe3c8', 1 + i * 8, 2, 8, 9, g);
  for (let i = 0; i < 8; i++) disc(i % 2 ? '#ffffff' : '#9fe3c8', 5 + i * 8, 11, 4, g, 0.5);
  ['#ff8fb1', '#ffd166', '#9fe3c8'].forEach((c, i) => { const bx = 15 + i * 17; for (const wx of [bx - 6, bx + 6]) { disc('#3b2f2f', wx, 33, 4, g); disc('#d8d2c6', wx, 33, 2, g); } px(c, bx - 6, 31, 12, 2, g); px(c, bx - 1, 25, 2, 7, g); px('#5b2e14', bx - 3, 24, 5, 2, g); px('#d8d2c6', bx + 4, 23, 4, 1, g); });
});

/* ---------- 섬 물건 (4단계) ---------- */
Object.assign(ART, {
  palm() { return art(40, 58, 18, 54, (g) => { shadow(g, 18, 54, 8); for (let i = 0; i < 9; i++) { px(i % 2 ? '#a8744a' : '#8a5a3c', 15 + i * 0.6, 22 + i * 3.6, 5, 4, g); } for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3; for (let j = 0; j < 12; j++) { const t = j / 12; px(j % 3 ? '#4fae4a' : '#3f8f3a', 20 + Math.cos(a) * 15 * t, 18 + Math.sin(a) * 7 * t + t * t * 9, 3, 2, g); } } disc('#7a4a20', 18, 22, 2, g); disc('#7a4a20', 22, 23, 2, g); }); },
  towel(c) { return art(20, 30, 10, 28, (g) => { px(c, 2, 2, 16, 26, g); for (let i = 4; i < 28; i += 6) px('#ffffff', 2, i, 16, 2, g); }); },
  castle(stage) { return art(34, 30, 17, 28, (g) => { shadow(g, 17, 28, 13); const s = '#e8c98a', d = '#c9a66a'; if (stage >= 1) { px(d, 3, 18, 28, 10, g); px(s, 4, 18, 26, 8, g); } if (stage >= 2) { px(d, 8, 10, 18, 9, g); px(s, 9, 10, 16, 7, g); } if (stage >= 3) { for (const x of [3, 25]) { px(d, x, 8, 6, 12, g); px(s, x + 1, 8, 4, 10, g); } px(d, 14, 3, 6, 8, g); px(s, 15, 3, 4, 7, g); } if (stage >= 4) { px('#6b3d1e', 17, 0, 1, 5, g); px('#e0435a', 18, 0, 5, 3, g); px('#ffd6e2', 8, 22, 2, 2, g); px('#ffffff', 22, 21, 2, 2, g); } if (!stage) { disc(d, 17, 24, 10, g, 0.4); } }); },
  rockBig() { return art(30, 22, 15, 20, (g) => { shadow(g, 15, 20, 12); disc('#8f8a80', 15, 13, 12, g, 0.6); disc('#b5afa3', 13, 11, 10, g, 0.55); px('#d8d2c6', 8, 7, 6, 2, g); }); },
  net() { return art(64, 30, 32, 28, (g) => { px('#6b3d1e', 2, 4, 3, 24, g); px('#6b3d1e', 59, 4, 3, 24, g); for (let y = 6; y < 16; y += 3) px('#ffffff', 4, y, 56, 1, g); for (let x = 6; x < 60; x += 4) px('#ffffff', x, 6, 1, 10, g); }); },
  chair() { return art(20, 22, 10, 20, (g) => { px('#ffffff', 3, 6, 14, 3, g); px('#3fb8d8', 3, 9, 14, 8, g); for (let i = 3; i < 17; i += 4) px('#ffffff', i, 9, 2, 8, g); px('#8a5a3c', 3, 17, 2, 4, g); px('#8a5a3c', 15, 17, 2, 4, g); }); },
  shroom(cap, h) { return art(46, 20 + h, 23, 18 + h, (g) => { shadow(g, 23, 18 + h, 12); px('#f3e9d2', 18, 14, 10, h + 4, g); px('#e2d4b4', 18, 14, 3, h + 4, g); disc(shade(cap, 0.75), 23, 14, 21, g, 0.55); disc(css(cap), 23, 12, 20, g, 0.5); for (let i = 0; i < 7; i++) disc('#ffffff', 8 + i * 5, 6 + (i % 3) * 4, 2, g); }); },
  smallShrooms() { return art(18, 14, 9, 12, (g) => { for (const [x, c] of [[4, '#e8423a'], [9, '#b48cff'], [14, '#ff9f43']]) { px('#f3e9d2', x - 1, 6, 2, 6, g); disc(c, x, 5, 3, g, 0.6); px('#ffffff', x - 1, 3, 1, 1, g); } }); },
  cauldron() { return art(26, 24, 13, 22, (g) => { shadow(g, 13, 22, 9); px('#3b3b48', 6, 20, 2, 3, g); px('#3b3b48', 18, 20, 2, 3, g); disc('#3b3b48', 13, 14, 10, g, 0.7); disc('#c98a52', 13, 9, 8, g, 0.3); px('#ff9f43', 8, 21, 10, 2, g); px('#ffd166', 10, 20, 6, 1, g); }); },
  pad(c) { return art(30, 14, 15, 12, (g) => { shadow(g, 15, 12, 12); px('#f3e9d2', 12, 6, 6, 6, g); disc(c, 15, 6, 13, g, 0.35); for (let i = 0; i < 4; i++) disc('#ffffff', 6 + i * 6, 5, 1, g); }); },
  observatory() { return art(64, 62, 32, 58, (g) => { shadow(g, 32, 58, 26); px('#e8e4f4', 6, 30, 52, 28, g); px('#d4cfe6', 6, 52, 52, 6, g); disc('#c3a6ff', 32, 30, 24, g, 0.85); disc('#d8c8ff', 30, 27, 21, g, 0.8); px('#4a3a7a', 30, 8, 6, 22, g); px('#3b3b48', 34, 4, 12, 6, g); px('#5b2e14', 26, 40, 12, 18, g); px('#9a5a2c', 28, 42, 8, 16, g); for (const x of [12, 46]) { px('#5b2e14', x, 38, 8, 8, g); px('#ffe9a0', x + 1, 39, 6, 6, g); } }); },
  bench2() { return ART.bench(); },
  rocket() { return art(36, 70, 18, 66, (g) => { shadow(g, 18, 66, 14); px('#9fa4b8', 4, 60, 28, 6, g); disc('#ffffff', 18, 34, 10, g, 2.6); px('#e8e8f4', 8, 20, 20, 36, g); px('#e0435a', 4, 46, 6, 14, g); px('#e0435a', 26, 46, 6, 14, g); disc('#e0435a', 18, 10, 6, g, 1.4); disc('#3fb8d8', 18, 30, 5, g); disc('#bfeeff', 17, 29, 3, g); px('#e0435a', 14, 56, 8, 4, g); }); },
  barn() { return art(70, 66, 35, 62, (g) => { shadow(g, 35, 62, 30); px('#c2344a', 6, 26, 58, 36, g); px('#e0435a', 8, 28, 54, 32, g); for (let r = 0; r < 12; r++) px(r % 2 ? '#7a4a2a' : '#8a5a3c', 35 - (64 - r * 5) / 2, 26 - r * 2, 64 - r * 5, 3, g); px('#ffffff', 26, 38, 18, 24, g); px('#e0435a', 28, 40, 14, 20, g); px('#ffffff', 28, 40, 14, 2, g); px('#ffffff', 34, 40, 2, 20, g); px('#ffffff', 26, 49, 18, 2, g); }); },
  cow() { return art(40, 28, 20, 26, (g) => { shadow(g, 20, 26, 14); px('#ffffff', 6, 8, 26, 14, g); disc('#2b1a12', 12, 12, 4, g); disc('#2b1a12', 24, 16, 3, g); for (const x of [8, 14, 24, 29]) px('#e8e0d8', x, 22, 3, 4, g); disc('#ffffff', 34, 10, 6, g); disc('#ffc4d8', 36, 13, 3, g, 0.7); px('#2b1a12', 33, 8, 1, 2, g); px('#e8d8b0', 31, 3, 2, 3, g); px('#e8d8b0', 37, 3, 2, 3, g); px('#ffc4d8', 18, 21, 4, 3, g); }); },
  berryBush(ripe) { return art(22, 18, 11, 16, (g) => { shadow(g, 11, 16, 8); disc('#3f9a3a', 11, 10, 9, g, 0.6); disc('#58b947', 10, 9, 7, g, 0.55); for (let i = 0; i < 5; i++) { const x = 4 + i * 3.4, y = 7 + (i % 2) * 4; if (ripe) { px('#e8233a', x, y, 3, 3, g); px('#ffd84a', x + 1, y, 1, 1, g); } else { px('#ffffff', x, y, 2, 2, g); px('#ffd84a', x + 0.5, y + 0.5, 1, 1, g); } } }); },
  sheep() { return art(30, 26, 15, 24, (g) => { shadow(g, 15, 24, 10); for (const x of [8, 20]) px('#5b4a4a', x, 18, 3, 6, g); for (let i = 0; i < 8; i++) disc('#ffffff', 8 + (i % 4) * 5, 10 + Math.floor(i / 4) * 5, 5, g); disc('#5b4a4a', 25, 10, 4, g, 1.1); px('#ffffff', 23, 9, 1, 1, g); px('#ffffff', 27, 9, 1, 1, g); }); },
  candyMachine() { return art(24, 34, 12, 32, (g) => { shadow(g, 12, 32, 9); px('#ff8fb1', 4, 18, 16, 14, g); px('#ffd6e2', 5, 19, 14, 3, g); disc('#ffffff', 12, 12, 8, g, 0.7); disc('#ffc4d8', 12, 10, 5, g, 0.7); px('#9fd6ff', 8, 24, 8, 4, g); }); },
  kitePost() { return art(24, 40, 8, 38, (g) => { shadow(g, 8, 38, 5); px('#8a5a3c', 7, 14, 2, 24, g); px('#ffffff', 9, 14, 8, 1, g); px('#ff8fb1', 14, 2, 8, 10, g); px('#ffffff', 17, 2, 1, 10, g); px('#ffffff', 14, 6, 8, 1, g); px('#ffd166', 17, 12, 2, 3, g); px('#9fd6ff', 18, 15, 2, 3, g); }); },
  boothArt(stripe) { return ART.stall(stripe, ['#ffffff', '#ffd166', '#ffffff']); },
  hut(roof) { return ART.house({ roof, wall: 0xf3e3c3, w: 64 }); },
  souvenir(id) {
    const P = { starStatue: (g) => { px('#c8c0b0', 6, 20, 12, 6, g); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; px('#ffd34d', 12 + Math.cos(a) * 6 - 1, 11 + Math.sin(a) * 6 - 1, 3, 3, g); } disc('#ffd34d', 12, 11, 4, g); },
      moonLamp: (g) => { px('#8a8aa0', 11, 12, 2, 14, g); disc('#ffe9a0', 12, 8, 6, g); disc('#9fd6ff00', 15, 6, 5, g); px('#2b1a10', 0, 0, 0, 0, g); },
      planet: (g) => { disc('#e8b46a', 12, 12, 7, g); px('#c3a6ff', 2, 11, 20, 2, g); px('#8a8aa0', 11, 19, 2, 7, g); },
      cloudSofa: (g) => { for (let i = 0; i < 5; i++) disc('#ffffff', 4 + i * 4, 18, 5, g); disc('#ffffff', 12, 12, 6, g); px('#dfeaff', 2, 22, 20, 2, g); },
      miniRocket: (g) => { px('#e8e8f4', 9, 4, 6, 18, g); disc('#e0435a', 12, 4, 3, g, 1.3); px('#e0435a', 7, 18, 2, 6, g); px('#e0435a', 15, 18, 2, 6, g); disc('#3fb8d8', 12, 11, 2, g); },
      chime: (g) => { px('#8a5a3c', 4, 2, 16, 2, g); for (let i = 0; i < 4; i++) px(['#9fd6ff', '#ffd166', '#c3a6ff', '#ff8fb1'][i], 6 + i * 4, 4, 2, 8 + (i % 2) * 4, g); px('#8a8aa0', 11, 4, 2, 22, g); },
      galaxyTree: (g) => { px('#4a3a7a', 11, 14, 3, 12, g); disc('#4a3a9a', 12, 9, 9, g); for (let i = 0; i < 8; i++) px(['#ffffff', '#ffd34d', '#9fd6ff'][i % 3], 5 + ((i * 7) % 14), 3 + ((i * 5) % 12), 1, 1, g); },
      scope: (g) => { px('#8a8aa0', 8, 16, 2, 10, g); px('#8a8aa0', 15, 16, 2, 10, g); px('#c3a6ff', 6, 8, 14, 5, g); px('#ffffff', 18, 8, 2, 5, g); } };
    return art(24, 28, 12, 26, (g) => { shadow(g, 12, 26, 7); (P[id] || P.starStatue)(g); });
  },
});
function drawWindmill(g, x, y, t) {
  px('#e8d8c0', x - 6, y - 40, 12, 40, g); px('#d4c0a0', x - 6, y - 40, 3, 40, g); px('#c2344a', x - 7, y - 44, 14, 5, g); px('#5b2e14', x - 3, y - 12, 6, 12, g);
  for (let k = 0; k < 4; k++) { const a = t * 1.2 + (k * Math.PI) / 2; for (let j = 2; j < 20; j++) px(j > 6 ? '#ffffff' : '#8a5a3c', x + Math.cos(a) * j, y - 38 + Math.sin(a) * j, 2, 2, g); }
  disc('#5b2e14', x, y - 38, 2, g);
}
