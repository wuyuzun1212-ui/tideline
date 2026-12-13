// TIDELINE — feedback: particles, floating text, screen shake, synthesized sound.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;
  var audio = null, master = null;

  function ensureAudio() {
    if (audio) { if (audio.state === 'suspended') audio.resume(); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = new AC();
      master = audio.createGain();
      master.gain.value = 0.35;
      master.connect(audio.destination);
    } catch (e) { audio = null; }
  }
  T.unlockAudio = ensureAudio;

  function tone(freq, dur, type, vol, slideTo) {
    if (!audio) return;
    var t = audio.currentTime;
    var osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol, filterFreq) {
    if (!audio) return;
    var t = audio.currentTime;
    var len = Math.max(1, Math.floor(audio.sampleRate * dur));
    var buf = audio.createBuffer(1, len, audio.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = audio.createBufferSource(); src.buffer = buf;
    var filter = audio.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq || 900;
    var g = audio.createGain(); g.gain.value = vol || 0.25;
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t);
  }

  T.sound = {
    bite: function () { tone(660, 0.12, 'triangle', 0.25, 990); noise(0.15, 0.18, 1600); },
    counter: function () { tone(220, 0.22, 'sawtooth', 0.16, 660); tone(880, 0.3, 'triangle', 0.22, 1320); noise(0.25, 0.2, 2200); },
    snap: function () { noise(0.12, 0.35, 3200); tone(1400, 0.18, 'square', 0.1, 300); },
    catchFish: function (big) {
      noise(0.4, 0.3, 1200);
      tone(392, 0.16, 'triangle', 0.22); 
      setTimeout(function () { tone(523, 0.16, 'triangle', 0.22); }, 90);
      setTimeout(function () { tone(big ? 784 : 659, 0.34, 'triangle', 0.26); }, 180);
    },
    coin: function () { tone(1318, 0.09, 'square', 0.08); setTimeout(function () { tone(1760, 0.16, 'square', 0.08); }, 60); },
    upgrade: function () { tone(523, 0.14, 'triangle', 0.2); setTimeout(function () { tone(784, 0.22, 'triangle', 0.2); }, 100); },
    creak: function (tension01) { tone(90 + tension01 * 160, 0.09, 'sawtooth', 0.045 + tension01 * 0.05, 70 + tension01 * 120); },
    splash: function () { noise(0.3, 0.22, 900); }
  };

  T.burst = function (x, y, color, n, speed, gravity) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.7) * (speed || 120);
      G.particles.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        life: 0.5 + Math.random() * 0.7, t: 0, r: 1.5 + Math.random() * 3,
        color: color, gravity: gravity == null ? 260 : gravity
      });
    }
    if (G.particles.length > 420) G.particles.splice(0, G.particles.length - 420);
  };

  T.splashAt = function (x, power) {
    T.addRipple(x, power > 1);
    for (var i = 0; i < 14 * power; i++) {
      G.particles.push({
        x: x + (Math.random() - 0.5) * 30, y: T.SURFACE,
        vx: (Math.random() - 0.5) * 130, vy: -(70 + Math.random() * 170 * power),
        life: 0.45 + Math.random() * 0.4, t: 0, r: 1.6 + Math.random() * 2.6,
        color: '#eef3df', gravity: 520
      });
    }
  };

  T.floater = function (x, y, text, color, size) {
    G.floaters.push({ x: x, y: y, text: text, color: color || T.PAL.cream, size: size || 20, t: 0, life: 1.5 });
  };

  // opts: {x, y, size} anchor a banner to the action (e.g. a counter at the
  // fish) instead of shouting across the whole screen.
  T.showBanner = function (text, sub, opts) {
    opts = opts || {};
    G.banner = { text: text, sub: sub || '', t: 0, life: 1.6,
      x: opts.x == null ? null : opts.x, y: opts.y == null ? null : opts.y,
      size: opts.size || 44 };
  };

  T.updateFeedback = function (dt) {
    var i, p;
    for (i = G.particles.length - 1; i >= 0; i--) {
      p = G.particles[i]; p.t += dt;
      p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t >= p.life) G.particles.splice(i, 1);
    }
    for (i = G.floaters.length - 1; i >= 0; i--) {
      p = G.floaters[i]; p.t += dt; p.y -= 34 * dt;
      if (p.t >= p.life) G.floaters.splice(i, 1);
    }
    if (G.banner) { G.banner.t += dt; if (G.banner.t >= G.banner.life) G.banner = null; }
    G.counterFlash = Math.max(0, (G.counterFlash || 0) - dt);
    G.shake = Math.max(0, G.shake - dt * 26);
  };
})();
