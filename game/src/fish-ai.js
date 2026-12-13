// TIDELINE — fish behaviour. Each species swims with its own character before
// it is hooked, and fights with telegraphed dashes once it is on the line.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Free-swimming behaviour per species.
  T.updateFish = function (f, dt) {
    if (f.hooked) return; // the fight drives hooked fish (line-physics.js)
    var sp = f.sp;
    f.phase += dt * sp.freq;
    f.stateT -= dt;

    var targetVx = f.dir * sp.speed * 0.55;
    var targetVy = Math.sin(f.phase * 0.35) * 14;

    switch (sp.behaviour) {
      case 'school': {
        // Sardines hold formation around the school centre.
        var cx = 0, cy = 0, n = 0;
        for (var i = 0; i < G.fishes.length; i++) {
          var o = G.fishes[i];
          if (o.sp.id === 'sardine' && !o.hooked) { cx += o.x; cy += o.y; n++; }
        }
        if (n) {
          cx /= n; cy /= n;
          targetVx += (cx - f.x) * 0.55;
          targetVy += (cy - f.y) * 0.8;
          if (Math.abs(targetVx) > 4) f.dir = targetVx > 0 ? 1 : -1;
        }
        break;
      }
      case 'dart': // mackerel: quick direction flicks
        if (f.stateT <= 0) { f.dir = Math.random() < 0.5 ? -1 : 1; f.stateT = 0.7 + Math.random() * 1.4; }
        targetVx = f.dir * sp.speed * (0.7 + 0.5 * Math.abs(Math.sin(f.phase * 0.5)));
        break;
      case 'puff': { // puffer: slow drift, inflates when the lure comes close
        var d = Math.hypot(G.lure.x - f.x, G.lure.y - f.y);
        f.puff += ((d < 130 && G.phase === 'fishing' ? 1 : 0) - f.puff) * dt * 3;
        targetVx = f.dir * sp.speed * 0.5;
        break;
      }
      case 'dash': // tuna: long straight patrols, sudden surges
        if (f.stateT <= 0) { f.state = f.state === 'surge' ? 'swim' : 'surge'; f.stateT = f.state === 'surge' ? 0.9 : 2.4 + Math.random() * 2; }
        targetVx = f.dir * sp.speed * (f.state === 'surge' ? 1.5 : 0.55);
        break;
      case 'reverse': // swordfish: reverses without warning
        if (f.stateT <= 0) { f.dir *= -1; f.stateT = 1.6 + Math.random() * 2.6; }
        targetVx = f.dir * sp.speed * 0.8;
        break;
      case 'lure': // anglerfish: hangs almost still, light swaying
        targetVx = Math.sin(f.phase * 0.22) * 16;
        targetVy = Math.cos(f.phase * 0.3) * 10;
        if (Math.abs(targetVx) > 3) f.dir = targetVx > 0 ? 1 : -1;
        break;
      case 'dive': // squid: pulses, sinks and rises
        targetVy = Math.sin(f.phase * 0.45) * 46;
        targetVx = f.dir * sp.speed * (0.35 + 0.4 * Math.max(0, Math.sin(f.phase)));
        break;
      case 'legend': // the King circles deep and slow
        targetVx = f.dir * sp.speed * 0.5;
        targetVy = Math.sin(f.phase * 0.3) * 20;
        break;
    }

    // Bystanders flee the fight zone — the struggle reads in the water.
    if (G.phase === 'fight' && G.hooked) {
      var fdx = f.x - G.hooked.x, fdy = f.y - G.hooked.y;
      var fd = Math.hypot(fdx, fdy);
      if (fd < 300 && fd > 1) {
        targetVx += (fdx / fd) * 190 * (1 - fd / 300);
        targetVy += (fdy / fd) * 120 * (1 - fd / 300);
        if (Math.abs(targetVx) > 4) f.dir = targetVx > 0 ? 1 : -1;
      }
    }

    // Stay in the species' depth band and inside the sea.
    var top = T.depthY(sp.depth[0]), bottom = T.depthY(sp.depth[1]);
    if (f.y < top) targetVy += (top - f.y) * 1.4;
    if (f.y > bottom) targetVy += (bottom - f.y) * 1.4;
    var margin = sp.id === 'king' ? -40 : 70; // the King's tail may leave frame
    if (f.x < margin) { f.dir = 1; targetVx = Math.abs(targetVx); }
    if (f.x > T.W - margin) { f.dir = -1; targetVx = -Math.abs(targetVx); }

    var c = T.currentAt(f.x, f.y);
    if (c) targetVx += c.dir * 20 * c.strength;

    f.vx += (targetVx - f.vx) * Math.min(1, dt * 2.2);
    f.vy += (targetVy - f.vy) * Math.min(1, dt * 2.2);
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (sp.behaviour !== 'school' && Math.abs(f.vx) > 6) f.dir = f.vx > 0 ? 1 : -1;
  };

  T.updateAllFish = function (dt) {
    for (var i = 0; i < G.fishes.length; i++) T.updateFish(G.fishes[i], dt);
  };

  // Fight brain: rest -> telegraph (arch + tail load) -> dash -> rest.
  // Returns the fish's own thrust this frame; line-physics adds the rest.
  T.fightThrust = function (f, dt) {
    var sp = f.sp;
    f.phase += dt * sp.freq * (f.state === 'dash' ? 1.8 : 1);
    f.stateT -= dt;
    var stamina01 = f.stamina / f.staminaMax;

    if (f.state === 'rest' && f.stateT <= 0 && stamina01 > 0.12) {
      f.state = 'telegraph';
      f.stateT = 0.75;
      f.countered = false;
      // Dash away from the boat, sometimes diving.
      f.dashDir = f.x < G.boatX ? -1 : 1;
      if (sp.behaviour === 'reverse' && Math.random() < 0.45) f.dashDir *= -1;
      f.dashY = sp.behaviour === 'dive' || sp.behaviour === 'legend' ? 0.75 : (Math.random() - 0.5) * 0.9;
    } else if (f.state === 'telegraph' && f.stateT <= 0) {
      f.state = 'dash';
      f.stateT = 0.85;
      T.burst(f.x, f.y, '#cfe4d8', 10, 90, -60);
    } else if (f.state === 'dash' && f.stateT <= 0) {
      f.state = 'rest';
      f.stateT = 1.5 + Math.random() * 1.6 + (1 - stamina01) * 1.6;
    }

    var thrust = { x: 0, y: 0 };
    if (f.state === 'dash') {
      var power = sp.speed * 2.6 * (0.45 + 0.55 * stamina01);
      thrust.x = f.dashDir * power;
      thrust.y = f.dashY * power * 0.7;
      f.dir = f.dashDir;
    } else if (f.state === 'telegraph') {
      thrust.x = -f.dashDir * 26; // coiling back before the surge
      f.dir = f.dashDir;
    } else {
      thrust.x = (f.x < G.boatX ? -1 : 1) * sp.speed * 0.5 * (0.4 + 0.6 * stamina01);
      thrust.y = Math.sin(f.phase * 0.6) * 26;
      if (Math.abs(f.vx) > 8) f.dir = f.vx > 0 ? 1 : -1;
    }
    return thrust;
  };

  T.clamp = clamp;
})();
