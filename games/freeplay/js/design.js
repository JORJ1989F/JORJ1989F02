/* The tower's story and a sense of direction: letters from the old owner that open as medals pile up,
   a standing with a progress bar, "where next" advice, the floor of the day shown on the map, and a
   welcome-back note. Reads the game's own save; changes no rules. Produced by Jack Orville Rose Jr */
import { HOOK, save, FLOORS, S, card, el, $, go, shut } from './core.js';
import { daily, today } from './extra.js';

const KEY = 'freeplay-story';
const CH = [
  [0, 'Visitor', 'The keys on the counter', 'Whoever finds this: I ran FreePlay for thirty-three years. The tower is yours to play in now. The lift works if you are polite to it. There are letters on other floors of my life. Win a few medals and I will know you are serious. — Mrs. Alder'],
  [3, 'Regular', 'Why there is a lift', 'I built upward because the rent was for the ground. Every floor was one thing my daughter said a building ought to have. She was six, so there is a lot of ice and at least one dragon egg.'],
  [8, 'Ticket Hand', 'The prize counter', 'Do not let anyone tell you the prizes are cheap. A boy saved all summer for a rubber frog. He is a vet now. He still has the frog.'],
  [15, 'Floor Walker', 'The quiet year', 'One winter nobody came for nine weeks. I ran the lift anyway, every evening, so the lights would be seen from the road. In February a whole school turned up.'],
  [24, 'Night Manager', 'What the robots are for', 'Dash Bot was made from a vacuum cleaner and a promise. If it seems to remember you, I would not rule it out.'],
  [34, 'Keeper of the Keys', 'The last score', 'There is a score on one machine that I never beat. It is hers. I have left it alone. Beat your own instead.'],
  [48, 'Owner of FreePlay', 'Lights on', 'If you are reading this, the tower is not a building I left. It is one you kept. Leave the hall light on for whoever is next.'],
];
const S0 = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
const D = Object.assign({ seen: -1, names: {}, floor: '', at: 0 }, S0);
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
const medals = () => Object.values(save.medal).reduce((a, b) => a + (+b || 0), 0);
const chapter = () => { let i = 0; while (i + 1 < CH.length && medals() >= CH[i + 1][0]) i++; return i; };
const floor = k => FLOORS.find(f => f.key === k);

function advice() {
  const open = FLOORS.filter(f => f.main && !save.medal[f.main]);
  const near = FLOORS.filter(f => f.main && save.medal[f.main] > 0 && save.medal[f.main] < 3);
  const out = [];
  if (open.length) { const f = open[(today() + medals()) % open.length]; out.push(['Somewhere new', f.key, `${f.name}: ${f.sub}.${f.tip ? ' ' + f.tip + '.' : ''}`]); }
  if (near.length) { const f = near.sort((a, b) => save.medal[b.main] - save.medal[a.main])[0]; out.push(['Trade up', f.key, `${f.name}: you hold ${['', 'bronze', 'silver'][save.medal[f.main]]}. ${['', 'Silver', 'Gold'][save.medal[f.main]]} pays ${save.medal[f.main] === 1 ? 45 : 65} tickets.`]); }
  if (!out.length) out.push(['All gold', daily().key, 'Every main game is gold. Visit the floor of the day and finish the lists.']);
  return out;
}
function letters() {
  const n = chapter(), B = el('div');
  for (let i = n; i >= 0; i--) B.append(el('h3', null, CH[i][2]), el('p', null, CH[i][3]));
  if (n + 1 < CH.length) B.append(el('p', 'fine', `The next letter opens at ${CH[n + 1][0]} medal points. You have ${medals()}.`));
  card("Mrs. Alder's letters", B, [['Back to the tower']]);
}

const css = document.createElement('style');
css.textContent = `dialog,dialog button,dialog input,.row button,#tower button,#tower button i:not(.medal):not(.star),.seg,.seg button,kbd,#h-todo,#h-tix,.hud button,header button,#msg,#toast{border-radius:0!important}
#story-chip{border-radius:0;cursor:pointer;background:rgba(255,200,87,.14);color:#ffe2a8;border:2px solid #ffc857;padding:6px 10px;font:600 13px inherit;margin:0 8px}
#story{text-align:left}#story b.r{color:#ffc857}#story .bar{height:10px;background:rgba(255,255,255,.14);margin:6px 0 10px}#story .bar i{display:block;height:100%;background:#ffc857}
#story p{margin:4px 0}#story button{display:block;width:100%;text-align:left;border-radius:0;margin:6px 0 0;cursor:pointer;background:#2a2140;color:#fff;border:2px solid #8b7fb8;padding:8px 12px;font:inherit}`;
document.head.appendChild(css);

function guide() {
  const n = chapter(), m = medals(), next = CH[n + 1], from = CH[n][0];
  const box = el('div'); box.id = 'story';
  const head = el('p'); head.append(el('b', 'r', CH[n][1]), document.createTextNode(next ? `  ·  ${m} medal points, ${next[0] - m} to ${next[1]}` : `  ·  ${m} medal points`));
  const bar = el('div', 'bar'), fill = el('i'); fill.style.width = (next ? Math.round((m - from) / (next[0] - from) * 100) : 100) + '%'; bar.append(fill);
  box.append(head, bar);
  const t = daily(), claimed = save.day === today();
  const rows = [[claimed ? 'Floor of the day (claimed)' : 'Floor of the day, +60', t.key, `${t.name}: win a medal on its main game.`], ...advice()];
  for (const [label, key, text] of rows) { const b = el('button', 'go'); b.append(el('b', null, label + '. '), document.createTextNode(text)); b.onclick = () => { shut(); go(key); }; box.append(b); }
  card('Where next', box, [["Mrs. Alder's letters", () => setTimeout(letters, 0), 'main'], ['Back to the tower']]);
}
/* a chip in the map's header: standing and the floor of the day, one press for the guide */
function paint() {
  const sum = $('#map-sum'); if (!sum) return; let chip = $('#story-chip');
  if (!chip) { chip = el('button'); chip.id = 'story-chip'; chip.onclick = guide; sum.after(chip); }
  chip.textContent = `${CH[chapter()][1]} · Today: ${daily().name}${save.day === today() ? ' ✓' : ' +60'} · Where next?`;
}

new MutationObserver(() => { if ($('#map').open) paint(); }).observe($('#map'), { attributes: true, attributeFilter: ['open'] });

/* letters arrive after the results card is closed; the last floor visited is remembered */
let pending = -1, greeted = false;
const ended0 = HOOK.ended;
HOOK.ended = (d, score, m) => { if (ended0) ended0(d, score, m); D.names[d.id] = d.title; store(); };
setInterval(() => {
  if (S.mode !== 'walk' || S.busy || document.querySelector('dialog[open]') || document.body.classList.contains('game')) return;
  if (S.floor && S.floor.key !== D.floor) { D.floor = S.floor.key; D.at = Date.now(); store(); }
  const n = chapter();
  if (!greeted) {
    greeted = true; const t = daily();
    if (D.seen < 0) { D.seen = 0; store(); card('A letter on the counter', CH[0][3] + `\nPress M for the tower map. It shows where to go next.`, [['Put it in your pocket']]); return; }
    card('Welcome back', `You are a ${CH[n][1]} with ${medals()} medal points and ${save.tix} tickets.\nFloor of the day: ${t.name}${save.day === today() ? ' (already claimed)' : ', worth 60 extra tickets'}.`, [['Step inside']]); D.seen = Math.max(D.seen, n); store(); return;
  }
  if (n > D.seen && n !== pending) { pending = n; D.seen = n; store(); card(`A new letter: ${CH[n][2]}`, CH[n][3] + `\nYou are now ${CH[n][1]}.`, [['Keep it']]); }
}, 900);
window.FP_STORY = { guide, medals, chapter };
