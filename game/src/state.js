// TIDELINE — game state, species table, expedition setup.
(function () {
  'use strict';
  var T = window.TIDELINE = window.TIDELINE || {};

  T.W = 1280; T.H = 720; T.SURFACE = 168;
  T.PAL = {
    cream: '#F4E8C8', apricot: '#ECA66A', brick: '#C63D32', seafoam: '#83C9B5',
    teal: '#287E83', deep: '#123E51', ink: '#091F2D', gold: '#E9BE59'
  };

  // Eight species, each with its own behaviour, depth band and fight character.
  // power: tension pressure while fighting. stamina: how long it can struggle.
  T.SPECIES = [
    { id:'sardine',  name:'Sardine',        stars:1, depth:[0.08,0.30], size:26,  kg:[0.2,0.6],   value:8,   power:0.35, stamina:26, speed:46,  freq:9,  body:'#9fc6c0', fin:'#5d8f8a', belly:'#e8f0e2', behaviour:'school' },
    { id:'mackerel', name:'Mackerel',       stars:1, depth:[0.15,0.42], size:38,  kg:[0.8,2.0],   value:18,  power:0.55, stamina:38, speed:78,  freq:8,  body:'#4f8f96', fin:'#2c5f6b', belly:'#dfe9d8', behaviour:'dart' },
    { id:'puffer',   name:'Pufferfish',     stars:2, depth:[0.30,0.55], size:34,  kg:[1.0,2.6],   value:34,  power:0.5,  stamina:44, speed:30,  freq:5,  body:'#d9b96a', fin:'#a9853f', belly:'#f2e3b8', behaviour:'puff' },
    { id:'tuna',     name:'Bluefin Tuna',   stars:3, depth:[0.28,0.58], size:74,  kg:[18,42],     value:480, power:1.25, stamina:96, speed:132, freq:6,  body:'#33566e', fin:'#1d3648', belly:'#cfd8cf', behaviour:'dash' },
    { id:'sword',    name:'Swordfish',      stars:4, depth:[0.38,0.66], size:88,  kg:[30,68],     value:640, power:1.45, stamina:104,speed:150, freq:5.4,body:'#2f4a6e', fin:'#1c2f47', belly:'#d8dde4', behaviour:'reverse' },
    { id:'angler',   name:'Anglerfish',     stars:3, depth:[0.68,0.92], size:52,  kg:[4,11],      value:260, power:0.95, stamina:78, speed:38,  freq:4,  body:'#3a3f52', fin:'#232736', belly:'#6a7085', behaviour:'lure' },
    { id:'squid',    name:'Giant Squid',    stars:4, depth:[0.60,0.90], size:96,  kg:[40,90],     value:720, power:1.6,  stamina:118,speed:92,  freq:3.2,body:'#9a4a52', fin:'#6e323a', belly:'#d9a0a0', behaviour:'dive' },
    { id:'king',     name:'The Abyssal King',stars:5,depth:[0.62,0.88], size:305, kg:[210,320],   value:2400,power:2.1,  stamina:190,speed:118, freq:2.6,body:'#122b3a', fin:'#081a26', belly:'#39525a', behaviour:'legend' }
  ];
  T.speciesById = function (id) {
    for (var i = 0; i < T.SPECIES.length; i++) if (T.SPECIES[i].id === id) return T.SPECIES[i];
    return T.SPECIES[0];
  };

  T.UPGRADES = [
    { id:'line',    icon:'anchor', name:'Reinforced Line', desc:'Survive 25% more line tension',        big:'+25% TENSION',    role:'FIGHT',   accent:'#C63D32', note:'Hold bigger fish safely' },
    { id:'sonar',   icon:'sonar',  name:'Echo Sonar',      desc:'Rare fish show name, kg and $',    big:'RARE TAGGED',     role:'EXPLORE', accent:'#287E83', note:'See value before you cast' },
    { id:'counter', icon:'weight', name:'Counterweight',   desc:'Perfect counters drain 50% more fish stamina', big:'+50% MORE DRAIN', role:'FIGHT', accent:'#B98A2E', note:'Drain stamina in one pull', drainBar:true },
    { id:'deep',    icon:'hook',   name:'Deep Hook',       desc:'Reach the deep fish 40% sooner',   big:'+40% SINK',       role:'EXPLORE', accent:'#123E51', note:'Reach the dark water' },
    { id:'bait',    icon:'bait',   name:'Lucky Bait',      desc:'Fish commit to the lure ×2 faster', big:'×2 BITE SPEED',   role:'CAPTURE', accent:'#D96C3C', note:'Less waiting, more fighting' },
    { id:'reel',    icon:'reel',   name:'Heavy Reel',      desc:'Reel 30% faster, +15% tension', big:'+30% REEL',       role:'CAPTURE', accent:'#6E4F33', note:'Power, at a price' }
  ];

  // Deterministic RNG so a seed always builds the same sea.
  T.makeRng = function (seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  var G = T.G = {
    phase: 'title',           // title | fishing | fight | upgrade | settlement
    time: 0,                  // expedition clock, seconds elapsed
    timeLeft: 180,
    seed: 20261213,
    rng: null,
    boatX: 640,
    lure: { x: 760, y: 300, vx: 0, vy: 0, interest: 0, target: null },
    fishes: [],
    hooked: null,
    tension: 0,               // 0..100, line snaps at the cap
    combo: 0, counters: 0,
    coins: 0, caught: 0, dayWorth: 0,
    log: [],                  // catch log / shop ledger, newest first
    collection: {},           // species id -> best kg
    upgrades: {},             // upgrade id -> stacks
    upgradeOffer: [],
    sinceUpgrade: 0,
    legendarySpawned: false,
    legendaryCaught: false,
    banner: null,             // {text, sub, t, x, y, size}
    counterFlash: 0,          // seconds the counter force-arrows stay lit
    upgradeSelected: 1,       // highlighted card on the upgrade screen
    shake: 0, slowmo: 0, freeze: 0,
    particles: [], floaters: [], bubbles: [], ripples: [],
    message: ''
  };

  T.hasUpgrade = function (id) { return (G.upgrades[id] || 0) > 0; };
  T.tensionCap = function () { return 100 * (1 + 0.25 * (G.upgrades.line || 0)); };

  function depthY(frac) { return T.SURFACE + frac * (T.H - T.SURFACE - 46); }
  T.depthY = depthY;
  T.depthMeters = function (y) { return Math.max(0, (y - T.SURFACE) / 9); };

  T.spawnFish = function (speciesId, x, y) {
    var sp = T.speciesById(speciesId), rng = G.rng;
    var kg = sp.kg[0] + rng() * (sp.kg[1] - sp.kg[0]);
    var f = {
      sp: sp, x: x, y: y, vx: 0, vy: 0,
      dir: rng() < 0.5 ? -1 : 1,
      phase: rng() * Math.PI * 2,
      kg: kg, value: Math.round(sp.value * (0.7 + 0.6 * (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]))),
      stamina: sp.stamina, staminaMax: sp.stamina,
      state: 'swim', stateT: 1 + rng() * 3, dashDir: 1, dashY: 0,
      puff: 0, hooked: false, countered: false, homeY: y
    };
    f.vx = f.dir * sp.speed * 0.55;
    G.fishes.push(f);
    return f;
  };

  T.populateSea = function () {
    var rng = G.rng;
    G.fishes = [];
    // A sardine school in the shallows.
    var sx = 240 + rng() * 200, sy = depthY(0.18);
    for (var i = 0; i < 9; i++) {
      T.spawnFish('sardine', sx + (rng() - 0.5) * 190, sy + (rng() - 0.5) * 70);
    }
    var plan = ['mackerel','mackerel','mackerel','puffer','puffer','tuna','tuna','sword','angler','angler','squid'];
    for (var j = 0; j < plan.length; j++) {
      var sp = T.speciesById(plan[j]);
      var frac = sp.depth[0] + rng() * (sp.depth[1] - sp.depth[0]);
      T.spawnFish(plan[j], 90 + rng() * (T.W - 180), depthY(frac));
    }
    // The King circles the deep from the first minute — a silhouette
    // longer than the boat. It will not take a lure until the legend
    // wakes (see maybeSpawnLegendary), but it is always down there.
    var king = T.spawnFish('king', 300, depthY(0.80));
    king.dir = 1;
  };

  T.resetExpedition = function (seed) {
    G.seed = seed || (Date.now() % 100000000);
    G.rng = T.makeRng(G.seed);
    G.phase = 'fishing';
    G.time = 0; G.timeLeft = 180;
    G.boatX = 640;
    G.lure = { x: 780, y: 320, vx: 0, vy: 0, interest: 0, target: null };
    G.hooked = null; G.tension = 0; G.combo = 0; G.counters = 0;
    G.coins = 0; G.caught = 0; G.dayWorth = 0;
    G.log = []; G.upgrades = {}; G.upgradeOffer = []; G.sinceUpgrade = 0;
    G.legendarySpawned = false; G.legendaryCaught = false;
    G.banner = null; G.counterFlash = 0; G.upgradeSelected = 1;
    G.shake = 0; G.slowmo = 0; G.freeze = 0;
    G.particles = []; G.floaters = []; G.ripples = [];
    G.message = 'Drag the lure to a fish. Choose your prey.';
    T.populateSea();
    if (T.save) T.save.loadCollection();
  };

  // Background sea for the title screen.
  G.rng = T.makeRng(G.seed);
  T.populateSea();
})();
