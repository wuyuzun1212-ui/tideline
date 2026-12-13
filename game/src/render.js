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
    // Clouds: flat poster shapes drifting slowly.
    ctx.fillStyle = 'rgba(244,232,200,0.85)';
    var clouds = [[210, 52, 1], [520, 34, 0.7], [820, 66, 0.85], [1180, 40, 0.6]];
    for (var i = 0; i < clouds.length; i++) {
      var cx = (clouds[i][0] + t * 4) % (T.W + 240) - 120, cy = clouds[i][1], s = clouds[i][2];
      ctx.beginPath();
      ctx.ellipse(cx, cy, 74 * s, 15 * s, 0, 0, 6.29);
      ctx.ellipse(cx + 44 * s, cy + 5 * s, 52 * s, 12 * s, 0, 0, 6.29);
      ctx.ellipse(cx - 48 * s, cy + 6 * s, 46 * s, 11 * s, 0, 0, 6.29);
      ctx.fill();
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

    // Light rays slanting down.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 6; i++) {
      var rx = 150 + i * 190 + Math.sin(t * 0.2 + i) * 22;
      var grad = ctx.createLinearGradient(0, T.SURFACE, 0, T.SURFACE + 380);
      grad.addColorStop(0, 'rgba(244,232,200,0.13)'); grad.addColorStop(1, 'rgba(244,232,200,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx, T.SURFACE); ctx.lineTo(rx + 54, T.SURFACE);
      ctx.lineTo(rx + 170, T.SURFACE + 380); ctx.lineTo(rx + 70, T.SURFACE + 380);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Current bands with flowing chevrons and labels.
    for (var ci = 0; ci < T.currents.length; ci++) {
      var c = T.currents[ci];
      var y0 = T.depthY(c.y0), y1 = T.depthY(c.y1);
      ctx.fillStyle = c.dir > 0 ? 'rgba(131,201,181,0.10)' : 'rgba(90,140,190,0.12)';
      ctx.fillRect(0, y0, T.W, y1 - y0);
      ctx.strokeStyle = 'rgba(244,232,200,0.28)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      var spacing = 118;
      var off = (t * 46 * c.dir) % spacing;
      for (var x = -spacing + off; x < T.W + spacing; x += spacing) {
        for (var row = 0; row < 2; row++) {
          var yy = y0 + (y1 - y0) * (0.32 + row * 0.36);
          ctx.beginPath();
          ctx.moveTo(x, yy - 7); ctx.lineTo(x + c.dir * 13, yy); ctx.lineTo(x, yy + 7);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(244,232,200,0.5)';
      ctx.font = '600 11px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(c.label + (c.dir > 0 ? '  >>>' : '  <<<'), 18, y0 + 16);
    }

    // Distant giant silhouette cruising the deep background.
    var gx = ((t * 13) % (T.W + 560)) - 280;
    var gy = T.depthY(0.8) + Math.sin(t * 0.4) * 14;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = 'rgba(9,31,45,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 150, 34, 0, 0, 6.29);
    ctx.moveTo(-138, 0); ctx.lineTo(-196, -40); ctx.lineTo(-182, 0); ctx.lineTo(-196, 40); ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Seabed, rocks, wreck, coral, kelp.
    var sc = T.scenery;
    ctx.fillStyle = '#0d2c3c';
    ctx.beginPath(); ctx.moveTo(0, T.H);
    for (var bx = 0; bx <= T.W; bx += 64) ctx.lineTo(bx, T.H - 26 - Math.sin(bx * 0.011 + 2) * 12);
    ctx.lineTo(T.W, T.H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#12384a';
    for (var ri = 0; ri < sc.rocks.length; ri++) {
      var rock = sc.rocks[ri];
      ctx.beginPath();
      ctx.ellipse(rock.x, T.H - 18, rock.w / 2, rock.h / 2, 0, Math.PI, 6.29);
      ctx.fill();
    }
    drawWreck(ctx, 1010, T.H - 34, t);
    for (var ki = 0; ki < sc.kelp.length; ki++) {
      var kelp = sc.kelp[ki];
      var sway = Math.sin(t * 0.9 + kelp.sway) * 12;
      ctx.strokeStyle = ki % 3 ? 'rgba(46,110,84,0.85)' : 'rgba(72,140,96,0.85)';
      ctx.lineWidth = kelp.w; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kelp.x, T.H - 24);
      ctx.quadraticCurveTo(kelp.x + sway * 0.4, T.H - 24 - kelp.h * 0.55, kelp.x + sway, T.H - 24 - kelp.h);
      ctx.stroke();
      ctx.fillStyle = 'rgba(90,160,110,0.8)';
      for (var leaf = 1; leaf <= 3; leaf++) {
        var ly2 = T.H - 24 - kelp.h * leaf / 3.4;
        ctx.beginPath();
        ctx.ellipse(kelp.x + sway * leaf / 3 + (leaf % 2 ? 9 : -9), ly2, 10, 4, leaf % 2 ? 0.6 : -0.6, 0, 6.29);
        ctx.fill();
      }
    }
    for (var coi = 0; coi < sc.coral.length; coi++) {
      var coral = sc.coral[coi];
      ctx.fillStyle = coral.hue < 0.5 ? 'rgba(198,101,76,0.9)' : 'rgba(217,140,110,0.9)';
      for (var br = 0; br < 4; br++) {
        ctx.beginPath();
        ctx.ellipse(coral.x + (br - 1.5) * coral.r * 0.42, T.H - 30 - Math.abs(br - 1.5) * -4, coral.r * 0.34, coral.r * 0.55, (br - 1.5) * 0.35, 0, 6.29);
        ctx.fill();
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
    var sp = f.sp, size = sp.size;
    var puffScale = 1 + (f.puff || 0) * 0.55;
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
    ctx.fillStyle = sp.fin;
    if (sp.id === 'squid') {
      ctx.strokeStyle = sp.fin; ctx.lineWidth = size * 0.07; ctx.lineCap = 'round';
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
      // Dorsal fin.
      ctx.beginPath();
      ctx.moveTo(size * 0.08, -halfH(0.38) + wave(0.38));
      ctx.quadraticCurveTo(-size * 0.12, -halfH(0.5) - size * 0.24 + wave(0.5), -size * 0.30, -halfH(0.62) + wave(0.62));
      ctx.closePath(); ctx.fill();
      if (sp.id === 'sword') { // the bill
        ctx.fillStyle = sp.body;
        ctx.beginPath();
        ctx.moveTo(size * 0.46, -2); ctx.lineTo(size * 1.05, -size * 0.015); ctx.lineTo(size * 0.46, 3);
        ctx.closePath(); ctx.fill();
      }
    }

    // Body: spine segments with wave offsets.
    var grad = ctx.createLinearGradient(0, -size * 0.3, 0, size * 0.3);
    grad.addColorStop(0, sp.body); grad.addColorStop(0.62, mix(sp.body, sp.belly, 0.45)); grad.addColorStop(1, sp.belly);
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
    if (sp.id === 'king') {
      ctx.fillStyle = 'rgba(233,190,89,0.75)';
      for (var k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.arc(size * (0.36 - k * 0.15), -size * 0.05 + Math.sin(k * 2.1) * size * 0.07, size * 0.028, 0, 6.29);
        ctx.fill();
      }
    }
    ctx.restore();

    // Pectoral fin, gill, eye.
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.ellipse(size * 0.12, size * 0.13 + wave(0.36), size * 0.14, size * 0.06, 0.7 + Math.sin(f.phase) * 0.25, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,30,40,0.45)'; ctx.lineWidth = Math.max(1.4, size * 0.025);
    ctx.beginPath();
    ctx.arc(size * 0.3, wave(0.18), halfH(0.18) * 0.92, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#0c1c26';
    ctx.beginPath(); ctx.arc(size * 0.37, -size * 0.07 + wave(0.1), Math.max(2, size * 0.045), 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(size * 0.385, -size * 0.085 + wave(0.1), Math.max(0.8, size * 0.016), 0, 6.29); ctx.fill();

    if (sp.id === 'angler') { // the lure light
      var glow = 0.65 + Math.sin(t * 3.2 + f.phase) * 0.35;
      ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.4;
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
      ctx.fillText('PULL ' + (f.dashDir > 0 ? '◀' : '▶') + ' TO COUNTER', 0, -sp.size * 0.62 - 14);
      ctx.restore();
    }
  };

  function drawBoat(ctx, t) {
    var bob = Math.sin(t * 1.4) * 4;
    var tilt = Math.sin(t * 1.1) * 0.025;
    ctx.save();
    ctx.translate(G.boatX, T.SURFACE + bob);
    ctx.rotate(tilt);
    // Hull — the brick-red trademark.
    ctx.fillStyle = PAL.brick;
    ctx.beginPath();
    ctx.moveTo(-96, -16); ctx.lineTo(104, -16); ctx.lineTo(78, 20); ctx.lineTo(-66, 20);
    ctx.quadraticCurveTo(-92, 4, -96, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a63f2c';
    ctx.fillRect(-96, -16, 200, 7);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(-88, -26, 176, 10);
    // Cabin, crates, lantern.
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-58, -58, 52, 34);
    ctx.fillStyle = PAL.brick; ctx.fillRect(-64, -66, 64, 10);
    ctx.fillStyle = PAL.deep; ctx.fillRect(-48, -50, 16, 16); ctx.fillRect(-24, -50, 12, 16);
    ctx.fillStyle = '#b98a5a'; ctx.fillRect(24, -40, 26, 16); ctx.fillRect(52, -34, 20, 12);
    ctx.strokeStyle = '#6e4f33'; ctx.lineWidth = 2;
    ctx.strokeRect(24, -40, 26, 16); ctx.strokeRect(52, -34, 20, 12);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-70, -44, 5, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.3)';
    ctx.beginPath(); ctx.arc(-70, -44, 13, 0, 6.29); ctx.fill();
    // Fisher silhouette with the rod.
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(38, -24); ctx.lineTo(42, -52); ctx.stroke();      // torso
    ctx.beginPath(); ctx.moveTo(42, -48); ctx.lineTo(64, -40); ctx.stroke();      // arm
    ctx.fillStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(43, -60, 8, 0, 6.29); ctx.fill();                    // head
    ctx.fillStyle = PAL.gold; ctx.fillRect(33, -68, 20, 4);                       // sou'wester brim
    ctx.restore();

    // Rod, bent by tension.
    var tip = T.rodTip();
    var bend = G.phase === 'fight' ? (G.fight ? G.fight.tension01 : 0) : 0.12;
    var handX = G.boatX + 64, handY = T.SURFACE - 40 + bob;
    var tipX = tip.x - bend * 34, tipY = tip.y + bend * 40;
    ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo(handX + 52, handY - 58 + bend * 26, tipX, tipY);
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
    ctx.lineWidth = 1.4 + tension01 * 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(mx, my + sag, target.x, target.y);
    ctx.stroke();

    if (G.phase === 'fishing') {
      // Lure: brass spoon with a feather, pulsing interest ring.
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
    drawSky(ctx, t);
    drawSea(ctx, t);
    // Fish sorted by depth so the deep ones sit behind.
    var sorted = G.fishes.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < sorted.length; i++) T.drawFish(ctx, sorted[i], t);
    drawBoat(ctx, t);
    drawLine(ctx, t);
    drawSurface(ctx, t);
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
