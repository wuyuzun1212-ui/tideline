// TIDELINE — renderer: layered retro-maritime illustration, all Canvas-drawn.
// Sky and lighthouse, red boat, light rays, currents, wreck, kelp, fish with
// travelling body waves, and the taut line that sells the fight.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G, PAL = T.PAL;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  function mix(h1, h2, t) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')';
  }
  T.mix = mix;

  function drawSky(ctx, t) {
    var g = ctx.createLinearGradient(0, 0, 0, T.SURFACE);
    g.addColorStop(0, '#f7d9a8'); g.addColorStop(0.55, PAL.apricot); g.addColorStop(1, '#e08a5a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, T.W, T.SURFACE);
    // Sun low over the water.
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.arc(1058, 96, 40, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,160,0.35)';
    ctx.beginPath(); ctx.arc(1058, 96, 62, 0, 6.29); ctx.fill();
    // Clouds: irregular layered shapes, each bump its own tone.
    var clouds = [[210, 52, 1], [520, 34, 0.7], [820, 66, 0.85], [1180, 40, 0.6]];
    for (var i = 0; i < clouds.length; i++) {
      var cx = (clouds[i][0] + t * 4) % (T.W + 280) - 140, cy = clouds[i][1], cs = clouds[i][2];
      var bumps = [[0, 0, 66, 15], [-52, 6, 42, 11], [48, 5, 50, 12], [-18, -9, 38, 12], [26, -7, 30, 10], [74, 10, 30, 8]];
      for (var bi = 0; bi < bumps.length; bi++) {
        ctx.fillStyle = bi % 2 ? 'rgba(244,232,200,0.72)' : 'rgba(250,238,210,0.92)';
        ctx.beginPath();
        ctx.ellipse(cx + bumps[bi][0] * cs, cy + bumps[bi][1] * cs, bumps[bi][2] * cs, bumps[bi][3] * cs, 0, 0, 6.29);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(224,150,110,0.35)';
      ctx.beginPath(); ctx.ellipse(cx + 6 * cs, cy + 13 * cs, 72 * cs, 7 * cs, 0, 0, 6.29); ctx.fill();
    }
    // Distant headland + lighthouse (left), island (right).
    ctx.fillStyle = '#7a5a52';
    ctx.beginPath();
    ctx.moveTo(0, T.SURFACE); ctx.lineTo(0, 118); ctx.quadraticCurveTo(90, 92, 190, 122);
    ctx.quadraticCurveTo(260, 142, 330, T.SURFACE); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d4a4a';
    ctx.beginPath();
    ctx.moveTo(T.W, T.SURFACE); ctx.lineTo(T.W, 132); ctx.quadraticCurveTo(1170, 112, 1090, T.SURFACE);
    ctx.closePath(); ctx.fill();
    // Lighthouse with stripes and a sweeping beam.
    var lx = 296, ly = 158;
    ctx.save();
    ctx.translate(lx, ly); ctx.scale(0.82, 0.82);
    ctx.fillStyle = 'rgba(255,240,190,0.20)';
    ctx.beginPath(); ctx.moveTo(0, -34);
    var beam = Math.sin(t * 0.35) * 0.5 + 0.25;
    ctx.lineTo(Math.cos(beam) * 330, -34 + Math.sin(beam) * 330);
    ctx.lineTo(Math.cos(beam + 0.16) * 330, -34 + Math.sin(beam + 0.16) * 330);
    ctx.closePath(); ctx.fill();
    for (var s2 = 0; s2 < 4; s2++) {
      ctx.fillStyle = s2 % 2 ? PAL.cream : PAL.brick;
      var wTop = 11 - s2 * 1.4, wBot = 12.4 - s2 * 1.4, yTop = -s2 * 17, yBot = yTop + 17;
      ctx.beginPath();
      ctx.moveTo(-wBot, yBot); ctx.lineTo(wBot, yBot); ctx.lineTo(wTop, yTop - 17 + 17);
      ctx.lineTo(wTop, yTop); ctx.lineTo(-wTop, yTop); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = PAL.ink; ctx.fillRect(-8, -76, 16, 10);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-5, -74, 10, 6);
    ctx.restore();
    // Gulls.
    ctx.strokeStyle = 'rgba(60,50,50,0.7)'; ctx.lineWidth = 2;
    for (var gi = 0; gi < 5; gi++) {
      var gx = (gi * 270 + t * 14) % (T.W + 80) - 40;
      var gy = 44 + gi * 13 + Math.sin(t * 1.3 + gi) * 5;
      var flap = Math.sin(t * 6 + gi * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 11, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 11, gy + flap);
      ctx.stroke();
    }
  }

  function drawSea(ctx, t) {
    var g = ctx.createLinearGradient(0, T.SURFACE, 0, T.H);
    g.addColorStop(0, '#5fb3a4'); g.addColorStop(0.22, PAL.teal);
    g.addColorStop(0.55, '#1b5568'); g.addColorStop(0.82, PAL.deep); g.addColorStop(1, PAL.ink);
    ctx.fillStyle = g; ctx.fillRect(0, T.SURFACE, T.W, T.H - T.SURFACE);

    // Sun glitter path.
    ctx.fillStyle = 'rgba(236,166,106,0.16)';
    ctx.beginPath();
    ctx.moveTo(1000, T.SURFACE); ctx.lineTo(1116, T.SURFACE);
    ctx.lineTo(1180, T.H); ctx.lineTo(930, T.H); ctx.closePath(); ctx.fill();

    // Light rays: varied widths, soft broken shafts.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var raySpec = [[120, 90, 0.10, 420], [330, 42, 0.07, 300], [520, 130, 0.12, 470],
                   [760, 56, 0.08, 340], [950, 104, 0.11, 440], [1150, 48, 0.07, 290]];
    for (var i = 0; i < raySpec.length; i++) {
      var rx = raySpec[i][0] + Math.sin(t * 0.18 + i * 1.7) * 18;
      var rw = raySpec[i][1], ra = raySpec[i][2], rl = raySpec[i][3];
      var grad = ctx.createLinearGradient(0, T.SURFACE, 0, T.SURFACE + rl);
      grad.addColorStop(0, 'rgba(244,232,200,' + ra + ')');
      grad.addColorStop(0.6, 'rgba(244,232,200,' + (ra * 0.45) + ')');
      grad.addColorStop(1, 'rgba(244,232,200,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx, T.SURFACE); ctx.lineTo(rx + rw, T.SURFACE);
      ctx.lineTo(rx + rw + rl * 0.32, T.SURFACE + rl); ctx.lineTo(rx + rl * 0.32, T.SURFACE + rl);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Current bands: curved flow lines and fading motes, no chevron wallpaper.
    for (var ci = 0; ci < T.currents.length; ci++) {
      var c = T.currents[ci];
      var y0 = T.depthY(c.y0), y1 = T.depthY(c.y1);
      ctx.fillStyle = c.dir > 0 ? 'rgba(131,201,181,0.09)' : 'rgba(90,140,190,0.11)';
      ctx.fillRect(0, y0, T.W, y1 - y0);
      ctx.lineCap = 'round';
      for (var row = 0; row < 3; row++) {
        var baseY = y0 + (y1 - y0) * (0.24 + row * 0.27);
        ctx.strokeStyle = 'rgba(244,232,200,' + (0.16 + row * 0.05) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var fx = -40; fx <= T.W + 40; fx += 32) {
          var fy = baseY + Math.sin(fx * 0.008 + t * 1.6 * c.dir + row * 2.1) * 7;
          if (fx === -40) ctx.moveTo(fx, fy); else ctx.lineTo(fx, fy);
        }
        ctx.stroke();
        // Motes riding the flow, fading in and out along the band.
        for (var mi = 0; mi < 14; mi++) {
          var mx = ((mi * 173 + row * 61 + t * 58 * c.dir * c.strength) % (T.W + 80) + T.W + 80) % (T.W + 80) - 40;
          var my = baseY + Math.sin(mx * 0.008 + t * 1.6 * c.dir + row * 2.1) * 7;
          ctx.fillStyle = 'rgba(244,232,200,0.4)';
          ctx.beginPath(); ctx.arc(mx, my, 2.1, 0, 6.29); ctx.fill();
          ctx.strokeStyle = 'rgba(244,232,200,0.3)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(mx - c.dir * 16, my); ctx.lineTo(mx - c.dir * 4, my); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(244,232,200,0.62)';
      ctx.font = '600 11px Georgia, serif';
      if (c.dir > 0) { ctx.textAlign = 'left'; ctx.fillText(c.label + '  →', 452, y0 + 17); }
      else { ctx.textAlign = 'right'; ctx.fillText('←  ' + c.label, T.W - 64, y0 + 17); }
    }

    // Seabed: rock wall lower-left, coral reef lower-right, open channel between.
    var sc = T.scenery;
    ctx.fillStyle = '#0d2c3c';
    ctx.beginPath(); ctx.moveTo(0, T.H);
    for (var bx = 0; bx <= T.W; bx += 64) ctx.lineTo(bx, T.H - 24 - Math.sin(bx * 0.011 + 2) * 11);
    ctx.lineTo(T.W, T.H); ctx.closePath(); ctx.fill();
    // Left rock wall with strata — the King's dark doorway.
    ctx.fillStyle = '#0a2434';
    ctx.beginPath();
    ctx.moveTo(0, T.H); ctx.lineTo(0, 470);
    ctx.lineTo(52, 512); ctx.lineTo(38, 566); ctx.lineTo(96, 606);
    ctx.lineTo(150, 652); ctx.lineTo(238, 686); ctx.lineTo(330, T.H);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(131,201,181,0.14)'; ctx.lineWidth = 3;
    var strata = [[0, 540, 70, 580], [0, 596, 120, 640], [0, 652, 190, 692]];
    for (var si2 = 0; si2 < strata.length; si2++) {
      ctx.beginPath();
      ctx.moveTo(strata[si2][0], strata[si2][1]);
      ctx.quadraticCurveTo(40, strata[si2][1] + 16, strata[si2][2], strata[si2][3]);
      ctx.stroke();
    }
    // Right reef shelf.
    ctx.fillStyle = '#10303f';
    ctx.beginPath();
    ctx.moveTo(T.W, T.H); ctx.lineTo(T.W, 560);
    ctx.lineTo(1210, 596); ctx.lineTo(1150, 640); ctx.lineTo(1050, 678);
    ctx.lineTo(940, T.H); ctx.closePath(); ctx.fill();
    drawWreck(ctx, 1010, T.H - 34, t);
    // Kelp: curved filled blades in clusters, never bamboo sticks.
    for (var ki = 0; ki < sc.kelp.length; ki++) {
      var kelp = sc.kelp[ki];
      var sway = Math.sin(t * 0.85 + kelp.sway) * 14;
      var baseY2 = T.H - 22, tipX = kelp.x + kelp.lean + sway, tipY = baseY2 - kelp.h;
      var midX = kelp.x + kelp.lean * 0.35 + sway * 0.4, midY = baseY2 - kelp.h * 0.55;
      ctx.fillStyle = kelp.tone < 0.4 ? 'rgba(38,96,72,0.88)' : kelp.tone < 0.75 ? 'rgba(52,124,84,0.88)' : 'rgba(76,148,98,0.85)';
      ctx.beginPath();
      ctx.moveTo(kelp.x - kelp.w / 2, baseY2);
      ctx.quadraticCurveTo(midX - kelp.w * 0.42, midY, tipX, tipY);
      ctx.quadraticCurveTo(midX + kelp.w * 0.42, midY, kelp.x + kelp.w / 2, baseY2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,60,44,0.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(kelp.x, baseY2);
      ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
    }
    // Coral: branching staghorn and sea fans, not orange ellipses.
    for (var coi = 0; coi < sc.coral.length; coi++) {
      var coral = sc.coral[coi];
      var cy2 = T.H - 26;
      if (coral.kind === 'branch') {
        ctx.strokeStyle = coral.hue < 0.5 ? 'rgba(198,101,76,0.92)' : 'rgba(217,140,110,0.92)';
        ctx.lineCap = 'round';
        for (var br = -2; br <= 2; br++) {
          ctx.lineWidth = 5.5 - Math.abs(br);
          ctx.beginPath();
          ctx.moveTo(coral.x, cy2);
          ctx.quadraticCurveTo(coral.x + br * coral.r * 0.34, cy2 - coral.r * 0.7,
            coral.x + br * coral.r * 0.52, cy2 - coral.r * (1.25 - Math.abs(br) * 0.16));
          ctx.stroke();
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(coral.x + br * coral.r * 0.4, cy2 - coral.r * 0.85);
          ctx.lineTo(coral.x + br * coral.r * 0.4 + (br >= 0 ? 9 : -9), cy2 - coral.r * 1.2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = coral.hue < 0.5 ? 'rgba(168,90,110,0.55)' : 'rgba(198,120,90,0.55)';
        ctx.beginPath();
        ctx.moveTo(coral.x, cy2);
        ctx.quadraticCurveTo(coral.x - coral.r * 1.15, cy2 - coral.r * 1.5, coral.x, cy2 - coral.r * 1.85);
        ctx.quadraticCurveTo(coral.x + coral.r * 1.15, cy2 - coral.r * 1.5, coral.x, cy2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244,232,200,0.28)'; ctx.lineWidth = 1.2;
        for (var rib = -3; rib <= 3; rib++) {
          ctx.beginPath(); ctx.moveTo(coral.x, cy2);
          ctx.quadraticCurveTo(coral.x + rib * coral.r * 0.3, cy2 - coral.r,
            coral.x + rib * coral.r * 0.34, cy2 - coral.r * 1.72);
          ctx.stroke();
        }
      }
    }
    // Plankton motes drifting with the currents.
    ctx.fillStyle = 'rgba(244,232,200,0.35)';
    for (var pi = 0; pi < sc.plankton.length; pi++) {
      var p = sc.plankton[pi];
      var px = (p.x + t * 7 * p.drift) % T.W;
      ctx.beginPath(); ctx.arc(px, p.y + Math.sin(t + pi) * 4, p.r, 0, 6.29); ctx.fill();
    }
    // Bubbles.
    ctx.strokeStyle = 'rgba(230,244,238,0.55)'; ctx.lineWidth = 1.2;
    for (var bi = 0; bi < G.bubbles.length; bi++) {
      var b = G.bubbles[bi];
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke();
    }
  }

  function drawWreck(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-0.06);
    ctx.fillStyle = 'rgba(16,44,58,0.95)';
    ctx.beginPath();
    ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.lineTo(88, 26); ctx.lineTo(-84, 26); ctx.closePath(); ctx.fill();
    ctx.fillRect(-8, -92, 7, 92);           // mast
    ctx.fillRect(-8, -92, 52, 5);           // yard
    ctx.fillStyle = 'rgba(20,54,70,0.9)';
    ctx.beginPath();                        // tattered sail
    ctx.moveTo(0, -88); ctx.quadraticCurveTo(48, -60 + Math.sin(t) * 3, 6, -34);
    ctx.quadraticCurveTo(22, -58, 0, -88); ctx.fill();
    ctx.fillStyle = 'rgba(244,232,200,0.16)';
    for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-66 + i * 42, 12, 7, 0, 6.29); ctx.fill(); }
    ctx.restore();
  }

  // Fish with a travelling body wave: head leads, tail follows.
  T.drawFish = function (ctx, f, t) {
    var sp = f.sp;
    // A hooked great fish is the frame's largest shape — the fight is
    // about this animal, not the arrows and labels around it.
    var size = sp.size * (f.drawScale || 1) *
      (f.hooked ? (sp.id === 'king' ? 1.12 : sp.stars >= 4 ? 1.92 : sp.stars >= 3 ? 1.6 : 1.3) : 1);
    var puffScale = 1 + (f.puff || 0) * 0.55;
    // Before the hook, the King is only a silhouette in the deep — no
    // markings, no glinting eye, nothing that gives the ending away.
    var silhouette = sp.id === 'king' && !f.hooked && G.phase !== 'settlement';
    var bodyCol = silhouette ? '#0b2231' : sp.body;
    var finCol = silhouette ? '#06141f' : sp.fin;
    var bellyCol = silhouette ? '#122e3d' : sp.belly;
    ctx.save();
    ctx.translate(f.x, f.y);
    var tilt = T.clamp(f.vy * 0.0016, -0.4, 0.4) * f.dir;
    if (f.hooked && f.state === 'telegraph') tilt += Math.sin(t * 26) * 0.05; // coiling shiver
    ctx.scale(f.dir, 1);
    ctx.rotate(tilt * f.dir);

    var wave = function (u) { // u: 0 head .. 1 tail
      return Math.sin(f.phase - u * 3.4) * size * 0.13 * u * u;
    };
    var halfH = function (u) {
      var profile = Math.sin(Math.PI * Math.pow(1 - u, 0.72)) * 0.5 + 0.06;
      if (sp.id === 'puffer') profile = Math.sin(Math.PI * (1 - u * 0.82)) * 0.62 + 0.1;
      if (sp.id === 'squid') profile = (1 - u) * 0.34 + 0.05;
      return size * 0.30 * profile * puffScale;
    };

    // Tail fin (squid gets tentacles instead).
    ctx.fillStyle = finCol;
    if (sp.id === 'squid') {
      ctx.strokeStyle = finCol; ctx.lineWidth = size * 0.07; ctx.lineCap = 'round';
      for (var ti = -2; ti <= 2; ti++) {
        ctx.beginPath();
        ctx.moveTo(-size * 0.42, ti * size * 0.07);
        ctx.quadraticCurveTo(-size * 0.72, ti * size * 0.16 + wave(1),
          -size * (0.95 + Math.abs(ti) * 0.05), ti * size * 0.2 + wave(1) * 1.6);
        ctx.stroke();
      }
    } else {
      var tailY = wave(1);
      ctx.beginPath();
      ctx.moveTo(-size * 0.44, tailY * 0.6);
      ctx.quadraticCurveTo(-size * 0.72, tailY - size * 0.30, -size * 0.80, tailY - size * 0.34);
      ctx.quadraticCurveTo(-size * 0.66, tailY, -size * 0.80, tailY + size * 0.34);
      ctx.quadraticCurveTo(-size * 0.72, tailY + size * 0.30, -size * 0.44, tailY * 0.6);
      ctx.fill();
      // Dorsal fin — the King's is a row of irregular ancient spines.
      if (sp.id === 'king') {
        ctx.beginPath();
        var spineH = [0.10, 0.22, 0.15, 0.27, 0.18, 0.24, 0.12];
        ctx.moveTo(size * 0.16, -halfH(0.32) + wave(0.32));
        for (var spI = 0; spI < spineH.length; spI++) {
          var su = 0.34 + spI * 0.055;
          var sx2 = size * (0.5 - su * 0.98);
          ctx.lineTo(sx2 + size * 0.018, -halfH(su) - size * spineH[spI] + wave(su));
          ctx.lineTo(sx2 - size * 0.03, -halfH(su + 0.03) + wave(su + 0.03));
        }
        ctx.lineTo(-size * 0.34, -halfH(0.66) + wave(0.66));
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(size * 0.08, -halfH(0.38) + wave(0.38));
        ctx.quadraticCurveTo(-size * 0.12, -halfH(0.5) - size * 0.24 + wave(0.5), -size * 0.30, -halfH(0.62) + wave(0.62));
        ctx.closePath(); ctx.fill();
      }
      if (sp.id === 'sword') { // the bill
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.moveTo(size * 0.46, -2); ctx.lineTo(size * 1.05, -size * 0.015); ctx.lineTo(size * 0.46, 3);
        ctx.closePath(); ctx.fill();
      }
    }

    // Body: spine segments with wave offsets.
    var grad = ctx.createLinearGradient(0, -size * 0.3, 0, size * 0.3);
    grad.addColorStop(0, bodyCol); grad.addColorStop(0.62, mix(bodyCol, bellyCol, 0.45)); grad.addColorStop(1, bellyCol);
    ctx.fillStyle = grad;
    ctx.beginPath();
    var steps = 14, u, x;
    for (var i = 0; i <= steps; i++) {
      u = i / steps; x = size * (0.5 - u * 0.98);
      var yTop = wave(u) - halfH(u);
      if (i === 0) ctx.moveTo(x, yTop); else ctx.lineTo(x, yTop);
    }
    for (var j = steps; j >= 0; j--) {
      u = j / steps; x = size * (0.5 - u * 0.98);
      ctx.lineTo(x, wave(u) + halfH(u));
    }
    ctx.closePath(); ctx.fill();

    // Species markings.
    ctx.save();
    ctx.clip();
    if (sp.id === 'mackerel' || sp.id === 'tuna') {
      ctx.strokeStyle = 'rgba(18,52,66,0.5)'; ctx.lineWidth = size * 0.045;
      for (var m = 0; m < 5; m++) {
        ctx.beginPath();
        ctx.moveTo(size * (0.3 - m * 0.16), -size * 0.3);
        ctx.quadraticCurveTo(size * (0.24 - m * 0.16), 0, size * (0.3 - m * 0.16), size * 0.1);
        ctx.stroke();
      }
    }
    if (sp.id === 'puffer') {
      ctx.fillStyle = 'rgba(120,90,40,0.55)';
      for (var d = 0; d < 12; d++) {
        ctx.beginPath();
        ctx.arc(size * (0.34 - (d % 4) * 0.2), -size * 0.16 + Math.floor(d / 4) * size * 0.16, size * 0.035, 0, 6.29);
        ctx.fill();
      }
      if (f.puff > 0.25) { // spines out
        ctx.strokeStyle = 'rgba(244,232,200,0.9)'; ctx.lineWidth = 1.6;
        for (var s3 = 0; s3 < 10; s3++) {
          var a = s3 / 10 * 6.28;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * size * 0.3, Math.sin(a) * size * 0.3 * puffScale);
          ctx.lineTo(Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.42 * puffScale);
          ctx.stroke();
        }
      }
    }
    if (sp.id === 'king' && !silhouette) {
      // Old scars and a pale lateral line — a veteran, not an ornament.
      ctx.strokeStyle = 'rgba(190,205,195,0.5)'; ctx.lineWidth = Math.max(2, size * 0.012);
      ctx.beginPath();
      for (var ll = 0; ll <= 10; ll++) {
        var lu = 0.12 + ll * 0.075;
        var lx2 = size * (0.5 - lu * 0.98), ly3 = wave(lu) - size * 0.02;
        if (ll === 0) ctx.moveTo(lx2, ly3); else ctx.lineTo(lx2, ly3);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(205,218,205,0.65)';
      var scars = [[0.24, -0.10, 0.16], [0.02, -0.14, 0.20], [-0.18, -0.06, 0.13]];
      for (var k = 0; k < scars.length; k++) {
        ctx.lineWidth = Math.max(2.4, size * 0.014);
        ctx.beginPath();
        ctx.moveTo(size * scars[k][0], size * scars[k][1]);
        ctx.quadraticCurveTo(size * (scars[k][0] - 0.03), size * (scars[k][1] + scars[k][2] * 0.5),
          size * (scars[k][0] - 0.07), size * (scars[k][1] + scars[k][2]));
        ctx.stroke();
      }
      // Darkening toward the tail: the body dissolves into the deep.
      var tailGrad = ctx.createLinearGradient(size * 0.2, 0, -size * 0.55, 0);
      tailGrad.addColorStop(0, 'rgba(4,16,24,0)');
      tailGrad.addColorStop(1, 'rgba(4,16,24,0.72)');
      ctx.fillStyle = tailGrad;
      ctx.fillRect(-size * 0.6, -size * 0.4, size * 1.15, size * 0.8);
    }
    ctx.restore();

    // Pectoral fin, gill, eye.
    ctx.fillStyle = finCol;
    ctx.beginPath();
    ctx.ellipse(size * 0.12, size * 0.13 + wave(0.36), size * 0.14, size * 0.06, 0.7 + Math.sin(f.phase) * 0.25, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,30,40,0.45)'; ctx.lineWidth = Math.max(1.4, size * 0.025);
    ctx.beginPath();
    ctx.arc(size * 0.3, wave(0.18), halfH(0.18) * 0.92, -1.1, 1.1);
    ctx.stroke();
    if (sp.id === 'king' && silhouette) {
      // Barely-there eye glint in the dark; the jaw stays a rumour.
      ctx.fillStyle = 'rgba(201,150,46,0.35)';
      ctx.beginPath(); ctx.arc(size * 0.37, -size * 0.08 + wave(0.1), size * 0.012, 0, 6.29); ctx.fill();
    } else if (sp.id === 'king') {
      // One dark-gold eye under a heavy brow; a defined, underslung jaw.
      ctx.fillStyle = '#0a1a24';
      ctx.beginPath(); ctx.ellipse(size * 0.365, -size * 0.085 + wave(0.1), size * 0.045, size * 0.032, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#c9962e';
      ctx.beginPath(); ctx.arc(size * 0.37, -size * 0.08 + wave(0.1), size * 0.021, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#060f16';
      ctx.beginPath(); ctx.arc(size * 0.375, -size * 0.08 + wave(0.1), size * 0.010, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(6,18,26,0.85)'; ctx.lineWidth = Math.max(3, size * 0.02); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(size * 0.30, -size * 0.13 + wave(0.14));
      ctx.quadraticCurveTo(size * 0.40, -size * 0.155 + wave(0.1), size * 0.46, -size * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(size * 0.495, size * 0.045);
      ctx.quadraticCurveTo(size * 0.38, size * 0.115 + wave(0.12), size * 0.24, size * 0.10 + wave(0.24));
      ctx.stroke();
      // A few blunt teeth along the jaw.
      ctx.fillStyle = 'rgba(232,226,205,0.9)';
      for (var th = 0; th < 4; th++) {
        var tx = size * (0.46 - th * 0.045), ty = size * (0.055 + th * 0.012);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - size * 0.012, ty); ctx.lineTo(tx - size * 0.006, ty + size * 0.028);
        ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#0c1c26';
      ctx.beginPath(); ctx.arc(size * 0.37, -size * 0.07 + wave(0.1), Math.max(2, size * 0.045), 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(size * 0.385, -size * 0.085 + wave(0.1), Math.max(0.8, size * 0.016), 0, 6.29); ctx.fill();
    }

    if (sp.id === 'angler') { // the lure light
      var glow = 0.65 + Math.sin(t * 3.2 + f.phase) * 0.35;
      ctx.strokeStyle = finCol; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(size * 0.34, -halfH(0.12));
      ctx.quadraticCurveTo(size * 0.52, -size * 0.42, size * 0.66, -size * 0.3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,232,160,' + (0.25 * glow) + ')';
      ctx.beginPath(); ctx.arc(size * 0.68, -size * 0.29, size * 0.3, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(size * 0.68, -size * 0.29, size * 0.07, 0, 6.29); ctx.fill();
    }
    ctx.restore();

    // Telegraph: swirling water + warning chevrons in the dash direction.
    if (f.hooked && f.state === 'telegraph') {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = 'rgba(244,232,200,' + (0.5 + Math.sin(t * 18) * 0.3) + ')';
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (var w = 0; w < 3; w++) {
        var wx = f.dashDir * (sp.size * 0.75 + w * 26);
        ctx.beginPath();
        ctx.moveTo(wx, -16); ctx.lineTo(wx + f.dashDir * 14, 0); ctx.lineTo(wx, 16);
        ctx.stroke();
      }
      ctx.fillStyle = PAL.gold;
      ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('PULL ' + (f.dashDir > 0 ? '◀' : '▶') + ' TO COUNTER', 0, -sp.size * 0.95 - 16);
      ctx.restore();
    }
  };

  T.drawBoat = function (ctx, t) {
    var bob = Math.sin(t * 1.4) * 4;
    var fighting = G.phase === 'fight' && G.hooked;
    var tension01 = fighting && G.fight ? G.fight.tension01 : 0;
    // In a fight the hull heels toward the fish's pull; beside a
    // breaching legend it heels toward the displaced water.
    var heel = fighting
      ? T.clamp((G.hooked.x - G.boatX) / 900, -1, 1) * (0.07 + tension01 * 0.07)
      : (G.phase === 'settlement' && G.legendaryCaught)
        ? -0.075 + Math.sin(t * 1.7) * 0.018
        : Math.sin(t * 1.1) * 0.022;
    // Foam wake astern.
    ctx.fillStyle = 'rgba(244,232,200,0.5)';
    for (var wi = 0; wi < 7; wi++) {
      var wx = G.boatX - 118 - wi * 22 - (t * 26 + wi * 13) % 18;
      ctx.globalAlpha = 0.55 - wi * 0.07;
      ctx.beginPath();
      ctx.ellipse(wx, T.SURFACE + 6 + Math.sin(t * 2 + wi) * 2, 17 - wi * 1.4, 3.6, 0, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(G.boatX, T.SURFACE + bob);
    ctx.rotate(heel);
    ctx.scale(1.25, 1.25); // the red boat is the trademark: make it read at thumbnail size
    // Hull — saturated vermilion, cream gunwale, dark keel.
    ctx.fillStyle = '#C63D32';
    ctx.beginPath();
    ctx.moveTo(-98, -18); ctx.lineTo(106, -18); ctx.lineTo(80, 22); ctx.lineTo(-68, 22);
    ctx.quadraticCurveTo(-94, 4, -98, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5e241c'; // keel shadow below the waterline stripe
    ctx.beginPath();
    ctx.moveTo(-84, 10); ctx.lineTo(90, 10); ctx.lineTo(80, 22); ctx.lineTo(-68, 22);
    ctx.quadraticCurveTo(-80, 16, -84, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAL.cream; // gunwale cap
    ctx.beginPath(); ctx.roundRect(-100, -27, 208, 11, 5); ctx.fill();
    ctx.fillStyle = '#8f2a20';
    ctx.fillRect(-98, -16, 204, 5);
    // Name board.
    ctx.fillStyle = PAL.cream; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('T I D E L I N E', -6, 2);
    // Cabin (muted so the hull stays the loudest red), crates, lantern.
    ctx.fillStyle = '#e2d3ae'; ctx.fillRect(-60, -60, 52, 35);
    ctx.fillStyle = '#8f2a20'; ctx.fillRect(-66, -68, 64, 10);
    ctx.fillStyle = PAL.deep; ctx.fillRect(-50, -52, 16, 16); ctx.fillRect(-26, -52, 12, 16);
    ctx.fillStyle = '#b98a5a'; ctx.fillRect(20, -42, 26, 16); ctx.fillRect(48, -36, 20, 12);
    ctx.strokeStyle = '#6e4f33'; ctx.lineWidth = 2;
    ctx.strokeRect(20, -42, 26, 16); ctx.strokeRect(48, -36, 20, 12);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-74, -46, 5, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.3)';
    ctx.beginPath(); ctx.arc(-74, -46, 13, 0, 6.29); ctx.fill();
    // Mast with a small pennant snapping in the wind.
    ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-70, -24); ctx.lineTo(-70, -96); ctx.stroke();
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.moveTo(-70, -96);
    ctx.quadraticCurveTo(-48, -92 + Math.sin(t * 7) * 3, -30, -88 + Math.sin(t * 7 + 1) * 4);
    ctx.quadraticCurveTo(-48, -84, -70, -82);
    ctx.closePath(); ctx.fill();
    // Fisher in a yellow raincoat and sou'wester, hauling back in a fight.
    var lean = fighting ? -0.34 - tension01 * 0.22 : -0.06;
    ctx.save();
    ctx.translate(38, -24); ctx.rotate(lean);
    ctx.fillStyle = '#E9BE59'; // raincoat body
    ctx.beginPath();
    ctx.moveTo(-9, 0); ctx.lineTo(-6, -30); ctx.quadraticCurveTo(0, -36, 7, -30);
    ctx.lineTo(11, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9962e'; ctx.fillRect(-8, -12, 18, 4); // belt
    ctx.strokeStyle = '#d9a83e'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(4, -26); ctx.lineTo(26, -18); ctx.stroke();  // arms to rod
    ctx.beginPath(); ctx.moveTo(2, -22); ctx.lineTo(20, -12); ctx.stroke();
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath(); ctx.arc(2, -40, 8, 0, 6.29); ctx.fill();               // head
    ctx.fillStyle = '#E9BE59';
    ctx.beginPath(); ctx.ellipse(1, -45, 13, 4.4, -0.12, 0, 6.29); ctx.fill(); // sou'wester brim
    ctx.beginPath(); ctx.arc(2, -46, 8, Math.PI, 6.29); ctx.fill();           // crown
    ctx.restore();
    ctx.restore();

    // Rod, arced hard by tension.
    var tip = T.rodTip();
    var bend = fighting ? tension01 : 0.12;
    var handX = G.boatX + 80, handY = T.SURFACE - 52 + bob;
    var tipX = tip.x - bend * 52, tipY = tip.y + bend * 58;
    ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo(handX + 66, handY - 84 + bend * 44, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(74,54,38,0.75)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(handX + 30, handY - 42 + bend * 20);
    ctx.quadraticCurveTo(handX + 66, handY - 84 + bend * 44, tipX, tipY);
    ctx.stroke();
    T._rodTipDrawn = { x: tipX, y: tipY };
  }

  function drawLine(ctx, t) {
    var tip = T._rodTipDrawn || T.rodTip();
    var target = G.phase === 'fight' && G.hooked ? G.hooked : G.lure;
    var tension01 = G.phase === 'fight' && G.fight ? G.fight.tension01 : 0;
    // Sag when slack, ruler-straight when loaded; colour heats toward red.
    var mx = (tip.x + target.x) / 2, my = (tip.y + target.y) / 2;
    var sag = (1 - tension01) * 46;
    ctx.strokeStyle = tension01 > 0.75 ? '#e05545' : tension01 > 0.45 ? '#e8c98a' : 'rgba(244,232,200,0.9)';
    ctx.lineWidth = 1.8 + tension01 * 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(mx, my + sag, target.x, target.y);
    ctx.stroke();

    // Borrowed current as two ribbons, not an arrow wall: a gold dash
    // wake streaming off the tail in the fish's drive direction, and one
    // broad cyan current band flowing the other way beside the line.
    // The fish stays the largest shape; the water explains the counter.
    if (G.phase === 'fight' && G.hooked && G.fight && G.fight.currentAssist) {
      var cur = T.currentAt(G.hooked.x, G.hooked.y);
      var hf = G.hooked;
      if (cur) {
        var driving = hf.state === 'dash' || hf.state === 'telegraph' || G.counterFlash > 0;
        var dashDir = G.fight.dashDir || hf.dir;
        var bodyLen = hf.sp.size * (hf.sp.stars >= 4 ? 1.92 : 1.6);
        ctx.lineCap = 'round';
        // Cyan band: the sea flowing with the player's haul, above the
        // fish where the line enters the water. Tapered ends, three
        // short streaks inside showing the flow direction.
        var bandY = hf.y - bodyLen * 0.55;
        var bandHalf = bodyLen * 1.55;
        var bandGrad = ctx.createLinearGradient(hf.x - cur.dir * bandHalf, 0, hf.x + cur.dir * bandHalf, 0);
        bandGrad.addColorStop(0, 'rgba(46,150,160,0)');
        bandGrad.addColorStop(0.35, 'rgba(46,150,160,0.55)');
        bandGrad.addColorStop(0.8, 'rgba(90,190,195,0.68)');
        bandGrad.addColorStop(1, 'rgba(90,190,195,0)');
        ctx.fillStyle = bandGrad;
        ctx.beginPath();
        ctx.moveTo(hf.x - bandHalf, bandY);
        ctx.quadraticCurveTo(hf.x, bandY - 27, hf.x + bandHalf, bandY - 4);
        ctx.quadraticCurveTo(hf.x, bandY + 20, hf.x - bandHalf, bandY);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(205,246,232,0.95)'; ctx.lineWidth = 3.6;
        for (var fs = 0; fs < 3; fs++) {
          var fx3 = hf.x + cur.dir * (bodyLen * 0.95 - fs * bodyLen * 0.62);
          var fy4 = bandY - 6 + fs * 7;
          ctx.beginPath();
          ctx.moveTo(fx3 - cur.dir * 34, fy4);
          ctx.lineTo(fx3 + cur.dir * 30, fy4);
          ctx.lineTo(fx3 + cur.dir * 16, fy4 - 7);
          ctx.moveTo(fx3 + cur.dir * 30, fy4);
          ctx.lineTo(fx3 + cur.dir * 16, fy4 + 7);
          ctx.stroke();
        }
        ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
        var seaLabel = 'THE SEA PULLS WITH YOU \u00d71.5';
        var seaW = ctx.measureText(seaLabel).width + 26;
        ctx.fillStyle = 'rgba(9,31,45,0.62)';
        ctx.beginPath(); ctx.roundRect(hf.x - seaW / 2, bandY - 46, seaW, 25, 8); ctx.fill();
        ctx.fillStyle = PAL.seafoam;
        ctx.fillText(seaLabel, hf.x, bandY - 28);
        if (driving) {
          // Gold wake: one main tapered streak and two satellites,
          // streaming off the tail opposite the drive, tips pointing
          // back into the fish — its own strength, spent.
          var tailX = hf.x - dashDir * bodyLen * 0.78;
          var wakeGrad = ctx.createLinearGradient(tailX, 0, tailX - dashDir * bodyLen * 1.5, 0);
          wakeGrad.addColorStop(0, 'rgba(233,190,89,0.62)');
          wakeGrad.addColorStop(1, 'rgba(233,190,89,0)');
          ctx.fillStyle = wakeGrad;
          var streaks = [[0, 7.5, 1.08], [-24, 3.6, 0.78], [24, 3.6, 0.78]];
          for (var ws = 0; ws < streaks.length; ws++) {
            var sy3 = hf.y + streaks[ws][0], sh3 = streaks[ws][1];
            var sl3 = bodyLen * streaks[ws][2];
            ctx.beginPath();
            ctx.moveTo(tailX, sy3 - sh3);
            ctx.quadraticCurveTo(tailX - dashDir * sl3 * 0.55, sy3 - sh3 * 0.55,
              tailX - dashDir * sl3, sy3);
            ctx.quadraticCurveTo(tailX - dashDir * sl3 * 0.55, sy3 + sh3 * 0.55,
              tailX, sy3 + sh3);
            ctx.closePath(); ctx.fill();
          }
        }
      }
    }

    if (G.phase === 'fishing') {
      // Lure: brass spoon with a feather, pulsing interest ring, warm halo
      // so the eye lands on the hook before anything else.
      var halo = ctx.createRadialGradient(G.lure.x, G.lure.y, 2, G.lure.x, G.lure.y, 54);
      halo.addColorStop(0, 'rgba(255,236,170,0.55)');
      halo.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(G.lure.x, G.lure.y, 54, 0, 6.29); ctx.fill();
      ctx.save();
      ctx.translate(G.lure.x, G.lure.y);
      ctx.rotate(Math.sin(t * 5) * 0.4);
      ctx.fillStyle = PAL.gold;
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 10, 0.4, 0, 6.29); ctx.fill();
      ctx.fillStyle = PAL.brick;
      ctx.beginPath(); ctx.ellipse(3, 12, 3.4, 8, -0.3, 0, 6.29); ctx.fill();
      ctx.restore();
      if (G.lure.target) {
        ctx.strokeStyle = 'rgba(233,190,89,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(G.lure.x, G.lure.y, 20, -Math.PI / 2, -Math.PI / 2 + G.lure.interest * 6.29);
        ctx.stroke();
      }
    }
  }

  function drawSurface(ctx, t) {
    // Poster waves along the waterline.
    ctx.fillStyle = 'rgba(131,201,181,0.55)';
    ctx.beginPath(); ctx.moveTo(0, T.SURFACE + 3);
    for (var x = 0; x <= T.W; x += 16) {
      ctx.lineTo(x, T.SURFACE + 3 + Math.sin(x * 0.02 + t * 1.7) * 3.4);
    }
    ctx.lineTo(T.W, T.SURFACE + 12); ctx.lineTo(0, T.SURFACE + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(244,232,200,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var x2 = 0; x2 <= T.W; x2 += 16) {
      var y = T.SURFACE + 2 + Math.sin(x2 * 0.02 + t * 1.7) * 3.4;
      if (x2 === 0) ctx.moveTo(x2, y); else ctx.lineTo(x2, y);
    }
    ctx.stroke();
    // Ripples.
    ctx.strokeStyle = 'rgba(244,232,200,0.6)';
    for (var i = 0; i < G.ripples.length; i++) {
      var r = G.ripples[i];
      ctx.globalAlpha = Math.max(0, r.a);
      ctx.beginPath(); ctx.ellipse(r.x, T.SURFACE + 4, r.r, r.r * 0.22, 0, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  T.render = function (ctx, t) {
    ctx.save();
    if (G.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    }
    // Fight camera: push in slightly toward the struggle. UI stays unscaled.
    if (G.phase === 'fight' && G.hooked) {
      var zoom = 1.04;
      var cx = T.clamp((G.boatX + G.hooked.x) / 2, 420, 860);
      var cy = T.clamp((T.SURFACE + G.hooked.y) / 2, 290, 425);
      ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
    }
    drawSky(ctx, t);
    drawSea(ctx, t);
    // Fish sorted by depth so the deep ones sit behind. A caught King is
    // never still swimming behind the settlement card.
    var sorted = G.fishes.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < sorted.length; i++) {
      if (G.phase === 'settlement' && G.legendaryCaught && sorted[i].sp.id === 'king') continue;
      T.drawFish(ctx, sorted[i], t);
    }
    T.drawBoat(ctx, t);
    drawLine(ctx, t);
    drawSurface(ctx, t);
    // First glance belongs to the hook: while choosing prey, light pools
    // between lure and target and the rest of the sea falls a shade darker.
    if (G.phase === 'fishing') {
      var fx2 = G.lure.target ? (G.lure.x + G.lure.target.x) / 2 : G.lure.x;
      var fy3 = G.lure.target ? (G.lure.y + G.lure.target.y) / 2 : G.lure.y;
      var focus = ctx.createRadialGradient(fx2, fy3, 30, fx2, fy3, 430);
      focus.addColorStop(0, 'rgba(255,238,190,0.20)');
      focus.addColorStop(0.45, 'rgba(255,238,190,0.05)');
      focus.addColorStop(1, 'rgba(4,18,28,0.30)');
      ctx.fillStyle = focus;
      ctx.fillRect(0, T.SURFACE, T.W, T.H - T.SURFACE);
    }
    // Particles.
    for (var pi = 0; pi < G.particles.length; pi++) {
      var p = G.particles[pi];
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (T.drawUI) T.drawUI(ctx, t);
  };
})();
