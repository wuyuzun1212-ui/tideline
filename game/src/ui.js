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
    panel(ctx, 16, 12, 424, 52, 0.66);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.cream;
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('TIDELINE', 32, 38);
    ctx.font = '600 12px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.75)';
    ctx.fillText('BORROW THE CURRENT', 33, 56);

    var mm = Math.floor(Math.max(0, G.timeLeft) / 60);
    var ss = Math.floor(Math.max(0, G.timeLeft) % 60);
    ctx.fillStyle = G.timeLeft < 30 ? '#e88a76' : PAL.cream;
    ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(mm + ':' + (ss < 10 ? '0' : '') + ss, 424, 40);
    ctx.font = '600 11px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.7)';
    ctx.fillText('EXPEDITION', 424, 57);

    // Purse: coins, catch count, the day's worth at the shop.
    panel(ctx, T.W - 356, 12, 340, 52, 0.66);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(T.W - 326, 35, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7a5a18'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('$', T.W - 326, 40);
    ctx.textAlign = 'left'; ctx.fillStyle = PAL.cream;
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('$' + G.coins, T.W - 308, 40);
    ctx.font = '600 12px Georgia, serif';
    ctx.fillStyle = 'rgba(244,232,200,0.8)';
    ctx.fillText('CAUGHT ' + G.caught + '   ·   DAY\'S WORTH $' + G.dayWorth, T.W - 308, 58);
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
    // Tag only what the player is choosing between: the lure's target, and
    // (with sonar) rare fish. The King is never tagged — no name, weight or
    // price spoils the ending; it stays a deep-water silhouette until hooked.
    var tagged = {};
    function tag(f) {
      if (!f || f.sp.id === 'king' || tagged[f.sp.id + Math.round(f.x)]) return;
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
        if (T.hasUpgrade('sonar') && f.sp.stars >= 3) tag(f);
      }
    }
  }

  function drawFightGauges(ctx, t) {
    if (G.phase !== 'fight' || !G.hooked || !G.fight) return;
    var f = G.hooked, fight = G.fight;
    // Pressure gauge, bottom centre — an old ship's instrument.
    var cx = T.W / 2, cy = T.H - 72, r = 60;
    panel(ctx, cx - 290, T.H - 156, 580, 142, 0.82);
    ctx.save();
    ctx.translate(cx - 196, cy);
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
    if (fight.tension01 > 0.75) { // the instrument itself alarms
      ctx.strokeStyle = 'rgba(224,85,69,' + (0.65 + Math.sin(t * 9) * 0.3) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, 6.29); ctx.stroke();
    }
    ctx.restore();

    var gx = cx - 108, gw = 356;
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.cream; ctx.font = '700 17px Georgia, serif';
    ctx.fillText(f.sp.name.toUpperCase() + '  ' + (Math.round(f.kg * 10) / 10) + ' kg', gx, T.H - 126);
    stars(ctx, gx + ctx.measureText(f.sp.name.toUpperCase() + '  ' + (Math.round(f.kg * 10) / 10) + ' kg').width + 10, T.H - 126, f.sp.stars, 14);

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
    bar(T.H - 104, 'FISH STAMINA', fight.stamina01, fight.stamina01 < 0.3 ? PAL.gold : PAL.seafoam,
      Math.round(fight.stamina01 * 100) + '%');
    bar(T.H - 66, 'DISTANCE', T.clamp(fight.distance / 60, 0, 1), PAL.apricot,
      fight.distance.toFixed(1) + ' m');
    // The one alarm in the panel: after a counter the fish is beaten
    // but the line is not safe, and this readout says so in red.
    var danger = fight.tension01 > 0.75;
    ctx.fillStyle = danger ? '#ff7a5c' : PAL.cream;
    ctx.font = '700 ' + (danger ? 25 : 17) + 'px Georgia, serif';
    ctx.fillText('TENSION ' + Math.round(fight.tension01 * 100) + '%' +
      (danger ? ' \u2014 RELEASE!' : ''), gx, T.H - 24);
  }

  function drawBanner(ctx) {
    if (!G.banner) return;
    var b = G.banner;
    var alpha = b.t < 0.15 ? b.t / 0.15 : b.t > b.life - 0.35 ? (b.life - b.t) / 0.35 : 1;
    var scale = 1 + Math.max(0, 0.25 - b.t) * 0.9;
    var bx = b.x == null ? T.W / 2 : T.clamp(b.x, 240, T.W - 240);
    var by = b.y == null ? 238 : T.clamp(b.y, T.SURFACE + 44,
      (b.size || 44) <= 26 ? T.H - 170 : T.H - 190);
    ctx.save();
    ctx.globalAlpha = T.clamp(alpha, 0, 1);
    ctx.translate(bx, by); ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.font = '700 ' + (b.size || 44) + 'px Georgia, serif';
    if ((b.size || 44) <= 26) { // anchored reward: a small dark tag on the fish
      var bw = ctx.measureText(b.text).width + 30;
      ctx.fillStyle = 'rgba(9,31,45,0.78)';
      ctx.strokeStyle = 'rgba(233,190,89,0.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -(b.size || 44) - 7, bw, (b.size || 44) + 16, 9);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(9,31,45,0.55)';
    ctx.fillText(b.text, 2, 3);
    ctx.fillStyle = PAL.gold;
    ctx.fillText(b.text, 0, 0);
    if (b.sub) {
      ctx.font = 'italic 600 ' + Math.round((b.size || 44) * 0.42) + 'px Georgia, serif';
      ctx.fillStyle = PAL.cream;
      ctx.fillText(b.sub, 0, Math.round((b.size || 44) * 0.72));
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

  function upgradeIcon(ctx, icon, x, y, s, accent) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = accent || PAL.gold; ctx.fillStyle = accent || PAL.gold; ctx.lineWidth = Math.max(3, s * 0.09); ctx.lineCap = 'round';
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
    ctx.fillText('Pick one fitting — it changes how you fight', T.W / 2, 180);

    var cardW = 280, cardH = 368, gap = 34;
    var totalW = cardW * 3 + gap * 2;
    var x0 = (T.W - totalW) / 2, y0 = 198;
    T._upgradeCards = [];
    for (var i = 0; i < G.upgradeOffer.length; i++) {
      var up = G.upgradeOffer[i];
      var x = x0 + i * (cardW + gap);
      var selected = i === G.upgradeSelected;
      var lift = Math.sin(t * 2 + i * 1.4) * 3 - (selected ? 16 : 0);
      var tilt = selected ? 0 : (i - 1) * 0.012;
      T._upgradeCards.push({ x: x, y: y0, w: cardW, h: cardH });
      ctx.save();
      if (!selected) ctx.globalAlpha = 0.82; // the choice stands forward
      ctx.translate(x + cardW / 2, y0 + lift + cardH / 2); ctx.rotate(tilt);
      if (selected) ctx.scale(1.045, 1.045);
      ctx.translate(-cardW / 2, -cardH / 2);
      if (selected) { // warm halo behind the chosen fitting
        ctx.fillStyle = 'rgba(233,190,89,0.35)';
        ctx.beginPath(); ctx.roundRect(-12, -12, cardW + 24, cardH + 24, 20); ctx.fill();
      }
      // Harbour-catalogue card: accent band per role, big drawn fitting.
      ctx.fillStyle = '#f1e5c6';
      ctx.strokeStyle = selected ? PAL.gold : up.accent; ctx.lineWidth = selected ? 5.5 : 3.4;
      ctx.beginPath(); ctx.roundRect(0, 0, cardW, cardH, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = up.accent;
      ctx.beginPath(); ctx.roundRect(0, 0, cardW, 44, [14, 14, 0, 0]); ctx.fill();
      ctx.fillStyle = PAL.cream; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(up.role + '  ·  ' + (i + 1), cardW / 2, 29);
      // Icon medallion, drawn large with shading.
      ctx.fillStyle = 'rgba(138,111,69,0.16)';
      ctx.beginPath(); ctx.arc(cardW / 2, 108, 52, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(138,111,69,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cardW / 2, 108, 52, 0, 6.29); ctx.stroke();
      upgradeIcon(ctx, up.icon, cardW / 2, 108, 62, up.accent);
      ctx.fillStyle = PAL.ink; ctx.font = '700 25px Georgia, serif';
      ctx.fillText(up.name, cardW / 2, 196);
      // The concrete change, fitted to the card — never a bare multiplier
      // that could be confused with the current's own assist.
      ctx.fillStyle = up.accent;
      var bigSize = 27;
      ctx.font = '700 ' + bigSize + 'px Georgia, serif';
      while (ctx.measureText(up.big).width > cardW - 34 && bigSize > 17) {
        bigSize -= 1; ctx.font = '700 ' + bigSize + 'px Georgia, serif';
      }
      ctx.fillText(up.big, cardW / 2, 230);
      var descY = 272;
      if (up.drainBar) {
        // Two-tone stamina bar: the counter's normal bite in seafoam,
        // the extra half this fitting adds in gold.
        var barW = 196, barX = cardW / 2 - barW / 2, barY = 244;
        ctx.fillStyle = 'rgba(9,31,45,0.18)';
        ctx.beginPath(); ctx.roundRect(barX, barY, barW, 15, 7); ctx.fill();
        ctx.fillStyle = PAL.teal;
        ctx.beginPath(); ctx.roundRect(barX, barY, barW * 0.44, 15, [7, 0, 0, 7]); ctx.fill();
        ctx.fillStyle = PAL.gold;
        ctx.fillRect(barX + barW * 0.44, barY, barW * 0.22, 15);
        ctx.strokeStyle = 'rgba(9,31,45,0.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(barX, barY, barW, 15, 7); ctx.stroke();
        ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(9,31,45,0.72)';
        ctx.fillText('COUNTER', barX + barW * 0.22, barY + 30);
        ctx.fillStyle = '#9a741f';
        ctx.fillText('+50% EXTRA', barX + barW * 0.55, barY + 30);
        descY = 298;
      }
      // One concrete line, wrapped: exactly what changes in the next fight.
      ctx.fillStyle = 'rgba(9,31,45,0.78)'; ctx.font = 'italic 600 14.5px Georgia, serif';
      ctx.textAlign = 'center';
      var words = up.desc.split(' '), line = '', lines = [];
      for (var wi = 0; wi < words.length; wi++) {
        if (ctx.measureText(line + ' ' + words[wi]).width > cardW - 40 && line) {
          lines.push(line); line = words[wi];
        } else line = line ? line + ' ' + words[wi] : words[wi];
      }
      if (line) lines.push(line);
      for (var li = 0; li < lines.length; li++) {
        ctx.fillText(lines[li], cardW / 2, descY + li * 19 - (lines.length - 1) * 9);
      }
      if (selected) {
        ctx.save();
        ctx.translate(cardW / 2, 336); ctx.rotate(-0.05);
        ctx.strokeStyle = PAL.brick; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-72, -17, 144, 34, 6); ctx.stroke();
        ctx.fillStyle = PAL.brick; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('✓ SELECTED', 0, 6);
        ctx.restore();
      }
      var owned = G.upgrades[up.id] || 0;
      if (owned) {
        ctx.save();
        ctx.translate(cardW - 52, 74); ctx.rotate(0.22);
        ctx.strokeStyle = PAL.brick; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, 27, 0, 6.29); ctx.stroke();
        ctx.fillStyle = PAL.brick; ctx.font = '700 13px Georgia, serif';
        ctx.fillText('×' + owned, 0, 2);
        ctx.font = '700 8.5px Georgia, serif';
        ctx.fillText('FITTED', 0, 14);
        ctx.restore();
      }
      ctx.restore();
    }
    // Current loadout.
    var ownedNames = Object.keys(G.upgrades).map(function (id) {
      for (var j = 0; j < T.UPGRADES.length; j++) {
        if (T.UPGRADES[j].id === id) return T.UPGRADES[j].name + (G.upgrades[id] > 1 ? ' ×' + G.upgrades[id] : '');
      }
      return id;
    });
    var loadText = (ownedNames.length ? 'FITTED: ' + ownedNames.join('  \u00b7  ') : 'No fittings yet \u2014 the boat is bare.') +
      '   \u00b7   CAUGHT ' + G.caught + '   \u00b7   $' + G.coins + '   \u00b7   ' +
      Math.floor(Math.max(0, G.timeLeft) / 60) + ':' +
      (Math.floor(Math.max(0, G.timeLeft) % 60) < 10 ? '0' : '') +
      Math.floor(Math.max(0, G.timeLeft) % 60) + ' LEFT';
    ctx.font = '600 15px Georgia, serif';
    var loadW = ctx.measureText(loadText).width + 40;
    panel(ctx, T.W / 2 - loadW / 2, y0 + cardH + 22, loadW, 34, 0.78);
    ctx.fillStyle = PAL.cream; ctx.textAlign = 'center';
    ctx.fillText(loadText, T.W / 2, y0 + cardH + 44);
  }

  function drawSettlement(ctx, t) {
    var s = T.settlement();
    ctx.fillStyle = 'rgba(9,31,45,0.30)';
    ctx.fillRect(0, 0, T.W, T.H);

    // Left 55%: the trophy moment — the King breaches beside the small
    // boat, and the water carries its weight: a low, wide wave pressed
    // out under the tail, droplets thinning along the leap, the hull
    // heeling toward the displaced sea.
    if (s.legendary) {
      if (T.drawBoat) T.drawBoat(ctx, t); // boat back over the dim, heeling
      var leap = { sp: T.speciesById('king'), x: 336, y: T.SURFACE - 26 + Math.sin(t * 1.6) * 6,
        vx: 90, vy: -70, dir: 1, phase: t * 3.2, puff: 0, hooked: false, drawScale: 0.92 };
      // Pressed wave: broad mound under the belly, trough at the tail.
      var mound = ctx.createLinearGradient(0, T.SURFACE - 26, 0, T.SURFACE + 30);
      mound.addColorStop(0, 'rgba(190,232,214,0.75)');
      mound.addColorStop(0.45, 'rgba(131,201,181,0.5)');
      mound.addColorStop(1, 'rgba(131,201,181,0)');
      ctx.fillStyle = mound;
      ctx.beginPath();
      ctx.moveTo(96, T.SURFACE + 16);
      ctx.quadraticCurveTo(210, T.SURFACE - 30, 348, T.SURFACE - 12);
      ctx.quadraticCurveTo(486, T.SURFACE + 2, 612, T.SURFACE + 18);
      ctx.quadraticCurveTo(360, T.SURFACE + 34, 96, T.SURFACE + 16);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(9,31,45,0.35)'; // trough where the tail drives down
      ctx.beginPath();
      ctx.ellipse(196, T.SURFACE + 8, 92, 13, -0.04, 0, 6.29); ctx.fill();
      // Foam crest only where the body leaves the water.
      ctx.strokeStyle = 'rgba(244,232,200,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(150, T.SURFACE + 2);
      ctx.quadraticCurveTo(268, T.SURFACE - 24, 402, T.SURFACE - 8);
      ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(244,232,200,0.55)';
      ctx.beginPath();
      ctx.moveTo(404, T.SURFACE - 6);
      ctx.quadraticCurveTo(500, T.SURFACE + 4, 596, T.SURFACE + 16);
      ctx.stroke();
      ctx.save();
      ctx.translate(leap.x, leap.y); ctx.rotate(-0.34); ctx.translate(-leap.x, -leap.y);
      T.drawFish(ctx, leap, t);
      ctx.restore();
      // Droplets shed along the leap arc, thinning as they rise.
      for (var dr = 0; dr < 26; dr++) {
        var du = dr / 25;
        var dx2 = 176 + du * 330 + Math.sin(dr * 12.9898) * 16;
        var dy2 = T.SURFACE - 6 - Math.sin(du * Math.PI * 0.82) * 96 + Math.cos(dr * 7.233) * 12;
        ctx.fillStyle = 'rgba(238,243,223,' + (0.92 - du * 0.62) + ')';
        ctx.beginPath();
        ctx.arc(dx2, dy2, 4.6 - du * 3.1, 0, 6.29); ctx.fill();
      }
      // Sheet water falling off the belly, close under the body.
      ctx.strokeStyle = 'rgba(220,238,226,0.5)'; ctx.lineWidth = 2.2;
      for (var sh2 = 0; sh2 < 6; sh2++) {
        var shx = 252 + sh2 * 34;
        ctx.beginPath();
        ctx.moveTo(shx, T.SURFACE - 34 + sh2 * 5);
        ctx.quadraticCurveTo(shx - 4, T.SURFACE - 12, shx - 9, T.SURFACE + 4);
        ctx.stroke();
      }
      ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(9,31,45,0.65)';
      ctx.fillText('THE ABYSSAL KING', 349, T.SURFACE + 93);
      ctx.fillStyle = 'rgba(244,232,200,0.95)';
      ctx.fillText('THE ABYSSAL KING', 348, T.SURFACE + 92);
      ctx.font = 'italic 600 15px Georgia, serif';
      ctx.fillStyle = 'rgba(9,31,45,0.65)';
      ctx.fillText('borrowed currents brought down a legend', 349, T.SURFACE + 117);
      ctx.fillStyle = 'rgba(244,232,200,0.85)';
      ctx.fillText('borrowed currents brought down a legend', 348, T.SURFACE + 116);
    }

    // Right 45%: nautical certificate. The seal owns its blank corner;
    // no title, row or number ever runs beneath it.
    var w = 512, h = 556, x = T.W - w - 44, y = 82;
    ctx.fillStyle = '#f1e5c6'; ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,111,69,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 12); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.brick; ctx.font = '700 19px Georgia, serif';
    ctx.fillText(s.legendary ? 'LEGENDARY CATCH' : 'EXPEDITION COMPLETE', x + 44, y + 56);
    ctx.fillStyle = PAL.ink; ctx.font = '700 33px Georgia, serif';
    ctx.fillText(s.legendary ? 'THE ABYSSAL' : 'THE DAY\'S HAUL', x + 44, y + 96);
    if (s.legendary) ctx.fillText('KING', x + 44, y + 132);

    // Rank seal, alone in the certificate's top-right blank.
    ctx.save();
    ctx.translate(x + w - 86, y + 92); ctx.rotate(0.14);
    ctx.strokeStyle = PAL.brick; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, 6.29); ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, 6.29); ctx.stroke();
    ctx.fillStyle = PAL.brick; ctx.font = '700 56px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.rank, 0, 14);
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText('RANK', 0, 34);
    ctx.restore();

    // Hero trophy weight.
    var heroY = y + (s.legendary ? 196 : 168);
    if (s.legendary && s.kingKg) {
      ctx.textAlign = 'left';
      ctx.fillStyle = PAL.ink; ctx.font = '700 54px Georgia, serif';
      ctx.fillText((Math.round(s.kingKg * 10) / 10) + ' kg', x + 44, heroY);
      ctx.fillStyle = PAL.brick; ctx.font = '700 15px Georgia, serif';
      ctx.fillText('★ ★ ★ ★ ★   NEW RECORD', x + 46, heroY + 30);
    }

    var rows = [
      ['Total earnings', '$' + s.earnings],
      ['Best single catch', '$' + s.bestCatch],
      ['Fish caught', String(s.caught)],
      ['Perfect counters', String(s.counters)],
      ['Collection', s.collection + ' / ' + s.totalSpecies + ' species']
    ];
    var rowY = heroY + 76;
    for (var i = 0; i < rows.length; i++) {
      var ry = rowY + i * 40;
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(9,31,45,0.72)';
      ctx.font = '600 18px Georgia, serif';
      ctx.fillText(rows[i][0], x + 44, ry);
      ctx.textAlign = 'right'; ctx.fillStyle = PAL.ink; ctx.font = '700 21px Georgia, serif';
      ctx.fillText(rows[i][1], x + w - 44, ry);
      ctx.strokeStyle = 'rgba(138,111,69,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 44, ry + 11); ctx.lineTo(x + w - 44, ry + 11); ctx.stroke();
    }
    // Buttons.
    T._settlementButtons = [
      { x: x + 44, y: y + h - 74, w: 202, h: 48, label: 'FISH AGAIN', action: 'again' },
      { x: x + w - 246, y: y + h - 74, w: 202, h: 48, label: 'COLLECTION', action: 'collection' }
    ];
    for (var b = 0; b < T._settlementButtons.length; b++) {
      var btn = T._settlementButtons[b];
      ctx.fillStyle = b === 0 ? PAL.brick : PAL.teal;
      ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
      ctx.fillStyle = PAL.cream; ctx.font = '700 18px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + 31);
    }
    if (G.showCollection) {
      panel(ctx, 36, y + 150, 300, 400, 0.9);
      ctx.textAlign = 'left'; ctx.fillStyle = PAL.apricot; ctx.font = '700 15px Georgia, serif';
      ctx.fillText('NATURAL HISTORY', 56, y + 186);
      for (var si = 0; si < T.SPECIES.length; si++) {
        var sp = T.SPECIES[si], sy = y + 222 + si * 40;
        var bestKg = G.collection[sp.id];
        ctx.fillStyle = bestKg ? PAL.cream : 'rgba(244,232,200,0.4)';
        ctx.font = '600 15px Georgia, serif';
        ctx.fillText(bestKg ? sp.name : '— undiscovered —', 56, sy);
        if (bestKg) {
          ctx.fillStyle = PAL.gold; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'right';
          ctx.fillText(bestKg + ' kg', 316, sy);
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
    if (G.phase === 'upgrade') { drawUpgrade(ctx, t); return; }
    if (G.phase === 'settlement') { drawSettlement(ctx, t); return; }
    drawTopBar(ctx);
    drawLog(ctx);
    drawDepthRuler(ctx);
    drawTags(ctx);
    drawFightGauges(ctx, t);
    // Hint line, clear of the boat and the gauge.
    if (G.phase === 'fishing' || G.phase === 'fight') {
      ctx.font = '600 15.5px Georgia, serif';
      var msg = G.message || '';
      var w = ctx.measureText(msg).width + 36;
      var hx = G.phase === 'fight' ? 16 : T.W / 2 - w / 2;
      var hy = G.phase === 'fight' ? T.H - 206 : T.H - 46;
      panel(ctx, hx, hy, w, 32, 0.62);
      ctx.textAlign = 'left';
      ctx.fillStyle = PAL.cream;
      ctx.fillText(msg, hx + 18, hy + 21);
    }
    drawBanner(ctx);
    drawFloaters(ctx);
  };
})();
