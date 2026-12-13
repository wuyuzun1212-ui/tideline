// TIDELINE — unified keyboard / mouse / touch input.
// Fishing: drag (or arrows/WASD) moves the lure.
// Fight: hold pointer or Space to REEL, drag / arrow keys to PULL,
//        Shift or releasing everything lets line out (RELEASE).
(function () {
  'use strict';
  var T = window.TIDELINE;
  var input = T.input = {
    keys: {},
    pointer: { down: false, x: 0, y: 0, startX: 0, startY: 0, moved: false },
    pullX: 0, pullY: 0,       // current pull direction, -1..1
    reel: false, release: false,
    pressed: {}               // one-frame key presses, cleared each frame
  };

  function toGame(canvas, clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (clientX - r.left) / r.width * T.W,
      y: (clientY - r.top) / r.height * T.H
    };
  }

  T.initInput = function (canvas) {
    window.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      if (['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(k) >= 0) e.preventDefault();
      if (!input.keys[k]) input.pressed[k] = true;
      input.keys[k] = true;
      T.unlockAudio();
    });
    window.addEventListener('keyup', function (e) { input.keys[e.key.toLowerCase()] = false; });

    canvas.addEventListener('pointerdown', function (e) {
      var p = toGame(canvas, e.clientX, e.clientY);
      input.pointer.down = true; input.pointer.moved = false;
      input.pointer.x = input.pointer.startX = p.x;
      input.pointer.y = input.pointer.startY = p.y;
      input.pressed.pointer = true;
      T.unlockAudio();
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = toGame(canvas, e.clientX, e.clientY);
      input.pointer.x = p.x; input.pointer.y = p.y;
      if (input.pointer.down && Math.hypot(p.x - input.pointer.startX, p.y - input.pointer.startY) > 8) {
        input.pointer.moved = true;
      }
    });
    function up() { input.pointer.down = false; }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
  };

  // Called once per frame before game logic; derives pull/reel/release.
  T.pollInput = function () {
    var k = input.keys, px = 0, py = 0;
    if (k.arrowleft || k.a) px -= 1;
    if (k.arrowright || k.d) px += 1;
    if (k.arrowup || k.w) py -= 1;
    if (k.arrowdown || k.s) py += 1;

    if (input.pointer.down && input.pointer.moved) {
      var dx = input.pointer.x - input.pointer.startX;
      var dy = input.pointer.y - input.pointer.startY;
      var len = Math.hypot(dx, dy) || 1;
      var mag = Math.min(1, len / 90);
      px = dx / len * mag; py = dy / len * mag;
    }
    input.pullX = px; input.pullY = py;
    input.reel = !!(k[' '] || input.pointer.down);
    input.release = !!k.shift;
  };

  T.clearPressed = function () { input.pressed = {}; };
})();
