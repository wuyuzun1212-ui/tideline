// TIDELINE — lure, bite, and the fight: Tension / Stamina / Distance.
// Reel shortens distance but loads the line. Release sheds tension and gives
// ground. Pull steers the fish — into a counter-current to let the sea tire
// it, or against its telegraphed dash for a Perfect Counter.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;
  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var creakT = 0;

  T.rodTip = function () {
    var bob = Math.sin(G.time * 1.4) * 4;
    return { x: G.boatX + 108, y: T.SURFACE - 92 + bob };
  };

  T.updateLure = function (dt) {
    var lure = G.lure, input = T.input;
    var sink = T.hasUpgrade('deep') ? 1.4 : 1;

    if (input.pointer.down) {
      // Drag the lure toward the pointer.
      lure.vx += (input.pointer.x - lure.x) * 6 * dt;
      lure.vy += (input.pointer.y - lure.y) * 6 * dt * sink;
    } else {
      lure.vx += input.pullX * 620 * dt;
      lure.vy += input.pullY * 620 * dt * sink;
      lure.vy += 26 * dt; // gentle sink
    }
    var c = T.currentAt(lure.x, lure.y);
    if (c) lure.vx += c.dir * 34 * c.strength * dt;

    lure.vx *= Math.pow(0.12, dt); lure.vy *= Math.pow(0.12, dt);
    lure.x = clamp(lure.x + lure.vx * dt, 36, T.W - 36);
    lure.y = clamp(lure.y + lure.vy * dt, T.SURFACE + 26, T.H - 42);

    // The nearest interested fish inspects the lure; interest fills, then bite.
    var best = null, bestD = 1e9;
    for (var i = 0; i < G.fishes.length; i++) {
      var f = G.fishes[i];
      if (f.hooked) continue;
      if (f.sp.id === 'king' && !G.legendarySpawned) continue; // a rumour, not yet prey
      var d = Math.hypot(f.x - lure.x, f.y - lure.y);
      var radius = 46 + f.sp.size * 0.55;
      if (d < radius && d < bestD) { best = f; bestD = d; }
    }
    if (best) {
      if (lure.target !== best) { lure.target = best; lure.interest = 0; }
      var rate = (T.hasUpgrade('bait') ? 2 : 1) * (best.sp.behaviour === 'puff' && best.puff > 0.5 ? 0.35 : 1);
      lure.interest += dt * rate * (1.6 - bestD / 160);
      // The fish turns toward the lure — the bite reads before it happens.
      best.vx += ((lure.x - best.x) * 1.6 - best.vx) * dt * 2;
      best.vy += ((lure.y - best.y) * 1.6 - best.vy) * dt * 2;
      if (lure.interest >= 1) T.hookFish(best);
    } else {
      lure.target = null;
      lure.interest = Math.max(0, lure.interest - dt * 2);
    }
  };

  T.hookFish = function (fish) {
    fish.hooked = true;
    fish.state = 'rest';
    fish.stateT = 1.1;
    fish.stamina = fish.staminaMax;
    G.hooked = fish;
    G.phase = 'fight';
    G.tension = 18;
    G.combo = 0;
    G.lure.target = null; G.lure.interest = 0;
    G.message = 'HOLD to reel · arrows pull · release to give line';
    T.sound.bite();
    T.burst(fish.x, fish.y, '#eef3df', 16, 130, -80);
    T.floater(fish.x, fish.y - fish.sp.size * 0.7, fish.sp.name.toUpperCase() + ' ON!', T.PAL.cream, 22);
    if (fish.y < T.SURFACE + 90) T.splashAt(fish.x, 1);
  };

  function endFight() {
    if (G.hooked) G.hooked.hooked = false;
    G.hooked = null;
    G.tension = 0; G.combo = 0;
    G.lure.x = G.boatX + 150; G.lure.y = T.SURFACE + 130;
    G.lure.vx = 0; G.lure.vy = 0;
    if (G.phase === 'fight') G.phase = 'fishing';
  }

  T.catchFish = function (fish) {
    var big = fish.sp.stars >= 3;
    T.recordCatch(fish);
    G.fishes.splice(G.fishes.indexOf(fish), 1);
    endFight();
    // The one-second catch: leap, splash, weight, coins.
    G.shake = Math.max(G.shake, big ? 7 : 3);
    T.splashAt(G.boatX + 60, big ? 2.2 : 1.1);
    T.burst(G.boatX + 60, T.SURFACE - 30, T.PAL.gold, big ? 30 : 14, 170, 300);
    T.sound.catchFish(big);
    setTimeout(function () { T.sound.coin(); }, 260);
    T.floater(G.boatX + 60, T.SURFACE - 120,
      fish.sp.name.toUpperCase() + '  ' + (Math.round(fish.kg * 10) / 10) + ' kg', T.PAL.cream, big ? 30 : 22);
    T.floater(G.boatX + 60, T.SURFACE - 88, '+$' + fish.value, T.PAL.gold, 26);
    if (fish.sp.id === 'king') {
      T.showBanner('LEGENDARY CATCH', 'The Abyssal King · ' + Math.round(fish.kg) + ' kg');
      T.endExpedition();
      return;
    }
    G.message = 'Logged and sold. Choose the next prey.';
    T.maybeSpawnLegendary();
    // Restock the sea so the bay never empties.
    var restock = ['mackerel', 'puffer', 'tuna', 'sword', 'angler', 'squid'];
    var id = restock[Math.floor(Math.random() * restock.length)];
    var sp = T.speciesById(id);
    T.spawnFish(id, Math.random() < 0.5 ? 80 : T.W - 80, T.depthY((sp.depth[0] + sp.depth[1]) / 2));
    if (G.sinceUpgrade >= 3) T.offerUpgrades();
  };

  T.snapLine = function (fish) {
    T.sound.snap();
    G.shake = Math.max(G.shake, 6);
    T.floater(fish.x, fish.y - 50, 'LINE SNAPPED!', T.PAL.brick, 26);
    T.showBanner('THE LINE GAVE WAY', fish.sp.name + ' escapes into the deep');
    fish.state = 'swim'; fish.stateT = 2;
    endFight();
    G.message = 'Too much tension. Release before the gauge red-lines.';
  };

  T.updateFight = function (dt) {
    var f = G.hooked;
    if (!f) { G.phase = 'fishing'; return; }
    var input = T.input, sp = f.sp;
    var tip = T.rodTip();
    var dx = f.x - tip.x, dy = f.y - tip.y;
    var dist = Math.hypot(dx, dy) || 1;
    var ux = dx / dist, uy = dy / dist; // from rod tip toward fish
    var stamina01 = f.stamina / f.staminaMax;
    var cap = T.tensionCap();

    var thrust = T.fightThrust(f, dt);

    // --- Perfect Counter: pull against the telegraphed dash. ---
    var pullMag = Math.hypot(input.pullX, input.pullY);
    if (f.state === 'telegraph' && !f.countered && pullMag > 0.45) {
      var against = -(input.pullX * f.dashDir); // pulling opposite the dash
      if (against > 0.55) {
        f.countered = true;
        G.combo++; G.counters++;
        var drain = 20 * (T.hasUpgrade('counter') ? 1.5 : 1);
        f.stamina = Math.max(0, f.stamina - drain);
        f.state = 'rest'; f.stateT = 1.8;
        G.tension = Math.max(8, G.tension - 26);
        G.slowmo = 0.35; G.shake = Math.max(G.shake, 5);
        T.sound.counter();
        T.burst(f.x, f.y, T.PAL.gold, 26, 210, -40);
        // The reward hugs the fish's flank, small enough that the animal
        // stays the headline and the tension gauge keeps the alarm.
        T.showBanner('PERFECT COUNTER' + (G.combo > 1 ? ' ×' + G.combo : ''), '',
          { x: f.x, y: f.y + sp.size * 0.72, size: 20 });
        G.counterFlash = 0.9; // keeps the force arrows up for the payoff beat
      }
    }

    // --- Forces on the fish. ---
    var fx = thrust.x, fy = thrust.y;
    // Pull steers the fish; stronger when the line is loaded.
    fx += input.pullX * 300;
    fy += input.pullY * 240;

    // Current: fighting the flow drains stamina — borrow the sea.
    var current = T.currentAt(f.x, f.y);
    var inCounterCurrent = false;
    if (current) {
      fx += current.dir * 120 * current.strength;
      if (f.state === 'dash' && Math.sign(f.dashDir) !== current.dir) inCounterCurrent = true;
      // The counter window: the fish's own momentum still drives it
      // against the flow, so the borrowed current keeps draining it.
      if (G.counterFlash > 0 && Math.sign(f.dashDir) !== current.dir) inCounterCurrent = true;
      if (input.pullX !== 0 && Math.sign(input.pullX) === current.dir && f.state !== 'rest') inCounterCurrent = true;
      if (inCounterCurrent) {
        // The assist is real: counter-current drain runs at 1.5x the base rate.
        f.stamina = Math.max(0, f.stamina - 7.5 * 1.5 * current.strength * dt);
        // The assist label rides the current band in render.js.
      }
    }

    // Reel drags the fish toward the boat; release lets it run.
    var reelRate = 0;
    if (input.reel && !input.release) {
      reelRate = (T.hasUpgrade('reel') ? 1.3 : 1) * (185 - 85 * stamina01); // an exhausted fish comes to hand
      fx -= ux * reelRate * 2.4;
      fy -= uy * reelRate * 2.4;
    } else if (input.release) {
      fx += ux * 60; fy += uy * 60;
    }

    f.vx += (fx - f.vx) * Math.min(1, dt * 2.6);
    f.vy += (fy - f.vy) * Math.min(1, dt * 2.6);
    f.x = clamp(f.x + f.vx * dt, 46, T.W - 46);
    f.y = clamp(f.y + f.vy * dt, T.SURFACE + 34, T.H - 40);

    // --- Tension bookkeeping. ---
    var load = sp.power * (0.35 + 0.85 * stamina01);
    if (f.state === 'dash') load *= 1.9;
    if (input.reel && !input.release) {
      G.tension += (16 + 30 * load) * (T.hasUpgrade('reel') ? 1.15 : 1) * dt;
      f.stamina = Math.max(0, f.stamina - (2.2 + 3.4 * (1 - stamina01)) * dt);
    } else if (input.release) {
      G.tension -= 58 * dt;
    } else {
      G.tension += (load * 7 - 13) * dt;
    }
    if (pullMag > 0.45 && f.state === 'dash') G.tension += 14 * dt;
    G.tension = clamp(G.tension, 0, cap + 30);

    // Rod creaks as the line approaches its limit.
    creakT -= dt;
    if (G.tension > cap * 0.62 && creakT <= 0) {
      T.sound.creak(G.tension / cap);
      creakT = 0.28;
    }

    // Spray where the line cuts the surface.
    if (Math.random() < dt * (4 + G.tension * 0.12)) {
      var sx = tip.x + ux * ((T.SURFACE - tip.y) / (uy || 0.001));
      if (sx > 0 && sx < T.W) T.splashAt(sx, 0.35);
    }

    // Directional wake while the fish surges.
    if (f.state === 'dash' && Math.random() < dt * 40) {
      G.particles.push({
        x: f.x - f.dashDir * sp.size * 0.5, y: f.y + (Math.random() - 0.5) * sp.size * 0.4,
        vx: -f.dashDir * (60 + Math.random() * 90), vy: (Math.random() - 0.5) * 60,
        life: 0.5 + Math.random() * 0.4, t: 0, r: 2 + Math.random() * 3.4,
        color: '#eef3df', gravity: -30
      });
    }

    G.fight = {
      distance: Math.max(0, (dist - 60) / 11),
      stamina01: f.stamina / f.staminaMax,
      tension01: G.tension / cap,
      state: f.state,
      currentAssist: inCounterCurrent,
      // For the causality arrows: which way the fish drives, which way the
      // sea flows, which way the player is hauling.
      dashDir: f.dashDir,
      currentDir: current ? current.dir : 0,
      pullX: input.pullX
    };

    if (G.tension >= cap) { T.snapLine(f); return; }
    if (dist < 148 && f.stamina / f.staminaMax < 0.72) { T.catchFish(f); return; }
    if (dist > 980) {
      T.showBanner('IT SPOOLS YOU', 'The fish took every metre of line');
      f.state = 'swim';
      endFight();
    }
  };
})();
