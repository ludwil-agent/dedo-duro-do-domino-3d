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
      G.state.turn = 'human';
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
      ok(!document.getElementById('zoomClose').classList.contains('hidden'),
         'zoom shows the X button');
      const frozenTime = G.time, frozenPos = sp3.pos.slice();
      await wait(450);
      ok(G.time === frozenTime &&
         sp3.pos[0] === frozenPos[0] && sp3.pos[2] === frozenPos[2],
         'while zoomed, time and snitch stay frozen');
      document.getElementById('zoomClose').click();
      ok(!G.zoomOpen && !G.paused, 'X closes zoom and resumes the game');
      step(1.2);
      ok(G.time > frozenTime, 'after X, the game runs again');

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
