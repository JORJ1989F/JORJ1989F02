// The goose album: the story in words, progress place by place, the goals closest to hand with what they
// unlock, a family almanac, and one suggestion after each match. Only reads the save. Produced by Jack Orville Rose Jr
(function () {
  'use strict';
  let ST = null, GL = null;
  Promise.all([import('./source/src/data/stages.js'), import('./source/src/data/goals.js')])
    .then(([s, g]) => { ST = s; GL = g; watch(); }).catch(e => console.warn('album unavailable', e));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = n => { try { return JSON.parse(localStorage.getItem('goosegate.' + n)); } catch (e) { return null; } };
  const save = () => { const set = get('settings') || {}, s = get('save' + ((set.slot || 0) + 1)) || {}; s.st ||= {}; s.stats ||= {}; s.goals ||= {}; s.seen ||= {}; return s; };
  const PAGES = [
    ['s0', 'A farm road, just before bread', 'Gerald and Maud wake to the smell of bread. The market is on the far side of ten lanes.'],
    ['s1', 'The bread van did not wait', 'The van leaves without them. There is nothing for it but to go after the bread.'],
    ['s2', 'Five small customers', 'Five ducklings are at the roadside, also going somewhere. The geese count them twice.'],
    ['s3', 'A long way from bread', 'Cold, dark and very far from any loaf. Neither goose mentions turning back.'],
    ['s4', 'Market Gate', 'The gate is in sight. Both of them have an eye on the same stall.'],
    ['end', 'The slower goose carries the shopping', 'One goose chooses. The other carries. Tomorrow they will race again.'],
  ];
  const stars = q => (q ? (q.r & 1) + (q.r >> 1 & 1) + (q.r >> 2 & 1) : 0);
  const bar = (v, n) => `<span class="bar"><i style="width:${Math.min(100, Math.round(v / n * 100))}%"></i></span>`;
  const seen = (S, id) => Object.keys(S.seen).some(k => k.startsWith(id));
  function closest(S, n) {
    return GL.GOALS.filter(g => !S.goals[g.id]).map(g => { let v = 0; try { v = +g.val(S) || 0; } catch (e) { } return { g, v: Math.min(v, g.need) }; })
      .filter(x => x.v < x.g.need).sort((a, b) => b.v / b.g.need - a.v / a.g.need || a.g.need - b.g.need).slice(0, n);
  }
  function story(S) {
    const got = PAGES.filter(p => seen(S, p[0]));
    return got.map(p => `<h3>${esc(p[1])}</h3><p>${esc(p[2])}</p>`).join('') + (got.length < PAGES.length ? `<p class="dim">${PAGES.length - got.length} page${PAGES.length - got.length === 1 ? '' : 's'} still blank. They fill in as you watch the scenes on the road.</p>` : '<p><b>The album is full.</b></p>');
  }
  function places(S) {
    return ST.PLACES.map((p, i) => { const L = ST.STAGES.filter(s => s.place === i), got = L.reduce((a, s) => a + stars(S.st[s.id]), 0), open = L.filter(s => ST.STAGES.indexOf(s) < (S.open || 1)), miss = open.find(s => stars(S.st[s.id]) < 3 && stars(S.st[s.id]) > 0) || open.find(s => !stars(S.st[s.id]));
      return `<h3>${esc(p.name)}: ${got} of ${L.length * 3} rosettes</h3>${bar(got, L.length * 3)}<p>${esc(p.tag)}.${miss ? ` Try <b>${esc(miss.name)}</b>: ${esc(miss.trick)}` : open.length ? ' Every rosette here is yours.' : ' The road has not reached it yet.'}</p>`; }).join('');
  }
  const goals = S => `<p>Closest to done:</p>` + closest(S, 6).map(({ g, v }) => `<p><b>${esc(g.name)}.</b> ${esc(g.text)}. ${Math.floor(v)} of ${g.need}${g.gift ? ` <span class="gift">Unlocks a wardrobe item</span>` : ''}</p>${bar(v, g.need)}`).join('');
  function almanac(S) {
    const s = S.stats, n = v => Math.round(v || 0).toLocaleString('en-US');
    return [['Crossings', s.cross], ['Matches won', s.wins], ['Near misses', s.near], ['Times the road turned gold', s.gold], ['Vehicles shooed', s.bump], ['Times one goose shoved the other', s.shove], ['Ducklings brought home', s.ducks], ['Groceries carried', s.items], ['Knocks taken', s.hits]]
      .map(([k, v]) => `<p class="row"><span>${k}</span><b>${n(v)}</b></p>`).join('');
  }
  const css = document.createElement('style');
  css.textContent = `#ga-open,#ga-tip{position:fixed;z-index:60;border:2px solid #f2c14e;background:rgba(34,28,20,.94);color:#fff6e0;border-radius:0;font-family:system-ui,sans-serif}
  #ga-open{left:12px;top:12px;padding:10px 16px;font-weight:700;cursor:pointer}
  #ga-tip{left:12px;top:12px;max-width:min(340px,60vw);padding:9px 13px;font-size:14px;pointer-events:none}
  #ga{position:fixed;inset:0;z-index:80;background:rgba(14,12,8,.86);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif}
  #ga .box{width:min(680px,94vw);max-height:90vh;display:flex;flex-direction:column;background:#2d2519;color:#fff6e0;border:3px solid #f2c14e}
  #ga .tabs{display:flex;flex-wrap:wrap;gap:6px;padding:12px}#ga button{border-radius:0;border:2px solid #8f7436;background:#3b3122;color:#fff6e0;padding:8px 13px;font:700 14px system-ui,sans-serif;cursor:pointer}
  #ga button.on{background:#f2c14e;color:#2a1d08}#ga .body{overflow:auto;padding:0 18px 18px}#ga h3{color:#f2c14e;margin:14px 0 6px}#ga p{margin:6px 0;line-height:1.45}
  #ga .bar{display:block;height:8px;background:#15100a}#ga .bar i{display:block;height:100%;background:#f2c14e}#ga .dim{opacity:.65}#ga .gift{color:#9be58a;margin-left:6px}
  #ga .row{display:flex;justify-content:space-between;border-bottom:1px solid #54462c;padding:4px 0}`;
  document.head.appendChild(css);
  const TABS = [['story', 'The story', story], ['places', 'Five places', places], ['goals', 'Next goals', goals], ['almanac', 'Almanac', almanac]];
  let box = null, tab = 'story', openBtn = null, tip = null, last = '';
  function render() {
    box.querySelector('.tabs').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('') + '<button data-t="x">Close (Esc)</button>';
    box.querySelector('.body').innerHTML = TABS.find(t => t[0] === tab)[2](save()); box.querySelector('.body').scrollTop = 0;
  }
  function open() {
    if (box) return; box = document.createElement('div'); box.id = 'ga'; box.innerHTML = '<div class="box" role="dialog" aria-label="Goose album"><div class="tabs"></div><div class="body"></div></div>';
    box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'x') close(); else { tab = b.dataset.t; render(); } });
    for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'wheel', 'touchstart', 'touchend']) box.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    document.body.appendChild(box); render();
  }
  const close = () => { if (box) { box.remove(); box = null; } };
  const screen = () => { const s = document.querySelector('#ui section.scr'); return s ? s.id : ''; };
  addEventListener('keydown', e => {
    if (box) { e.stopImmediatePropagation(); e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyL') close(); else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { const i = TABS.findIndex(t => t[0] === tab); tab = TABS[(i + (e.code === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]; render(); } else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') box.querySelector('.body').scrollBy(0, e.code === 'ArrowDown' ? 80 : -80); }
    else if (e.code === 'KeyL' && screen() === 'title' && GL) { e.stopImmediatePropagation(); open(); }
  }, true);
  function sync() {
    const n = screen();
    if (n === 'title') { if (!openBtn) { openBtn = document.createElement('button'); openBtn.id = 'ga-open'; openBtn.textContent = 'Goose album (L)'; openBtn.addEventListener('click', e => { e.stopPropagation(); open(); }); openBtn.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(openBtn); } }
    else if (openBtn) { openBtn.remove(); openBtn = null; close(); }
    if (n === last) return; const was = last; last = n;
    if (tip) { tip.remove(); tip = null; }
    if (n === 'map' && was !== 'title') { const c = closest(save(), 1)[0]; if (c) { tip = document.createElement('div'); tip.id = 'ga-tip'; tip.innerHTML = `<b>Next goal:</b> ${esc(c.g.name)}. ${esc(c.g.text)} (${Math.floor(c.v)} of ${c.g.need}).`; document.body.appendChild(tip); setTimeout(() => { if (tip) { tip.remove(); tip = null; } }, 6000); } }
  }
  function watch() { new MutationObserver(sync).observe(document.getElementById('ui') || document.body, { childList: true, subtree: true }); sync(); }
})();
