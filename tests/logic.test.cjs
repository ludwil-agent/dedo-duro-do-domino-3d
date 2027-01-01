const L = require('../logic.js');
let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; } else { fail++; console.log('FAIL:', name); }
}

// deck integrity
const deck = L.makeDeck();
ok(deck.length === 28, 'deck has 28 tiles');
ok(new Set(deck.map(t => t.id)).size === 28, 'no duplicated tiles');
ok(deck.every(t => t.a >= 0 && t.b <= 6 && t.a <= t.b), 'values 0..6');

// deal
for (const opening of ['draw', 'double']) {
  const s = L.deal(42, opening);
  ok(s.human.length === 7 && s.cpu.length === 7 && s.boneyard.length === 14,
     opening + ': 7/7/14 deal');
  const all = [...s.human, ...s.cpu, ...s.boneyard];
  ok(new Set(all.map(t => t.id)).size === 28, opening + ': all 28 unique');
  ok(s.turn === 'human' || s.turn === 'cpu', opening + ': starter chosen');
}

// highest double starts
{
  let found = false;
  for (let seed = 1; seed < 200 && !found; seed++) {
    const s = L.deal(seed, 'double');
    const hd = s.human.filter(t => t.a === t.b).sort((x, y) => y.a - x.a)[0];
    const cd = s.cpu.filter(t => t.a === t.b).sort((x, y) => y.a - x.a)[0];
    if (hd && cd && hd.a !== cd.a) {
      ok(s.starter === (hd.a > cd.a ? 'human' : 'cpu'), 'highest double starts');
      found = true;
    }
  }
  ok(found, 'found a double-opening case');
}

// full simulated matches: rules hold to the end, CPU never sees human hand
function simulate(seed, difficulty, knowledge) {
  const s = L.deal(seed, 'draw');
  const rng = L.mulberry32(seed * 7 + 1);
  let guard = 0;
  while (!s.over && guard++ < 500) {
    const who = s.turn;
    let move = null;
    if (who === 'cpu') move = L.cpuChoose(s, knowledge, difficulty, rng);
    else {
      const ms = L.legalMoves(s, 'human');
      move = ms.length ? ms[Math.floor(rng() * ms.length)] : null;
    }
    if (move) {
      const before = s.chain.length;
      const r = L.play(s, who, move.tile.id, move.side);
      if (!r.ok) return { error: 'play rejected ' + r.error, s };
      if (s.chain.length !== before + 1) return { error: 'chain growth', s };
      // chain continuity
      for (let i = 0; i + 1 < s.chain.length; i++)
        if (s.chain[i].right !== s.chain[i + 1].left)
          return { error: 'chain broken', s };
      if (s.ends.left !== s.chain[0].left ||
          s.ends.right !== s.chain[s.chain.length - 1].right)
        return { error: 'ends mismatch', s };
    } else if (s.boneyard.length) {
      const r = L.drawTile(s, who);
      if (!r.ok) return { error: 'draw rejected ' + r.error, s };
    } else {
      const r = L.pass(s, who);
      if (!r.ok) return { error: 'pass rejected ' + r.error, s };
    }
    const total = s.human.length + s.cpu.length + s.boneyard.length + s.chain.length;
    if (total !== 28) return { error: 'tile count ' + total, s };
  }
  return { s };
}

for (const diff of ['easy', 'normal', 'hard']) {
  let finished = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { s, error } = simulate(seed, diff, L.makeKnowledge());
    ok(!error, diff + ' seed ' + seed + ' no rule error' + (error ? ' (' + error + ')' : ''));
    if (s.over) {
      finished++;
      ok(['human', 'cpu', 'draw'].includes(s.winner), diff + ' winner set');
      if (s.reason === 'domino')
        ok(s[s.winner].length === 0, diff + ' domino winner emptied hand');
      if (s.reason === 'blocked' && s.winner !== 'draw') {
        const loser = s.winner === 'human' ? 'cpu' : 'human';
        ok(L.handPips(s[s.winner]) < L.handPips(s[loser]), diff + ' blocked: fewer pips wins');
        ok(s.points === L.handPips(s[loser]) - L.handPips(s[s.winner]),
           diff + ' blocked points = pip difference');
      }
    }
  }
  ok(finished === 60, diff + ': all 60 matches finished');
}

// invalid plays are rejected
{
  const s = L.deal(7, 'draw');
  const who = s.turn, other = who === 'human' ? 'cpu' : 'human';
  ok(!L.play(s, other, s[other][0].id, 'left').ok, 'wrong turn rejected');
  const m = L.legalMoves(s, who)[0];
  ok(L.play(s, who, m.tile.id, m.side).ok, 'opening play accepted');
  const bad = s[s.turn].find(t =>
    t.a !== s.ends.left && t.b !== s.ends.left &&
    t.a !== s.ends.right && t.b !== s.ends.right);
  if (bad) ok(!L.play(s, s.turn, bad.id, 'left').ok, 'non-matching tile rejected');
  ok(!L.pass(s, s.turn).ok || !L.canPlay(s, s.turn) && s.boneyard.length === 0,
     'pass only when stuck with empty boneyard');
}

// spy knowledge: only observed + delivered tiles reach the CPU
{
  const knowledge = L.makeKnowledge();
  const brain = L.makeSpyBrain();
  L.spyObserve(brain, { id: '6-6', a: 6, b: 6 });
  L.spyObserve(brain, { id: '0-3', a: 0, b: 3 });
  ok(Object.keys(knowledge.knownHumanTiles).length === 0,
     'observed but not delivered = CPU knows nothing');
  const fresh = L.spyDeliver(brain, knowledge);
  ok(fresh === 2 && knowledge.knownHumanTiles['6-6'].a === 6,
     'delivery transmits exactly the observed tiles');
  const brain2 = L.makeSpyBrain();
  L.spyObserve(brain2, { id: '6-6', a: 6, b: 6 });
  ok(L.spyDeliver(brain2, knowledge) === 0, 're-delivery counts no fresh tiles');
  L.knowledgeForget(knowledge, '6-6');
  ok(!knowledge.knownHumanTiles['6-6'], 'played tile stops being a secret');
}

// CPU uses transmitted knowledge to block (normal/hard), ignores it on easy path check
{
  // Crafted position: ends 2|5. CPU can play 2-2 (ends 2|5) or 5-6 (ends 2|6).
  // Spy told CPU the human holds 6-6, so 5-6 would hand the human a 6: avoid.
  const s = {
    human: [{ id: '6-6', a: 6, b: 6 }],
    cpu: [{ id: '2-2', a: 2, b: 2 }, { id: '5-6', a: 5, b: 6 }, { id: '0-1', a: 0, b: 1 }],
    boneyard: [], chain: [{ tile: { id: '2-5', a: 2, b: 5 }, left: 2, right: 5 }],
    ends: { left: 2, right: 5 }, turn: 'cpu', over: false, passes: 0, moves: 1,
  };
  const knowledge = L.makeKnowledge();
  const brain = L.makeSpyBrain();
  L.spyObserve(brain, s.human[0]);
  L.spyDeliver(brain, knowledge);
  const rng = L.mulberry32(3);
  const choice = L.cpuChoose(s, knowledge, 'hard', rng);
  ok(choice && choice.tile.id === '2-2',
     'CPU blocks using spy knowledge (chose ' + (choice && choice.tile.id) + ')');
}

// arrows: exactly 3 hits, slowdown on 2nd
{
  const spy = { hp: 3, speedFactor: 1 };
  L.arrowHit(spy);
  ok(spy.hp === 2 && !spy.eliminated && spy.speedFactor > 0.8, '1st hit: hurt, keeps going');
  L.arrowHit(spy);
  ok(spy.hp === 1 && !spy.eliminated && spy.speedFactor < 0.7, '2nd hit: slowed');
  L.arrowHit(spy);
  ok(spy.hp === 0 && spy.eliminated, '3rd hit: eliminated');
}

// board layout: one continuous anchored path ("caracol"), matching
// halves touching, no overlaps, all 28 tiles fit on the felt
{
  const TRAIL = [[6,6],[6,3],[3,3],[3,5],[5,5],[5,2],[2,2],[2,4],[4,4],
    [4,1],[1,1],[1,0],[0,0],[0,6],[6,4],[4,0],[0,3],[3,1],[1,5],[5,0],
    [0,2],[2,6],[6,5],[5,4],[4,3],[3,2],[2,1],[1,6]];
  const mkChain = pairs => pairs.map(([a, b]) => ({
    tile: { id: Math.min(a, b) + '-' + Math.max(a, b),
            a: Math.min(a, b), b: Math.max(a, b) },
    left: a, right: b,
  }));
  const rect = it => ({
    x1: it.x - it.extent / 2, x2: it.x + it.extent / 2,
    z1: it.z - it.cross / 2, z2: it.z + it.cross / 2,
  });
  const rectGap = (r, s) => Math.hypot(
    Math.max(0, Math.max(r.x1 - s.x2, s.x1 - r.x2)),
    Math.max(0, Math.max(r.z1 - s.z2, s.z1 - r.z2)));
  const overlaps = (r, s) =>
    r.x1 < s.x2 - 1e-9 && s.x1 < r.x2 - 1e-9 &&
    r.z1 < s.z2 - 1e-9 && s.z1 < r.z2 - 1e-9;

  function checkLayout(chain, label) {
    const items = L.chainLayout(chain);
    ok(items.length === chain.length, label + ': every tile laid out');
    const b = items.bounds;
    ok(b.minX >= -5.2 && b.maxX <= 5.2 && b.minZ >= -5.55 && b.maxZ <= 1.15,
       label + ': path fits on the felt');
    let bad = '';
    for (let i = 0; i < items.length && !bad; i++) {
      const it = items[i];
      // halves carry the chain values, in-half behind, out-half ahead
      if (it.inHalf.value !== it.c.left || it.outHalf.value !== it.c.right)
        bad = 'half values swapped at ' + i;
      if (!it.dbl && (it.outHalf.x - it.inHalf.x) * it.dir <= 0)
        bad = 'tile mirrored on row ' + it.row + ' at ' + i;
      if (it.dbl && it.extent >= it.cross)
        bad = 'double not crossed at ' + i;
      for (let j = i + 1; j < items.length; j++)
        if (overlaps(rect(it), rect(items[j]))) { bad = 'overlap ' + i + '/' + j; break; }
      if (i + 1 < items.length) {
        const nx = items[i + 1];
        if (it.outHalf.value !== nx.inHalf.value)
          bad = 'matching halves differ at ' + i;
        if (rectGap(rect(it), rect(nx)) > 0.09)
          bad = 'path broken between ' + i + ' and ' + (i + 1) +
                ' (gap ' + rectGap(rect(it), rect(nx)).toFixed(2) + ')';
      }
    }
    ok(!bad, label + ': continuous matching path' + (bad ? ' — ' + bad : ''));
    if (items.length) {
      ok(items.start.value === chain[0].left &&
         items.end.value === chain[chain.length - 1].right,
         label + ': open-end markers on the right values');
    }
    return items;
  }

  // every prefix of a full 28-tile trail, 1..28
  for (let n = 1; n <= 28; n++)
    checkLayout(mkChain(TRAIL.slice(0, n)), 'trail of ' + n);
  const full = checkLayout(mkChain(TRAIL), 'full 28-tile trail');
  ok(new Set(full.map(i => i.row)).size >= 3,
     'full trail turns into a caracol of several rows');

  // odd rows run right-to-left: the regression Wilson photographed.
  // The matching half must face the previous tile, not mirror away.
  {
    const items = L.chainLayout(mkChain(TRAIL.slice(0, 14)));
    const odd = items.filter(i => i.row % 2 === 1 && !i.dbl);
    ok(odd.length > 0 && odd.every(i => i.dir === -1 &&
       i.inHalf.x > i.outHalf.x && i.inHalf.value === i.c.left),
       'odd rows: matching half faces the previous tile (no mirror)');
  }

  // real simulated matches: layout holds after every single play
  for (let seed = 1; seed <= 40; seed++) {
    const s = L.deal(seed, 'draw');
    const rng = L.mulberry32(seed * 13 + 5);
    let guard = 0, badAt = -1;
    while (!s.over && guard++ < 500) {
      const who = s.turn;
      const ms = L.legalMoves(s, who);
      const move = who === 'cpu'
        ? L.cpuChoose(s, L.makeKnowledge(), 'normal', rng)
        : (ms.length ? ms[Math.floor(rng() * ms.length)] : null);
      if (move) {
        L.play(s, who, move.tile.id, move.side);
        const items = L.chainLayout(s.chain);
        for (let i = 0; i + 1 < items.length; i++) {
          if (items[i].outHalf.value !== items[i + 1].inHalf.value ||
              rectGap(rect(items[i]), rect(items[i + 1])) > 0.09 ||
              overlaps(rect(items[i]), rect(items[i + 1]))) { badAt = i; break; }
        }
        if (badAt >= 0) break;
      } else if (s.boneyard.length) L.drawTile(s, who);
      else L.pass(s, who);
    }
    ok(badAt < 0, 'match seed ' + seed + ': path continuous after every play');
  }
}

// chapters: 10, progressive, reds mix in later
ok(L.CHAPTERS.length === 10, '10 chapters');
ok(L.CHAPTERS[0].spies === 1 && L.CHAPTERS[9].spies === 5, 'spies 1 -> 5');
ok(L.CHAPTERS[0].red === 0 && L.CHAPTERS[9].red > 0.5, 'red spies mix in later');
ok(L.CHAPTERS.every((c, i) => i === 0 || c.speed >= L.CHAPTERS[i - 1].speed),
   'speed never decreases');
ok(new Set(L.CHAPTERS.map(c => c.theme)).size === 10, 'each chapter its own theme');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
