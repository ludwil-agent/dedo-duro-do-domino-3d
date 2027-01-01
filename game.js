/* DEDO-DURO DO DOMINÓ 3D — Domino Snitch 3D
   Designed and directed by Wilson de Jesus (Ludwil Unity), built with AI assistance.
   Own lightweight 3D renderer (canvas, painter-sorted) + pure logic in logic.js.
   No dependencies: runs fluid on a weak phone and publishes anywhere static. */
'use strict';
const L = window.DominoLogic;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (x1, y1, x2, y2) => (x1 - x2) ** 2 + (y1 - y2) ** 2;

/* ---------------- i18n (English first, 🇧🇷 button switches everything) --- */
const STR = {
  en: {
    tagline: 'Play your tiles. Protect your secrets!',
    play: '▶ PLAY', chapters: '🕵️ Chapters', how: '❓ How to play',
    records: '🏆 Records', settings: '⚙️ Settings', back: '⬅ Back',
    chapter: 'Chapter', shoot: 'SHOOT ∞',
    yourTurn: '🎲 Your turn — tap a glowing tile!',
    cpuTurn: '🤖 Computer is thinking…',
    youStart: '🎲 You start! Play any tile.',
    cpuStarts: '🤖 The computer starts…',
    draw: '🂠 Draw from boneyard', pass: '⏭ Pass turn',
    leftEnd: '⬅ Left end', rightEnd: 'Right end ➡',
    noMatch: 'That tile does not match either end!',
    mustDraw: 'No move? Draw from the boneyard!',
    cpuDraws: '🤖 Computer draws a tile…',
    cpuPasses: '🤖 Computer passes!',
    youPass: 'You pass the turn.',
    boneyard: 'Boneyard', shield: '🛡️ Secrets', score: '⭐',
    spyComing: '🕵️ A snitch is coming for your tiles!',
    redComing: '🔴 A RED snitch — faster and sneakier!',
    delivered: n => `😱 The snitch told the computer ${n} of your tile${n > 1 ? 's' : ''}!`,
    deliveredNone: '😅 The snitch arrived with nothing to tell!',
    eliminated: '🎯 Snitch eliminated!',
    hit: '🏹 Hit! Two more!',
    hit2: '🏹 Hit again! One more!',
    protected: '🛡️ Your hand is still secret!',
    victory: '🏆 VICTORY!', defeat: '💀 DEFEAT', drawGame: '🤝 BLOCKED — TIE!',
    dominoWin: 'You emptied your hand — DOMINO!',
    dominoLose: 'The computer emptied its hand first.',
    blockedWin: 'Blocked game — you held fewer pips!',
    blockedLose: 'Blocked game — the computer held fewer pips.',
    blockedTie: 'Blocked game with equal pips.',
    dominoPoints: 'Domino points', defensePoints: 'Defense points',
    snitchesDown: 'Snitches eliminated', secretsTold: 'Tiles leaked',
    total: 'TOTAL', next: 'Next chapter ▶', retry: '↻ Play again', menu: '🏠 Menu',
    pause: '⏸ Paused', resume: '▶ Resume', restart: '↻ Restart chapter',
    quitMenu: '🏠 Quit to menu',
    difficulty: 'Difficulty', easy: '😊 Easy', normal: '😐 Normal', hard: '😈 Hard',
    opening: 'Opening', openingDraw: '🎲 Coin toss', openingDouble: '🁣 Highest double',
    music: '🎵 Music', sfx: '🔊 Sound effects', quality: '✨ Quality',
    qAuto: 'Auto', qHigh: 'High', qLow: 'Light',
    on: 'ON', off: 'OFF',
    howTitle: '❓ How to play',
    howBody: `<p>🎲 <b>Dominoes for real:</b> 28 tiles, 7 for you, 7 for the computer, 14 in the boneyard. Tap a glowing tile to play it. No move? Draw until you can play, or pass.</p>
      <p>🕵️ <b>The snitches:</b> little black spies (and red ones later!) sneak up, climb your hands and peek at your tiles one by one. Then they run up the staircase to tell the computer — and only then does the computer learn those tiles and start blocking you.</p>
      <p>📸 Each snitch carries a little camera: when it peeks at a tile, <b>click — flash!</b> — it photographs your tile. After the photos it runs for the staircase to deliver them.</p><p>🏹 <b>Your bow — infinite arrows:</b> aim fast like a sniper — move to aim, tap/click anywhere (or the SHOOT button) to fire, as many arrows as you want. <b>3 hits</b> eliminate a snitch: the 1st startles it, the 2nd slows it down, the 3rd drops it — before it delivers your secrets!</p>
      <p>⭐ Win the domino game, protect your secrets and drop snitches to earn 3 stars in each of the 10 chapters.</p>`,
    recordsTitle: '🏆 Records',
    noRecords: 'No matches yet — play your first chapter!',
    bestScore: 'Best defense score', matches: 'Matches', wins: 'Wins',
    totalDown: 'Snitches eliminated (all time)',
    history: 'Recent matches',
    won: 'Won', lost: 'Lost', tied: 'Tie',
    locked: '🔒 Finish the previous chapter',
    chNames: ['First Snitch','Careful Steps','Double Trouble','Jumpers','Three Sneaks',
      'The Dodger','Stair Tricks','Four Shadows','Red Alert','Snitch Storm'],
    chDesc: ['1 slow spy','1 faster, careful spy','2 spies at once','They jump & switch paths',
      '3 spies, new entrances','One dodges your aim','Alternate stair routes',
      '4 spies, mixed speeds','4 spies, surprise entries','5 spies — everything at once!'],
    bubbles: {
      come: ['Hehehe… I will find your tiles!','Shhh… tiptoe, tiptoe…','He is not looking… perfect!'],
      peek: ['Look what he has!','Got one!','Let me see the others…','Ooh, interesting!'],
      photo: ['📸 Click! Now I will deliver the game!','📸 Got the photo! Time to snitch!','📸 Click! The computer will love this!'],
      run: ['Now I will tell everything!','The computer will love this!','You cannot catch me!','Almost there!','Got it! I will spill the game!'],
      hurt: ['Ouch!','Hey! That hurt!','Stop that!'],
      scared: ['No no no!','Mercy!','I am too young to fall!'],
    },
    rivalName: 'CPU',
  },
  pt: {
    tagline: 'Jogue suas pedras. Proteja seus segredos!',
    play: '▶ JOGAR', chapters: '🕵️ Capítulos', how: '❓ Como jogar',
    records: '🏆 Recordes', settings: '⚙️ Configurações', back: '⬅ Voltar',
    chapter: 'Capítulo', shoot: 'ATIRAR ∞',
    yourTurn: '🎲 Sua vez — toque numa pedra brilhando!',
    cpuTurn: '🤖 O computador está pensando…',
    youStart: '🎲 Você começa! Jogue qualquer pedra.',
    cpuStarts: '🤖 O computador começa…',
    draw: '🂠 Comprar do monte', pass: '⏭ Passar a vez',
    leftEnd: '⬅ Ponta esquerda', rightEnd: 'Ponta direita ➡',
    noMatch: 'Essa pedra não encaixa em nenhuma ponta!',
    mustDraw: 'Sem jogada? Compre do monte!',
    cpuDraws: '🤖 O computador compra uma pedra…',
    cpuPasses: '🤖 O computador passa!',
    youPass: 'Você passa a vez.',
    boneyard: 'Monte', shield: '🛡️ Segredos', score: '⭐',
    spyComing: '🕵️ Um dedo-duro vem espiar suas pedras!',
    redComing: '🔴 Um dedo-duro VERMELHO — mais rápido e esperto!',
    delivered: n => `😱 O dedo-duro contou ${n} pedra${n > 1 ? 's suas' : ' sua'} pro computador!`,
    deliveredNone: '😅 O dedo-duro chegou sem nada pra contar!',
    eliminated: '🎯 Dedo-duro eliminado!',
    hit: '🏹 Acertou! Faltam duas!',
    hit2: '🏹 Acertou de novo! Falta uma!',
    protected: '🛡️ Sua mão continua secreta!',
    victory: '🏆 VITÓRIA!', defeat: '💀 DERROTA', drawGame: '🤝 FECHOU — EMPATE!',
    dominoWin: 'Você bateu — DOMINÓ!',
    dominoLose: 'O computador bateu primeiro.',
    blockedWin: 'Jogo fechado — você ficou com menos pontos!',
    blockedLose: 'Jogo fechado — o computador ficou com menos pontos.',
    blockedTie: 'Jogo fechado com pontos iguais.',
    dominoPoints: 'Pontos do dominó', defensePoints: 'Pontos da defesa',
    snitchesDown: 'Dedo-duros eliminados', secretsTold: 'Pedras vazadas',
    total: 'TOTAL', next: 'Próximo capítulo ▶', retry: '↻ Jogar de novo', menu: '🏠 Menu',
    pause: '⏸ Pausado', resume: '▶ Continuar', restart: '↻ Reiniciar capítulo',
    quitMenu: '🏠 Sair pro menu',
    difficulty: 'Dificuldade', easy: '😊 Fácil', normal: '😐 Normal', hard: '😈 Difícil',
    opening: 'Abertura', openingDraw: '🎲 Sorteio', openingDouble: '🁣 Maior duplo',
    music: '🎵 Música', sfx: '🔊 Efeitos sonoros', quality: '✨ Qualidade',
    qAuto: 'Auto', qHigh: 'Alta', qLow: 'Leve',
    on: 'LIGADO', off: 'DESLIGADO',
    howTitle: '❓ Como jogar',
    howBody: `<p>🎲 <b>Dominó de verdade:</b> 28 pedras, 7 pra você, 7 pro computador, 14 no monte. Toque numa pedra brilhando pra jogar. Sem jogada? Compre até conseguir, ou passe.</p>
      <p>🕵️ <b>Os dedo-duros:</b> espiõezinhos pretos (e vermelhos depois!) chegam sorrateiros, sobem nas suas mãos e espiam suas pedras uma por uma. Depois correm pra escadaria pra contar pro computador — e só aí ele aprende aquelas pedras e começa a te fechar.</p>
      <p>📸 Cada dedo-duro tem uma camerazinha: quando espia uma pedra, <b>clique — flash!</b> — ele fotografa sua pedra. Depois das fotos, corre pra escadaria pra entregar.</p><p>🏹 <b>Seu arco — flechas infinitas:</b> mire rapidinho igual sniper — mova pra mirar, toque/clique em qualquer lugar (ou no botão ATIRAR) pra disparar, quantas flechas quiser. <b>3 acertos</b> eliminam um dedo-duro: o 1º assusta, o 2º deixa lento, o 3º derruba — antes de ele entregar seus segredos!</p>
      <p>⭐ Vença no dominó, proteja seus segredos e derrube dedo-duros pra ganhar 3 estrelas em cada um dos 10 capítulos.</p>`,
    recordsTitle: '🏆 Recordes',
    noRecords: 'Nenhuma partida ainda — jogue o primeiro capítulo!',
    bestScore: 'Melhor pontuação de defesa', matches: 'Partidas', wins: 'Vitórias',
    totalDown: 'Dedo-duros eliminados (total)',
    history: 'Partidas recentes',
    won: 'Vitória', lost: 'Derrota', tied: 'Empate',
    locked: '🔒 Termine o capítulo anterior',
    chNames: ['Primeiro Dedo-Duro','Passos Cuidadosos','Problema em Dobro','Saltadores','Três Sorrateiros',
      'O Esquivador','Truques na Escada','Quatro Sombras','Alerta Vermelho','Tempestade de Dedo-Duros'],
    chDesc: ['1 espião lento','1 espião mais rápido e cuidadoso','2 espiões ao mesmo tempo','Pulando e mudando de caminho',
      '3 espiões, entradas novas','Um foge da sua mira','Caminhos alternativos na escada',
      '4 espiões, velocidades mistas','4 espiões, entradas surpresa','5 espiões — tudo ao mesmo tempo!'],
    bubbles: {
      come: ['Hehehe... vou descobrir suas pedras!','Shhh... na pontinha dos pés...','Ele não está olhando... perfeito!'],
      peek: ['Olha só o que ele tem!','Já consegui ver uma!','Preciso olhar as outras!','Opa, interessante!'],
      photo: ['📸 Clique! Agora vou entregar o jogo!','📸 Tirei a foto! Hora de dedurar!','📸 Clique! O computador vai adorar!'],
      run: ['Agora vou contar tudo!','O computador vai adorar!','Não pode me pegar!','Estou quase chegando!','Consegui! Vou entregar o jogo!'],
      hurt: ['Ai!','Ei! Isso doeu!','Para com isso!'],
      scared: ['Não não não!','Misericórdia!','Sou muito novo pra cair!'],
    },
    rivalName: 'CPU',
  },
};
let lang = localStorage.getItem('dd-lang') || 'en';
const T = () => STR[lang];

/* ---------------- persistent state -------------------------------------- */
const save = JSON.parse(localStorage.getItem('dd-save') || '{}');
save.unlocked = save.unlocked || 1;
save.stars = save.stars || {};
save.best = save.best || 0;
save.matches = save.matches || 0;
save.wins = save.wins || 0;
save.totalDown = save.totalDown || 0;
save.history = save.history || [];
save.settings = Object.assign(
  { difficulty: 'normal', opening: 'draw', music: true, sfx: true, quality: 'auto' },
  save.settings || {});
function persist() { localStorage.setItem('dd-save', JSON.stringify(save)); }

/* ---------------- audio (all synthesized, original) --------------------- */
let AC = null, musicTimer = null, noteIdx = 0;
function audio() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur, type, vol, slideTo, delay) {
  if (!save.settings.sfx && type !== 'music') return;
  try {
    const ac = audio(), t0 = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type === 'music' ? 'triangle' : (type || 'sine');
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) { /* audio is decoration, never break the game */ }
}
function noise(dur, vol, freq, delay) {
  if (!save.settings.sfx) return;
  try {
    const ac = audio(), t0 = ac.currentTime + (delay || 0);
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200;
    const g = ac.createGain(); g.gain.value = vol || 0.15;
    src.connect(f).connect(g).connect(ac.destination);
    src.start(t0);
  } catch (e) {}
}
const SFX = {
  select: () => tone(660, 0.07, 'sine', 0.08),
  clack: () => { noise(0.06, 0.25, 2400); tone(210, 0.09, 'square', 0.06, 130); },
  draw: () => noise(0.12, 0.12, 900),
  bow: () => { noise(0.16, 0.14, 3200); tone(900, 0.16, 'sawtooth', 0.03, 240); },
  hit: () => { noise(0.08, 0.22, 700); tone(320, 0.14, 'square', 0.1, 140); },
  down: () => { tone(520, 0.35, 'square', 0.09, 90); noise(0.2, 0.15, 500, 0.05); },
  laugh: () => [880, 740, 880, 620].forEach((f, i) => tone(f, 0.09, 'square', 0.045, f * 0.8, i * 0.09)),
  peek: () => tone(1180, 0.08, 'sine', 0.05, 1560),
  camera: () => { noise(0.03, 0.28, 4200); noise(0.04, 0.2, 2600, 0.07); tone(1560, 0.06, 'sine', 0.05, 1180, 0.02); },
  alarm: () => [0, 0.16].forEach(d => tone(980, 0.13, 'square', 0.07, 980, d)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, null, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, null, i * 0.17)),
  step: () => noise(0.03, 0.03, 500),
};
const MELODY = [392, 440, 523, 440, 587, 523, 440, 392, 349, 392, 440, 392, 330, 349, 392, 0];
function startMusic() {
  stopMusic();
  if (!save.settings.music) return;
  musicTimer = setInterval(() => {
    if (!save.settings.music || document.hidden) return;
    const tense = G.spies.some(s => s.phase === 'stairs' || s.phase === 'deliver');
    const f = MELODY[noteIdx % MELODY.length];
    if (f) tone(f * (tense ? 1.059 : 1), 0.34, 'music', tense ? 0.055 : 0.04);
    if (noteIdx % 4 === 0) tone(131, 0.5, 'music', 0.05);
    noteIdx++;
  }, 330);
}
function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

/* ---------------- chapter themes ---------------------------------------- */
const THEMES = [
  { felt: '#1e7a4f', felt2: '#17603d', wall: '#232946', wall2: '#171b31', wood: '#8a5a2b', accent: '#ffd94d', lamp: '#ffe9a3' },
  { felt: '#1b6e6e', felt2: '#145454', wall: '#2a2340', wall2: '#1b1730', wood: '#7a4a26', accent: '#7ef0d4', lamp: '#d8fff2' },
  { felt: '#6e1b3a', felt2: '#54142c', wall: '#2e2033', wall2: '#1e1524', wood: '#8a5a2b', accent: '#ff9ecb', lamp: '#ffe3f0' },
  { felt: '#274b8f', felt2: '#1d3a70', wall: '#1d2a3d', wall2: '#131e2c', wood: '#6e4520', accent: '#8fc7ff', lamp: '#e3f0ff' },
  { felt: '#7a4d12', felt2: '#5f3c0e', wall: '#33241d', wall2: '#241812', wood: '#5d3a1a', accent: '#ffb84d', lamp: '#fff0d8' },
  { felt: '#4a2a7a', felt2: '#3a2161', wall: '#241d3d', wall2: '#181330', wood: '#7a4a26', accent: '#c39bff', lamp: '#f0e6ff' },
  { felt: '#14532d', felt2: '#0f4023', wall: '#1c2e24', wall2: '#121f18', wood: '#8a5a2b', accent: '#a3e635', lamp: '#f2ffd8' },
  { felt: '#7f1d1d', felt2: '#631616', wall: '#2e1a1a', wall2: '#1f1212', wood: '#6e4520', accent: '#ff8a7a', lamp: '#ffe8e0' },
  { felt: '#0f3d5c', felt2: '#0b2f47', wall: '#16263a', wall2: '#0e1a29', wood: '#7a4a26', accent: '#67e8f9', lamp: '#e0faff' },
  { felt: '#3b0764', felt2: '#2c0550', wall: '#1e1033', wall2: '#140a24', wood: '#8a5a2b', accent: '#ffd94d', lamp: '#fff3c4' },
];

/* ---------------- game state -------------------------------------------- */
const G = {
  mode: 'menu',           // menu | match | over
  chapter: 1,
  state: null,            // domino state from logic.js
  knowledge: L.makeKnowledge(),
  spies: [],
  arrows: [],
  particles: [],
  selected: null,         // tile id
  pendingSideTile: null,
  defenseScore: 0,
  eliminated: 0,
  leaked: 0,
  deliveries: 0,
  spawnTimer: 0,
  cpuTimer: null,
  anim: {},               // tile id -> {t} pop animations
  rivalMood: 'idle',      // idle | think | happy | sad | shocked
  rivalMoodT: 0,
  handShake: 0,
  time: 0,
  paused: false,
  demo: false,
  lastShot: 0,
  aim: { x: innerWidth / 2, y: innerHeight / 2 },
  cam: { yaw: 0, pitch: 0.52, dist: 18.2, tx: 0, ty: -0.55, tz: -0.6, view: 0 },
  camTarget: null,
};
const CAM_VIEWS = [
  { yaw: 0, pitch: 0.52, dist: 18.2 },
  { yaw: 0, pitch: 0.85, dist: 17 },
  { yaw: -0.55, pitch: 0.45, dist: 18 },
  { yaw: 0.55, pitch: 0.45, dist: 18 },
];

/* ---------------- tiny 3D renderer (painter-sorted canvas) ------------- */
const cv = $('gl'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  const q = save.settings.quality;
  const cap = q === 'low' ? 1 : q === 'high' ? 2 : (Math.min(innerWidth, innerHeight) < 500 ? 1.6 : 2);
  DPR = Math.min(devicePixelRatio || 1, cap);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener('resize', resize); resize();

function camBasis() {
  const c = Object.assign({}, G.cam, W > H ? { ty: G.cam.ty + 0.85, dist: G.cam.dist + 1.5 } : {});
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  const pos = [c.tx + c.dist * sy * cp, c.ty + c.dist * sp, c.tz + c.dist * cy * cp];
  let fwd = [c.tx - pos[0], c.ty - pos[1], c.tz - pos[2]];
  const fl = Math.hypot(...fwd); fwd = fwd.map(v => v / fl);
  let right = [fwd[2], 0, -fwd[0]];
  const rl = Math.hypot(...right) || 1; right = right.map(v => v / rl);
  // right should point to screen-right: cross(fwd, up) gives that for our axes
  right = [-right[0], 0, -right[2]];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  return { pos, fwd, right, up, f: W > H ? H * 1.5 : H * 0.88 };
}
let CB = null;
function project(p) {
  const rx = p[0] - CB.pos[0], ry = p[1] - CB.pos[1], rz = p[2] - CB.pos[2];
  const cx = rx * CB.right[0] + ry * CB.right[1] + rz * CB.right[2];
  const cy = rx * CB.up[0] + ry * CB.up[1] + rz * CB.up[2];
  const cz = rx * CB.fwd[0] + ry * CB.fwd[1] + rz * CB.fwd[2];
  if (cz < 0.6) return null;
  const s = CB.f / cz;
  return { x: W / 2 + cx * s, y: H / 2 - cy * s, s, d: cz };
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * f, 0, 255) | 0;
  const g = clamp(((n >> 8) & 255) * f, 0, 255) | 0;
  const b = clamp((n & 255) * f, 0, 255) | 0;
  return `rgb(${r},${g},${b})`;
}
let drawQueue = [];
function push(d, fn) { drawQueue.push({ d, fn }); }
function flushQueue() {
  drawQueue.sort((a, b) => b.d - a.d);
  for (const it of drawQueue) it.fn();
  drawQueue = [];
}
function poly3(pts, color, alpha, stroke) {
  const pr = pts.map(project);
  if (pr.some(p => !p)) return;
  const d = pr.reduce((s, p) => s + p.d, 0) / pr.length;
  push(d, () => {
    ctx.beginPath();
    pr.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.fillStyle = color; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.globalAlpha = 1;
  });
}
function sphere3(c, r, color, yScale, alpha) {
  const p = project(c); if (!p) return;
  push(p.d, () => {
    const rx = r * p.s, ry = rx * (yScale || 1);
    const g = ctx.createRadialGradient(p.x - rx * 0.35, p.y - ry * 0.4, rx * 0.1, p.x, p.y, rx * 1.15);
    g.addColorStop(0, shade(color, 1.45));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, 0.55));
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = 1;
  });
  return p;
}
function capsule3(a, b, r, color, alpha) {
  const pa = project(a), pb = project(b);
  if (!pa || !pb) return;
  push((pa.d + pb.d) / 2, () => {
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, 2 * r * ((pa.s + pb.s) / 2));
    ctx.strokeStyle = color; ctx.stroke();
    // soft top light
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y - r * pa.s * 0.35); ctx.lineTo(pb.x, pb.y - r * pb.s * 0.35);
    ctx.lineWidth = Math.max(1, r * ((pa.s + pb.s) / 2) * 0.7);
    ctx.strokeStyle = shade(color, 1.35); ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
}
function shadow3(c, rx, rz, alpha) {
  const y = c[1];
  poly3([[c[0] - rx, y, c[2] - rz], [c[0] + rx, y, c[2] - rz],
         [c[0] + rx, y, c[2] + rz], [c[0] - rx, y, c[2] + rz]],
        '#000000', alpha == null ? 0.28 : alpha);
}
function box3(c, sx, sy, sz, yaw, color, topColor) {
  const cos = Math.cos(yaw || 0), sin = Math.sin(yaw || 0);
  const corner = (x, y, z) => [c[0] + x * cos + z * sin, c[1] + y, c[2] - x * sin + z * cos];
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const faces = [
    { pts: [[-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz]], f: 1.12, col: topColor },
    { pts: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]], f: 0.92 },
    { pts: [[hx, -hy, -hz], [hx, -hy, hz], [hx, hy, hz], [hx, hy, -hz]], f: 0.72 },
    { pts: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]], f: 0.8 },
    { pts: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz]], f: 0.6 },
  ];
  for (const face of faces)
    poly3(face.pts.map(p => corner(...p)), shade(face.col || color, face.f));
}

/* Domino tile with pips. u = width axis, v = height axis, n = face normal.
   Values: left half = va, right half = vb (along u). */
const PIP_POS = {
  0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
function tile3(c, w, h, t, u, v, va, vb, opts) {
  opts = opts || {};
  const n = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const P = (du, dv, dn) => [
    c[0] + u[0] * du + v[0] * dv + n[0] * dn,
    c[1] + u[1] * du + v[1] * dv + n[1] * dn,
    c[2] + u[2] * du + v[2] * dv + n[2] * dn,
  ];
  const hw = w / 2, hh = h / 2, ht = t / 2;
  const body = opts.back ? '#26304d' : '#f5efe0';
  // sides + back
  poly3([P(-hw, -hh, -ht), P(hw, -hh, -ht), P(hw, hh, -ht), P(-hw, hh, -ht)], shade(body, 0.55));
  poly3([P(-hw, -hh, ht), P(-hw, -hh, -ht), P(-hw, hh, -ht), P(-hw, hh, ht)], shade(body, 0.75));
  poly3([P(hw, -hh, -ht), P(hw, -hh, ht), P(hw, hh, ht), P(hw, hh, -ht)], shade(body, 0.68));
  poly3([P(-hw, hh, ht), P(hw, hh, ht), P(hw, hh, -ht), P(-hw, hh, -ht)], shade(body, 0.95));
  poly3([P(-hw, -hh, -ht), P(hw, -hh, -ht), P(hw, -hh, ht), P(-hw, -hh, ht)], shade(body, 0.6));
  // face
  const facePts = [P(-hw, -hh, ht), P(hw, -hh, ht), P(hw, hh, ht), P(-hw, hh, ht)];
  const pr = facePts.map(project);
  if (pr.some(p => !p)) return null;
  const d = pr.reduce((s, p) => s + p.d, 0) / 4 - 0.01;
  const glow = opts.glow, selected = opts.selected;
  push(d, () => {
    ctx.beginPath();
    pr.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    const g = ctx.createLinearGradient(pr[0].x, pr[0].y, pr[2].x, pr[2].y);
    if (opts.back) { g.addColorStop(0, '#33406b'); g.addColorStop(1, '#1d2745'); }
    else { g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#e9dfc8'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeStyle = selected ? '#ffd94d' : glow ? '#57d98d' : 'rgba(90,70,40,.55)';
    ctx.stroke();
    const at = (du, dv) => {
      const fx = (du + hw) / w, fy = (dv + hh) / h;
      const top = { x: lerp(pr[3].x, pr[2].x, fx), y: lerp(pr[3].y, pr[2].y, fx) };
      const bot = { x: lerp(pr[0].x, pr[1].x, fx), y: lerp(pr[0].y, pr[1].y, fx) };
      return { x: lerp(bot.x, top.x, fy), y: lerp(bot.y, top.y, fy) };
    };
    if (opts.back) {
      const c0 = at(0, 0), r = Math.min(w, h) * pr[0].s * 0.16;
      ctx.beginPath(); ctx.arc(c0.x, c0.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(c0.x, c0.y, r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd94d'; ctx.fill();
      return;
    }
    // divider + center pin
    const dTop = at(0, hh * 0.92), dBot = at(0, -hh * 0.92);
    ctx.beginPath(); ctx.moveTo(dTop.x, dTop.y); ctx.lineTo(dBot.x, dBot.y);
    ctx.strokeStyle = 'rgba(90,70,40,.6)'; ctx.lineWidth = 2; ctx.stroke();
    const pin = at(0, 0);
    ctx.beginPath(); ctx.arc(pin.x, pin.y, Math.max(2, h * pr[0].s * 0.035), 0, Math.PI * 2);
    ctx.fillStyle = '#c9a227'; ctx.fill();
    const pipR = Math.max(2.2, Math.min(w, h) * pr[0].s * 0.085);
    const drawHalf = (val, centerDu) => {
      for (const [px, py] of PIP_POS[val]) {
        const q = at(centerDu + px * hw * 0.42, py * hh * 0.58);
        const pg = ctx.createRadialGradient(q.x - pipR * 0.3, q.y - pipR * 0.3, pipR * 0.1, q.x, q.y, pipR);
        pg.addColorStop(0, '#4a4a55'); pg.addColorStop(1, '#101016');
        ctx.beginPath(); ctx.arc(q.x, q.y, pipR, 0, Math.PI * 2);
        ctx.fillStyle = pg; ctx.fill();
      }
    };
    drawHalf(va, -hw / 2);
    drawHalf(vb, hw / 2);
  });
  const center = project(P(0, 0, ht));
  return center;
}

/* ---------------- scene pieces ------------------------------------------ */
function theme() { return THEMES[L.CHAPTERS[G.chapter - 1].theme]; }

function drawRoom() {
  const th = theme();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.wall); g.addColorStop(0.62, th.wall2); g.addColorStop(1, '#0b0e1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // wall panels + window glow + poster silhouettes (background, no queue)
  const panel = (x, y, w, h, col, a) => {
    const pts = [[x, y, -9.5], [x + w, y, -9.5], [x + w, y + h, -9.5], [x, y + h, -9.5]].map(project);
    if (pts.some(p => !p)) return;
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
  };
  panel(-11, -4, 22, 13, th.wall2, 0.55);
  panel(-8.6, 2.2, 3.4, 4.6, '#0e1526', 0.9);
  panel(-8.3, 2.5, 2.8, 4.0, '#9fc7e8', 0.28);
  panel(5.4, 2.6, 3.0, 3.8, '#0e1526', 0.9);
  panel(5.65, 2.85, 2.5, 3.3, th.accent, 0.16);
  // floor
  poly3([[-13, -3.9, 7], [13, -3.9, 7], [13, -3.9, -9.5], [-13, -3.9, -9.5]], '#141828');
  poly3([[-13, -3.88, 7], [13, -3.88, 7], [13, -3.88, 1.8], [-13, -3.88, 1.8]], '#1a2036', 0.8);
  // hanging lamp + light cone
  capsule3([0, 8.6, -2.4], [0, 6.4, -2.4], 0.035, '#0c0e18');
  sphere3([0, 6.15, -2.4], 0.85, th.lamp, 0.55);
  sphere3([0, 6.0, -2.4], 0.4, '#fffbe8', 0.6);
  const cone = [[-0.7, 6.1, -2.4], [0.7, 6.1, -2.4], [5.6, 0.1, -2.4], [-5.6, 0.1, -2.4]].map(project);
  if (!cone.some(p => !p)) {
    ctx.beginPath();
    cone.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    const lg = ctx.createLinearGradient(0, cone[0].y, 0, cone[2].y);
    lg.addColorStop(0, 'rgba(255,240,190,.20)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = lg; ctx.fill();
  }
  // dust motes
  if (save.settings.quality !== 'low') {
    ctx.fillStyle = 'rgba(255,244,200,.5)';
    for (let i = 0; i < 26; i++) {
      const x = Math.sin(i * 37.7 + G.time * 0.12) * 6;
      const y = 1 + ((i * 1.37 + G.time * 0.14) % 5);
      const p = project([x, y, -2.4 + Math.cos(i * 21.3) * 2]);
      if (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }
  }
}

function drawTable() {
  const th = theme();
  shadow3([0, -3.86, -2.2], 6.4, 4.4, 0.4);
  for (const [x, z] of [[-5.0, 0.9], [5.0, 0.9], [-5.0, -5.3], [5.0, -5.3]])
    box3([x, -2.0, z], 0.55, 3.8, 0.55, 0, shade(th.wood, 0.7));
  box3([0, -0.28, -2.2], 11.2, 0.56, 7.6, 0, th.wood, shade(th.wood, 1.15));
  box3([0, 0.02, -2.2], 10.4, 0.14, 6.7, 0, th.felt, th.felt);
  // felt inlay ring
  poly3([[-4.8, 0.1, 0.75], [4.8, 0.1, 0.75], [4.8, 0.1, -5.15], [-4.8, 0.1, -5.15]],
        shade(th.felt, 1.12), 0.55);
  // boneyard pile (face-down stack) left corner
  const pile = G.state ? G.state.boneyard.length : 14;
  const layers = Math.min(4, Math.ceil(pile / 4));
  for (let i = 0; i < layers; i++)
    tile3([-4.35 + (i % 2) * 0.1, 0.22 + i * 0.13, -4.55], 1.15, 0.6, 0.14,
          [1, 0, 0], [0, 0, -1], 0, 0, { back: true });
  // score coins bowl right corner
  sphere3([4.45, 0.22, -4.6], 0.5, '#c9a227', 0.45);
  sphere3([4.3, 0.38, -4.6], 0.2, '#ffd94d', 0.5);
  sphere3([4.62, 0.38, -4.5], 0.18, '#ffd94d', 0.5);
}

/* Board chain layout: serpentine rows on the table. */
function chainLayout(chain) {
  const out = [];
  const TW = 1.34, TH = 0.72, GAP = 0.07;
  const perRow = 6;
  chain.forEach((c, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const dir = row % 2 === 0 ? 1 : -1;
    const rowCount = Math.min(perRow, chain.length - row * perRow);
    const startX = -(rowCount - 1) * (TW + GAP) / 2;
    const x = dir > 0 ? startX + col * (TW + GAP) : -startX - col * (TW + GAP);
    const z = -0.35 - row * 1.3;
    const dbl = c.tile.a === c.tile.b;
    out.push({ c, x, z, dir, dbl, row });
  });
  return out;
}
function drawChain() {
  if (!G.state) return;
  const items = chainLayout(G.state.chain);
  for (const it of items) {
    const pop = G.anim[it.c.tile.id];
    const lift = pop ? Math.sin(clamp(pop.t, 0, 1) * Math.PI) * 0.55 : 0;
    shadow3([it.x, 0.12, it.z], 0.55, 0.34, 0.3);
    const u = it.dbl ? [0, 0, 1] : [it.dir, 0, 0];
    const v = it.dbl ? [1, 0, 0] : [0, 0, -it.dir];
    const va = it.dir > 0 ? it.c.left : it.c.right;
    const vb = it.dir > 0 ? it.c.right : it.c.left;
    tile3([it.x, 0.2 + lift, it.z], 1.32, 0.7, 0.17, u, v, va, vb, {});
  }
  // glowing end markers when it's the human turn
  if (G.mode === 'match' && G.state.turn === 'human' && G.state.ends && !G.state.over) {
    const pulse = 0.55 + Math.sin(G.time * 5) * 0.25;
    const endsAt = [items[0], items[items.length - 1]];
    endsAt.forEach((it, i) => {
      if (!it) return;
      const dx = (i === 0 ? -1 : 1) * (it.dir > 0 ? 1 : -1) * 0;
      sphere3([it.x + (i === 0 ? -0.85 : 0.85) * (it.row % 2 ? -1 : 1) * (i === 0 ? 1 : 1) + dx,
               0.32 + Math.sin(G.time * 4 + i) * 0.07, it.z],
              0.16, '#57d98d', 1, pulse + 0.3);
    });
  }
}

const SKIN = '#f0bd93', SKIN_D = '#d69c72';
function drawHand(side, cx, cy, cz, grip) {
  // side: -1 left, +1 right. Palm + 4 fingers curling up + thumb + forearm/sleeve.
  const s = side;
  capsule3([cx + s * 1.7, cy - 2.3, cz + 0.5], [cx + s * 0.55, cy - 0.75, cz + 0.25], 0.42, '#3d5291');
  capsule3([cx + s * 0.62, cy - 0.95, cz + 0.28], [cx + s * 0.3, cy - 0.45, cz + 0.2], 0.44, SKIN_D);
  sphere3([cx, cy - 0.28, cz + 0.12], 0.78, SKIN, 0.82);
  sphere3([cx - s * 0.34, cy - 0.5, cz + 0.34], 0.5, SKIN, 0.8);
  const fingerLen = [0.58, 0.7, 0.66, 0.5];
  for (let i = 0; i < 4; i++) {
    const fx = cx + s * (0.52 - i * 0.34) * (s > 0 ? 1 : 1);
    const bx = cx + (i - 1.5) * 0.36;
    const bend = grip * 0.55;
    const knuckle = [bx, cy + 0.28 + fingerLen[i] * 0.42, cz + 0.22];
    const tip = [bx + s * 0.05, cy + 0.28 + fingerLen[i] * (0.42 + 0.5 * (1 - bend * 0.4)), cz + 0.22 - bend * 0.5];
    capsule3([bx, cy + 0.05, cz + 0.22], knuckle, 0.19, SKIN);
    capsule3(knuckle, tip, 0.17, SKIN);
    sphere3(tip, 0.175, SKIN, 1);
    sphere3([tip[0], tip[1] - 0.03, tip[2] + 0.1], 0.085, '#f3d9c8', 0.75);
  }
  // thumb on the inner side, pressing the tiles
  const tb = [cx - s * 0.68, cy - 0.35, cz + 0.42];
  const tm = [cx - s * 0.95, cy + 0.25, cz + 0.55];
  const tt = [cx - s * 0.82, cy + 0.85, cz + 0.42];
  capsule3(tb, tm, 0.19, SKIN);
  capsule3(tm, tt, 0.165, SKIN);
  sphere3(tt, 0.16, SKIN, 1);
}

function handTilePositions(count) {
  const spacing = count <= 7 ? 0.99 : Math.max(0.68, 6.9 / count);
  const total = (count - 1) * spacing;
  const shake = G.handShake > 0 ? Math.sin(G.time * 60) * 0.05 * G.handShake : 0;
  return Array.from({ length: count }, (_, i) => ({
    x: -total / 2 + i * spacing + shake,
    y: -2.12 + Math.abs(i - (count - 1) / 2) * -0.035,
    z: 3.55 + Math.abs(i - (count - 1) / 2) * 0.09,
  }));
}
let handHit = [];   // {tile, x, y, r} screen-space, rebuilt every frame
function drawPlayerHand() {
  const hand = G.state ? G.state.human : G.demoHand;
  if (!hand) return;
  const pos = handTilePositions(hand.length);
  const legal = (G.mode === 'match' && G.state.turn === 'human' && !G.state.over)
    ? new Set(L.legalMoves(G.state, 'human').map(m => m.tile.id)) : new Set();
  handHit = [];
  const u = [0, 0.965, -0.26], v = [-1, 0, 0]; // halves top/bottom
  hand.forEach((tile, i) => {
    const p = pos[i];
    const sel = G.selected === tile.id;
    const lift = sel ? 0.42 : legal.has(tile.id) ? 0.1 + Math.sin(G.time * 4 + i) * 0.03 : 0;
    shadow3([p.x, -3.86, p.z + 0.4], 0.5, 0.3, 0.35);
    const c = tile3([p.x, p.y + lift, p.z], 1.72, 0.96, 0.16, u, v, tile.a, tile.b,
                    { glow: legal.has(tile.id), selected: sel });
    if (c) handHit.push({ tile, x: c.x, y: c.y, r: 0.62 * c.s });
    // "known by CPU" eye marker on leaked tiles
    if (G.knowledge.knownHumanTiles[tile.id]) {
      const eye = project([p.x + 0.34, p.y + 0.98 + lift, p.z + 0.25]);
      if (eye) push(eye.d - 0.05, () => {
        ctx.beginPath(); ctx.arc(eye.x, eye.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(180,20,20,.92)'; ctx.fill();
        ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('👁', eye.x, eye.y + 0.5);
      });
    }
  });
  const spread = Math.max(2.45, (hand.length - 1) * 0.49 + 0.55);
  drawHand(-1, -spread, -3.28, 3.62, 0.75);
  drawHand(1, spread, -3.28, 3.62, 0.75);
}

function drawRival() {
  const th = theme();
  const bob = Math.sin(G.time * 1.6) * 0.05;
  const mood = G.rivalMood;
  // body (hooded rival) + head + cap
  sphere3([0, 0.75 + bob, -6.9], 1.45, '#2b3350', 1.05);
  sphere3([0, 2.35 + bob, -6.8], 0.95, '#e8b08a', 1.02);
  sphere3([0, 2.88 + bob, -6.85], 0.98, '#1d2745', 0.62);          // cap dome
  box3([0, 2.72 + bob, -6.0], 1.3, 0.1, 0.75, 0, '#1d2745');      // cap brim
  sphere3([0, 3.42 + bob, -6.85], 0.19, th.accent, 1);              // cap button
  // eyes: look toward the player's hand / sideways when thinking
  const lookX = mood === 'think' ? Math.sin(G.time * 2.2) * 0.1 : 0;
  const eyeY = 2.44 + bob, eyeZ = -5.95;
  for (const s of [-1, 1]) {
    sphere3([s * 0.3, eyeY, eyeZ], 0.14, '#ffffff', 1.15);
    sphere3([s * 0.3 + lookX, eyeY - 0.02, eyeZ + 0.1], 0.065, '#14141c', 1);
  }
  // brows + mouth by mood
  const browY = mood === 'happy' ? 2.78 : mood === 'shocked' ? 2.84 : 2.74;
  for (const s of [-1, 1])
    capsule3([s * 0.16, browY + bob + (mood === 'think' ? s * 0.05 : 0), eyeZ + 0.05],
             [s * 0.46, browY + bob, eyeZ + 0.02], 0.045, '#3a2a1c');
  const mouthY = 1.98 + bob;
  if (mood === 'happy') {
    capsule3([-0.3, mouthY + 0.08, -5.92], [0, mouthY - 0.12, -5.88], 0.055, '#7a3b2e');
    capsule3([0, mouthY - 0.12, -5.88], [0.3, mouthY + 0.08, -5.92], 0.055, '#7a3b2e');
  } else if (mood === 'sad' || mood === 'shocked') {
    sphere3([0, mouthY, -5.9], mood === 'shocked' ? 0.15 : 0.11, '#7a3b2e', 1.25);
  } else {
    capsule3([-0.24, mouthY, -5.92], [0.24, mouthY, -5.92], 0.05, '#7a3b2e');
  }
  // arms + hands holding tile backs
  const cpuCount = G.state ? G.state.cpu.length : 7;
  const spread = Math.max(1.7, (cpuCount - 1) * 0.42 + 0.6);
  for (const s of [-1, 1]) {
    capsule3([s * 1.05, 0.75 + bob, -6.7], [s * spread, 0.55, -5.75], 0.34, '#2b3350');
    sphere3([s * spread, 0.52, -5.62], 0.42, SKIN, 0.85);
    for (let i = 0; i < 3; i++)
      capsule3([s * spread + (i - 1) * 0.2, 0.62, -5.5],
               [s * spread + (i - 1) * 0.22, 0.88, -5.66], 0.1, SKIN);
  }
  const spacing = cpuCount <= 7 ? 0.84 : Math.max(0.55, 5.9 / cpuCount);
  const total = (cpuCount - 1) * spacing;
  for (let i = 0; i < cpuCount; i++) {
    const x = -total / 2 + i * spacing;
    tile3([x, 1.02 + Math.abs(i - (cpuCount - 1) / 2) * -0.02, -5.72],
          0.78, 1.35, 0.14, [1, 0, 0], [0, 0.97, 0.24], 0, 0, { back: true });
  }
  // nameplate
  const np = project([0, 3.95 + bob, -6.8]);
  if (np) push(np.d, () => {
    ctx.font = `900 ${Math.max(13, 0.34 * np.s)}px system-ui`;
    ctx.textAlign = 'center';
    const w = ctx.measureText('🤖 ' + T().rivalName).width + 26;
    ctx.beginPath();
    ctx.roundRect(np.x - w / 2, np.y - 15, w, 30, 15);
    ctx.fillStyle = 'rgba(12,14,26,.8)'; ctx.fill();
    ctx.strokeStyle = theme().accent; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
    ctx.fillText('🤖 ' + T().rivalName, np.x, np.y + 1);
  });
}

const STAIR = { x: 4.28, z0: 3.1, z1: -4.7, y0: -3.9, y1: 0.15, steps: 13 };
function stairPoint(t) {
  return [STAIR.x, lerp(STAIR.y0, STAIR.y1, t), lerp(STAIR.z0, STAIR.z1, t)];
}
function drawStairs() {
  const th = theme();
  for (let i = 0; i < STAIR.steps; i++) {
    const t = i / (STAIR.steps - 1);
    const p = stairPoint(t);
    box3([p[0], p[1] + 0.09, p[2]], 1.35, 0.18, 0.72, 0,
         i % 2 ? th.wood : shade(th.wood, 1.12), shade(th.wood, 1.25));
    box3([p[0] + 0.68, (p[1] - 3.9) / 2 - 0.0, p[2]], 0.14, Math.max(0.2, p[1] + 3.9), 0.5, 0,
         shade(th.wood, 0.6));
  }
  // handrail
  const a = stairPoint(0), b = stairPoint(1);
  capsule3([a[0] - 0.72, a[1] + 1.05, a[2]], [b[0] - 0.72, b[1] + 1.05, b[2]], 0.06, '#c9a227');
  for (let i = 0; i < STAIR.steps; i += 3) {
    const p = stairPoint(i / (STAIR.steps - 1));
    capsule3([p[0] - 0.72, p[1] + 0.15, p[2]], [p[0] - 0.72, p[1] + 1.05, p[2]], 0.045, '#a8841f');
  }
  sphere3([a[0] - 0.72, a[1] + 1.12, a[2]], 0.11, '#ffd94d', 1);
  sphere3([b[0] - 0.72, b[1] + 1.12, b[2]], 0.11, '#ffd94d', 1);
}

/* ---------------- the snitches ------------------------------------------ */
/* Stick figure, all black (or red), white eyes + mouth only.
   Expressions: sly, laugh, squint, side, wide, surprise, pleased, curious,
   fear, despair, open, closed, celebrate, pain, defeated. */
function drawSpy(sp) {
  const col = sp.red ? '#c0392b' : '#17171f';
  const colHi = sp.red ? '#e74c3c' : '#2c2c3a';
  const [x, y, z] = sp.pos;
  const h = sp.scale || 1;
  const crouch = sp.crouch || 0;
  const fall = sp.fall || 0;              // 0 upright -> 1 flat on back
  const bounce = Math.abs(Math.sin(sp.gait)) * 0.07 * (sp.moving ? 1 : 0.25);
  const baseY = y + bounce * h;
  const hipY = baseY + (0.52 - crouch * 0.16) * h * (1 - fall * 0.75);
  const shoulderY = baseY + (0.88 - crouch * 0.24) * h * (1 - fall * 0.8);
  const headY = baseY + (1.13 - crouch * 0.26) * h * (1 - fall * 0.82);
  const lean = (sp.lean || 0) + crouch * 0.22;
  const hx = x + Math.sin(lean) * 0.3 * h + fall * 0.55 * h;
  const sx = x + Math.sin(lean) * 0.16 * h + fall * 0.3 * h;
  shadow3([x, sp.groundY + 0.02, z], 0.34 * h, 0.24 * h, 0.35 * (1 - fall * 0.4));
  // legs: two segments, tiptoe gait
  for (const s of [-1, 1]) {
    const ph = sp.gait + (s > 0 ? Math.PI : 0);
    const swing = sp.moving ? Math.sin(ph) * 0.3 : s * 0.1;
    const lift = sp.moving ? Math.max(0, Math.cos(ph)) * 0.16 : 0;
    const foot = [x + swing * h * sp.dirX + s * 0.1 * h,
                  baseY + lift * h + fall * 0.05,
                  z + swing * h * sp.dirZ];
    const knee = [(x + foot[0]) / 2 + s * 0.05, (hipY + foot[1]) / 2 + 0.05, (z + foot[2]) / 2];
    capsule3([x + s * 0.07 * h, hipY, z], knee, 0.055 * h, col);
    capsule3(knee, foot, 0.05 * h, col);
    sphere3(foot, 0.075 * h, colHi, 0.7);
  }
  // torso
  capsule3([x, hipY, z], [sx, shoulderY, z], 0.085 * h, col);
  // arms by pose
  const rub = sp.pose === 'rub' ? Math.sin(G.time * 18) * 0.09 : 0;
  const celebrate = sp.pose === 'celebrate' ? Math.sin(G.time * 10) * 0.14 : 0;
  for (const s of [-1, 1]) {
    const ph = sp.gait + (s > 0 ? 0 : Math.PI);
    let hand;
    if (sp.pose === 'rub')
      hand = [sx + s * (0.1 + rub), shoulderY - 0.28 * h, z + 0.3 * h];
    else if (sp.pose === 'celebrate')
      hand = [sx + s * (0.34 + celebrate), shoulderY + 0.42 * h, z + 0.1 * h];
    else if (sp.pose === 'peek')
      hand = [sx + s * 0.3 * h, shoulderY - 0.34 * h, z + 0.34 * h];
    else if (sp.pose === 'climb')
      hand = [sx + s * 0.3 * h, shoulderY + (s > 0 ? 0.3 : -0.05) * h, z + 0.22 * h];
    else if (fall > 0.4)
      hand = [sx + s * 0.42 * h, baseY + 0.12 * h, z + 0.15 * h];
    else
      hand = [sx + (sp.moving ? Math.sin(ph) * 0.26 * sp.dirX : s * 0.3) * h,
              shoulderY - 0.4 * h, z + (sp.moving ? Math.sin(ph) * 0.26 * sp.dirZ : 0.06) * h];
    const elbow = [(sx + hand[0]) / 2 + s * 0.13 * h, (shoulderY + hand[1]) / 2 - 0.04, (z + hand[2]) / 2];
    capsule3([sx + s * 0.05 * h, shoulderY, z], elbow, 0.05 * h, col);
    capsule3(elbow, hand, 0.045 * h, col);
    sphere3(hand, 0.07 * h, colHi, 1);
  }
  // head
  sphere3([hx, headY, z], 0.27 * h, col, 1.05);
  // face (white eyes + mouth), drawn in screen space on the head
  const hp = project([hx, headY, z + 0.2 * h]);
  if (!hp) return;
  const expr = sp.expr || 'sly';
  const look = sp.look || 0;   // -1..1
  push(hp.d - 0.05, () => {
    const r = 0.27 * h * hp.s;
    const ex = r * 0.36, ey = -r * 0.12;
    const eyeW = r * 0.30, eyeH = {
      sly: 0.34, squint: 0.2, side: 0.5, laugh: 0.16, closed: 0.08, celebrate: 0.2,
      wide: 0.85, surprise: 0.95, fear: 0.9, despair: 0.7, pain: 0.25,
      defeated: 0.1, pleased: 0.3, curious: 0.65, open: 0.7,
    }[expr] ?? 0.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(hp.x + s * ex + look * r * 0.14, hp.y + ey, eyeW, Math.max(1.6, eyeW * eyeH * 1.5), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      if (eyeH > 0.3) {
        ctx.beginPath();
        ctx.arc(hp.x + s * ex + look * r * 0.3, hp.y + ey + r * 0.02, eyeW * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#14141c'; ctx.fill();
      }
    }
    // mouth
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff';
    ctx.lineWidth = Math.max(2, r * 0.11); ctx.lineCap = 'round';
    const my = hp.y + r * 0.42, mw = r * 0.42;
    ctx.beginPath();
    if (expr === 'sly' || expr === 'pleased' || expr === 'side') {
      ctx.arc(hp.x + r * 0.08, my - r * 0.16, mw, 0.15 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
    } else if (expr === 'laugh' || expr === 'celebrate') {
      ctx.ellipse(hp.x, my, mw * 0.95, r * 0.34, 0, 0, Math.PI);
      ctx.fill();
    } else if (expr === 'surprise' || expr === 'open' || expr === 'fear') {
      ctx.ellipse(hp.x, my + r * 0.05, r * 0.2, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expr === 'despair' || expr === 'pain' || expr === 'defeated') {
      ctx.arc(hp.x, my + r * 0.3, mw * 0.85, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (expr === 'curious') {
      ctx.arc(hp.x + r * 0.18, my, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.arc(hp.x, my - r * 0.1, mw * 0.8, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
    // hp hearts
    if (sp.hp < 3 && !sp.eliminated) {
      ctx.font = `${Math.max(11, r * 0.55)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💔'.repeat(3 - sp.hp), hp.x, hp.y - r * 1.35);
    }
  });
  sp.screen = { x: hp.x, y: hp.y, r: 0.55 * h * hp.s };
  if (sp.pose === 'peek' || sp.flashT > 0) {
    const camP = project([hx, headY - 0.34 * h, z + 0.42 * h]);
    if (camP) push(camP.d - 0.06, () => {
      const cw = 0.34 * h * camP.s, chh = cw * 0.72;
      ctx.beginPath(); ctx.roundRect(camP.x - cw / 2, camP.y - chh / 2, cw, chh, 5);
      ctx.fillStyle = '#22263f'; ctx.fill();
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(camP.x, camP.y, cw * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#8fc7ff'; ctx.fill();
      ctx.beginPath(); ctx.arc(camP.x - cw * 0.05, camP.y - chh * 0.06, cw * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath(); ctx.arc(camP.x + cw * 0.36, camP.y - chh * 0.32, 3, 0, Math.PI * 2); ctx.fill();
      if (sp.flashT > 0) {
        const a = clamp(sp.flashT / 0.28, 0, 1);
        const fg = ctx.createRadialGradient(camP.x, camP.y, 2, camP.x, camP.y, 130);
        fg.addColorStop(0, `rgba(255,255,240,${0.95 * a})`);
        fg.addColorStop(0.35, `rgba(255,246,200,${0.55 * a})`);
        fg.addColorStop(1, 'rgba(255,246,200,0)');
        ctx.beginPath(); ctx.arc(camP.x, camP.y, 130, 0, Math.PI * 2);
        ctx.fillStyle = fg; ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          const ang = i * Math.PI / 4 + 0.4;
          ctx.beginPath();
          ctx.moveTo(camP.x + Math.cos(ang) * 18, camP.y + Math.sin(ang) * 18);
          ctx.lineTo(camP.x + Math.cos(ang) * (44 + a * 30), camP.y + Math.sin(ang) * (44 + a * 30));
          ctx.stroke();
        }
      }
    });
  }
}

/* thought bubbles (HTML, projected) */
const bubbleEls = [];
function updateBubbles() {
  const host = $('bubbles');
  const active = G.spies.filter(s => s.bubble && s.bubbleT > 0 && s.screen);
  while (bubbleEls.length < active.length) {
    const el = document.createElement('div');
    el.className = 'bubble';
    el.innerHTML = '<span></span><i class="dots"></i>';
    host.appendChild(el); bubbleEls.push(el);
  }
  bubbleEls.forEach((el, i) => {
    const sp = active[i];
    if (!sp) { el.style.opacity = 0; return; }
    el.querySelector('span').textContent = sp.bubble;
    el.style.left = clamp(sp.screen.x, 80, W - 80) + 'px';
    el.style.top = (sp.screen.y - sp.screen.r - 26) + 'px';
    el.style.opacity = sp.bubbleT < 0.3 ? sp.bubbleT / 0.3 : 1;
  });
}

/* ---------------- bow, arrows, particles -------------------------------- */
function drawBow() {
  if (G.mode !== 'match' || G.paused) return;
  const bx = W * 0.20, by = H * 0.88;
  const ang = Math.atan2(G.aim.y - by, G.aim.x - bx);
  const pull = G.bowPull || 0;
  ctx.save();
  ctx.translate(bx, by); ctx.rotate(ang);
  // limbs
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(52, -58, 40, 0);
  ctx.quadraticCurveTo(52, 58, 0, 118);
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.strokeStyle = '#7a4a26'; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#a8733a';
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(52, -58, 40, 0);
  ctx.quadraticCurveTo(52, 58, 0, 118);
  ctx.stroke();
  // string pulled back
  const px = -pull * 34;
  ctx.beginPath();
  ctx.moveTo(0, -118); ctx.lineTo(px, 0); ctx.lineTo(0, 118);
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
  // nocked arrow
  ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(96, 0);
  ctx.lineWidth = 5; ctx.strokeStyle = '#d9b380'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(96, 0); ctx.lineTo(78, -8); ctx.lineTo(78, 8); ctx.closePath();
  ctx.fillStyle = '#e8ecf4'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 4, 0); ctx.lineTo(px - 14, -11); ctx.lineTo(px + 12, 0); ctx.lineTo(px - 14, 11);
  ctx.closePath(); ctx.fillStyle = '#e74c3c'; ctx.fill();
  // gripping hand
  const hg = ctx.createRadialGradient(28, -8, 4, 38, 0, 30);
  hg.addColorStop(0, '#f2c49b'); hg.addColorStop(1, '#c98d63');
  ctx.beginPath(); ctx.ellipse(38, 0, 20, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = hg; ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(48, -16 + i * 10.5, 13, 6.5, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#e8b08a' : '#eeb98f'; ctx.fill();
  }
  ctx.restore();
}
function drawArrows() {
  for (const a of G.arrows) {
    const t = clamp(a.t, 0, 1);
    const x = lerp(a.x0, a.x1, t), y = lerp(a.y0, a.y1, t) - Math.sin(t * Math.PI) * 14;
    const ang = Math.atan2(a.y1 - a.y0, a.x1 - a.x0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.globalAlpha = a.fade == null ? 1 : a.fade;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(20, 0);
    ctx.lineWidth = 4.5; ctx.strokeStyle = '#d9b380'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath();
    ctx.fillStyle = '#e8ecf4'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-46, -10); ctx.lineTo(-24, 0); ctx.lineTo(-46, 10);
    ctx.closePath(); ctx.fillStyle = '#e74c3c'; ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function burst(x, y, color, n) {
  for (let i = 0; i < (n || 14); i++)
    G.particles.push({
      x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220 - 40,
      life: 0.7 + Math.random() * 0.5, color, r: 2 + Math.random() * 3.5,
    });
}
function drawParticles(dt) {
  G.particles = G.particles.filter(p => (p.life -= dt) > 0);
  for (const p of G.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function render(dt) {
  CB = camBasis();
  drawRoom();
  drawTable();
  drawStairs();
  drawRival();
  drawChain();
  for (const sp of G.spies) drawSpy(sp);
  drawPlayerHand();
  flushQueue();
  drawArrows();
  drawParticles(dt);
  drawBow();
  updateBubbles();
}

/* ---------------- UI helpers -------------------------------------------- */
let toastTimer = null;
function toast(msg, ms) {
  const el = $('toast');
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms || 2400);
}
function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function refreshTexts() {
  const t = T();
  $('tagline').textContent = t.tagline;
  $('playBtn').textContent = t.play;
  $('chaptersBtn').textContent = t.chapters;
  $('howBtn').textContent = t.how;
  $('recordsBtn').textContent = t.records;
  $('settingsBtn').textContent = t.settings;
  $('fireLabel').textContent = t.shoot;
  $('chaptersTitle').textContent = '🕵️ ' + t.chapters.replace('🕵️ ', '');
  document.querySelectorAll('[data-back]').forEach(b => b.textContent = t.back);
  $('flagUS').classList.toggle('on', lang === 'en');
  $('flagBR').classList.toggle('on', lang === 'pt');
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  refreshHUD();
}
function refreshHUD() {
  const t = T();
  if (!G.state) return;
  $('hudChapter').textContent = `${lang === 'en' ? 'Ch.' : 'Cap.'} ${G.chapter} · ${t.chNames[G.chapter - 1]}`;
  $('hudScore').textContent = `${t.score} ${G.defenseScore}`;
  const known = Object.keys(G.knowledge.knownHumanTiles).length;
  const shield = $('hudShield');
  shield.textContent = `${t.shield} ${known}/${G.state.human.length}`;
  shield.classList.toggle('warn', known > 0);
  $('hudBoneyard').textContent = `🂠 ${t.boneyard} ${G.state.boneyard.length}`;
  const banner = $('turnBanner');
  if (G.mode === 'match' && !G.state.over) {
    banner.classList.remove('hidden');
    const human = G.state.turn === 'human';
    banner.textContent = human ? t.yourTurn : t.cpuTurn;
    banner.classList.toggle('cpu', !human);
  } else banner.classList.add('hidden');
  refreshActions();
}
function refreshActions() {
  const bar = $('actionBar');
  bar.innerHTML = '';
  if (G.mode !== 'match' || !G.state || G.state.over || G.paused) {
    bar.classList.add('hidden'); return;
  }
  const t = T();
  const add = (label, cls, fn) => {
    const b = document.createElement('button');
    b.className = 'actBtn ' + cls; b.textContent = label; b.onclick = fn;
    bar.appendChild(b);
  };
  if (G.pendingSideTile) {
    add(t.leftEnd, 'end', () => humanPlay(G.pendingSideTile, 'left'));
    add(t.rightEnd, 'end', () => humanPlay(G.pendingSideTile, 'right'));
  } else if (G.state.turn === 'human' && !L.canPlay(G.state, 'human')) {
    if (G.state.boneyard.length) add(t.draw, 'draw', humanDraw);
    else add(t.pass, 'pass', humanPass);
  }
  bar.classList.toggle('hidden', !bar.children.length);
}

/* ---------------- match flow -------------------------------------------- */
function startChapter(n) {
  G.chapter = n;
  G.mode = 'match';
  G.paused = false;
  G.state = L.deal((Math.random() * 1e9) | 0, save.settings.opening);
  G.knowledge = L.makeKnowledge();
  G.spies = []; G.arrows = []; G.particles = [];
  G.selected = null; G.pendingSideTile = null;
  G.defenseScore = 0; G.eliminated = 0; G.leaked = 0; G.deliveries = 0;
  G.spawnTimer = 2.2;
  G.anim = {};
  G.rivalMood = 'idle';
  hide('menu'); hide('chapters'); hide('panelScreen');
  show('hud'); show('fireBtn'); show('crosshair');
  refreshHUD();
  toast(G.state.turn === 'human' ? T().youStart : T().cpuStarts, 2200);
  if (G.state.turn === 'cpu') G.cpuAt = G.time + 1.4;
  startMusic();
}
function endMatch() {
  const s = G.state, t = T();
  G.mode = 'over';
  hide('fireBtn'); hide('crosshair'); hide('actionBar'); hide('turnBanner');
  const won = s.winner === 'human';
  const tied = s.winner === 'draw';
  G.rivalMood = won ? 'sad' : tied ? 'shocked' : 'happy';
  if (won) SFX.win(); else if (!tied) SFX.lose();
  if (won) for (let i = 0; i < 5; i++)
    setTimeout(() => burst(W * (0.2 + Math.random() * 0.6), H * (0.25 + Math.random() * 0.3),
                           ['#ffd94d', '#57d98d', '#ff9ecb', '#8fc7ff'][i % 4], 26), i * 180);
  const dominoPts = won ? s.points * 10 : tied ? 25 : 0;
  const noLeak = G.leaked === 0;
  const stars = won ? 1 + (noLeak ? 1 : 0) + (G.eliminated >= 2 ? 1 : 0) : 0;
  if (!G.noSave) {
    save.matches++;
    if (won) {
      save.wins++;
      save.unlocked = Math.max(save.unlocked, Math.min(10, G.chapter + 1));
      save.stars[G.chapter] = Math.max(save.stars[G.chapter] || 0, stars);
    }
    save.best = Math.max(save.best, G.defenseScore);
    save.totalDown += G.eliminated;
    save.history.unshift({
      ch: G.chapter, result: won ? 'won' : tied ? 'tied' : 'lost',
      score: G.defenseScore + dominoPts, date: new Date().toISOString().slice(0, 10),
    });
    save.history = save.history.slice(0, 12);
    persist();
  }
  const reason = s.reason === 'domino'
    ? (won ? t.dominoWin : t.dominoLose)
    : (won ? t.blockedWin : tied ? t.blockedTie : t.blockedLose);
  setTimeout(() => {
    showPanel(
      won ? t.victory : tied ? t.drawGame : t.defeat,
      `<p class="center">${reason}</p>
       <div class="starsBig center">${[1, 2, 3].map(i =>
         `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
       <p class="scoreLine center">🎲 ${t.dominoPoints}: <span class="gold">${dominoPts}</span></p>
       <p class="scoreLine center">🏹 ${t.defensePoints}: <span class="gold">${G.defenseScore}</span></p>
       <p class="center">🎯 ${t.snitchesDown}: <b>${G.eliminated}</b> ·
          👁 ${t.secretsTold}: <b>${G.leaked}</b></p>
       <p class="scoreLine center">${t.total}: <span class="gold">${dominoPts + G.defenseScore}</span></p>`,
      [
        ...(won && G.chapter < 10 ? [{ label: t.next, cls: 'play', fn: () => startChapter(G.chapter + 1) }] : []),
        { label: t.retry, cls: 'green', fn: () => startChapter(G.chapter) },
        { label: t.menu, cls: 'soft', fn: goMenu },
      ]);
  }, 1300);
  refreshHUD();
}
function afterPlay(who, tile) {
  G.anim[tile.id] = { t: 0 };
  SFX.clack();
  if (who === 'human') {
    L.knowledgeForget(G.knowledge, tile.id);
    G.selected = null; G.pendingSideTile = null;
    // a new snitch may answer every play
    if (G.spies.filter(s => !s.eliminated).length < L.CHAPTERS[G.chapter - 1].spies)
      G.spawnTimer = Math.min(G.spawnTimer, 1.6);
  }
  refreshHUD();
  if (G.state.over) { endMatch(); return; }
  if (G.state.turn === 'cpu') G.cpuAt = G.time + 1.0;
}
function humanPlay(tileId, side) {
  const tile = G.state.human.find(t => t.id === tileId);
  const r = L.play(G.state, 'human', tileId, side);
  if (!r.ok) { toast(T().noMatch); G.handShake = 1; return; }
  afterPlay('human', tile);
}
function humanDraw() {
  const r = L.drawTile(G.state, 'human');
  if (r.ok) { SFX.draw(); refreshHUD(); }
}
function humanPass() {
  const r = L.pass(G.state, 'human');
  if (!r.ok) return;
  toast(T().youPass, 1500);
  refreshHUD();
  if (G.state.over) endMatch();
  else G.cpuAt = G.time + 1.0;
}
function cpuStep() {
  if (G.mode !== 'match' || G.state.over || G.state.turn !== 'cpu') return;
  G.rivalMood = 'think'; G.rivalMoodT = 0.8;
  const move = L.cpuChoose(G.state, G.knowledge, save.settings.difficulty, Math.random);
  if (move) {
    const tile = move.tile;
    const r = L.play(G.state, 'cpu', tile.id, move.side);
    if (r.ok) {
      G.rivalMood = G.state.over && G.state.winner === 'cpu' ? 'happy' : 'idle';
      afterPlay('cpu', tile);
      return;
    }
  }
  if (G.state.boneyard.length) {
    L.drawTile(G.state, 'cpu');
    SFX.draw(); toast(T().cpuDraws, 1300); refreshHUD();
    G.cpuAt = G.time + 0.85;
  } else {
    L.pass(G.state, 'cpu');
    toast(T().cpuPasses, 1500); refreshHUD();
    if (G.state.over) endMatch();
  }
}

/* ---------------- spies -------------------------------------------------- */
let spySeq = 0;
let lastSpawnSide = 1;
function spawnSpy(force) {
  const ch = L.CHAPTERS[G.chapter - 1];
  const red = force && force.red != null ? force.red : Math.random() < ch.red;
  lastSpawnSide = -lastSpawnSide; // alternate: one from each side of the hands
  const fromLeft = lastSpawnSide < 0;
  const sp = {
    id: ++spySeq, red,
    pos: force && force.pos ? force.pos.slice()
      : [fromLeft ? -6.4 : 6.6, -3.9, 4.6],
    groundY: -3.9,
    phase: force && force.phase ? force.phase : 'enter',
    hp: 3, speedFactor: 1, eliminated: false,
    brain: L.makeSpyBrain(),
    expr: 'sly', pose: 'walk', crouch: 0, lean: 0.12, look: 0,
    gait: Math.random() * 6, moving: true, dirX: fromLeft ? 1 : -1, dirZ: 0,
    bubble: null, bubbleT: 0, waitT: 0, inspectIdx: 0, inspectList: [],
    dodgeCd: 0, hopT: 0, fall: 0, fade: 1, flashT: 0, photos: 0, scale: red ? 1.08 : 1.16,
    speed: 1.55 * ch.speed * (red ? 1.38 : 1) *
           (save.settings.difficulty === 'easy' ? 0.82 :
            save.settings.difficulty === 'hard' ? 1.16 : 1),
    trickT: 1 + Math.random() * 2,
  };
  G.spies.push(sp);
  say(sp, pick(T().bubbles.come), 2.2);
  if (G.mode === 'match') {
    toast(red ? T().redComing : T().spyComing, 1700);
    SFX.laugh();
  }
  return sp;
}
function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
function say(sp, text, dur) { sp.bubble = text; sp.bubbleT = dur || 2; }
function moveToward(sp, target, dt, speedMul) {
  const dx = target[0] - sp.pos[0], dy = target[1] - sp.pos[1], dz = target[2] - sp.pos[2];
  const d = Math.hypot(dx, dz);
  const step = sp.speed * sp.speedFactor * (speedMul || 1) * dt;
  sp.moving = d > 0.05;
  if (d > 0.01) { sp.dirX = dx / d; sp.dirZ = dz / d; }
  if (d <= step) {
    sp.pos[0] = target[0]; sp.pos[2] = target[2];
    sp.pos[1] = lerp(sp.pos[1], target[1], clamp(dt * 7, 0, 1));
    return Math.abs(sp.pos[1] - target[1]) < 0.08;
  }
  sp.pos[0] += (dx / d) * step;
  sp.pos[2] += (dz / d) * step;
  sp.pos[1] = lerp(sp.pos[1], target[1], clamp(dt * 5, 0, 1));
  sp.gait += dt * (7 + sp.speed * 3);
  if (Math.random() < dt * 2.2) SFX.step();
  return false;
}
function beginInspect(sp) {
  const hand = G.state.human;
  const count = Math.min(hand.length,
    2 + Math.floor(G.chapter / 3) + (sp.red ? 1 : 0));
  const idx = hand.map((_, i) => i);
  // peek from one side to the other, like reading the fan
  sp.inspectList = (Math.random() < 0.5 ? idx : idx.reverse()).slice(0, count);
  sp.inspectIdx = 0;
  sp.phase = 'inspect';
  sp.waitT = 0;
}
function updateSpy(sp, dt) {
  if (sp.bubbleT > 0) sp.bubbleT -= dt;
  if (sp.flashT > 0) sp.flashT -= dt;
  if (sp.dodgeCd > 0) sp.dodgeCd -= dt;
  const ch = L.CHAPTERS[G.chapter - 1];
  const tricks = ch.tricks;
  // hop (jumpers)
  if (sp.hopT > 0) {
    sp.hopT -= dt;
    sp.pos[1] = sp.groundY + Math.sin(clamp(1 - sp.hopT / 0.45, 0, 1) * Math.PI) * 0.55;
  }
  // dodge the aim (red / dodger chapters)
  if ((sp.red || tricks.includes('dodge')) && sp.screen && sp.dodgeCd <= 0 &&
      !sp.eliminated && G.mode === 'match' &&
      dist2(sp.screen.x, sp.screen.y, G.aim.x, G.aim.y) < 95 ** 2 &&
      ['enter', 'toStairs', 'stairs'].includes(sp.phase)) {
    sp.pos[0] += (Math.random() < 0.5 ? -1 : 1) * 0.85;
    sp.expr = 'wide'; sp.dodgeCd = 1.6; sp.hopT = 0.45;
    say(sp, pick(T().bubbles.hurt), 1.1);
  }
  switch (sp.phase) {
    case 'demo': {
      const t = G.time * 0.22 + sp.id * 2.4;
      const target = [Math.sin(t) * 4.6, -3.9, 4.7 + Math.cos(t * 1.3) * 0.5];
      moveToward(sp, target, dt, 0.8);
      sp.expr = Math.sin(G.time * 0.7 + sp.id) > 0.4 ? 'laugh' : 'sly';
      sp.pose = Math.sin(G.time * 0.5 + sp.id) > 0.6 ? 'rub' : 'walk';
      sp.crouch = 0.25;
      break;
    }
    case 'enter': {
      sp.crouch = lerp(sp.crouch, 0.45, dt * 3);
      sp.pose = 'walk'; sp.expr = sp.hp === 1 ? 'despair' : 'sly';
      sp.look = Math.sin(G.time * 2 + sp.id) * 0.8;
      // tricks: hide / fake distraction / jump
      sp.trickT -= dt;
      if (sp.trickT <= 0) {
        sp.trickT = 1.6 + Math.random() * 2.4;
        if (tricks.includes('hide') && Math.random() < 0.4) { sp.phase = 'hide'; sp.waitT = 0.9; }
        else if (tricks.includes('fake') && Math.random() < 0.4) { sp.phase = 'fake'; sp.waitT = 0.8; }
        else if (tricks.includes('jump')) sp.hopT = 0.45;
      }
      const hand = handTilePositions(G.state.human.length);
      const edge = hand[sp.id % 2 ? 0 : hand.length - 1];
      if (moveToward(sp, [edge.x + (sp.id % 2 ? -0.8 : 0.8), -3.9, 4.55], dt))
        sp.phase = 'climbHand';
      break;
    }
    case 'hide':
      sp.crouch = lerp(sp.crouch, 0.95, dt * 6);
      sp.expr = 'squint'; sp.moving = false;
      if ((sp.waitT -= dt) <= 0) sp.phase = 'enter';
      break;
    case 'fake':
      sp.crouch = lerp(sp.crouch, 0.05, dt * 6);
      sp.expr = 'side'; sp.look = Math.sin(G.time * 6) > 0 ? 1 : -1; sp.moving = false;
      if ((sp.waitT -= dt) <= 0) sp.phase = 'enter';
      break;
    case 'climbHand': {
      sp.pose = 'climb'; sp.crouch = 0.2;
      const hand = handTilePositions(G.state.human.length);
      const edge = hand[sp.id % 2 ? 0 : hand.length - 1];
      sp.groundY = -3.18;
      if (moveToward(sp, [edge.x, -3.18, 4.28], dt, 0.75)) beginInspect(sp);
      break;
    }
    case 'inspect': {
      sp.pose = 'peek'; sp.crouch = lerp(sp.crouch, 0.55, dt * 4);
      sp.lean = 0.4;
      const hand = G.state.human;
      if (sp.inspectIdx >= sp.inspectList.length || !hand.length) {
        sp.phase = 'toStairs'; sp.lean = 0.15;
        say(sp, pick(T().bubbles.run), 2.2);
        SFX.laugh();
        break;
      }
      const tileIdx = sp.inspectList[sp.inspectIdx];
      const tile = hand[Math.min(tileIdx, hand.length - 1)];
      const pos = handTilePositions(hand.length)[Math.min(tileIdx, hand.length - 1)];
      if (moveToward(sp, [pos.x, -3.18, 4.28], dt, 1.15)) {
        sp.moving = false;
        sp.expr = 'curious'; sp.look = Math.sin(G.time * 7) * 0.9;
        sp.waitT += dt;
        const need = sp.red ? 0.62 : 0.9;
        if (sp.waitT >= need) {
          sp.waitT = 0;
          if (hand.some(t => t.id === tile.id)) {
            L.spyObserve(sp.brain, tile);
            sp.photos++;
            sp.flashT = 0.28;               // 📸 flash!
            sp.expr = 'pleased'; sp.pose = 'rub';
            say(sp, pick(T().bubbles.photo), 1.9);
            SFX.camera();
            burst(sp.screen ? sp.screen.x : W / 2, sp.screen ? sp.screen.y - 30 : H / 2, '#ffffff', 10);
          }
          sp.inspectIdx++;
        }
      }
      break;
    }
    case 'toStairs': {
      sp.pose = 'walk'; sp.crouch = lerp(sp.crouch, 0.15, dt * 4);
      sp.expr = sp.hp === 1 ? 'despair' : 'laugh';
      const burstMul = tricks.includes('burst') ? 1.35 : 1.18;
      if (moveToward(sp, [STAIR.x - 0.9, -3.9, STAIR.z0 + 0.5], dt, burstMul)) {
        sp.phase = 'stairs'; sp.stairT = 0;
        if (Object.keys(sp.brain.observed).length) SFX.alarm();
      }
      sp.groundY = -3.9;
      break;
    }
    case 'stairs': {
      sp.pose = 'climb'; sp.crouch = 0.1;
      sp.expr = sp.hp === 1 ? 'fear' : 'sly';
      const alt = tricks.includes('stairs-alt') && sp.id % 2 ? -0.38 : 0.1;
      sp.stairT += dt * sp.speed * sp.speedFactor * 0.085 *
                   (tricks.includes('burst') ? 1.3 : 1.12);
      const p = stairPoint(clamp(sp.stairT, 0, 1));
      sp.pos = [p[0] + alt, p[1] + 0.18 + Math.abs(Math.sin(sp.gait)) * 0.05, p[2]];
      sp.groundY = p[1] + 0.18;
      sp.gait += dt * 9; sp.moving = true; sp.dirX = 0; sp.dirZ = -1;
      if (sp.stairT >= 1) sp.phase = 'deliver';
      break;
    }
    case 'deliver': {
      sp.pose = 'walk'; sp.crouch = 0;
      if (moveToward(sp, [1.9, 0.15, -5.15], dt, 1.1)) {
        const fresh = L.spyDeliver(sp.brain, G.knowledge);
        G.deliveries++;
        G.leaked += fresh;
        G.rivalMood = fresh ? 'happy' : 'shocked';
        G.rivalMoodT = 1.6;
        sp.expr = 'celebrate'; sp.pose = 'celebrate';
        say(sp, pick(T().bubbles.run), 2);
        toast(fresh ? T().delivered(fresh) : T().deliveredNone, 2600);
        if (fresh) { SFX.alarm(); SFX.laugh(); }
        else G.defenseScore += 20;
        sp.phase = 'celebrate'; sp.waitT = 1.25;
        refreshHUD();
      }
      break;
    }
    case 'celebrate':
      sp.moving = false;
      sp.pos[1] = sp.groundY + Math.abs(Math.sin(G.time * 9 + sp.id)) * 0.22;
      if ((sp.waitT -= dt) <= 0) sp.phase = 'exit';
      break;
    case 'exit':
      sp.expr = 'laugh'; sp.pose = 'walk';
      if (moveToward(sp, [7.4, 0.15, -6.4], dt, 1.3)) sp.phase = 'gone';
      break;
    case 'falling':
      sp.fall = clamp(sp.fall + dt * 2.4, 0, 1);
      sp.expr = 'defeated'; sp.moving = false;
      sp.waitT -= dt;
      if (sp.waitT <= 0) sp.phase = 'gone';
      break;
  }
}

/* ---------------- shooting ---------------------------------------------- */
function shoot(x, y) {
  if (G.mode !== 'match' || G.paused || G.state.over) return;
  const now = performance.now();
  if (now - G.lastShot < 200) return; // infinite arrows, tiny interval
  G.lastShot = now;
  G.bowPull = 1;
  SFX.bow();
  G.arrows.push({
    x0: W * 0.20 + 60, y0: H * 0.88, x1: x, y1: y, t: 0,
    dur: 0.13, resolved: false,
  });
}
function resolveArrow(a) {
  let best = null, bestD = 1e9;
  for (const sp of G.spies) {
    if (sp.eliminated || !sp.screen || sp.phase === 'gone') continue;
    const d = Math.sqrt(dist2(sp.screen.x, sp.screen.y + sp.screen.r * 0.35, a.x1, a.y1));
    const radius = Math.max(56, sp.screen.r * 1.25);
    if (d < radius && d < bestD) { best = sp; bestD = d; }
  }
  if (!best) {
    burst(a.x1, a.y1, '#cbb98a', 5);
    return;
  }
  L.arrowHit(best);
  SFX.hit();
  burst(a.x1, a.y1, best.red ? '#ff8a7a' : '#ffd94d', 16);
  G.defenseScore += 10;
  if (best.eliminated) {
    best.phase = 'falling'; best.waitT = 1.7; best.expr = 'defeated';
    G.eliminated++;
    const beforePeek = Object.keys(best.brain.observed).length === 0;
    G.defenseScore += 50 + (beforePeek ? 30 : 0);
    toast(T().eliminated + (beforePeek ? ' 🛡️' : ''), 1800);
    SFX.down();
    if (beforePeek && G.leaked === 0) setTimeout(() => toast(T().protected, 1600), 1900);
  } else {
    best.expr = best.hp === 1 ? 'despair' : 'surprise';
    say(best, pick(best.hp === 1 ? T().bubbles.scared : T().bubbles.hurt), 1.4);
    toast(best.hp === 1 ? T().hit2 : T().hit, 1300);
    best.pos[0] += (Math.random() < 0.5 ? -0.35 : 0.35);
  }
  refreshHUD();
}

/* ---------------- panels & screens -------------------------------------- */
function showPanel(title, bodyHTML, buttons) {
  $('panelTitle').textContent = title;
  $('panelBody').innerHTML = bodyHTML;
  const host = $('panelBtns');
  host.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.className = 'btn ' + (b.cls || 'soft');
    el.textContent = b.label;
    el.onclick = () => { SFX.select(); b.fn(); };
    host.appendChild(el);
  }
  hide('menu'); hide('chapters'); show('panelScreen');
}
function goMenu() {
  G.mode = 'menu'; G.paused = false;
  hide('hud'); hide('fireBtn'); hide('crosshair'); hide('actionBar');
  hide('turnBanner'); hide('panelScreen'); hide('chapters');
  show('menu');
  setupDemo();
  refreshTexts();
}
function openChapters() {
  const t = T();
  hide('menu'); hide('panelScreen'); show('chapters');
  const grid = $('chGrid');
  grid.innerHTML = '';
  L.CHAPTERS.forEach(ch => {
    const locked = ch.n > save.unlocked;
    const stars = save.stars[ch.n] || 0;
    const card = document.createElement('button');
    card.className = 'chCard' + (locked ? ' locked' : '');
    card.innerHTML = `<b>${locked ? '🔒' : '🕵️'} ${t.chapter} ${ch.n} — ${t.chNames[ch.n - 1]}</b>
      <small>${locked ? t.locked : t.chDesc[ch.n - 1]}</small>
      <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
    card.onclick = () => {
      if (locked) { toast(t.locked, 1600); return; }
      SFX.select(); startChapter(ch.n);
    };
    grid.appendChild(card);
  });
}
function openHow() {
  showPanel(T().howTitle, T().howBody,
    [{ label: T().back, cls: 'soft', fn: goMenu }]);
}
function openRecords() {
  const t = T();
  const hist = save.history.length
    ? save.history.map(h => `<div class="histRow"><span>${t.chapter} ${h.ch}</span>
        <span>${h.result === 'won' ? '🏆 ' + t.won : h.result === 'tied' ? '🤝 ' + t.tied : '💀 ' + t.lost}</span>
        <span>⭐ ${h.score}</span><span>${h.date}</span></div>`).join('')
    : `<p class="center">${t.noRecords}</p>`;
  showPanel(t.recordsTitle,
    `<p>⭐ ${t.bestScore}: <b>${save.best}</b></p>
     <p>🎲 ${t.matches}: <b>${save.matches}</b> · 🏆 ${t.wins}: <b>${save.wins}</b></p>
     <p>🎯 ${t.totalDown}: <b>${save.totalDown}</b></p>
     <p><b>${t.history}</b></p>${hist}`,
    [{ label: t.back, cls: 'soft', fn: goMenu }]);
}
function segRow(label, options, current, onPick) {
  return `<p style="margin-bottom:2px"><b>${label}</b></p>
    <div class="segRow">${options.map(([v, l]) =>
      `<button class="seg ${v === current ? 'on' : ''}" data-seg="${v}">${l}</button>`).join('')}</div>`;
}
function openSettings() {
  const t = T(), s = save.settings;
  showPanel(t.settings,
    segRow(t.difficulty, [['easy', t.easy], ['normal', t.normal], ['hard', t.hard]], s.difficulty) +
    segRow(t.opening, [['draw', t.openingDraw], ['double', t.openingDouble]], s.opening) +
    segRow(t.quality, [['auto', t.qAuto], ['high', t.qHigh], ['low', t.qLow]], s.quality) +
    `<div class="toggleRow"><span>${t.music}</span>
       <button class="tgl ${s.music ? '' : 'off'}" id="tglMusic">${s.music ? t.on : t.off}</button></div>
     <div class="toggleRow"><span>${t.sfx}</span>
       <button class="tgl ${s.sfx ? '' : 'off'}" id="tglSfx">${s.sfx ? t.on : t.off}</button></div>`,
    [{ label: t.back, cls: 'soft', fn: () => G.mode === 'match' ? openPause() : goMenu() }]);
  const groups = [
    ['difficulty', ['easy', 'normal', 'hard']],
    ['opening', ['draw', 'double']],
    ['quality', ['auto', 'high', 'low']],
  ];
  document.querySelectorAll('[data-seg]').forEach(el => {
    el.onclick = () => {
      const v = el.dataset.seg;
      const [key] = groups.find(([, vals]) => vals.includes(v));
      save.settings[key] = v;
      persist(); resize(); SFX.select(); openSettings();
    };
  });
  $('tglMusic').onclick = () => {
    save.settings.music = !save.settings.music; persist();
    if (save.settings.music) startMusic(); else stopMusic();
    openSettings();
  };
  $('tglSfx').onclick = () => {
    save.settings.sfx = !save.settings.sfx; persist(); openSettings();
  };
}
function openPause() {
  G.paused = true;
  showPanel(T().pause, '',
    [
      { label: T().resume, cls: 'play', fn: () => { G.paused = false; hide('panelScreen'); refreshHUD(); } },
      { label: T().restart, cls: 'green', fn: () => startChapter(G.chapter) },
      { label: T().settings, cls: 'soft', fn: openSettings },
      { label: T().quitMenu, cls: 'red', fn: goMenu },
    ]);
}

/* ---------------- menu demo scene --------------------------------------- */
function setupDemo() {
  G.state = L.deal(20270101, 'draw');
  // a pretty chain on the table for the menu backdrop
  const demoChain = [[6, 6], [6, 3], [3, 3], [3, 5], [5, 5], [5, 2], [2, 2], [2, 4]];
  G.state.chain = demoChain.map(([a, b]) => ({ tile: { id: a + '-' + b, a, b }, left: a, right: b }));
  G.state.ends = { left: 6, right: 4 };
  G.state.human = [
    { id: '6-4', a: 6, b: 4 }, { id: '1-1', a: 1, b: 1 }, { id: '0-5', a: 0, b: 5 },
    { id: '3-6', a: 3, b: 6 }, { id: '2-6', a: 2, b: 6 }, { id: '0-0', a: 0, b: 0 },
    { id: '4-4', a: 4, b: 4 },
  ];
  G.state.cpu = new Array(7).fill(null).map((_, i) => ({ id: 'c' + i, a: 0, b: 0 }));
  G.state.boneyard = new Array(9).fill(null);
  G.knowledge = L.makeKnowledge();
  G.spies = [];
  const s1 = spawnSpy({ red: false, phase: 'demo', pos: [-3.4, -3.9, 4.7] });
  const s2 = spawnSpy({ red: true, phase: 'demo', pos: [3.6, -3.9, 4.9] });
  s1.bubble = pick(T().bubbles.come); s1.bubbleT = 3.5;
  s2.bubble = pick(T().bubbles.peek); s2.bubbleT = 3.5;
  G.rivalMood = 'happy';
}

/* ---------------- input -------------------------------------------------- */
function setAim(x, y) {
  G.aim.x = x; G.aim.y = y;
  const ch = $('crosshair');
  ch.style.left = x + 'px'; ch.style.top = y + 'px';
}
setAim(innerWidth / 2, innerHeight / 2);
let orbitDrag = null;
cv.addEventListener('pointermove', e => {
  setAim(e.clientX, e.clientY);
  if (orbitDrag) {
    G.cam.yaw = clamp(orbitDrag.yaw + (e.clientX - orbitDrag.x) * 0.005, -0.85, 0.85);
    G.cam.pitch = clamp(orbitDrag.pitch + (e.clientY - orbitDrag.y) * 0.004, 0.12, 1.05);
  }
});
cv.addEventListener('pointerdown', e => {
  audio();
  setAim(e.clientX, e.clientY);
  if (e.button === 2 || e.ctrlKey) {
    orbitDrag = { x: e.clientX, y: e.clientY, yaw: G.cam.yaw, pitch: G.cam.pitch };
    return;
  }
  if (G.mode !== 'match' || G.paused || !G.state || G.state.over) return;
  // tap a tile to play it; tap anywhere else to shoot (sniper-fast)
  if (G.state.turn === 'human' && !G.pendingSideTile) {
    const hit = handHit.find(h => dist2(h.x, h.y, e.clientX, e.clientY) < h.r ** 2);
    if (hit) { tapTile(hit.tile); return; }
  }
  shoot(e.clientX, e.clientY);
});
addEventListener('pointerup', () => { orbitDrag = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => {
  G.cam.dist = clamp(G.cam.dist + Math.sign(e.deltaY) * 1.2, 14, 27);
}, { passive: true });
let pinchD = 0;
cv.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX,
                         e.touches[0].clientY - e.touches[1].clientY);
    if (pinchD) G.cam.dist = clamp(G.cam.dist - (d - pinchD) * 0.03, 14, 27);
    pinchD = d;
  }
}, { passive: true });
cv.addEventListener('touchend', () => { pinchD = 0; });

function tapTile(tile) {
  const moves = L.legalMoves(G.state, 'human').filter(m => m.tile.id === tile.id);
  SFX.select();
  if (!moves.length) {
    G.selected = tile.id; G.handShake = 1;
    toast(T().noMatch, 1500);
    refreshHUD();
    return;
  }
  G.selected = tile.id;
  const sides = [...new Set(moves.map(m => m.side))];
  if (sides.length === 2 && G.state.ends && G.state.ends.left !== G.state.ends.right) {
    G.pendingSideTile = tile.id;
    refreshHUD();
  } else {
    humanPlay(tile.id, sides[0]);
  }
}
$('fireBtn').addEventListener('pointerdown', e => {
  e.preventDefault(); audio(); shoot(G.aim.x, G.aim.y);
});
$('pauseBtn').onclick = () => { if (G.mode === 'match') openPause(); };
$('camBtn').onclick = () => {
  G.cam.view = (G.cam.view + 1) % CAM_VIEWS.length;
  G.camTarget = CAM_VIEWS[G.cam.view];
  SFX.select();
};
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); shoot(G.aim.x, G.aim.y); }
  if (e.code === 'Escape' && G.mode === 'match') G.paused ? goMenu() : openPause();
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9 && G.mode === 'match' && G.state.turn === 'human' &&
      G.state.human[n - 1]) tapTile(G.state.human[n - 1]);
});

/* menu buttons + flags */
$('playBtn').onclick = () => { audio(); SFX.select(); startChapter(Math.min(save.unlocked, 10)); };
$('chaptersBtn').onclick = () => { audio(); SFX.select(); openChapters(); };
$('howBtn').onclick = () => { audio(); SFX.select(); openHow(); };
$('recordsBtn').onclick = () => { audio(); SFX.select(); openRecords(); };
$('settingsBtn').onclick = () => { audio(); SFX.select(); openSettings(); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = goMenu);
function setLang(l) {
  lang = l;
  localStorage.setItem('dd-lang', l);
  refreshTexts();
  if (!$('chapters').classList.contains('hidden')) openChapters();
  for (const sp of G.spies) if (sp.bubble) sp.bubble = pick(T().bubbles.come);
}
$('flagUS').onclick = () => setLang('en');
$('flagBR').onclick = () => setLang('pt');

/* ---------------- main loop ---------------------------------------------- */
let lastT = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = clamp((now - lastT) / 1000, 0, 0.05);
  lastT = now;
  if (!G.paused) {
    G.time += dt;
    if (G.camTarget) {
      G.cam.yaw = lerp(G.cam.yaw, G.camTarget.yaw, dt * 5);
      G.cam.pitch = lerp(G.cam.pitch, G.camTarget.pitch, dt * 5);
      G.cam.dist = lerp(G.cam.dist, G.camTarget.dist, dt * 5);
    }
    if (G.rivalMoodT > 0 && (G.rivalMoodT -= dt) <= 0 && G.mode === 'match')
      G.rivalMood = 'idle';
    if (G.handShake > 0) G.handShake = Math.max(0, G.handShake - dt * 2.4);
    G.bowPull = Math.max(0, (G.bowPull || 0) - dt * 6);
    for (const id in G.anim) {
      G.anim[id].t += dt * 2.6;
      if (G.anim[id].t >= 1) delete G.anim[id];
    }
    // spies
    for (const sp of G.spies) updateSpy(sp, dt);
    G.spies = G.spies.filter(s => s.phase !== 'gone');
    // spawning during a match
    if (G.mode === 'match' && G.state && !G.state.over) {
      const ch = L.CHAPTERS[G.chapter - 1];
      const alive = G.spies.filter(s => !s.eliminated).length;
      G.spawnTimer -= dt;
      if (G.spawnTimer <= 0 && alive < ch.spies) {
        spawnSpy();
        G.spawnTimer = ch.spawn * (0.8 + Math.random() * 0.5);
      } else if (G.spawnTimer <= 0) {
        G.spawnTimer = 1.2;
      }
      if (G.cpuAt && G.time >= G.cpuAt) { G.cpuAt = null; cpuStep(); }
    }
    // arrows
    for (const a of G.arrows) {
      a.t += dt / a.dur;
      if (a.t >= 1 && !a.resolved) { a.resolved = true; resolveArrow(a); a.fade = 1; }
      else if (a.resolved) a.fade -= dt * 3;
    }
    G.arrows = G.arrows.filter(a => !a.resolved || a.fade > 0);
  }
  render(G.paused ? 0 : dt);
}

/* ---------------- boot + screenshot/debug hooks -------------------------- */
const params = new URLSearchParams(location.search);
if (params.get('lang') === 'pt') lang = 'pt';
refreshTexts();
setupDemo();
const scene = params.get('scene');
if (scene && scene !== 'menu') {
  G.noSave = true;
  const chN = clamp(parseInt(params.get('chapter') || '1', 10), 1, 10);
  startChapter(chN);
  G.state = L.deal(777, 'draw');
  G.state.turn = 'human';
  G.spawnTimer = 999;
  // a few tiles already on the table for a lively screenshot
  const opener = G.state.human[0];
  L.play(G.state, 'human', opener.id, 'left');
  G.state.turn = 'human';
  const cpuTile = L.legalMoves(G.state, 'cpu')[0];
  if (cpuTile) { G.state.turn = 'cpu'; L.play(G.state, 'cpu', cpuTile.tile.id, cpuTile.side); }
  G.state.turn = 'human';
  G.spies = [];
  if (scene === 'spy' || scene === 'match') {
    const sp = spawnSpy({ red: false, phase: 'inspect', pos: [0.4, -3.18, 4.28] });
    sp.groundY = -3.18; beginInspect(sp);
    sp.bubble = T().bubbles.peek[0]; sp.bubbleT = 99;
    const sp2 = spawnSpy({ red: false, phase: 'enter', pos: [-4.6, -3.9, 4.6] });
    sp2.bubble = T().bubbles.come[0]; sp2.bubbleT = 99;
  } else if (scene === 'stairs') {
    const sp = spawnSpy({ red: false, phase: 'stairs', pos: stairPoint(0.55) });
    sp.stairT = 0.55; sp.groundY = stairPoint(0.55)[1] + 0.18;
    sp.bubble = T().bubbles.run[0]; sp.bubbleT = 99;
    const sp2 = spawnSpy({ red: true, phase: 'inspect', pos: [-1.2, -3.18, 4.28] });
    sp2.groundY = -3.18; beginInspect(sp2);
  } else if (scene === 'red') {
    const sp = spawnSpy({ red: true, phase: 'inspect', pos: [1.4, -3.18, 4.28] });
    sp.groundY = -3.18; beginInspect(sp);
    sp.bubble = T().bubbles.peek[1]; sp.bubbleT = 99;
    spawnSpy({ red: false, phase: 'enter', pos: [5.2, -3.9, 4.7] });
    spawnSpy({ red: true, phase: 'enter', pos: [-5.4, -3.9, 4.6] });
  } else if (scene === 'win') {
    G.defenseScore = 340; G.eliminated = 4; G.leaked = 0;
    G.state.over = true; G.state.winner = 'human'; G.state.reason = 'domino';
    G.state.points = 23;
    endMatch();
  }
  refreshHUD();
}
requestAnimationFrame(loop);
if (params.get('autotest')) {
  const sc = document.createElement('script');
  sc.src = 'tests/autotest.js';
  document.body.appendChild(sc);
}
window.__game = G;
window.__logic = L;
