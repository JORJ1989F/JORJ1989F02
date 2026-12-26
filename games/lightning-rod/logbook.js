// Juna's log book: the story so far, who is who, Gran's picnic baskets, the next pennants to chase,
// and one suggestion after every flight. It only reads the save. Produced by Jack Orville Rose Jr
(function () {
  'use strict';
  let T = null, S = null;
  Promise.all([import('./source/game/src/data/tables.js'), fetch('./source/game/src/data/story.json').then(r => r.json())])
    .then(([t, s]) => { T = t; S = s; watch(); }).catch(e => console.warn('log book unavailable', e));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = n => { try { return JSON.parse(localStorage.getItem('lightningrod.' + n)); } catch (e) { return null; } };
  const slot = () => { const set = get('settings') || {}; return get('slot' + ((set.slot || 0) + 1)) || { stats: { boss: {}, secret: {}, max: {}, finish: {} }, goals: [], zones: ['lake'] }; };
  const PIC = { juna: 'otter', bram: 'badger', cass: 'magpie', mole: 'mole' };
  const BASKETS = [['lake', 'Sandwiches'], ['rows', 'Lemonade'], ['dust', 'Plum jam'], ['night', 'A blanket'], ['heart', 'Birthday cake']];

  function nextGoals(sl, n) {
    const have = new Set(sl.goals || []), order = ['first', 'lake', 'sec1', 'steep', 'tip', 'clap', 'chain4', 'rows', 'sec2', 'dust', 'sec3', 'night', 'sec4', 'heart', 'sec5'];
    const rank = g => { const i = order.indexOf(g[0]); return i < 0 ? 99 : i; };
    return T.GOALS.filter(g => !have.has(g[0])).sort((a, b) => rank(a) - rank(b)).slice(0, n);
  }
  function story(sl) {
    const zones = sl.zones || ['lake'], done = sl.done || (sl.stats.boss || {}).rainmaker > 0;
    const keys = []; if (sl.seenIntro) keys.push(['intro', 'The picnic']);
    for (const z of T.ZONES) if (zones.includes(z) && sl.seenIntro) keys.push([z, T.ZONE[z].name]);
    if (done) keys.push(['ending', 'Calm air']);
    if (!keys.length) return '<p>Nothing written yet. Begin the story and it will be kept here.</p>';
    return keys.filter(([k]) => S.scenes[k]).map(([k, name]) => `<h3>${esc(name)}</h3>` + S.scenes[k].lines.map(([w, l]) => `<p><b>${esc(S.who[w].name)}:</b> ${esc(l)}</p>`).join('')).join('');
  }
  function crew(sl) {
    const beat = sl.stats.boss || {};
    return Object.entries(S.who).map(([k, w]) => `<div class="who"><img src="./ui/port_${PIC[k]}.webp" alt=""><div><h3>${esc(w.name)}</h3><p>${esc(w.role)}. Wants: ${esc(w.want)}</p></div></div>`).join('') +
      '<h3>Towers and worse</h3>' + T.ZONES.map(z => { const b = T.BOSS[z], n = beat[b] || 0, seen = (sl.zones || []).includes(z); return `<p>${seen ? `<b>${esc(T.BOSS_NAME[b])}</b>, ${esc(T.ZONE[z].name)}. ${n ? `Switched off ${n} time${n === 1 ? '' : 's'}.` : 'Still running.'}` : '<b>Not met yet.</b>'}</p>`; }).join('');
  }
  function picnic(sl) {
    const found = BASKETS.filter(([z]) => (sl.stats.secret || {})[z]).length;
    return `<h3>Gran's picnic: ${found} of 5 things recovered</h3><p>The storm scattered it across five places.</p>` +
      BASKETS.map(([z, what]) => `<p class="${(sl.stats.secret || {})[z] ? 'got' : ''}">${(sl.stats.secret || {})[z] ? '■' : '□'} ${what}, somewhere in ${esc(T.ZONE[z].name)}</p>`).join('') +
      (found === 5 ? '<p class="got"><b>Everything is on the blanket. Gran saved you the first slice.</b></p>' : '');
  }
  const goals = sl => `<h3>Pennants: ${(sl.goals || []).length} of ${T.GOALS.length}</h3><p>Closest to hand:</p>` + nextGoals(sl, 6).map(g => `<p><b>${esc(g[1])}.</b> ${esc(g[2])}.</p>`).join('');

  const css = document.createElement('style');
  css.textContent = `#jl-open,#jl-tip{position:fixed;z-index:60;border:2px solid #e2b659;background:rgba(30,36,44,.94);color:#FFF4DC;border-radius:0;font-family:Rubik,system-ui,sans-serif}
  #jl-open{right:12px;top:12px;padding:10px 16px;font-weight:700;cursor:pointer}
  #jl-tip{left:12px;top:12px;max-width:min(340px,60vw);padding:9px 13px;font-size:14px;pointer-events:none}
  #jl{position:fixed;inset:0;z-index:80;background:rgba(14,18,24,.86);display:flex;align-items:center;justify-content:center;font-family:Rubik,system-ui,sans-serif}
  #jl .box{width:min(720px,94vw);max-height:90vh;display:flex;flex-direction:column;background:#232c36;color:#FFF4DC;border:3px solid #e2b659}
  #jl .tabs{display:flex;flex-wrap:wrap;gap:6px;padding:12px}#jl button{border-radius:0;border:2px solid #8a7440;background:#2f3a46;color:#FFF4DC;padding:8px 13px;font:700 14px Rubik,system-ui,sans-serif;cursor:pointer}
  #jl button.on{background:#e2b659;color:#2a1d08}#jl .body{overflow:auto;padding:0 18px 18px}#jl h3{color:#e2b659;margin:14px 0 6px}#jl p{margin:5px 0;line-height:1.45}#jl .got{color:#9BE58A}
  #jl .who{display:flex;gap:14px;align-items:center}#jl .who img{width:72px;height:72px;object-fit:cover}`;
  document.head.appendChild(css);
  const TABS = [['story', 'Story', story], ['crew', 'Who is who', crew], ['picnic', "Gran's picnic", picnic], ['goals', 'Next pennants', goals]];
  let box = null, tab = 'story', openBtn = null, tip = null;
  function render() {
    const sl = slot();
    box.querySelector('.tabs').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('') + '<button data-t="x">Close (Esc)</button>';
    box.querySelector('.body').innerHTML = TABS.find(t => t[0] === tab)[2](sl);
    box.querySelector('.body').scrollTop = 0;
  }
  function open() {
    if (box) return; box = document.createElement('div'); box.id = 'jl'; box.innerHTML = '<div class="box" role="dialog" aria-label="Log book"><div class="tabs"></div><div class="body"></div></div>';
    box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'x') close(); else { tab = b.dataset.t; render(); } });
    for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'wheel', 'touchstart']) box.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    document.body.appendChild(box); render();
  }
  const close = () => { if (box) { box.remove(); box = null; } };
  const screen = () => { const s = document.querySelector('#ui .scr[data-n]'); return s ? s.dataset.n : ''; };
  addEventListener('keydown', e => {
    if (box) { e.stopImmediatePropagation(); e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyL') close(); else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { const i = TABS.findIndex(t => t[0] === tab); tab = TABS[(i + (e.code === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]; render(); } else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') box.querySelector('.body').scrollBy(0, e.code === 'ArrowDown' ? 80 : -80); }
    else if (e.code === 'KeyL' && screen() === 'title' && T) { e.stopImmediatePropagation(); open(); }
  }, true);
  let last = '';
  function sync() {
    const n = screen();
    if (n === 'title') { if (!openBtn) { openBtn = document.createElement('button'); openBtn.id = 'jl-open'; openBtn.textContent = 'Log book (L)'; openBtn.addEventListener('click', e => { e.stopPropagation(); open(); }); openBtn.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(openBtn); } }
    else if (openBtn) { openBtn.remove(); openBtn = null; close(); }
    if (n === last) return; last = n;
    if (tip) { tip.remove(); tip = null; }
    if (n === 'results' || n === 'over') setTimeout(() => { if (screen() !== n || tip) return; const g = nextGoals(slot(), 1)[0]; if (!g) return; tip = document.createElement('div'); tip.id = 'jl-tip'; tip.innerHTML = `<b>Bram on the wireless:</b> next, try for "${esc(g[1])}". ${esc(g[2])}.`; document.body.appendChild(tip); }, 400);
  }
  function watch() { new MutationObserver(sync).observe(document.getElementById('ui') || document.body, { childList: true, subtree: true }); sync(); }
})();
