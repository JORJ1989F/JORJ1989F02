/* Design layer: story, crew debriefs, rank, daily crew requests and "do this next".
   It only reads the game's own saves; its own progress is kept under mp.design.v1. */
(function () {
  'use strict';
  const SHIFTS = [
    ['s1', 'First day', 'valve', 'Plant director Marguerite hands you a radio and a clipboard. Harbor Utilities, who buy half the valves this campus makes, put the contract out to bid this year. “Learn every plant,” she says. “Then bring it back here.”', 'Sal, thirty-one years on the valve line, nods once. From Sal that is a parade.'],
    ['s2', 'Hot forgings', 'flange', 'Your valves bolt to flanges forged next door. Dutch, the maintenance lead, walks you past the hammers. “If something is going to break, it breaks here first.”', 'Dutch writes your name on the maintenance board, under “people who call early”.'],
    ['s3', 'Drift season', 'hdpe', 'Nine days of rain. Priya from quality says the pipe line’s sizes wander with the water temperature. “Catch it while it is small.”', 'Priya shows you her notebook. Your drift calls are in it, with dates.'],
    ['s4', 'Tight tolerances', 'meter', 'Harbor’s meters bill whole neighbourhoods. A meter that reads one percent high is a thousand wrong bills.', 'A Harbor engineer asks who was running the meter line. Marguerite gives your name.'],
    ['s5', 'New faces', 'fitting', 'Nico starts today, nineteen, and keeps reaching toward moving parts. You teach by what you do.', 'Nico locks out a press without being asked, then looks round to see if you saw.'],
    ['s6', 'Night shift', 'fab', 'Two in the morning in the fab shop. Fewer people, longer walks, and nobody upstairs to ask.', 'Day shift arrives to a clean floor and a note. Nobody mentions it, which is how you know.'],
    ['s7', 'Rush order', 'fast', 'A bridge two counties over is waiting on bolts. Sales promised Friday. It is Friday.', 'The truck leaves at 5:58. Marguerite had already started writing the apology.'],
    ['s8', 'Before the storm', 'coat', 'Snow by noon. Coated parts that do not cure before the trucks leave will peel in somebody’s pipe trench.', 'The last pallet is wrapped as the first flakes stick. Sal brought soup.'],
    ['s9', 'Microns', 'brg', 'Bearings for Harbor’s pumps. Your limit is five microns, and Priya is not rounding.', 'Priya lets you sign the inspection sheet under your own name.'],
    ['s10', 'Melt shop', 'stl', 'Every valve body starts here. “Liquid steel,” says Dutch, “does not care how good your week was.”', 'No burns, no shortcuts. Dutch shakes your hand and does not say anything clever.'],
    ['s11', 'Old machines', 'util', 'The utilities plant runs on equipment older than you. This year’s budget went to the new line.', 'Marguerite reads your breakdown log to the finance director, line by line.'],
    ['s12', 'Audit day', 'valve', 'Home again. Harbor’s auditor and their buyer stand on the mezzanine. It is Sal’s last shift.', 'Harbor signs for five more years. Sal hands you the radio he has carried since before you were born.']
  ];
  const RANKS = [[0, 'Trainee'], [4, 'Lead hand'], [10, 'Shift boss'], [18, 'Senior boss'], [27, 'Superintendent'], [36, 'Plant manager']];
  const UPS = [
    ['pm', 'Preventive maintenance', [250, 500, 900]], ['buf', 'Parts buffer', [200, 450, 800]], ['tool', 'Better tools', [200, 400, 700]],
    ['crew', 'Second mechanic', [300, 600]], ['sen', 'Vibration sensors', [600]], ['loto', 'Lockout trainer', [350, 650]], ['spd', 'Faster drives', [300, 600, 1000]]
  ];
  const TYGOALS = [
    ['first', 'First line running', 'Complete every step of one plant'], ['cust1', 'First customer', 'Sign a contract'], ['rev1', '$1M revenue', 'Sell $1M in total'],
    ['iso', 'Certified', 'Earn ISO 9001'], ['two', 'Second plant of a type', 'Build a second plant of the same type'], ['diverse', 'Diversified', 'Run 3 different plant types'],
    ['ten', 'Ten customers', 'Hold 10 contracts at once'], ['smart', 'Fully smart line', 'Every machine in one plant at Smart level'], ['rev100', '$100M revenue', 'Sell $100M in total'],
    ['all', 'Every machine possible', 'Install every type of machine there is']
  ];
  const REQUESTS = [
    ['play', 'Marguerite: finish one shift', (a, b) => b.n - a.n >= 1],
    ['two', 'Sal: finish two shifts', (a, b) => b.n - a.n >= 2],
    ['best', 'Priya: beat one of your best scores', (a, b) => b.beats > a.beats],
    ['star', 'Dutch: earn a star you did not have', (a, b) => b.stars > a.stars],
    ['buy', 'Nico: buy the crew an upgrade', (a, b) => b.ups > a.ups]
  ];
  const $ = (q, r) => (r || document).querySelector(q);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const shiftSave = () => Object.assign({ stars: {}, best: {}, credits: 0, up: {}, n: 0 }, read('mp.shift.v1') || {});
  const total = sv => SHIFTS.reduce((a, s) => a + (sv.stars[s[0]] || 0), 0);
  const rankOf = n => { let i = 0; RANKS.forEach((r, k) => { if (n >= r[0]) i = k; }); return i; };

  /* ---------- daily crew requests ---------- */
  const day = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  let own = Object.assign({ day: '', base: null, done: {}, beats: 0, seen: {}, streak: 0, last: '' }, read('mp.design.v1') || {});
  const keep = () => { try { localStorage.setItem('mp.design.v1', JSON.stringify(own)); } catch (e) { } };
  function snap(sv) {
    return { n: sv.n || 0, stars: total(sv), ups: Object.values(sv.up).reduce((a, v) => a + v, 0), beats: own.beats };
  }
  function todays(sv) {
    const seed = Math.floor((new Date().setHours(12, 0, 0, 0)) / 864e5);
    const pool = REQUESTS.filter(r => r[0] !== 'buy' || UPS.some(u => (sv.up[u[0]] || 0) < u[2].length));
    return [0, 1, 2].map(i => pool[(seed + i) % pool.length]);
  }
  function tick() {
    const sv = shiftSave(), today = day(new Date());
    for (const id in sv.best) {
      if (own.seen[id] != null && sv.best[id] > own.seen[id]) own.beats++;
      own.seen[id] = sv.best[id];
    }
    if (own.day !== today || !own.base) { own.day = today; own.base = snap(sv); own.done = {}; }
    const now = snap(sv);
    let changed = false;
    todays(sv).forEach(r => { if (!own.done[r[0]] && r[2](own.base, now)) { own.done[r[0]] = 1; changed = true; } });
    if (changed && own.last !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      own.streak = own.last === day(y) ? own.streak + 1 : 1;
      own.last = today;
    }
    keep();
  }
  const streakNow = () => { const y = new Date(); y.setDate(y.getDate() - 1); return own.last === day(new Date()) || own.last === day(y) ? own.streak : 0; };

  /* ---------- "do this next" ---------- */
  function nextSteps(sv) {
    const out = [];
    let i = SHIFTS.findIndex((s, k) => !(sv.stars[s[0]] > 0) && (k === 0 || sv.stars[SHIFTS[k - 1][0]] > 0));
    if (i >= 0) out.push('Shift Boss: play shift ' + (i + 1) + ', <b>' + esc(SHIFTS[i][1]) + '</b>, to carry the story on.');
    else {
      i = SHIFTS.findIndex(s => (sv.stars[s[0]] || 0) < 3);
      out.push(i >= 0 ? 'Shift Boss: <b>' + esc(SHIFTS[i][1]) + '</b> has ' + (sv.stars[SHIFTS[i][0]] || 0) + ' of 3 stars. Go back for the rest.' : 'Every career shift has 3 stars. Try the shift of the day.');
    }
    const buy = UPS.map(u => ({ n: u[1], c: u[2][sv.up[u[0]] || 0] })).filter(u => u.c != null && u.c <= sv.credits).sort((a, b) => a.c - b.c)[0];
    if (buy) out.push('You can afford <b>' + esc(buy.n) + '</b> (' + buy.c + ' of your ' + sv.credits + ' credits). Look under Upgrades.');
    const ty = read('kp.tycoon.v1');
    if (ty) {
      const g = TYGOALS.find(t => !(ty.goals && ty.goals[t[0]]));
      if (g) out.push('Tycoon, ' + esc(ty.name || 'your company') + ': next company goal is <b>' + esc(g[1]) + '</b>. ' + esc(g[2]) + '.');
    }
    return out;
  }

  /* ---------- the panel ---------- */
  let panel;
  function draw() {
    tick();
    const sv = shiftSave(), stars = total(sv), r = rankOf(stars), nx = RANKS[r + 1];
    const open = SHIFTS.map((s, i) => i === 0 || sv.stars[SHIFTS[i - 1][0]] > 0);
    const chapters = SHIFTS.map((s, i) => {
      if (!open[i]) return '';
      const done = sv.stars[s[0]] > 0;
      return '<li><h4>' + (i + 1) + '. ' + esc(s[1]) + ' <span>' + (done ? (sv.stars[s[0]] + ' of 3 stars') : 'not played') + '</span></h4><p>' + esc(s[3]) + '</p>' + (done ? '<p class="after">' + esc(s[4]) + '</p>' : '') + '</li>';
    }).reverse().join('');
    const hidden = SHIFTS.length - open.filter(Boolean).length;
    panel.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-label="Your story"><button class="x" type="button">Close</button>' +
      '<h2>The contract year</h2>' +
      '<p class="rank"><b>' + esc(RANKS[r][1]) + '</b> · ' + stars + ' of 36 stars' + (nx ? ' · ' + (nx[0] - stars) + ' more to ' + esc(nx[1].toLowerCase()) : ' · top rank') + '</p>' +
      '<div class="bar"><i style="width:' + Math.round(stars / 36 * 100) + '%"></i></div>' +
      '<h3>Do this next</h3><ul class="plain">' + nextSteps(sv).map(t => '<li>' + t + '</li>').join('') + '</ul>' +
      '<h3>Today’s crew requests' + (streakNow() ? ' <span>' + streakNow() + '-day streak</span>' : '') + '</h3><ul class="req">' +
      todays(sv).map(q => '<li class="' + (own.done[q[0]] ? 'y' : '') + '">' + (own.done[q[0]] ? '✓ ' : '□ ') + esc(q[1]) + '</li>').join('') + '</ul>' +
      '<h3>The story so far</h3><ol class="story">' + chapters + '</ol>' +
      (hidden ? '<p class="more">' + hidden + ' more chapter' + (hidden === 1 ? '' : 's') + ' to unlock.</p>' : '') + '</div>';
    $('.x', panel).onclick = () => { panel.hidden = true; };
  }

  /* ---------- hooks into the shift screens ---------- */
  function decorate() {
    const card = $('#sb-ov .sb-card');
    if (!card || card.querySelector('.mpd')) return;
    const kk = $('.kk', card), h2 = $('h2', card);
    if (!kk || !h2) return;
    const end = $('.sb-goals.end', card);
    const i = SHIFTS.findIndex((s, k) => end ? kk.textContent.trim() === s[1] : kk.textContent.trim() === 'Shift ' + (k + 1) + ' of ' + SHIFTS.length);
    const add = (cls, html, after) => { const p = document.createElement('p'); p.className = 'mpd ' + cls; p.innerHTML = html; after.after(p); };
    if (!end) {
      if (i >= 0) add('story', esc(SHIFTS[i][3]), h2);
      return;
    }
    const li = end.querySelectorAll('li'), ok = k => li[k] && li[k].classList.contains('y');
    let talk;
    if (/stopped/i.test(h2.textContent)) talk = '<b>Dutch:</b> Nothing on that line is worth a hand. Lock out first, every time.';
    else if (!ok(0)) talk = '<b>Sal:</b> A stopped machine starves everything after it. Breakdowns first, then the rest.';
    else if (!ok(1)) talk = '<b>Dutch:</b> You made the number. Now make it with every lockout step done.';
    else if (!ok(2)) talk = '<b>Priya:</b> Read the call before you answer it. A fast wrong fix is a returned pallet.';
    else talk = '<b>Marguerite:</b> All three. That is the shift I want Harbor to see.';
    add('crew', talk, end);
    if (i >= 0 && ok(0)) add('story', esc(SHIFTS[i][4]), h2);
  }

  function start() {
    const host = $('#kp-start'), splash = $('#kp-splash');
    if (!host || !splash) return false;
    const css = document.createElement('style');
    css.textContent = '#mpd-open{display:block;width:100%;max-width:888px;margin:0 auto 10px;padding:11px 16px;text-align:left;font:600 15px/1.35 Inter,system-ui,sans-serif;background:#ffcf1f;color:#14141c;border:0;border-radius:0;cursor:pointer;box-sizing:border-box}' +
      '#mpd{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,18,.86);overflow:auto;padding:24px 14px}#mpd[hidden]{display:none}' +
      '#mpd .bx{max-width:640px;margin:0 auto;background:#ead8a2;color:#2a2454;padding:20px 22px 26px;font:15px/1.5 Inter,system-ui,sans-serif;text-align:left;position:relative}' +
      '#mpd h2{margin:0 0 6px;font-size:28px}#mpd h3{margin:18px 0 6px;font-size:17px;border-bottom:2px solid #2a2454}#mpd h3 span,#mpd h4 span{font-weight:400;font-size:13px;opacity:.75}' +
      '#mpd h2,#mpd h3,#mpd h4{color:#2a2454!important;font-family:inherit}#mpd h4{margin:12px 0 2px;font-size:15px}#mpd p{margin:4px 0}#mpd .after{font-style:italic}#mpd ul,#mpd ol{margin:0;padding:0;list-style:none}#mpd .plain li{margin:6px 0}#mpd .req li.y{font-weight:700}' +
      '#mpd .bar{height:10px;background:#c9b77f}#mpd .bar i{display:block;height:100%;background:#2a2454}#mpd .x{position:absolute;top:12px;right:12px;padding:7px 14px;background:#2a2454;color:#fff;border:0;border-radius:0;cursor:pointer;font-weight:600}' +
      '#kp-start button,#kp-campq,#kp-camp,#sb-ov button,#sb-ov .sb-card,.sb-sheet,.sb-sheet button,.sb-row{border-radius:0!important}' +
      '#sb-ov .mpd.story{font-style:italic}#sb-ov .mpd.crew{border-left:4px solid #ffcf1f;padding-left:10px;text-align:left}';
    document.head.appendChild(css);
    const b = document.createElement('button');
    b.id = 'mpd-open'; b.type = 'button';
    const cards = $('#mp-cards', splash);
    if (cards) cards.before(b); else splash.appendChild(b);
    const label = () => {
      tick();
      const sv = shiftSave(), stars = total(sv), done = todays(sv).filter(q => own.done[q[0]]).length;
      b.textContent = 'Your story: ' + RANKS[rankOf(stars)][1].toLowerCase() + ' · ' + stars + '/36 stars · crew requests ' + done + '/3 today →';
    };
    label();
    panel = document.createElement('div'); panel.id = 'mpd'; panel.hidden = true; document.body.appendChild(panel);
    b.onclick = e => { e.stopPropagation(); draw(); panel.hidden = false; panel.scrollTop = 0; };
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') panel.hidden = true; e.stopPropagation(); });
    let queued = false;
    new MutationObserver(() => {
      if (queued) return; queued = true;
      setTimeout(() => { queued = false; decorate(); }, 60);
    }).observe(document.body, { childList: true, subtree: true });
    setInterval(() => { if (b.offsetParent) label(); else tick(); }, 2000);
    return true;
  }
  let tries = 0;
  (function wait() { if (!start() && ++tries < 200) setTimeout(wait, 250); })();
})();
