/* Keeper panel for the pet games: a next-step tip, pet wishes, a caretaker story,
   a "while you were away" recap and a memory book. It only reads the game's state.
   A game sets it up with PetKeeper({ id, read, needs, story }). */
(function () {
  'use strict';
  var STEPS = [0, 2, 5, 9, 14, 20];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  window.PetKeeper = function (cfg) {
    var slot = null, data = null, tab = 'now', open = false, btn, box, toast, toastT = 0, seenSlot = {};

    function load(s) {
      slot = s;
      try { data = JSON.parse(localStorage.getItem('keeper:' + cfg.id + ':' + s) || 'null'); } catch (e) { data = null; }
      if (!data || typeof data !== 'object') data = { hearts: 0, wish: null, memories: [], known: {}, low: {}, perfect: {}, last: null };
    }
    function save() { try { localStorage.setItem('keeper:' + cfg.id + ':' + slot, JSON.stringify(data)); } catch (e) { /* storage off */ } }
    // a game's title screen or menu is up: stay out of the way
    function inMenu() {
      return !!cfg.menu && Array.prototype.some.call(document.querySelectorAll(cfg.menu), function (e) {
        var r = e.getBoundingClientRect();
        if (r.width < 40 || r.height < 40 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false;
        return e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : e.offsetParent !== null;
      });
    }
    function read() { if (inMenu()) return null; try { var v = cfg.read(); return v && v.pets && v.pets.length ? v : null; } catch (e) { return null; } }
    function memory(day, text) { data.memories.unshift({ day: day, text: text }); if (data.memories.length > 60) data.memories.length = 60; }
    function chapter(h) { var n = 0; STEPS.forEach(function (s, i) { if (h >= s) n = i; }); return n; }
    function say(text) {
      if (!toast) return;
      toast.textContent = text; toast.style.display = 'block'; toastT = 6;
    }
    function label(k) { return (cfg.needs[k] || [k])[0]; }
    function wishFor(k) { return (cfg.needs[k] || [k, 'a little attention'])[1]; }
    function doFor(k, name) { return (cfg.needs[k] || [k, '', 'Look after {n}'])[2].replace('{n}', name); }
    function lowest(pets) {
      var best = null;
      pets.forEach(function (p) {
        Object.keys(cfg.needs).forEach(function (k) {
          var v = p.needs[k];
          if (typeof v === 'number' && (!best || v < best.v)) best = { pet: p, k: k, v: v };
        });
      });
      return best;
    }
    function newWish(state) {
      var options = [];
      state.pets.forEach(function (p) {
        Object.keys(cfg.needs).forEach(function (k) { var v = p.needs[k]; if (typeof v === 'number' && v <= 90) options.push({ id: p.id, name: p.name, k: k, from: v }); });
      });
      if (!options.length) return null;
      options.sort(function (a, b) { return a.from - b.from; });
      return options[Math.floor(Math.random() * Math.min(3, options.length))];
    }

    function recap(state) {
      var last = data.last;
      if (!last || Date.now() - last.at < 20 * 60000) return;
      var mins = Math.round((Date.now() - last.at) / 60000);
      var away = mins >= 2880 ? Math.round(mins / 1440) + ' days' : mins >= 120 ? Math.round(mins / 60) + ' hours' : mins + ' minutes';
      var lines = [];
      state.pets.slice(0, 6).forEach(function (p) {
        var was = last.pets[p.id];
        if (!was) return;
        var changes = [];
        Object.keys(cfg.needs).forEach(function (k) {
          var d = Math.round((p.needs[k] || 0) - (was[k] || 0));
          if (d <= -5) changes.push(label(k) + ' down ' + (-d));
          else if (d >= 5) changes.push(label(k) + ' up ' + d);
        });
        lines.push(p.name + ': ' + (changes.length ? changes.join(', ') : 'waited by the door'));
      });
      if (lines.length) { data.recap = { away: away, lines: lines }; open = true; tab = 'now'; }
    }

    function tick() {
      var state = read();
      if (toastT > 0 && --toastT <= 0) toast.style.display = 'none';
      btn.style.display = state ? 'block' : 'none';
      if (!state) { box.style.display = 'none'; return; }
      var s = state.slot || 'main';
      if (s !== slot) load(s);
      if (!seenSlot[s]) { seenSlot[s] = 1; recap(state); }
      var day = state.day || 1;

      state.pets.forEach(function (p) {
        if (!data.known[p.id]) { data.known[p.id] = p.name; memory(day, p.name + ' came into your care.'); }
        var h = p.needs.health;
        if (typeof h === 'number') {
          if (h < 40) data.low[p.id] = 1;
          else if (h > 75 && data.low[p.id]) { delete data.low[p.id]; data.hearts++; memory(day, 'You nursed ' + p.name + ' back to health.'); say(p.name + ' is well again. +1 heart'); }
        }
        var all = Object.keys(cfg.needs).every(function (k) { return typeof p.needs[k] !== 'number' || p.needs[k] >= 85; });
        if (all && !data.perfect[p.id]) { data.perfect[p.id] = 1; memory(day, 'A perfect day: ' + p.name + ' wanted for nothing.'); }
      });

      var w = data.wish, pet = w && state.pets.filter(function (p) { return p.id === w.id; })[0];
      if (w && !pet) w = data.wish = null;
      if (w) {
        var v = pet.needs[w.k];
        if (v < w.from) w.from = v;
        if (v >= w.from + 8 || (v >= 95 && w.from < 95)) {
          var before = chapter(data.hearts);
          data.hearts++; data.granted = (data.granted || 0) + 1; data.wish = w = null;
          if (data.granted === 1) memory(day, 'The first wish you granted was ' + pet.name + '’s.');
          else if (data.granted % 5 === 0) memory(day, data.granted + ' wishes granted.');
          say('You granted ' + pet.name + '’s wish. +1 heart');
          var after = chapter(data.hearts);
          if (after > before) { memory(day, 'Story: “' + cfg.story[after][0] + '”'); say('New chapter: ' + cfg.story[after][0]); }
        }
      }
      if (!data.wish) data.wish = newWish(state);

      var snap = {};
      state.pets.forEach(function (p) { snap[p.id] = p.needs; });
      data.last = { at: Date.now(), pets: JSON.parse(JSON.stringify(snap)) };
      save();
      if (open) render(state);
      box.style.display = open ? 'block' : 'none';
    }

    function render(state) {
      var html = '<div class="pk-tabs">' + [['now', 'Now'], ['story', 'Story'], ['book', 'Memories'], ['x', 'Close']].map(function (t) {
        return '<button data-t="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + '</button>';
      }).join('') + '</div>';
      if (tab === 'now') {
        if (data.recap) html += '<div class="pk-card"><b>While you were away (' + data.recap.away + ')</b><br>' + data.recap.lines.map(esc).join('<br>') + '<br><button data-t="ok">Thanks</button></div>';
        var w = data.wish;
        html += w ? '<div class="pk-card"><b>' + esc(w.name) + '’s wish: ' + esc(wishFor(w.k)) + '.</b><br>' + esc(label(w.k).charAt(0).toUpperCase() + label(w.k).slice(1)) + ' is at ' + Math.round((state.pets.filter(function (p) { return p.id === w.id; })[0] || { needs: {} }).needs[w.k] || 0) + '%. Granting it earns a heart.</div>' : '<div class="pk-card">Everyone is content. A new wish will come.</div>';
        var lo = lowest(state.pets);
        if (lo) html += '<p><b>Next step:</b> ' + (lo.v < 75 ? esc(doFor(lo.k, lo.pet.name)) + ' (' + esc(label(lo.k)) + ' ' + Math.round(lo.v) + '%).' : 'nothing is urgent. Play, train or explore together.') + '</p>';
        var c = chapter(data.hearts), next = STEPS[c + 1];
        html += '<p>♥ ' + data.hearts + ' hearts' + (next != null ? ' · next chapter at ' + next : ' · the story is complete') + '</p>';
      } else if (tab === 'story') {
        var have = chapter(data.hearts);
        html += cfg.story.map(function (s, i) {
          return i <= have ? '<h4>' + (i + 1) + '. ' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p>' : '<h4 class="pk-dim">' + (i + 1) + '. Locked — ' + STEPS[i] + ' hearts</h4>';
        }).join('');
      } else {
        html += data.memories.length ? data.memories.map(function (m) { return '<p><span class="pk-dim">Day ' + m.day + '</span> ' + esc(m.text) + '</p>'; }).join('') : '<p>No memories yet.</p>';
      }
      if (box._html !== html) { var top = box.scrollTop; box.innerHTML = box._html = html; box.scrollTop = top; }
    }

    function start() {
      var st = document.createElement('style');
      st.textContent = '#pk-btn{position:fixed;left:0;top:42%;z-index:2147482000;writing-mode:vertical-rl;background:#2b2140;color:#ffe9b0;border:1px solid #ffd477;border-left:0;border-radius:0;padding:10px 4px;font:700 13px system-ui,sans-serif;cursor:pointer;display:none}' +
        '#pk-box{position:fixed;left:26px;top:12%;width:min(320px,calc(100vw - 40px));max-height:74%;overflow:auto;z-index:2147482001;background:#1d1830;color:#f3ecff;border:2px solid #ffd477;border-radius:0;padding:10px 12px;font:14px/1.45 system-ui,sans-serif;display:none;text-align:left}' +
        '#pk-box button{border-radius:0;border:1px solid #6b5a94;background:#2f2650;color:#f3ecff;padding:5px 9px;font:600 12px system-ui,sans-serif;cursor:pointer;margin:2px 4px 2px 0}#pk-box button.on{background:#ffd477;color:#2a1c08}' +
        '#pk-box h4{margin:10px 0 4px;font-size:14px;color:#ffd477}#pk-box p{margin:6px 0}#pk-box .pk-card{border-left:3px solid #ffd477;background:#2a2244;padding:8px 10px;margin:8px 0}#pk-box .pk-dim{color:#8d82a8}' +
        '#pk-toast{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147482002;background:#2b2140;color:#ffe9b0;border:1px solid #ffd477;border-radius:0;padding:8px 14px;font:700 13px system-ui,sans-serif;pointer-events:none;display:none;max-width:90vw;text-align:center}';
      document.head.appendChild(st);
      btn = document.createElement('button'); btn.id = 'pk-btn'; btn.textContent = '♥ Keeper';
      box = document.createElement('div'); box.id = 'pk-box';
      toast = document.createElement('div'); toast.id = 'pk-toast'; toast.setAttribute('role', 'status');
      document.body.appendChild(btn); document.body.appendChild(box); document.body.appendChild(toast);
      btn.addEventListener('click', function () { open = !open; var s = read(); if (open && s) render(s); box.style.display = open ? 'block' : 'none'; });
      box.addEventListener('click', function (e) {
        var t = e.target.getAttribute && e.target.getAttribute('data-t');
        if (!t) return;
        if (t === 'x') { open = false; box.style.display = 'none'; return; }
        if (t === 'ok') { delete data.recap; save(); } else tab = t;
        var s = read(); if (s) { box._html = null; render(s); }
      });
      // keep clicks and keys inside the panel away from the game
      ['pointerdown', 'mousedown', 'touchstart', 'wheel'].forEach(function (n) { [btn, box].forEach(function (el) { el.addEventListener(n, function (e) { e.stopPropagation(); }); }); });
      setInterval(tick, 1000);
      window.PetKeeperTick = tick;
    }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  };
})();
