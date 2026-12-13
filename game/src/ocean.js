// TIDELINE — ocean system: current zones, ambient life, surface water.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;

  // Two visible current bands. Pull a hooked fish against the flow and the
  // sea does your work: its stamina drains while it fights the current.
  T.currents = [
    { y0: 0.30, y1: 0.46, dir: 1,  strength: 1.0, label: 'WARM CURRENT' },
    { y0: 0.62, y1: 0.80, dir: -1, strength: 1.35, label: 'COLD CURRENT' }
  ];

  T.currentAt = function (x, y) {
    for (var i = 0; i < T.currents.length; i++) {
      var c = T.currents[i];
      if (y >= T.depthY(c.y0) && y <= T.depthY(c.y1)) return c;
    }
    return null;
  };

  // Deterministic scenery: clustered kelp blades, branching/fan coral,
  // rock walls left, reef right, open channel in the middle.
  T.scenery = null;
  T.buildScenery = function () {
    var rng = T.makeRng(987654);
    var kelp = [], coral = [], i, j;
    // Kelp in uneven clusters, denser near the rock wall and reef.
    var clusterX = [70, 150, 235, 420, 760, 905, 1030, 1140, 1225];
    for (i = 0; i < clusterX.length; i++) {
      var blades = 3 + Math.floor(rng() * 5);
      for (j = 0; j < blades; j++) {
        kelp.push({
          x: clusterX[i] + (rng() - 0.5) * 64,
          h: 60 + rng() * 165, sway: rng() * 6.28,
          w: 7 + rng() * 8, lean: (rng() - 0.5) * 46, tone: rng()
        });
      }
    }
    for (i = 0; i < 18; i++) {
      coral.push({
        x: 40 + rng() * (T.W - 80), r: 14 + rng() * 30,
        hue: rng(), kind: rng() < 0.55 ? 'branch' : 'fan', seed: rng() * 6.28
      });
    }
    var plankton = [];
    for (i = 0; i < 90; i++) plankton.push({ x: rng() * T.W, y: T.SURFACE + rng() * (T.H - T.SURFACE), r: 0.8 + rng() * 1.8, drift: 0.4 + rng() });
    T.scenery = { kelp: kelp, coral: coral, plankton: plankton };
  };
  T.buildScenery();

  T.updateOcean = function (dt) {
    // Bubbles rise and wobble; new ones vent from the wreck and kelp beds.
    if (Math.random() < dt * 6) {
      G.bubbles.push({ x: 120 + Math.random() * (T.W - 240), y: T.H - 30, r: 1.5 + Math.random() * 3.5, vy: 22 + Math.random() * 30, wob: Math.random() * 6.28 });
    }
    for (var i = G.bubbles.length - 1; i >= 0; i--) {
      var b = G.bubbles[i];
      b.y -= b.vy * dt; b.wob += dt * 3; b.x += Math.sin(b.wob) * 12 * dt;
      var c = T.currentAt(b.x, b.y);
      if (c) b.x += c.dir * 26 * c.strength * dt;
      if (b.y < T.SURFACE + 4) G.bubbles.splice(i, 1);
    }
    for (var j = G.ripples.length - 1; j >= 0; j--) {
      var r = G.ripples[j];
      r.r += 46 * dt; r.a -= dt * 0.9;
      if (r.a <= 0) G.ripples.splice(j, 1);
    }
  };

  T.addRipple = function (x, big) {
    G.ripples.push({ x: x, r: big ? 14 : 6, a: 0.75 });
    if (G.ripples.length > 24) G.ripples.shift();
  };
})();
