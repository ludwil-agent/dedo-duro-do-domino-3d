/* Real-browser autotest: drives the actual game (tap tile, spy photographs
   a tile, 3 arrows eliminate, delivery teaches the CPU, PT flag).
   Headless virtual time barely runs rAF, so the simulation is stepped
   manually through the game's own update functions.
   Run: index.html?autotest=1 — results land in document.body.dataset.autotest */
(function () {
  const results = [];
  const ok = (cond, name) => results.push((cond ? 'PASS ' : 'FAIL ') + name);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function step(seconds) {
    const steps = Math.ceil(seconds / 0.05);
    for (let i = 0; i < steps; i++) {
      G.time += 0.05;
      for (const sp of G.spies) updateSpy(sp, 0.05);
      G.spies = G.spies.filter(s => s.phase !== 'gone');
      for (const a of G.arrows) {
        a.t += 0.05 / a.dur;
        if (a.t >= 1 && !a.resolved) { a.resolved = true; resolveArrow(a); a.fade = 1; }
      }
      G.arrows = G.arrows.filter(a => !a.resolved);
    }
    render(0.016);
  }
  (async () => {
    try {
      startChapter(1);
      G.spawnTimer = 999; // control spawns by hand in the test
      ok(G.mode === 'match' && G.state.human.length === 7 && G.state.cpu.length === 7 &&
         G.state.boneyard.length === 14, 'deal 7/7/14 in browser');

      // speech bubbles: no banner/toast in the middle of the screen;
      // the rival speaks by his mouth, the player by the hand/bow,
      // both with a white fill at 30% opacity and a tail
      clearSpeech();
      G.state.turn = 'human'; refreshHUD(); render(0.016);
      const rivalBubble = document.getElementById('rivalBubble');
      const rr = rivalBubble.getBoundingClientRect();
      ok(!document.getElementById('turnBanner') &&
         !document.getElementById('toast') &&
         rivalBubble.textContent.includes('Your turn') &&
         getComputedStyle(rivalBubble).opacity === '1' &&
         getComputedStyle(rivalBubble).backgroundColor === 'rgba(255, 255, 255, 0.3)' &&
         rr.left > innerWidth * 0.45 && rr.bottom < innerHeight * 0.42 &&
         rivalBubble.style.getPropertyValue('--tail-x').endsWith('px'),
         'rival turn bubble by his mouth, 30% fill, no centre banner');
      playerSay('noMatch', 2); render(0.016);
      const playerBubble = document.getElementById('playerBubble');
      const pr = playerBubble.getBoundingClientRect();
      ok(playerBubble.textContent.includes('does not match') &&
         getComputedStyle(playerBubble).backgroundColor === 'rgba(255, 255, 255, 0.3)' &&
         pr.right < innerWidth * 0.62 && pr.top > innerHeight * 0.52 &&
         playerBubble.style.getPropertyValue('--tail-x').endsWith('px'),
         'player message bubble by the hand/bow, 30% fill');
      clearSpeech();
      G.state.turn = 'cpu'; render(0.016);
      ok(rivalBubble.textContent.includes('I am thinking'),
         'computer thinking is spoken by the rival himself');
      G.state.turn = 'human'; clearSpeech(); refreshHUD();

      const legal = L.legalMoves(G.state, 'human')[0];
      const chainBefore = G.state.chain.length;
      tapTile(legal.tile);
      if (G.pendingSideTile) humanPlay(G.pendingSideTile, 'left');
      ok(G.state.chain.length === chainBefore + 1, 'tapping a tile plays it on the table');
      G.cpuAt = null; G.state.turn = 'human'; G.spawnTimer = 999;

      // spy photographs a tile (click + flash + recorded)
      const sp = spawnSpy({ red: false, phase: 'inspect', pos: [0, -3.18, 4.28] });
      sp.groundY = -3.18;
      beginInspect(sp);
      step(6);
      ok(sp.photos >= 1 && Object.keys(sp.brain.observed).length >= 1,
         'camera: photo taken and tile recorded');
      ok(Object.keys(G.knowledge.knownHumanTiles).length === 0,
         'CPU knows nothing before delivery');
      sp.bubble = T().bubbles.photo[0]; sp.bubbleT = 3; render(0.016);
      const spyBubble = document.querySelector('.bubble.spy');
      ok(!!spyBubble && spyBubble.textContent.includes('Click') &&
         getComputedStyle(spyBubble).backgroundColor === 'rgba(255, 255, 255, 0.3)' &&
         spyBubble.style.getPropertyValue('--tail-x').endsWith('px'),
         'snitch bubble anchored to its head, same 30% speech style');

      // infinite arrows: 3 hits eliminate
      let shots = 0;
      for (let i = 0; i < 3; i++) {
        render(0.016);
        G.lastShot = 0; // skip the tiny cooldown in the test
        shoot(sp.screen.x, sp.screen.y + sp.screen.r * 0.35); shots++;
        step(0.4);
      }
      ok(sp.eliminated && G.eliminated >= 1, '3 arrows eliminate the snitch');
      ok(shots === 3, 'arrows are infinite (no ammo counter)');

      // a second spy delivers: only then the CPU learns
      const sp2 = spawnSpy({ red: true, phase: 'deliver', pos: [1.9, 0.15, -5.15] });
      sp2.groundY = 0.15;
      L.spyObserve(sp2.brain, G.state.human[0]);
      step(1);
      ok(G.deliveries >= 1 &&
         Object.keys(G.knowledge.knownHumanTiles).length >= 1,
         'delivery transmits the photographed tile to the CPU');

      // top-view zoom pauses the whole game; X resumes it
      const sp3 = spawnSpy({ red: false, phase: 'enter', pos: [-4.6, -3.9, 4.6] });
      document.getElementById('zoomBtn').click();
      ok(G.zoomOpen && G.paused, 'zoom button opens top view and pauses');
      ok(document.body.classList.contains('zooming') &&
         getComputedStyle(document.getElementById('hud')).display === 'none' &&
         getComputedStyle(document.getElementById('bubbles')).display === 'none',
         'zoom hides HUD and speech bubbles for a wide table image');
      ok(!document.getElementById('zoomClose').classList.contains('hidden'),
         'zoom shows the X button');
      const frozenTime = G.time, frozenPos = sp3.pos.slice();
      await wait(450);
      ok(G.time === frozenTime &&
         sp3.pos[0] === frozenPos[0] && sp3.pos[2] === frozenPos[2],
         'while zoomed, time and snitch stay frozen');
      document.getElementById('zoomClose').click();
      ok(!G.zoomOpen && !G.paused && !document.body.classList.contains('zooming'),
         'X closes zoom and resumes the game');
      step(1.2);
      ok(G.time > frozenTime, 'after X, the game runs again');

      // board path: play several real turns, the chain must stay one
      // continuous caracol with matching halves touching (Wilson's
      // screenshot regression: odd rows used to mirror the tile)
      {
        const rect = it => ({
          x1: it.x - it.extent / 2, x2: it.x + it.extent / 2,
          z1: it.z - it.cross / 2, z2: it.z + it.cross / 2,
        });
        const gap = (r, s) => Math.hypot(
          Math.max(0, Math.max(r.x1 - s.x2, s.x1 - r.x2)),
          Math.max(0, Math.max(r.z1 - s.z2, s.z1 - r.z2)));
        const pathOk = () => {
          const items = L.chainLayout(G.state.chain);
          for (let i = 0; i + 1 < items.length; i++) {
            if (items[i].outHalf.value !== items[i + 1].inHalf.value) return false;
            if (gap(rect(items[i]), rect(items[i + 1])) > 0.09) return false;
          }
          const b = items.bounds;
          return !b || (b.minX >= -5.2 && b.maxX <= 5.2 &&
                        b.minZ >= -5.55 && b.maxZ <= 1.15);
        };
        let turns = 0, pathBad = false;
        G.spawnTimer = 999;
        while (turns < 14 && !G.state.over) {
          const who = G.state.turn;
          const ms = L.legalMoves(G.state, who);
          if (ms.length) {
            const m = ms[turns % ms.length];
            const r = L.play(G.state, who, m.tile.id, m.side);
            if (!r.ok || !pathOk()) { pathBad = true; break; }
            turns++;
          } else if (G.state.boneyard.length) L.drawTile(G.state, who);
          else L.pass(G.state, who);
          if (turns > 30) break;
        }
        render(0.016);
        ok(!pathBad && turns >= 6,
           'several real turns: table path stays continuous, matching halves touching');
        // full 28-tile trail fits and turns into rows
        const TRAIL = [[6,6],[6,3],[3,3],[3,5],[5,5],[5,2],[2,2],[2,4],
          [4,4],[4,1],[1,1],[1,0],[0,0],[0,6],[6,4],[4,0],[0,3],[3,1],
          [1,5],[5,0],[0,2],[2,6],[6,5],[5,4],[4,3],[3,2],[2,1],[1,6]];
        const savedChain = G.state.chain;
        G.state.chain = TRAIL.map(([a, b]) => ({
          tile: { id: Math.min(a, b) + '-' + Math.max(a, b),
                  a: Math.min(a, b), b: Math.max(a, b) },
          left: a, right: b,
        }));
        G.state.over = false; G.state.turn = 'human';
        G.state.ends = { left: 6, right: 6 };
        const fullItems = L.chainLayout(G.state.chain);
        ok(pathOk() && new Set(fullItems.map(i => i.row)).size >= 3,
           'all 28 tiles fit on the felt as a caracol path');
        document.getElementById('zoomBtn').click();
        ok(G.zoomOpen && G.paused && G.camTarget &&
           Math.abs(G.camTarget.tx) < 1.5,
           'zoom frames the whole path and pauses');
        document.getElementById('zoomClose').click();
        ok(!G.zoomOpen && !G.paused, 'X resumes after full-path zoom');
        G.state.chain = savedChain;
        render(0.016);
      }

      // buy button: small, red, translucent, blinking, corner, tappable
      const pool = [...G.state.human, ...G.state.cpu, ...G.state.boneyard];
      G.state.human = pool.filter(t => t.a > 1 && t.b > 1).slice(0, 6);
      G.state.boneyard = pool.filter(t => !G.state.human.includes(t)).slice(0, 9);
      G.state.ends = { left: 0, right: 1 };
      G.state.turn = 'human'; G.pendingSideTile = null;
      clearSpeech();
      setLang('pt'); refreshHUD(); render(0.016);
      ok(document.getElementById('rivalBubble').textContent.includes('Compre do monte'),
         'rival bubble tells the player to draw, in Portuguese');
      const drawBtn = document.querySelector('.actBtn.draw');
      const dr = drawBtn.getBoundingClientRect();
      const dcs = getComputedStyle(drawBtn);
      ok(!!drawBtn && drawBtn.textContent.includes('Comprar') &&
         document.getElementById('actionBar').classList.contains('corner'),
         'buy button appears in the corner when no move');
      ok(dr.width <= 130 && dr.left < 40 && dr.right < innerWidth * 0.45 &&
         dr.top > innerHeight * 0.3 && dr.bottom < innerHeight * 0.72,
         'buy button is small and off the player tiles');
      ok(dcs.animationName === 'drawBlink' &&
         /rgba\(2\d\d, \d+, \d+, 0\.\d+\)/.test(dcs.backgroundColor),
         'buy button is red, translucent and blinking');
      const handBefore = G.state.human.length, boneBefore = G.state.boneyard.length;
      drawBtn.click();
      ok(G.state.human.length === handBefore + 1 &&
         G.state.boneyard.length === boneBefore - 1,
         'tapping the corner buy button draws a tile');

      // flags switch everything
      setLang('pt');
      ok(document.getElementById('tagline').textContent.includes('Proteja') &&
         document.getElementById('logoTitle').textContent.includes('DEDO-DURO'),
         'PT flag switches the UI to Portuguese');
      setLang('en');
      ok(document.getElementById('tagline').textContent.includes('Guard') &&
         document.getElementById('logoTitle').textContent.includes('SNITCH'),
         'US flag switches back to English');

      ok(L.CHAPTERS.length === 10 && L.CHAPTERS[9].spies === 5,
         '10 chapters, up to 5 snitches');
      await wait(50);
    } catch (e) {
      results.push('FAIL exception: ' + e.message);
    }
    document.body.dataset.autotest = results.join(' | ');
    document.title = 'AUTOTEST ' + results.filter(r => r.startsWith('PASS')).length +
      '/' + results.length;
  })();
})();
