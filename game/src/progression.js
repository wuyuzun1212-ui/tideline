// TIDELINE — progression: catch ledger (the shop log), upgrades, legendary, settlement.
(function () {
  'use strict';
  var T = window.TIDELINE, G = T.G;

  T.recordCatch = function (fish) {
    G.caught++;
    G.coins += fish.value;
    G.dayWorth += fish.value;
    G.sinceUpgrade++;
    G.log.unshift({
      name: fish.sp.name, kg: Math.round(fish.kg * 10) / 10,
      value: fish.value, stars: fish.sp.stars
    });
    if (G.log.length > 7) G.log.pop();
    T.save.recordCatch(fish);
    if (fish.sp.id === 'king') G.legendaryCaught = true;
  };

  T.maybeSpawnLegendary = function () {
    if (G.legendarySpawned) return;
    if (G.caught >= 5 || G.timeLeft <= 75) {
      G.legendarySpawned = true;
      var king = null;
      for (var i = 0; i < G.fishes.length; i++) {
        if (G.fishes[i].sp.id === 'king') king = G.fishes[i];
      }
      if (!king) { king = T.spawnFish('king', 300, T.depthY(0.80)); king.dir = 1; }
      // No name, weight or price yet — the reveal is saved for the hook.
      T.showBanner('SOMETHING VAST BELOW', 'A shadow longer than the boat circles the deep');
    }
  };

  T.offerUpgrades = function () {
    var pool = T.UPGRADES.slice();
    var offer = [];
    while (offer.length < 3 && pool.length) {
      var i = Math.floor(Math.random() * pool.length);
      offer.push(pool.splice(i, 1)[0]);
    }
    G.upgradeOffer = offer;
    G.upgradeSelected = 1;
    G.banner = null; G.floaters = []; // clean state switch: no fight residue
    G.phase = 'upgrade';
  };

  T.chooseUpgrade = function (index) {
    var up = G.upgradeOffer[index];
    if (!up) return;
    G.upgrades[up.id] = (G.upgrades[up.id] || 0) + 1;
    G.sinceUpgrade = 0;
    G.upgradeOffer = [];
    G.phase = 'fishing';
    G.message = up.name + ' fitted. Back to the water.';
    T.sound.upgrade();
    T.showBanner(up.name.toUpperCase(), up.desc);
  };

  T.settlement = function () {
    var earnings = G.dayWorth;
    var rank = earnings >= 4200 ? 'S' : earnings >= 2600 ? 'A' : earnings >= 1500 ? 'B'
      : earnings >= 800 ? 'C' : 'D';
    var kingKg = G.collection.king || 0, bestCatch = 0;
    for (var i = 0; i < G.log.length; i++) {
      if (G.log[i].value > bestCatch) bestCatch = G.log[i].value;
      if (G.log[i].name === 'The Abyssal King') kingKg = G.log[i].kg;
    }
    return {
      earnings: earnings, caught: G.caught, counters: G.counters,
      collection: T.save.collectionCount(), totalSpecies: T.SPECIES.length,
      rank: rank, legendary: G.legendaryCaught, best: Math.max(T.save.best, earnings),
      kingKg: kingKg, bestCatch: bestCatch
    };
  };

  T.endExpedition = function () {
    G.phase = 'settlement';
    G.hooked = null;
    G.banner = null; G.floaters = [];
    // A caught legend never still swims in the background.
    if (G.legendaryCaught) {
      G.fishes = G.fishes.filter(function (f) { return f.sp.id !== 'king'; });
    }
    T.save.recordExpedition(G.dayWorth);
    if (G.legendaryCaught) T.sound.catchFish(true);
  };
})();
