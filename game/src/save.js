// TIDELINE — local records: best expedition and the natural-history collection.
(function () {
  'use strict';
  var T = window.TIDELINE;
  var KEY = 'tideline-save-v1';

  function read() {
    try {
      var raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function write(data) {
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* offline/private mode */ }
  }

  T.save = {
    best: 0,
    loadCollection: function () {
      var data = read();
      T.G.collection = data.collection || {};
      T.save.best = data.best || 0;
    },
    recordCatch: function (fish) {
      var prev = T.G.collection[fish.sp.id] || 0;
      if (fish.kg > prev) T.G.collection[fish.sp.id] = Math.round(fish.kg * 10) / 10;
      var data = read();
      data.collection = T.G.collection;
      write(data);
    },
    recordExpedition: function (earnings) {
      var data = read();
      data.collection = T.G.collection;
      if (earnings > (data.best || 0)) data.best = earnings;
      T.save.best = data.best || 0;
      write(data);
    },
    collectionCount: function () {
      return Object.keys(T.G.collection).length;
    }
  };
  T.save.loadCollection();
})();
