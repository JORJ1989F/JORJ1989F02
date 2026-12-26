/* Story journal, field notes, fight goals, a nose for lost things and a choice before each boss. Produced by Jack Orville Rose Jr. */
const PAGES = {
  1: { boss: ['sexton', 'grandfather', 'colossus', 'keeper'], title: ['The dusk bell', 'The midnight bell', 'The dawn bell', 'The Hour Tower'], near: 'A dark lamp is waiting', chain: 'Struck a Chord',
    lead: ['The sun has not moved for a hundred days. Somebody took the tongue out of every bell that rings the hours.', 'One hour is moving again. The north road has opened, up into the snow.', 'Two hours are moving again. The east road leads across the glass flats.', 'All three bells ring, and it is still not morning. The Hour Tower has lit its face.'],
    recap: ['The Drowned Sexton was still trying to ring dusk under the fen. You gave the bell its tongue back and the sun moved.', 'Grandfather Still had been stuck at one minute to midnight for a hundred days. He said tock.', 'The Unfired Colossus was waiting for a morning its potter had promised. The dawn bell rang and the stars came out.', 'Orsolo, the last Keeper, had stopped the evening while his daughter was still on the road. The Hush answered him, and you rang it down.'] },
  2: { boss: ['reeforgan', 'hermit', 'gulper', 'rusk'], title: ['The first mooring', 'The second mooring', 'The last mooring', 'Moonhook Light'], near: 'A letter in a bottle is lying', chain: 'Worked the tide',
    lead: ['The tide went out seven months ago. Something is holding the moon on lines.', 'One line is parted and the first water is coming home. The low road is open.', 'Two lines are down. The deep road has opened.', 'All three moorings are cut, but one winch still holds the moon.'],
    recap: ['The Reef Organ hummed on the first mooring line, wanting an audience. The line parted like thunder.', 'The Hermit Admiral was using the second line to hold his ship steady on dry sand.', 'The Gulper had swallowed the last line, hoping the sea was on the end of it.', 'Captain Ebba Rusk moved the sea to look for her brother. The letter saying he was alive had been by her door all along.'] },
  3: { boss: ['ram', 'tock', 'under', 'gravy'], title: ['The first stitch', 'The second stitch', 'The third stitch', 'The Headboard'], near: 'An odd sock is hiding', chain: 'Started a pillow fight',
    lead: ['Nodding Green has been asleep for eleven weeks. Somebody sewed the night shut with three stitches.', 'One stitch is out. The washing road is open.', 'Two stitches are out. There is a way under the bed.', 'All the stitches are out and still nobody wakes. Something waits at the top of the quilt.'],
    recap: ['The Nine Millionth Sheep had jumped the same fence every night for everybody. You told them to try warm milk.', 'Grandfather Tock stopped at midnight because a small person asked him politely.', 'The Thing Under the Bed was frightened of whatever breathes on top of it. It shook hands with everybody.', 'Tamsin sewed the night shut so moving day would never come. The morning turned out to be only a morning.'] }
};

const Design = {
  weak: false, chains: 0, met: () => S.met || (S.met = {}),
  mark() { Design.weak = false; Design.chains = S.stats.chords; },
  /* three goals for every ordinary fight, each worth a quarter of the purse again */
  feats(gold) {
    const each = Math.max(2, Math.round(gold * .25)), list = [['Everybody still standing', Fight.b.heroes.every(h => h.hp > 0)], [PAGES[Pack.n].chain, S.stats.chords > Design.chains], ['Hit a weak spot', Design.weak]];
    return { bonus: list.filter(f => f[1]).length * each, html: `<div class="list feats">${list.map(([t, ok]) => `<div><span>${ok ? '\u2713' : '\u2717'} ${t}</span><b>${ok ? `+${each} gold` : ''}</b></div>`).join('')}</div>` };
  },
  story() {
    const s = PAGES[Pack.n], g = Math.min(S.bells, 4);
    return `<p><b>${g > 3 ? 'The story is told' : 'Next'}:</b> ${GOALS[g]}.</p><div class="cards">${s.title.map((t, i) => i < g ? `<div class="card"><div class="face" ${bg(s.boss[i])}></div><h3>Chapter ${i + 1}. ${t}</h3><p>${s.recap[i]}</p></div>` : i === g ? `<div class="card"><div class="face mystery">?</div><h3>Chapter ${i + 1}. ${t}</h3><p>${s.lead[i]}</p></div>` : `<div class="card dim"><div class="face mystery">?</div><h3>Chapter ${i + 1}</h3><p>Not yet.</p></div>`).join('')}</div>`;
  },
  weakText: id => { const k = S.known[id] || {}, f = FOES[id]; return !f.weak.length ? 'No weak spot that anyone knows of.' : 'Weak to: ' + f.weak.map(e => k[e] ? `${icon(e)} ${e}` : '?').join(' '); },
  foes() {
    const m = Design.met(), ids = Object.keys(m).filter(id => FOES[id]); if (!ids.length) return '<p>Nothing written down yet. Every creature you beat gets a page here.</p>';
    return `<p>${ids.length} of ${Object.keys(FOES).length} pages filled.</p><div class="cards">${ids.map(id => `<div class="card"><div class="face" ${bg(id)}></div><h3>${FOES[id].name}</h3><p>Beaten ${m[id]} ${m[id] === 1 ? 'time' : 'times'}.</p><p>${Design.weakText(id)}</p></div>`).join('')}</div>`;
  },
  /* say once, per lost thing, which way it lies */
  sense() {
    const p = Game.p; for (const t of W.things) {
      if (t.kind !== 'snuffed' || S.lamps[t.id] || S.flags['near:' + t.id]) continue; const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz); if (d > 14 || d < 3.5) continue;
      S.flags['near:' + t.id] = 1; const ns = dz < -d * .38 ? 'north' : dz > d * .38 ? 'south' : '', ew = dx > d * .38 ? 'east' : dx < -d * .38 ? 'west' : ''; toast(`${PAGES[Pack.n].near} to the ${ns}${ns && ew ? '-' : ''}${ew}.`, 'ok'); return;
    }
  },
  async ready() {
    if (Game.busy || !W.boss) return; const id = W.boss.id; Game.busy++; Game.bossWait = 1; show('prompt', false);
    const go = await openSheet((el, close) => {
      el.innerHTML = `<header><h2>${FOES[id].name} is just ahead</h2></header><div class="choose"><button id="boss-go" data-c="go">Start the fight</button><button data-c="">Not yet. Step back and get ready.</button></div><div class="cards ready"><div class="card"><div class="face" ${bg(id)}></div><h3>${FOES[id].name}</h3><p>${Design.weakText(id)}</p></div>${S.party.map(h => { const s = heroStats(h); return `<div class="card"><div class="face" ${bg(h.id, h.wear)}></div><div class="row"><h3>${esc(h.name)}</h3><span>Level ${h.level}</span></div>${barHTML(h.hp, s.hp)}${barHTML(h.oil, s.oil, 'oil')}</div>`; }).join('')}</div>`;
      on(el, '[data-c]', d => close(d.c));
    }, { back: false });
    Game.busy--; if (go === 'go') return Game.bossFight();
  }
};
