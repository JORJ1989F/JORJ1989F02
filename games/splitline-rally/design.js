// Team story, stage briefings, medals, stage goals and a rally logbook, drawn on the game's own HUD.
// Nothing here changes the car, the road or the rivals' times. Produced by Jack Orville Rose Jr
(function () {
  'use strict';
  const CH = [
    { n: 0, t: 'One car, one sponsor', p: 'The Splitline team is down to one car, one sponsor and two people: Oda, who keeps it running, and Wren, who reads the road. Oda says the sponsor renews if you finish. Wren says to listen.' },
    { n: 1, t: 'The notebook', p: 'Wren shows you her pace notebook. The first pages are in another hand. They belonged to the driver before you, who stopped listening on one crest in particular.' },
    { n: 3, t: 'Varga', p: 'K. Varga stops by the service tent and offers Wren a seat in the factory car. She says she will think about it. Oda stops whistling.' },
    { n: 6, t: 'Late service', p: 'Oda rebuilds the rear end overnight out of parts from the motorhome. "Do not ask what the fridge was holding up," she says.' },
    { n: 10, t: 'The offer', p: 'Wren turns the factory seat down. "They want a voice," she says. "You want a co-driver." The sponsor, hearing this, doubles the decal.' },
    { n: 15, t: 'The crest', p: 'Wren finally tells you about the crest. The call was right. It was late. She has been calling early for you ever since.' },
    { n: 21, t: 'Factory team', p: 'There are three trucks with your name on them now. Oda has hired help and will not let them touch anything. Wren sharpens a new pencil.' },
  ];
  const SURF = {
    gravel: ['Loose over hard. Turn in early and let the tail come round.', 'Gravel rewards a driver who is already looking at the next bend.'],
    tarmac: ['Full grip. Brake late, straight, once. Sliding is slow here.', 'Tarmac tonight. Tidy hands win it.'],
    snow: ['Very little grip. Brake far earlier than feels sensible.', 'Snow. If you think you are slow enough, take a bit more off.'],
  };
  const MEDAL = ['', 'BRONZE', 'SILVER', 'GOLD'], COL = ['#8c8c8c', '#cd7f32', '#d9dde3', '#ffd23f'];
  const load = () => { try { return JSON.parse(localStorage.getItem('splitline-log')) || {}; } catch (e) { return {}; } };
  const L = Object.assign({ done: 0, medals: {}, names: {}, wins: 0, rallies: 0 }, load());
  const save = () => { try { localStorage.setItem('splitline-log', JSON.stringify(L)); } catch (e) { /* private mode */ } };
  const chapter = () => { let i = 0; while (i + 1 < CH.length && L.done >= CH[i + 1].n) i++; return i; };
  const leadTime = idx => Math.min(...state.rivals.map(r => r.times[idx]));
  const targets = lead => [lead * 1.18, lead * 1.08, lead * 1.02];
  const medalFor = (t, lead) => targets(lead).filter(x => t <= x).length;
  const wrapText = (s, x, y, max, size, c, lh) => {
    ctx.font = `600 ${size}px ${FONT}`; let line = '';
    for (const w of s.split(' ')) { if (ctx.measureText(line + w).width > max && line) { text(line.trim(), x, y, size, c, 'left', '600'); line = ''; y += lh; } line += w + ' '; }
    if (line) text(line.trim(), x, y, size, c, 'left', '600'); return y + lh;
  };
  const BTN = { x: 636, y: 30, w: 262, h: 42 };
  let line = '', opened = null, result = null;

  const startStage0 = startStage;
  startStage = function (idx) {
    startStage0.apply(this, arguments);
    result = null; const s = SURF[STAGES[idx].surface] || SURF.gravel; line = s[Math.random() * s.length | 0];
    if (chapter() !== opened) opened = chapter();
    scene = 'brief';
  };

  const progress0 = checkProgress;
  checkProgress = function () {
    const was = state.finished; progress0.apply(this, arguments);
    if (!was && state.finished) {
      const idx = state.stageIdx, lead = leadTime(idx), key = bestKey(STAGES[idx], vehicleId), m = medalFor(state.stageTime, lead), before = chapter();
      L.done++; if (m > (L.medals[key] || 0)) { L.medals[key] = m; L.names[key] = `${STAGES[idx].id} ${STAGES[idx].name}${vehicleId === 'rv' ? ' (motorhome)' : ''}`; }
      if (state.mode === 'rally' && idx === 2) { L.rallies++; if (overallTable(2)[0].you) L.wins++; }
      save();
      result = { m, lead, clean: state.resets === 0, noHit: state.hits === 0, beat: state.stageTime <= lead, newPage: chapter() > before };
    }
  };

  scenes.brief = {
    update(dt) {
      state.t += dt;
      if (pressed('Enter') || pressed('Space')) { scene = 'play'; hit.delete('Space'); hit.delete('Enter'); }
      if (pressed('KeyT')) goTitle();
    },
    draw() {
      renderWorld(); const st = STAGES[state.stageIdx], T = TRACKS[state.stageIdx], tg = targets(leadTime(state.stageIdx));
      box(0, 0, W, H, 'rgba(0,0,0,0.45)'); box(230, 70, 820, 580, PANEL); box(230, 70, 820, 6, YEL);
      text(`STAGE BRIEFING  ${st.id}  ${st.name.toUpperCase()}`, 270, 122, 30, '#fff', 'left', '900');
      text(`${surf(T.st).name}  ·  ${(T.finishS / 1000).toFixed(1)} km  ·  ${T.corners} calls`, 270, 160, 19, '#d6d6d6', 'left', '600');
      ctx.drawImage(ROADTEX[st.surface].image, 0, 0, 256, 256, 930, 100, 80, 80);
      text('WREN', 270, 212, 17, YEL, 'left'); let y = wrapText(line, 270, 242, 720, 21, '#f2f2f2', 30);
      text('MEDAL TIMES', 270, y + 22, 17, YEL, 'left');
      [3, 2, 1].forEach((m, i) => { box(270 + i * 250, y + 40, 16, 40, COL[m]); text(MEDAL[m], 298 + i * 250, y + 50, 17, COL[m], 'left'); text(fmt(tg[m - 1]), 298 + i * 250, y + 72, 20, '#fff', 'left'); });
      text('STAGE GOALS', 270, y + 118, 17, YEL, 'left');
      ['Finish with no resets', 'Finish without a hit', 'Beat the fastest rival'].forEach((g, i) => text('□  ' + g, 270, y + 148 + i * 28, 19, '#e2e2e2', 'left', '600'));
      const c = CH[chapter()]; text(`LOGBOOK: ${c.t.toUpperCase()}`, 640, y + 118, 17, YEL, 'left'); wrapText(c.p, 640, y + 146, 380, 16, '#c8c8c8', 23);
      text(TOUCHUI ? 'Tap to roll to the start line' : 'Enter: to the start line      T: title', W / 2, 625, 20, YEL);
    },
  };

  const stageDraw0 = scenes.stage.draw;
  scenes.stage.draw = function () {
    stageDraw0.apply(this, arguments); if (!result) return;
    const r = result, y = 440;
    box(230, y, 820, 156, PANEL); box(230, y, 10, 156, COL[r.m]);
    text(r.m ? `${MEDAL[r.m]} MEDAL` : 'NO MEDAL', 262, y + 34, 28, COL[r.m], 'left', '900');
    text(r.m === 3 ? 'Wren: "That is the one. Do not change a thing."' : r.m === 2 ? 'Wren: "Good. There is more in the braking."' : r.m === 1 ? 'Wren: "We are in it. Stop fighting the car."' : 'Wren: "Forget the clock. Make my calls first, then go faster."', 262, y + 72, 18, '#f2f2f2', 'left', '600');
    [['No resets', r.clean], ['No hits', r.noHit], ['Beat the fastest rival', r.beat]].forEach(([g, ok], i) => text((ok ? '✓  ' : '✗  ') + g, 262 + i * 220, y + 108, 18, ok ? '#8fe07a' : '#a8a8a8', 'left', '600'));
    if (r.newPage) text(`New logbook page: ${CH[chapter()].t}`, 262, y + 138, 17, YEL, 'left', '700');
  };
  const resultsDraw0 = scenes.results.draw;
  scenes.results.draw = function () {
    resultsDraw0.apply(this, arguments);
    const pos = overallTable(2).findIndex(r => r.you) + 1, c = CH[chapter()];
    box(230, 440, 820, 150, PANEL); text(pos === 1 ? 'Oda is crying and blaming the exhaust fumes.' : pos <= 3 ? 'A podium. The sponsor answers the phone on the first ring.' : 'Oda says the car is fine. The car disagrees. Next time.', 262, 472, 19, '#f2f2f2', 'left', '600');
    text(`LOGBOOK: ${c.t.toUpperCase()}`, 262, 508, 17, YEL, 'left'); wrapText(c.p, 262, 534, 760, 16, '#c8c8c8', 23);
  };

  const titleDraw0 = scenes.title.draw, titleUpdate0 = scenes.title.update;
  scenes.title.draw = function () {
    titleDraw0.apply(this, arguments);
    const got = Object.values(L.medals).reduce((a, b) => a + (b === 3 ? 1 : 0), 0), all = Object.keys(L.medals).length;
    box(BTN.x, BTN.y, BTN.w, BTN.h, PANEL); outline(BTN.x, BTN.y, BTN.w, BTN.h, YEL, 2);
    text(`${TOUCHUI ? '' : 'N: '}LOGBOOK  ${all} medals, ${got} gold`, BTN.x + BTN.w / 2, BTN.y + BTN.h / 2 + 1, 16, '#fff');
  };
  scenes.title.update = function () { if (pressed('KeyN')) { scene = 'log'; hit.delete('KeyN'); return; } return titleUpdate0.apply(this, arguments); };

  scenes.log = {
    update(dt) { state.t += dt; if (pressed('KeyN') || pressed('KeyT') || pressed('Escape') || pressed('Enter')) { scene = 'title'; hit.clear(); } },
    draw() {
      renderer.render(show, showCam); box(40, 40, W - 80, H - 80, PANEL); box(40, 40, W - 80, 6, YEL);
      text('RALLY LOGBOOK', 76, 96, 36, '#fff', 'left', '900');
      text(`${L.done} stages finished  ·  ${L.rallies} rall${L.rallies === 1 ? "y" : "ies"}  ·  ${L.wins} won`, 76, 132, 18, '#d6d6d6', 'left', '600');
      let y = 176; const n = chapter();
      for (let i = Math.max(0, n - 3); i <= n; i++) { text(`${i + 1}. ${CH[i].t.toUpperCase()}`, 76, y, 17, YEL, 'left'); y = wrapText(CH[i].p, 76, y + 26, 660, 16, '#e2e2e2', 23) + 16; }
      if (n + 1 < CH.length) text(`Next page after ${CH[n + 1].n - L.done} more finished stage${CH[n + 1].n - L.done === 1 ? '' : 's'}.`, 76, y + 4, 16, '#a8a8a8', 'left', '600');
      text('MEDAL CASE', 800, 176, 17, YEL, 'left');
      const list = Object.entries(L.medals).slice(-14).reverse();
      if (!list.length) text('Finish a stage to earn one.', 800, 206, 16, '#a8a8a8', 'left', '600');
      list.forEach(([k, m], i) => { box(800, 194 + i * 30, 14, 22, COL[m]); text(`${MEDAL[m]}  ${L.names[k] || k}`.slice(0, 40), 824, 206 + i * 30, 15, '#e2e2e2', 'left', '600'); });
      text(TOUCHUI ? 'Tap to close' : 'N or Enter: back', W / 2, 650, 19, YEL);
    },
  };

  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (scene === 'brief') { e.stopImmediatePropagation(); scene = 'play'; }
    else if (scene === 'log') { e.stopImmediatePropagation(); scene = 'title'; }
    else if (scene === 'title' && x >= BTN.x && x <= BTN.x + BTN.w && y >= BTN.y && y <= BTN.y + BTN.h) { e.stopImmediatePropagation(); scene = 'log'; }
  }, true);
})();
