// TIDELINE — nautical-instrument UI: pressure-gauge tension, depth ruler,
// catch log / shop ledger, species tags, upgrade cards, settlement card.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G, PAL = T.PAL;

  function panel(ctx, x, y, w, h, alpha) {
    ctx.fillStyle = 'rgba(9,31,45,' + (alpha == null ? 0.72 : alpha) + ')';
    ctx.strokeStyle = 'rgba(244,232,200,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill(); ctx.stroke();
  }
  T.panel = panel;

  function stars(ctx, x, y, n, size) {
    ctx.fillStyle = PAL.gold;
    ctx.font = (size || 13) + 'px Georgia, serif';
    ctx.textAlign = 'left';
    var s = '';
    for (var i = 0; i < n; i++) s += '★';
    ctx.fillText(s, x, y);
  }

  function drawTopBar(ctx) {
    panel(ctx, 16, 14, 470, 58);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.cream;
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('TIDELINE', 32, 42);
    ctx.font = '600 12px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.75)';
    ctx.fillText('BORROW THE CURRENT', 33, 61);

    var mm = Math.floor(Math.max(0, G.timeLeft) / 60);
    var ss = Math.floor(Math.max(0, G.timeLeft) % 60);
    ctx.fillStyle = G.timeLeft < 30 ? '#e88a76' : PAL.cream;
    ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(mm + ':' + (ss < 10 ? '0' : '') + ss, 470, 44);
    ctx.font = '600 11px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.7)';
    ctx.fillText('EXPEDITION', 470, 61);

    // Purse: coins, catch count, the day's worth at the shop.
    panel(ctx, T.W - 386, 14, 370, 58);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(T.W - 356, 38, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7a5a18'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('$', T.W - 356, 43);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.cream;
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('$' + G.coins, T.W - 338, 44);
    ctx.font = '600 12px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.8)';
    ctx.fillText('CAUGHT ' + G.caught + '   ·   DAY\'S WORTH $' + G.dayWorth, T.W - 338, 63);
  }

  function drawLog(ctx) {
    // The shop ledger: every catch logged and priced.
    var x = 16, y = 196, w = 218;
    var rows = Math.max(1, G.log.length);
    panel(ctx, x, y, w, 44 + rows * 25);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.apricot;
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('CATCH LOG · SHOP', x + 14, y + 24);
    ctx.strokeStyle = 'rgba(244,232,200,0.25)';
    ctx.beginPath(); ctx.moveTo(x + 12, y + 33); ctx.lineTo(x + w - 12, y + 33); ctx.stroke();
    if (!G.log.length) {
      ctx.fillStyle = 'rgba(244,232,200,0.6)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('No catch yet — the', x + 14, y + 56);
      ctx.fillText('ledger waits.', x + 14, y + 74);
      return;
    }
    for (var i = 0; i < G.log.length; i++) {
      var e = G.log[i], ry = y + 56 + i * 25;
      ctx.fillStyle = PAL.cream; ctx.font = '600 13.5px Georgia, serif';
      ctx.fillText(e.name, x + 14, ry);
      ctx.fillStyle = 'rgba(244,232,200,0.65)'; ctx.font = '12px Georgia, serif';
      ctx.fillText(e.kg + ' kg', x + 128, ry);
      ctx.fillStyle = PAL.gold; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText('$' + e.value, x + w - 14, ry);
      ctx.textAlign = 'left';
    }
  }

  function drawDepthRuler(ctx) {
    var x = T.W - 44;
    ctx.strokeStyle = 'rgba(244,232,200,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, T.SURFACE); ctx.lineTo(x, T.H - 40); ctx.stroke();
    ctx.fillStyle = 'rgba(244,232,200,0.75)';
    ctx.font = '600 11px Georgia, serif'; ctx.textAlign = 'right';
    for (var m = 0; m <= 50; m += 10) {
      var y = T.SURFACE + m * 9;
      if (y > T.H - 40) break;
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillText(m + 'm', x - 12, y + 4);
    }
    // Lure depth marker.
    var ly = G.phase === 'fight' && G.hooked ? G.hooked.y : G.lure.y;
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.moveTo(x + 2, ly); ctx.lineTo(x + 14, ly - 6); ctx.lineTo(x + 14, ly + 6);
    ctx.closePath(); ctx.fill();
  }

  function speciesTag(ctx, f, x, y) {
    var label = f.sp.name.toUpperCase();
    ctx.font = '700 14px Georgia, serif';
    var w = Math.max(150, ctx.measureText(label).width + 58);
    panel(ctx, x, y, w, 46, 0.82);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.cream;
    ctx.fillText(label, x + 12, y + 20);
    stars(ctx, x + 12 + ctx.measureText(label).width + 8, y + 20, f.sp.stars, 12);
    ctx.font = '600 12.5px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.85)';
    ctx.fillText((Math.round(f.kg * 10) / 10) + ' kg · $' + f.value + ' · ' +
      Math.round(T.depthMeters(f.y)) + ' m', x + 12, y + 38);
  }

  function drawTags(ctx) {
    // Tag the lure's target, the legendary, and (with sonar) every rare fish.
    var tagged = {};
    function tag(f) {
      if (!f || tagged[f.sp.id + Math.round(f.x)]) return;
      tagged[f.sp.id + Math.round(f.x)] = true;
      var x = T.clamp(f.x - 70, 250, T.W - 250);
      var y = T.clamp(f.y - f.sp.size * 0.62 - 58, T.SURFACE + 8, T.H - 130);
      speciesTag(ctx, f, x, y);
      ctx.strokeStyle = 'rgba(244,232,200,0.5)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 40, y + 46); ctx.lineTo(f.x, f.y - f.sp.size * 0.3); ctx.stroke();
    }
    if (G.phase === 'fishing') {
      tag(G.lure.target);
      for (var i = 0; i < G.fishes.length; i++) {
        var f = G.fishes[i];
        if (f.sp.id === 'king') tag(f);
        else if (T.hasUpgrade('sonar') && f.sp.stars >= 3) tag(f);
      }
    }
  }

  function drawFightGauges(ctx, t) {
    if (G.phase !== 'fight' || !G.hooked || !G.fight) return;
    var f = G.hooked, fight = G.fight;
    // Pressure gauge, bottom centre — an old ship's instrument.
    var cx = T.W / 2, cy = T.H - 66, r = 52;
    panel(ctx, cx - 250, T.H - 138, 500, 124, 0.78);
    ctx.save();
    ctx.translate(cx - 168, cy);
    ctx.fillStyle = '#e9dcbc';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#8a6f45'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.stroke();
    // Danger arc.
    ctx.strokeStyle = PAL.brick; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, r - 9, -Math.PI * 0.25, Math.PI * 0.25); ctx.stroke();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2;
    for (var i = 0; i <= 10; i++) {
      var a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14));
      ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
      ctx.stroke();
    }
    var na = Math.PI * 0.75 + T.clamp(fight.tension01, 0, 1) * Math.PI * 1.5;
    var jitter = fight.tension01 > 0.7 ? Math.sin(t * 40) * 0.03 : 0;
    ctx.strokeStyle = fight.tension01 > 0.75 ? PAL.brick : PAL.ink;
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(na + jitter) * (r - 12), Math.sin(na + jitter) * (r - 12));
    ctx.stroke();
    ctx.fillStyle = '#8a6f45';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#5a4632'; ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LINE TENSION', 0, 30);
    ctx.restore();

    var gx = cx - 92, gw = 300;
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.cream; ctx.font = '700 17px Georgia, serif';
    ctx.fillText(f.sp.name.toUpperCase() + '  ' + (Math.round(f.kg * 10) / 10) + ' kg', gx, T.H - 112);
    stars(ctx, gx + ctx.measureText(f.sp.name.toUpperCase() + '  ' + (Math.round(f.kg * 10) / 10) + ' kg').width + 10, T.H - 112, f.sp.stars, 14);

    function bar(y, label, frac, color, valueText) {
      ctx.fillStyle = 'rgba(244,232,200,0.8)'; ctx.font = '700 11.5px Georgia, serif';
      ctx.fillText(label, gx, y - 5);
      ctx.fillStyle = 'rgba(244,232,200,0.16)';
      ctx.beginPath(); ctx.roundRect(gx, y, gw, 13, 6); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.roundRect(gx, y, Math.max(8, gw * T.clamp(frac, 0, 1)), 13, 6); ctx.fill();
      ctx.fillStyle = PAL.cream; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText(valueText, gx + gw, y - 5);
      ctx.textAlign = 'left';
    }
    bar(T.H - 92, 'FISH STAMINA', fight.stamina01, fight.stamina01 < 0.3 ? PAL.gold : PAL.seafoam,
      Math.round(fight.stamina01 * 100) + '%');
    bar(T.H - 58, 'DISTANCE', T.clamp(fight.distance / 60, 0, 1), PAL.apricot,
      fight.distance.toFixed(1) + ' m');
    ctx.fillStyle = fight.tension01 > 0.75 ? '#e88a76' : 'rgba(244,232,200,0.85)';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('TENSION ' + Math.round(fight.tension01 * 100) + '%' +
      (fight.tension01 > 0.75 ? ' — RELEASE!' : ''), gx, T.H - 24);
  }

  function drawBanner(ctx) {
    if (!G.banner) return;
    var b = G.banner;
    var alpha = b.t < 0.15 ? b.t / 0.15 : b.t > b.life - 0.35 ? (b.life - b.t) / 0.35 : 1;
    var scale = 1 + Math.max(0, 0.25 - b.t) * 0.9;
    ctx.save();
    ctx.globalAlpha = T.clamp(alpha, 0, 1);
    ctx.translate(T.W / 2, 238); ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillStyle = 'rgba(9,31,45,0.55)';
    ctx.fillText(b.text, 2, 3);
    ctx.fillStyle = PAL.gold;
    ctx.fillText(b.text, 0, 0);
    if (b.sub) {
      ctx.font = 'italic 600 17px Georgia, serif';
      ctx.fillStyle = PAL.cream;
      ctx.fillText(b.sub, 0, 30);
    }
    ctx.restore();
  }

  function drawFloaters(ctx) {
    ctx.textAlign = 'center';
    for (var i = 0; i < G.floaters.length; i++) {
      var f = G.floaters[i];
      ctx.globalAlpha = T.clamp(1 - f.t / f.life, 0, 1);
      ctx.font = '700 ' + f.size + 'px Georgia, serif';
      ctx.fillStyle = 'rgba(9,31,45,0.6)';
      ctx.fillText(f.text, f.x + 1.5, f.y + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function upgradeIcon(ctx, icon, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = PAL.gold; ctx.fillStyle = PAL.gold; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (icon === 'anchor') {
      ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.2, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.35); ctx.lineTo(0, s * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.05); ctx.lineTo(s * 0.4, -s * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.52, 0.25, Math.PI - 0.25); ctx.stroke();
    } else if (icon === 'sonar') {
      for (var i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(0, 0, s * 0.24 * i, -0.9, 0.9); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(-s * 0.4, 0, s * 0.13, 0, 6.29); ctx.fill();
    } else if (icon === 'weight') {
      ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.22, Math.PI, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.5, 0, 6.29); ctx.fill();
      ctx.fillStyle = PAL.ink; ctx.font = '700 ' + Math.round(s * 0.62) + 'px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('kg', 0, s * 0.4);
    } else if (icon === 'hook') {
      ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.18, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.37); ctx.lineTo(0, s * 0.3);
      ctx.quadraticCurveTo(0, s * 0.72, -s * 0.42, s * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.55); ctx.lineTo(-s * 0.3, s * 0.3); ctx.stroke();
    } else if (icon === 'bait') {
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.3, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.5, 0); ctx.lineTo(s * 0.85, -s * 0.3); ctx.lineTo(s * 0.85, s * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.06, s * 0.07, 0, 6.29); ctx.fill();
    } else { // reel
      ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 6.29); ctx.fill();
      for (var r = 0; r < 4; r++) {
        var a = r * Math.PI / 2 + 0.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawUpgrade(ctx, t) {
    ctx.fillStyle = 'rgba(9,31,45,0.55)';
    ctx.fillRect(0, 0, T.W, T.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PAL.cream; ctx.font = '700 38px Georgia, serif';
    ctx.fillText('CHOOSE YOUR UPGRADE', T.W / 2, 150);
    ctx.font = 'italic 600 16px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.8)';
    ctx.fillText('The harbour chandler offers three fittings — pick one (click or 1/2/3)', T.W / 2, 180);

    var cardW = 268, cardH = 330, gap = 34;
    var totalW = cardW * 3 + gap * 2;
    var x0 = (T.W - totalW) / 2, y0 = 214;
    T._upgradeCards = [];
    for (var i = 0; i < G.upgradeOffer.length; i++) {
      var up = G.upgradeOffer[i];
      var x = x0 + i * (cardW + gap);
      var lift = Math.sin(t * 2 + i * 1.4) * 4;
      T._upgradeCards.push({ x: x, y: y0, w: cardW, h: cardH });
      // Paper card with a brass edge.
      ctx.fillStyle = '#f1e5c6';
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y0 + lift, cardW, cardH, 14); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,111,69,0.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(x + 10, y0 + lift + 10, cardW - 20, cardH - 20, 10); ctx.stroke();
      upgradeIcon(ctx, up.icon, x + cardW / 2, y0 + lift + 88, 46);
      ctx.fillStyle = PAL.ink; ctx.font = '700 24px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(up.name, x + cardW / 2, y0 + lift + 176);
      ctx.fillStyle = PAL.brick; ctx.font = '700 18px Georgia, serif';
      ctx.fillText(up.desc, x + cardW / 2, y0 + lift + 210);
      ctx.fillStyle = 'rgba(9,31,45,0.7)'; ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText(up.note, x + cardW / 2, y0 + lift + 242);
      var owned = G.upgrades[up.id] || 0;
      ctx.fillStyle = 'rgba(9,31,45,0.55)'; ctx.font = '600 13px Georgia, serif';
      ctx.fillText(owned ? 'Already fitted ×' + owned : 'New fitting', x + cardW / 2, y0 + lift + 282);
      ctx.fillStyle = PAL.teal; ctx.font = '700 15px Georgia, serif';
      ctx.fillText('[ ' + (i + 1) + ' ]', x + cardW / 2, y0 + lift + 308);
    }
    // Current loadout.
    var ownedNames = Object.keys(G.upgrades).map(function (id) {
      for (var j = 0; j < T.UPGRADES.length; j++) {
        if (T.UPGRADES[j].id === id) return T.UPGRADES[j].name + (G.upgrades[id] > 1 ? ' ×' + G.upgrades[id] : '');
      }
      return id;
    });
    ctx.fillStyle = 'rgba(244,232,200,0.85)'; ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(ownedNames.length ? 'FITTED: ' + ownedNames.join('  ·  ') : 'No fittings yet — the boat is bare.', T.W / 2, y0 + cardH + 46);
  }

  function drawSettlement(ctx, t) {
    var s = T.settlement();
    ctx.fillStyle = 'rgba(9,31,45,0.42)';
    ctx.fillRect(0, 0, T.W, T.H);
    // The legendary leap behind the card.
    if (s.legendary) {
      var leap = { sp: T.speciesById('king'), x: 205, y: T.SURFACE - 40 + Math.sin(t * 1.6) * 8,
        vx: 60, vy: -30, dir: 1, phase: t * 3, puff: 0, hooked: false };
      T.drawFish(ctx, leap, t);
      T.splashAt(205, 0.25);
    }
    var w = 560, h = 470, x = (T.W - w) / 2, y = 118;
    ctx.fillStyle = '#f1e5c6'; ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,111,69,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 12); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = PAL.brick; ctx.font = '700 20px Georgia, serif';
    ctx.fillText(s.legendary ? 'LEGENDARY CATCH' : 'EXPEDITION COMPLETE', T.W / 2, y + 54);
    ctx.fillStyle = PAL.ink; ctx.font = '700 40px Georgia, serif';
    ctx.fillText(s.legendary ? 'THE ABYSSAL KING' : 'THE DAY\'S HAUL', T.W / 2, y + 98);
    if (s.legendary) {
      ctx.fillStyle = 'rgba(9,31,45,0.65)'; ctx.font = 'italic 600 16px Georgia, serif';
      ctx.fillText('Borrowed currents brought down a legend', T.W / 2, y + 124);
    }
    // Rank seal.
    ctx.save();
    ctx.translate(x + w - 78, y + 128); ctx.rotate(0.16);
    ctx.strokeStyle = PAL.brick; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, 6.29); ctx.stroke();
    ctx.fillStyle = PAL.brick; ctx.font = '700 52px Georgia, serif';
    ctx.fillText(s.rank, 0, 19);
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText('RANK', 0, 36);
    ctx.restore();

    var rows = [
      ['Total earnings', '$' + s.earnings],
      ['Fish caught', String(s.caught)],
      ['Perfect counters', String(s.counters)],
      ['Collection', s.collection + ' / ' + s.totalSpecies + ' species'],
      ['Best expedition', '$' + s.best]
    ];
    ctx.font = '600 19px Georgia, serif';
    for (var i = 0; i < rows.length; i++) {
      var ry = y + 172 + i * 42;
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(9,31,45,0.72)';
      ctx.fillText(rows[i][0], x + 70, ry);
      ctx.textAlign = 'right'; ctx.fillStyle = PAL.ink; ctx.font = '700 21px Georgia, serif';
      ctx.fillText(rows[i][1], x + w - 70, ry);
      ctx.font = '600 19px Georgia, serif';
      ctx.strokeStyle = 'rgba(138,111,69,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 70, ry + 12); ctx.lineTo(x + w - 70, ry + 12); ctx.stroke();
    }
    // Buttons.
    T._settlementButtons = [
      { x: x + 70, y: y + h - 76, w: 196, h: 48, label: 'FISH AGAIN', action: 'again' },
      { x: x + w - 266, y: y + h - 76, w: 196, h: 48, label: 'COLLECTION', action: 'collection' }
    ];
    for (var b = 0; b < T._settlementButtons.length; b++) {
      var btn = T._settlementButtons[b];
      ctx.fillStyle = b === 0 ? PAL.brick : PAL.teal;
      ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
      ctx.fillStyle = PAL.cream; ctx.font = '700 18px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + 31);
    }
    if (G.showCollection) {
      panel(ctx, x + w + 18, y, 300, h, 0.88);
      ctx.textAlign = 'left'; ctx.fillStyle = PAL.apricot; ctx.font = '700 15px Georgia, serif';
      ctx.fillText('NATURAL HISTORY', x + w + 38, y + 36);
      for (var si = 0; si < T.SPECIES.length; si++) {
        var sp = T.SPECIES[si], sy = y + 72 + si * 46;
        var bestKg = G.collection[sp.id];
        ctx.fillStyle = bestKg ? PAL.cream : 'rgba(244,232,200,0.4)';
        ctx.font = '600 15px Georgia, serif';
        ctx.fillText(bestKg ? sp.name : '— undiscovered —', x + w + 38, sy);
        if (bestKg) {
          ctx.fillStyle = PAL.gold; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'right';
          ctx.fillText(bestKg + ' kg', x + w + 298, sy);
          ctx.textAlign = 'left';
        }
      }
    }
  }

  function drawTitle(ctx, t) {
    ctx.fillStyle = 'rgba(9,31,45,0.34)';
    ctx.fillRect(0, 0, T.W, T.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(9,31,45,0.5)'; ctx.font = '700 92px Georgia, serif';
    ctx.fillText('TIDELINE', T.W / 2 + 3, 252);
    ctx.fillStyle = PAL.cream;
    ctx.fillText('TIDELINE', T.W / 2, 248);
    ctx.font = 'italic 600 22px Georgia, serif'; ctx.fillStyle = PAL.apricot;
    ctx.fillText('You cannot out-muscle the great fish. Borrow the current.', T.W / 2, 292);
    panel(ctx, T.W / 2 - 330, 330, 660, 178, 0.82);
    ctx.fillStyle = PAL.cream; ctx.font = '600 18px Georgia, serif';
    var lines = [
      'DRAG the lure to choose your prey — every species behaves differently.',
      'HOLD to reel. DRAG / arrows to PULL. Let go to give line.',
      'When a fish coils to dash, PULL AGAINST it: PERFECT COUNTER.',
      'Drag it into a counter-current and the sea tires it for you.',
      'Three minutes. Sell the catch, fit upgrades, face the Abyssal King.'
    ];
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], T.W / 2, 368 + i * 30);
    var pulse = 0.75 + Math.sin(t * 3.4) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PAL.gold; ctx.font = '700 26px Georgia, serif';
    ctx.fillText('CLICK OR PRESS SPACE TO SET SAIL', T.W / 2, 578);
    ctx.globalAlpha = 1;
    if (T.save.best > 0) {
      ctx.fillStyle = 'rgba(244,232,200,0.8)'; ctx.font = '600 15px Georgia, serif';
      ctx.fillText('Best expedition so far: $' + T.save.best, T.W / 2, 616);
    }
  }

  T.drawUI = function (ctx, t) {
    if (G.phase === 'title') { drawTitle(ctx, t); drawFloaters(ctx); return; }
    drawTopBar(ctx);
    drawLog(ctx);
    drawDepthRuler(ctx);
    drawTags(ctx);
    drawFightGauges(ctx, t);
    // Hint line.
    if (G.phase === 'fishing' || G.phase === 'fight') {
      ctx.textAlign = 'center';
      ctx.font = '600 15.5px Georgia, serif';
      var msg = G.message || '';
      var w = ctx.measureText(msg).width + 36;
      panel(ctx, T.W / 2 - w / 2, G.phase === 'fight' ? 84 : T.H - 46, w, 32, 0.62);
      ctx.fillStyle = PAL.cream;
      ctx.fillText(msg, T.W / 2, G.phase === 'fight' ? 105 : T.H - 25);
    }
    drawBanner(ctx);
    drawFloaters(ctx);
    if (G.phase === 'upgrade') drawUpgrade(ctx, t);
    if (G.phase === 'settlement') drawSettlement(ctx, t);
  };
})();
