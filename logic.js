/* DEDO-DURO DO DOMINÓ 3D — pure game logic.
   Domino rules, opponent AI and spy knowledge, kept strictly separate:
   the CPU never reads the human hand. It only receives tile values that
   a spy actually observed AND managed to transmit.
   Works in the browser (window.DominoLogic) and in Node (module.exports)
   so the rules can be unit-tested without a screen. */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDeck() {
    const deck = [];
    for (let a = 0; a <= 6; a++)
      for (let b = a; b <= 6; b++)
        deck.push({ id: a + '-' + b, a, b });
    return deck;
  }

  function shuffle(deck, rng) {
    const d = deck.slice();
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  }

  function pips(tile) { return tile.a + tile.b; }
  function handPips(hand) { return hand.reduce((s, t) => s + pips(t), 0); }

  /* opening: 'draw' (coin toss) or 'double' (highest double starts,
     falling back to the heaviest tile, then to a coin toss). */
  function deal(seed, opening) {
    const rng = mulberry32(seed);
    const deck = shuffle(makeDeck(), rng);
    const human = deck.slice(0, 7);
    const cpu = deck.slice(7, 14);
    const boneyard = deck.slice(14);
    let starter;
    if (opening === 'double') {
      const best = hand => hand
        .filter(t => t.a === t.b)
        .sort((x, y) => y.a - x.a)[0] || null;
      const hd = best(human), cd = best(cpu);
      if (hd && cd) starter = hd.a >= cd.a ? 'human' : 'cpu';
      else if (hd) starter = 'human';
      else if (cd) starter = 'cpu';
      else starter = rng() < 0.5 ? 'human' : 'cpu';
    } else {
      starter = rng() < 0.5 ? 'human' : 'cpu';
    }
    return {
      human, cpu, boneyard,
      chain: [],           // [{tile, left, right}] left/right = exposed values in order
      ends: null,          // {left, right} open values, null before first tile
      turn: starter,
      starter,
      passes: 0,           // consecutive passes (blocked detection)
      over: false,
      winner: null,        // 'human' | 'cpu' | 'draw'
      points: 0,           // points earned by the winner
      reason: null,        // 'domino' | 'blocked'
      moves: 0,
    };
  }

  function legalMoves(state, who) {
    const hand = state[who];
    if (state.over) return [];
    if (!state.ends) return hand.map(tile => ({ tile, side: 'left' }));
    const moves = [];
    for (const tile of hand) {
      if (tile.a === state.ends.left || tile.b === state.ends.left)
        moves.push({ tile, side: 'left' });
      if (state.ends.right !== state.ends.left &&
          (tile.a === state.ends.right || tile.b === state.ends.right))
        moves.push({ tile, side: 'right' });
      else if (state.ends.right === state.ends.left &&
               (tile.a === state.ends.right || tile.b === state.ends.right) &&
               !moves.some(m => m.tile.id === tile.id))
        moves.push({ tile, side: 'right' });
    }
    return moves;
  }

  function canPlay(state, who) { return legalMoves(state, who).length > 0; }

  /* Place a tile. Returns {ok} or {ok:false,error}. Mutates state. */
  function play(state, who, tileId, side) {
    if (state.over) return { ok: false, error: 'over' };
    if (state.turn !== who) return { ok: false, error: 'turn' };
    const hand = state[who];
    const idx = hand.findIndex(t => t.id === tileId);
    if (idx < 0) return { ok: false, error: 'not-in-hand' };
    const tile = hand[idx];
    if (!state.ends) {
      hand.splice(idx, 1);
      state.chain.push({ tile, left: tile.a, right: tile.b });
      state.ends = { left: tile.a, right: tile.b };
    } else {
      const endVal = side === 'left' ? state.ends.left : state.ends.right;
      if (tile.a !== endVal && tile.b !== endVal)
        return { ok: false, error: 'no-match' };
      hand.splice(idx, 1);
      if (side === 'left') {
        const exposed = tile.a === endVal ? tile.b : tile.a;
        state.chain.unshift({ tile, left: exposed, right: endVal });
        state.ends.left = exposed;
      } else {
        const exposed = tile.a === endVal ? tile.b : tile.a;
        state.chain.push({ tile, left: endVal, right: exposed });
        state.ends.right = exposed;
      }
    }
    state.passes = 0;
    state.moves++;
    if (hand.length === 0) {
      const other = who === 'human' ? 'cpu' : 'human';
      state.over = true;
      state.winner = who;
      state.reason = 'domino';
      state.points = handPips(state[other]);
    } else {
      state.turn = who === 'human' ? 'cpu' : 'human';
    }
    return { ok: true };
  }

  function drawTile(state, who) {
    if (state.over || state.turn !== who) return { ok: false, error: 'turn' };
    if (canPlay(state, who)) return { ok: false, error: 'can-play' };
    if (state.boneyard.length === 0) return { ok: false, error: 'empty' };
    const tile = state.boneyard.pop();
    state[who].push(tile);
    return { ok: true, tile };
  }

  function pass(state, who) {
    if (state.over || state.turn !== who) return { ok: false, error: 'turn' };
    if (canPlay(state, who)) return { ok: false, error: 'can-play' };
    if (state.boneyard.length > 0) return { ok: false, error: 'must-draw' };
    state.passes++;
    state.moves++;
    if (state.passes >= 2) {
      const hp = handPips(state.human), cp = handPips(state.cpu);
      state.over = true;
      state.reason = 'blocked';
      if (hp < cp) { state.winner = 'human'; state.points = cp - hp; }
      else if (cp < hp) { state.winner = 'cpu'; state.points = hp - cp; }
      else { state.winner = 'draw'; state.points = 0; }
    } else {
      state.turn = who === 'human' ? 'cpu' : 'human';
    }
    return { ok: true };
  }

  /* ---- CPU brain -------------------------------------------------------
     knowledge = { knownHumanTiles: Map/object id->{a,b} } — ONLY what
     spies transmitted. The brain never touches state.human. */
  function cpuChoose(state, knowledge, difficulty, rng) {
    const moves = legalMoves(state, 'cpu');
    if (!moves.length) return null;
    rng = rng || Math.random;
    const known = (knowledge && knowledge.knownHumanTiles) || {};
    const knownList = Object.values(known);
    const hand = state.cpu;

    function resultingEnds(move) {
      if (!state.ends) return { left: move.tile.a, right: move.tile.b };
      const endVal = move.side === 'left' ? state.ends.left : state.ends.right;
      const exposed = move.tile.a === endVal ? move.tile.b : move.tile.a;
      return move.side === 'left'
        ? { left: exposed, right: state.ends.right }
        : { left: state.ends.left, right: exposed };
    }

    function score(move) {
      let s = pips(move.tile) * 2;                    // shed heavy tiles
      if (move.tile.a === move.tile.b) s += 3;        // doubles are sticky
      const ends = resultingEnds(move);
      // keep ends I can answer myself
      const rest = hand.filter(t => t.id !== move.tile.id);
      for (const v of [ends.left, ends.right])
        if (rest.some(t => t.a === v || t.b === v)) s += 4;
      // block: prefer ends the human (as far as I legitimately know) lacks
      if (difficulty !== 'easy' && knownList.length) {
        for (const v of [ends.left, ends.right]) {
          const humanHas = knownList.some(t => t.a === v || t.b === v);
          s += humanHas ? -9 : 7;
        }
      }
      // hard: count how many of each value are already on the table
      if (difficulty === 'hard') {
        const seen = [0, 0, 0, 0, 0, 0, 0];
        for (const c of state.chain) { seen[c.tile.a]++; seen[c.tile.b]++; }
        for (const t of hand) { seen[t.a]++; seen[t.b]++; }
        for (const v of [ends.left, ends.right])
          if (seen[v] >= 6) s += 5;                  // value nearly exhausted
      }
      if (difficulty === 'easy') s += rng() * 14;     // sloppy on purpose
      else s += rng() * 2;
      return s;
    }

    // winning move first
    const winning = moves.find(m => hand.length === 1);
    if (winning) return winning;
    return moves
      .map(m => ({ m, s: score(m) }))
      .sort((x, y) => y.s - x.s)[0].m;
  }

  /* ---- Spy knowledge ---------------------------------------------------
     A spy observes individual tiles; only on delivery does the knowledge
     reach the CPU. Eliminated spies transmit nothing. */
  function makeSpyBrain() {
    return { observed: {}, delivered: false };
  }
  function spyObserve(brain, tile) {
    brain.observed[tile.id] = { a: tile.a, b: tile.b };
    return Object.keys(brain.observed).length;
  }
  function spyDeliver(brain, knowledge) {
    let fresh = 0;
    for (const [id, v] of Object.entries(brain.observed)) {
      if (!knowledge.knownHumanTiles[id]) fresh++;
      knowledge.knownHumanTiles[id] = v;
    }
    brain.delivered = true;
    return fresh;
  }
  function makeKnowledge() { return { knownHumanTiles: {} }; }
  /* When the human plays a tile, it stops being a secret. */
  function knowledgeForget(knowledge, tileId) {
    delete knowledge.knownHumanTiles[tileId];
  }

  /* Arrow hits: 3 to eliminate. Returns the new state of the spy. */
  function arrowHit(spy) {
    spy.hp = Math.max(0, (spy.hp == null ? 3 : spy.hp) - 1);
    spy.speedFactor = spy.hp === 2 ? 0.92 : spy.hp === 1 ? 0.55 : 0;
    spy.eliminated = spy.hp === 0;
    return spy;
  }

  /* ---- Board chain layout ----------------------------------------------
     One continuous anchored path ("caracol" / serpentine) across the
     felt: tiles butt against each other, each row starts exactly under
     the end of the previous row, and the matching half of every tile
     faces the tile it matches. Pure and testable: the renderer only
     draws what this returns.
     Coordinates: x across the table, z towards the player (front row
     first, later rows further away, z decreasing). Felt spans roughly
     x [-5.2, 5.2], z [-5.55, 1.15]. */
  function chainLayout(chain) {
    if (!chain || !chain.length) {
      const empty = [];
      empty.bounds = null; empty.start = null; empty.end = null;
      return empty;
    }
    const n = chain.length;
    // Tiles shrink a little as the chain grows so all 28 always fit.
    let L = n <= 10 ? 1.34 : n <= 16 ? 1.22 : n <= 22 ? 1.12 : 1.04;
    const GAP = 0.05;        // gap between neighbouring tiles on the path
    const ROW_GAP = 0.06;    // gap between row bands
    const MAX_ROW = 7.75;    // widest a row may pack before it turns
    const isDbl = c => c.tile.a === c.tile.b;

    function compute(len) {
      const W = len * 0.53;
      const extent = c => (isDbl(c) ? W : len);  // along the path
      const cross = c => (isDbl(c) ? len : W);   // across the path
      // pack the chain into rows, in order, by real tile extents
      const rows = [];
      let cur = [], curWidth = 0;
      for (const c of chain) {
        const e = extent(c);
        const add = cur.length ? GAP + e : e;
        if (cur.length && curWidth + add > MAX_ROW) {
          rows.push({ tiles: cur, width: curWidth });
          cur = []; curWidth = 0;
        }
        curWidth += cur.length ? GAP + e : e;
        cur.push(c);
      }
      if (cur.length) rows.push({ tiles: cur, width: curWidth });
      for (const row of rows)
        row.band = Math.max(...row.tiles.map(cross));

      const items = [];
      let topEdge = 0.66;              // front edge of the first row band
      let prevLeft = null, prevRight = null;
      rows.forEach((row, r) => {
        const dir = r % 2 === 0 ? 1 : -1;   // direction of travel
        const z = topEdge - row.band / 2;
        // Anchor: row 0 centred; every later row starts exactly under
        // the end of the previous row, so the curve never breaks.
        let leftEdge, rightEdge;
        if (r === 0) { leftEdge = -row.width / 2; rightEdge = row.width / 2; }
        else if (dir < 0) { rightEdge = prevRight; leftEdge = rightEdge - row.width; }
        else { leftEdge = prevLeft; rightEdge = leftEdge + row.width; }
        let cursor = dir > 0 ? leftEdge : rightEdge;
        row.tiles.forEach((c, ti) => {
          const e = extent(c), cr = cross(c), dbl = isDbl(c);
          const x = cursor + dir * e / 2;
          cursor += dir * (e + GAP);
          // Corner tiles lean towards the neighbouring row so the path
          // butts together at the turn even when a crossed double makes
          // this row's band taller than the tile itself.
          let zOff = 0;
          if (ti === 0 && r > 0) zOff += (row.band - cr) / 2;
          if (ti === row.tiles.length - 1 && r < rows.length - 1)
            zOff -= (row.band - cr) / 2;
          const tz = z + zOff;
          // Halves: "in" is the half that matches the previous tile
          // (chain left), "out" the exposed half (chain right). For a
          // normal tile they lie along the path; for a crossed double
          // they lie across it, in-half towards the previous row.
          const inHalf = dbl
            ? { x, z: tz + len / 4, value: c.left }
            : { x: x - dir * len / 4, z: tz, value: c.left };
          const outHalf = dbl
            ? { x, z: tz - len / 4, value: c.right }
            : { x: x + dir * len / 4, z: tz, value: c.right };
          items.push({
            c, x, z: tz, dir, row: r, dbl,
            w: len, h: W, extent: e, cross: cr, inHalf, outHalf,
          });
        });
        prevLeft = leftEdge; prevRight = rightEdge;
        topEdge -= row.band + ROW_GAP;
      });

      const bounds = {
        minX: Math.min(...items.map(i => i.x - i.extent / 2)),
        maxX: Math.max(...items.map(i => i.x + i.extent / 2)),
        minZ: Math.min(...items.map(i => i.z - i.cross / 2)),
        maxZ: Math.max(...items.map(i => i.z + i.cross / 2)),
      };
      // Centre the whole path on the felt; slide it back if the curve
      // drifted towards a corner. Relative positions never change, so
      // the path stays continuous.
      const shiftX = -(bounds.minX + bounds.maxX) / 2;
      let shiftZ = 0;
      if (bounds.minZ < -5.15) shiftZ = -5.15 - bounds.minZ;
      if (bounds.maxZ + shiftZ > 0.95) shiftZ = 0.95 - bounds.maxZ;
      if (shiftX || shiftZ) {
        for (const it of items) {
          it.x += shiftX; it.z += shiftZ;
          it.inHalf.x += shiftX; it.inHalf.z += shiftZ;
          it.outHalf.x += shiftX; it.outHalf.z += shiftZ;
        }
        bounds.minX += shiftX; bounds.maxX += shiftX;
        bounds.minZ += shiftZ; bounds.maxZ += shiftZ;
      }
      items.bounds = bounds;
      const first = items[0], last = items[items.length - 1];
      const clampX = v => Math.max(-5.0, Math.min(5.0, v));
      items.start = {   // open end before the first tile
        x: clampX(first.x - first.dir * (first.extent / 2 + 0.3)),
        z: first.z, value: first.c.left,
      };
      items.end = {     // open end after the last tile
        x: clampX(last.x + last.dir * (last.extent / 2 + 0.3)),
        z: last.z, value: last.c.right,
      };
      return items;
    }

    let items = compute(L);
    // Safety net: if drift ever made the path wider than the felt,
    // shrink the tiles a touch and lay it out again.
    for (let tries = 0; tries < 6 &&
         (items.bounds.maxX - items.bounds.minX > 9.9 ||
          items.bounds.maxZ - items.bounds.minZ > 5.7); tries++) {
      L *= 0.94;
      items = compute(L);
    }
    return items;
  }

  /* ---- Chapters -------------------------------------------------------- */
  const CHAPTERS = [
    { n: 1,  spies: 1, speed: 0.55, red: 0,    spawn: 9,  theme: 0, tricks: [] },
    { n: 2,  spies: 1, speed: 0.75, red: 0,    spawn: 8,  theme: 1, tricks: ['careful'] },
    { n: 3,  spies: 2, speed: 0.75, red: 0,    spawn: 8,  theme: 2, tricks: ['careful'] },
    { n: 4,  spies: 2, speed: 0.85, red: 0.25, spawn: 7.5,theme: 3, tricks: ['jump', 'switch'] },
    { n: 5,  spies: 3, speed: 0.85, red: 0.3,  spawn: 7,  theme: 4, tricks: ['jump', 'switch', 'hide'] },
    { n: 6,  spies: 3, speed: 0.95, red: 0.4,  spawn: 6.5,theme: 5, tricks: ['jump', 'switch', 'hide', 'dodge'] },
    { n: 7,  spies: 3, speed: 1.0,  red: 0.45, spawn: 6,  theme: 6, tricks: ['jump', 'switch', 'hide', 'dodge', 'stairs-alt'] },
    { n: 8,  spies: 4, speed: 1.05, red: 0.5,  spawn: 5.5,theme: 7, tricks: ['jump', 'switch', 'hide', 'dodge', 'stairs-alt', 'fake'] },
    { n: 9,  spies: 4, speed: 1.15, red: 0.6,  spawn: 5,  theme: 8, tricks: ['jump', 'switch', 'hide', 'dodge', 'stairs-alt', 'fake', 'burst'] },
    { n: 10, spies: 5, speed: 1.18, red: 0.65, spawn: 5.5,theme: 9, tricks: ['jump', 'switch', 'hide', 'dodge', 'stairs-alt', 'fake', 'burst'] },
  ];

  const api = {
    mulberry32, makeDeck, shuffle, pips, handPips, deal, legalMoves,
    canPlay, play, drawTile, pass, cpuChoose,
    makeSpyBrain, spyObserve, spyDeliver, makeKnowledge, knowledgeForget,
    arrowHit, chainLayout, CHAPTERS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.DominoLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
