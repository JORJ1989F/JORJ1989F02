/* Story and feedback layer for Ridgeline Roads: Pop's route book (a ten-chapter story), a goal card,
   dispatcher radio calls, a star rating with a customer note after every delivery, and a regulars book.
   It only listens for delivery events, so driving and pay are untouched. Produced by Jack Orville Rose Jr */
(function () {
  'use strict';
  const KEY = 'rr5.story';
  const CH = [
    { n: 0, t: 'The keys', p: 'Pop drove these roads for forty-one years. He left you the truck, a thermos, and a route book with half its pages still blank. Dot at dispatch says the county never stopped calling.', g: 'Complete your first delivery' },
    { n: 1, t: 'Page one', p: 'The first page is in Pop\'s block capitals: "Be on time if you can. Be kind if you can\'t." Dot says he was late exactly twice, and both times there was a calf in the road.', g: 'Reach 3 deliveries' },
    { n: 3, t: 'The blue mailbox', p: 'A note is tucked at page nine: "Blue mailbox. Never charge her for the porch carry." There are a great many blue mailboxes. Carry everything gently and you cannot go wrong.', g: 'Reach 5 deliveries', care: true },
    { n: 5, t: 'Dot talks', p: 'Dot tells you Pop ran medicine through the big flood when the bridges were out. He went the long way, over the ridge, every night for nine days, and never put it in the book.', g: 'Reach 8 deliveries' },
    { n: 8, t: 'The regulars', p: 'People have started asking for you by name. One of them asks if you are "the grandkid", and will not take the change.', g: 'Reach 12 deliveries' },
    { n: 12, t: 'Torn page', p: 'One page has been torn out. On the next: "Told them I\'d finish it. Haven\'t." Dot goes quiet on the radio for a long while.', g: 'Reach 17 deliveries' },
    { n: 17, t: 'The promise', p: 'It was a parcel. A box Pop agreed to carry for a family that moved away before he could, addressed only with a county and a first name. It has been under the seat the whole time.', g: 'Reach 23 deliveries' },
    { n: 23, t: 'Asking around', p: 'Customers remember things. A porch light. A girl who played the dulcimer. A move across the river. Every delivery turns up one more piece.', g: 'Reach 30 deliveries' },
    { n: 30, t: 'Found her', p: 'She is grown now. Inside the box is her father\'s pocket knife and a letter. She reads it on the tailgate and then asks if you have time for coffee. You make time.', g: 'Reach 40 deliveries' },
    { n: 40, t: 'The last page', p: 'You write it yourself, in block capitals, under his: "Delivered. Late, but delivered." Dot reads it over the radio to anyone still listening. Then she gives you the next address.', g: 'The book is full. The road goes on.' },
  ];
  const CALLS = {
    parcel: ['Dot here. Small box, long driveway. Watch the dog.', 'Easy one, hon. Pop could do it in his sleep and sometimes did.'],
    food: ['Food is up. If it goes cold they call me, not you.', 'Hot one. Quick, but keep it flat.'],
    fare: ['Your rider likes to talk. Nod and take the turns slow.', 'Passenger. No heroics on the hill.'],
    freight: ['Heavy load. Start braking yesterday.', 'Feed for the Hollow. Give yourself room downhill.'],
    medical: ['This one matters. Smooth and fast, in that order.', 'Samples. The clinic is waiting on you.'],
  };
  const NOTES = {
    5: ['"Right on time and not a scratch. Your Pop would grin."', '"Best run we\'ve had all month."', '"Come back for pie."'],
    4: ['"Good work. Nearly perfect."', '"All in order. Thank you."'],
    3: ['"Got here. Could have been smoother."', '"A bit of a wait, but fine."'],
    2: ['"Something rattled the whole way, didn\'t it?"', '"I had nearly given up on you."'],
    1: ['"I\'ll be speaking to Dot."', '"That is not how Pop did it."'],
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const S = Object.assign({ n: 0, seen: 0, stars: 0, rated: 0, people: {}, last: null, at: 0 }, load());
  const save = () => { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = a => a[Math.random() * a.length | 0];
  const chapter = () => { let i = 0; while (i + 1 < CH.length && S.n >= CH[i + 1].n) i++; return i; };
  const stars = i => '★'.repeat(i) + '☆'.repeat(5 - i);

  const css = document.createElement('style');
  css.textContent = `.hud.card,.hud .card,.card .bar,.card .bar i,button,#g5pan .box,#g5pan .ach,#g5pan kbd,#g5slip,kbd{border-radius:0!important}
  #rb-tab,#rb-box,#rb-radio{position:fixed;font:13px system-ui,sans-serif;color:#f4ecdc;border-radius:0;z-index:40}
  #rb-tab{left:0;top:42%;background:#1b1f22;border:2px solid #ffc23d;border-left:0;padding:10px 6px;cursor:pointer;writing-mode:vertical-rl;font-weight:700}
  #rb-box{left:8px;top:14%;width:min(360px,88vw);max-height:72vh;overflow:auto;background:rgba(27,31,34,.97);border:2px solid #ffc23d;padding:12px 14px;z-index:60}
  #rb-box button{background:#2a2f33;color:#f4ecdc;border:1px solid #6a6f74;border-radius:0;padding:5px 10px;margin:0 4px 6px 0;cursor:pointer;font:600 12px system-ui}
  #rb-box button.on{background:#ffc23d;color:#15181a}
  #rb-box h4{margin:8px 0 4px;color:#ffc23d;font-size:15px}#rb-box p{margin:0 0 8px;line-height:1.4}#rb-box .g{border-left:4px solid #ffc23d;padding-left:8px}
  #rb-radio{left:50%;bottom:124px;transform:translateX(-50%);width:min(420px,90vw);background:rgba(20,22,24,.93);border-left:5px solid #ffc23d;padding:9px 14px;pointer-events:none}
  #rb-radio b{display:block;color:#ffc23d}
  body.photo #rb-tab,body.photo #rb-radio,body.nohud #rb-tab,body.nohud #rb-radio{display:none!important}`;
  document.head.appendChild(css);
  const el = (id, tag) => { const d = document.createElement(tag || 'div'); d.id = id; d.hidden = true; document.body.appendChild(d); return d; };
  const tab = el('rb-tab', 'button'), box = el('rb-box'), radio = el('rb-radio');
  tab.textContent = '📖 Route book';
  let view = 'now', radioT = 0;
  function say(head, text, ms) { radio.innerHTML = `<b>${esc(head)}</b>${esc(text)}`; radio.hidden = false; clearTimeout(radioT); radioT = setTimeout(() => { radio.hidden = true; }, ms || 4800); }
  function body() {
    const i = chapter(), c = CH[i];
    if (view === 'story') return CH.slice(0, i + 1).map((x, k) => `<h4>${k + 1}. ${esc(x.t)}</h4><p>${esc(x.p)}</p>`).reverse().join('');
    if (view === 'people') {
      const list = Object.entries(S.people).sort((a, b) => b[1].v - a[1].v).slice(0, 12);
      return list.length ? list.map(([name, p]) => `<h4>${esc(name)}</h4><p>${p.v} visit${p.v === 1 ? '' : 's'} · best ${stars(p.best)}${p.v >= 3 ? ' · <b>Regular</b>' : ''}<br>${esc(p.note)}</p>`).join('') : '<p>Nobody in the book yet. Deliver something.</p>';
    }
    const jobs = window.__jobsOn, avg = S.rated ? (S.stars / S.rated).toFixed(1) : null;
    return `<h4>Chapter ${i + 1} of ${CH.length}: ${esc(c.t)}</h4><p>${esc(c.p)}</p><p class="g"><b>Goal:</b> ${esc(c.g)}${i + 1 < CH.length ? ` (${S.n} of ${CH[i + 1].n})` : ''}</p>` +
      `<p><b>Next step:</b> ${jobs ? 'Press J (or use the job button) for a pickup, then follow the beacon.' : 'Delivery jobs are off. Open the pause menu (Esc) and turn them on.'}</p>` +
      (avg ? `<p><b>Reputation:</b> ${avg} stars over ${S.rated} deliveries.${S.last ? '<br>' + esc(S.last) : ''}</p>` : '');
  }
  function draw() {
    box.innerHTML = [['now', 'Now'], ['story', 'Story'], ['people', 'Regulars'], ['x', 'Close']].map(([k, n]) => `<button data-k="${k}" class="${view === k ? 'on' : ''}">${n}</button>`).join('') + body();
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k === 'x') { box.hidden = true; return; } view = b.dataset.k; draw(); box.scrollTop = 0; });
  tab.addEventListener('click', () => { box.hidden = !box.hidden; if (!box.hidden) { view = 'now'; draw(); } tab.blur(); });

  addEventListener('rr:pickup', e => { const j = e.detail.job; say('Dispatch', pick(CALLS[j.type && j.type.id] || CALLS.parcel)); });
  addEventListener('rr:delivered', e => {
    const j = e.detail.job, secs = (performance.now() - (j.tp || j.t0)) / 1000, late = Math.max(0, secs - j.par), care = Math.max(0.3, j.care);
    let r = 5; if (late > 0) r -= late > j.par * 0.35 ? 2 : 1; if (care < 0.92) r -= care < 0.65 ? 2 : 1; if (j.speeding && r === 5) r = 4; r = Math.max(1, r);
    const who = (j.b && j.b.p && j.b.p.n) || 'A neighbor', note = pick(NOTES[r]), before = chapter();
    S.n++; S.stars += r; S.rated++; S.last = `${who}: ${note}`;
    const p = S.people[who] || (S.people[who] = { v: 0, best: 0, note: '' }); p.v++; p.best = Math.max(p.best, r); p.note = note;
    const keys = Object.keys(S.people); if (keys.length > 80) delete S.people[keys.find(k => S.people[k].v === 1 && k !== who) || keys[0]];
    save();
    say(`${stars(r)}  ${who}`, note, 5200);
    if (chapter() > before) setTimeout(() => { say(`Route book: ${CH[chapter()].t}`, 'A new page is open. Tap the Route book tab to read it.', 7000); if (!box.hidden) draw(); }, 5400);
    else if (!box.hidden) draw();
  });

  // the tab shows only while driving, never over the title screen
  let greeted = false;
  setInterval(() => {
    const t = document.getElementById('title'), playing = !!window.__rr && window.__rr.state() === 'play' && (!t || t.hidden);
    tab.hidden = !playing; if (!playing) { box.hidden = true; return; }
    if (!greeted) { greeted = true;
      const away = S.at ? (Date.now() - S.at) / 36e5 : 0;
      if (!S.seen) { S.seen = 1; save(); say('Route book: The keys', 'Pop left you the truck. Open the Route book tab on the left to begin.', 8000); }
      else if (away > 2) say('Where you left off', `Chapter ${chapter() + 1}, "${CH[chapter()].t}". ${S.n} deliveries in the book.`, 7000);
    }
  }, 700);
  window.__story = { S, CH };
})();
