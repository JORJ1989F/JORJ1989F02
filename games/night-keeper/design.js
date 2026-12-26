// Night Keeper — story layer: case journal, pet warnings, dawn bar, the Keeper's Ledger and night report.
(function (NK) {
  'use strict';
  const U = NK.U;
  const TELLS = {
    cat: '{pet}’s fur rises along its back.', dog: '{pet} stands stiff, a low growl building.', raccoon: '{pet} drops what it was holding and covers its face.',
    weasel: '{pet} freezes mid-hop, nose to the floorboards.', opossum: '{pet} goes very, very still.', deer: '{pet} lifts its head toward the window, ears forward.',
    bird: '{pet} stops talking in the middle of a word.', squirrel: '{pet} flicks its tail hard, twice.', mouse: '{pet} bolts to the corner of its bed.',
    rat: '{pet} rises on its hind legs, whiskers working.', fish: '{pet} drops to the bottom of the tank and stays there.', hamster: 'The wheel stops.',
    snake: '{pet} coils tight, tongue tasting the dark.', chinchilla: '{pet} puffs up to twice its size.'
  };
  const LEDGER = {
    cat: 'Edith Marsh, your grandmother, moved in alone one wet October. She wrote that the house was quiet until the first dusk.',
    dog: 'She learned that the visitor keeps time. It comes after three, and it cannot cross a threshold that something loyal is guarding.',
    raccoon: 'The ring marked E.M. was her husband’s gift. He went to answer a knock one night. What came back to the door was not let in.',
    weasel: 'She found the hollow places under the floor and boarded them one by one. Something on the other side learned where the boards were.',
    opossum: 'It gives up if it is waited out. She wrote that patience is a lock it has no key for.',
    deer: 'It can borrow the shape of anything that was loved. From that winter on she drew the curtains at dusk and did not open them.',
    bird: 'It learned her voice from the walls. She could tell them apart because only a living throat says a name warmly.',
    squirrel: 'Keys were her way of hiding doors from it. She buried them one at a time and forgot, on purpose, which were which.',
    mouse: 'The small ones kept a bargain with her: a seed on the sill, and a night’s warning from inside the walls.',
    rat: 'Something under the basement stairs rules the other small things. It is not the visitor, and it has never liked the visitor.',
    fish: 'Reflections are its windows. She covered every mirror but kept the aquarium, so she could see it coming.',
    hamster: 'On her last winter she counted nights by turns of a wheel. The count stops at three thousand and one.',
    snake: 'She wrote that she was growing thin and strange, and that the house would need another keeper soon.',
    chinchilla: 'The last line is written in dust: SAFE, for as long as someone here keeps a living thing alive till morning.'
  };
  const FINAL = 'Under Edith’s last line there is room for one more name. You write yours. Night Keeper.';
  const ledger = () => Object.keys(LEDGER).filter(k => (U.storage.get('nk_story_done', {}) || {})[k]);
  const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const Design = {
    fmtObj(g, text) { const s = g.state.story; return `(${s.step + 1}/${g.storyData().steps.length}) ${text}`; },
    // the companion notices first; being beside it when the scare lands steadies your nerve
    warn(g, ev) {
      const p = g.storyPet(), sp = g.state.story.species;
      if (p) { NK.UI.subtitle(g.fmt(TELLS[sp] || '{pet} senses something.')); NK.UI.toast(`${p.name} senses something. Stay close.`, 'warn'); if (p.rig.kind !== 'fish' && p.stare) p.stare(g.world.spots.frontDoor, 3); }
      setTimeout(() => {
        if (!g.active) return; g.horror.trigger(ev); g.state.story.scares = (g.state.story.scares || 0) + 1;
        const q = g.storyPet();
        if (q && q.pos && Math.hypot(q.pos.x - g.player.pos.x, q.pos.z - g.player.pos.z) < 3.5) { g.sanity = Math.min(100, g.sanity + 8); NK.UI.toast(`You were beside ${q.name} when it came. Your nerve holds.`); }
      }, 3500);
    },
    dawnBar(left, total, near, name) {
      let el = document.getElementById('dawnbar');
      if (left == null) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement('div'); el.id = 'dawnbar'; el.innerHTML = '<div class="db-label"></div><div class="db-track"><i></i></div>'; document.getElementById('hud').appendChild(el); }
      el.classList.toggle('far', !near);
      el.querySelector('.db-label').textContent = near ? `Dawn is coming · ${name} is with you` : `Too far from ${name} — dawn slows`;
      el.querySelector('i').style.width = Math.max(0, Math.min(100, (1 - left / total) * 100)) + '%';
    },
    journal(g) {
      const s = g.state.story, d = g.storyData();
      const steps = d.steps.map((st, i) => i < s.step || s.done ? `<li class="did">✓ ${esc(g.fmt(st.obj))}</li>` : i === s.step ? `<li class="now">▶ ${esc(g.fmt(st.obj))}</li>` : '<li class="later">· · ·</li>').join('');
      const notes = d.steps.filter(st => st.type === 'find' && s.found.includes(st.item.name)).map(st => `<div class="note-paper"><h3>${esc(st.item.name)}</h3><p>${esc(g.fmt(st.item.note))}</p></div>`).join('');
      return `<div class="msg"><i>${esc(g.fmt(d.intro))}</i></div><ol class="journal">${steps}</ol>${notes || '<div class="hint">Nothing found yet.</div>'}${Design.ledgerHtml()}<div class="row end"><button class="btn primary" id="msg-ok">Close the journal</button></div>`;
    },
    ledgerHtml() {
      const have = ledger(), all = Object.keys(LEDGER).length;
      return `<div class="ledger"><h5>The Keeper’s Ledger — ${have.length} of ${all} pages</h5>${have.map(k => `<p>${esc(LEDGER[k])}</p>`).join('') || '<p class="hint">Finish a companion’s story to recover a page.</p>'}${have.length === all ? `<p><b>${esc(FINAL)}</b></p>` : ''}</div>`;
    },
    stars(sp) { return (U.storage.get('nk_story_stars', {}) || {})[sp] || 0; },
    starText,
    // called once when a story is finished, after nk_story_done is written
    report(g) {
      const s = g.state.story, p = g.storyPet(), nights = g.state.day, bond = p ? Math.round(p.data.bond) : 0, nerve = Math.round(g.sanity);
      const marks = [[nights <= 2, `Finished within two nights (took ${nights})`], [bond >= 60, `Bond of 60 or more (${bond})`], [nerve >= 60, `Nerve of 60 or more at dawn (${nerve})`]];
      const n = Math.max(1, marks.filter(m => m[0]).length);
      const best = U.storage.get('nk_story_stars', {}) || {}; if (n > (best[s.species] || 0)) { best[s.species] = n; U.storage.set('nk_story_stars', best); }
      const have = ledger().length, all = Object.keys(LEDGER).length;
      return `\n\n${starText(n)}\n${marks.map(m => (m[0] ? '✓ ' : '✗ ') + m[1]).join('\n')}\n\nA page of the Keeper’s Ledger (${have}/${all}):\n“${LEDGER[s.species]}”${have === all ? '\n\n' + FINAL : ''}`;
    }
  };
  NK.Design = Design;
})(window.NK);
