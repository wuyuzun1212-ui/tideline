// TIDELINE — boot and main loop. Fixed logical stage 1280x720, scaled to fit.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  canvas.width = T.W; canvas.height = T.H;
  T.initInput(canvas);

  function pointIn(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function handleClicks() {
    var input = T.input;
    if (G.phase === 'title') {
      if (input.pressed.pointer || input.pressed[' '] || input.pressed.enter) {
        T.resetExpedition();
      }
      return;
    }
    if (G.phase === 'upgrade') {
      // Hover / arrow keys / 1-2-3 select; click or Enter fits it. The
      // selected state is real UI, not a screenshot pose.
      // Hover selects only while the pointer actually moves, so a parked
      // mouse never fights the keyboard selection.
      var pointerMoved = input.pointer.x !== T._lastPointerX || input.pointer.y !== T._lastPointerY;
      T._lastPointerX = input.pointer.x; T._lastPointerY = input.pointer.y;
      if (pointerMoved && T._upgradeCards) {
        for (var h = 0; h < T._upgradeCards.length; h++) {
          if (pointIn(input.pointer, T._upgradeCards[h])) G.upgradeSelected = h;
        }
      }
      if (input.pressed['1']) G.upgradeSelected = 0;
      else if (input.pressed['2']) G.upgradeSelected = 1;
      else if (input.pressed['3']) G.upgradeSelected = 2;
      else if (input.pressed.arrowleft || input.pressed.a) {
        G.upgradeSelected = Math.max(0, G.upgradeSelected - 1);
      } else if (input.pressed.arrowright || input.pressed.d) {
        G.upgradeSelected = Math.min(G.upgradeOffer.length - 1, G.upgradeSelected + 1);
      } else if (input.pressed.enter || input.pressed[' ']) {
        T.chooseUpgrade(G.upgradeSelected);
      } else if (input.pressed.pointer && T._upgradeCards) {
        for (var i = 0; i < T._upgradeCards.length; i++) {
          if (pointIn(input.pointer, T._upgradeCards[i])) { T.chooseUpgrade(i); break; }
        }
      }
      return;
    }
    if (G.phase === 'settlement') {
      if (input.pressed.r || input.pressed[' ']) { G.showCollection = false; T.resetExpedition(); return; }
      if (input.pressed.pointer && T._settlementButtons) {
        for (var j = 0; j < T._settlementButtons.length; j++) {
          var btn = T._settlementButtons[j];
          if (pointIn(input.pointer, btn)) {
            if (btn.action === 'again') { G.showCollection = false; T.resetExpedition(); }
            else G.showCollection = !G.showCollection;
          }
        }
      }
    }
  }

  var last = performance.now();
  var elapsed = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var rawDt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += rawDt;

    // Slow-motion and hit-freeze scale the world, never the UI clock.
    var dt = rawDt;
    if (G.freeze > 0) { G.freeze -= rawDt; dt = rawDt * 0.08; }
    else if (G.slowmo > 0) { G.slowmo -= rawDt; dt = rawDt * 0.32; }

    T.pollInput();
    handleClicks();

    if (G.phase !== 'title') {
      G.time += dt;
      if (G.phase === 'fishing' || G.phase === 'fight') {
        G.timeLeft -= dt;
        if (G.timeLeft <= 0) {
          G.timeLeft = 0;
          T.showBanner('THE LIGHT IS GONE', 'Back to harbour with the day\'s haul');
          T.endExpedition();
        }
      }
    } else {
      G.time += dt;
    }

    T.updateOcean(dt);
    T.updateAllFish(dt);
    if (G.phase === 'fishing') T.updateLure(dt);
    else if (G.phase === 'fight') T.updateFight(dt);
    T.updateFeedback(rawDt);

    T.render(ctx, elapsed);
    T.clearPressed();
  }
  requestAnimationFrame(frame);
})();
