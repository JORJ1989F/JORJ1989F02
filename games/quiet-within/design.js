/* A sense of the road: where you are in each piece of work, what a chapter added up to, how your choices travel ahead of you. Produced by Jack Orville Rose Jr. */
(() => {
  let G = null;
  const APPROACH = {
    awareness: ['looked before you planned', 'You saw it before you tried to mend it. Keep doing that.', 'M4 16q12-12 24 0q-12 12-24 0z M16 12a4 4 0 1 0 .1 0'],
    acceptance: ['began from what was actually so', 'You started where we really were, not where we wished to be.', 'M5 20q11 10 22 0 M16 6v12 M11 13l5 5 5-5'],
    clarity: ['kept what was known apart from what was guessed', 'You would not let a guess pass for a fact. That will last.', 'M13 5a8 8 0 1 0 .1 0 M19 19l9 9'],
    compassion: ['asked who needed the change', 'You asked who it was for. People here will remember being asked.', 'M16 27L6 17a6 6 0 0 1 10-7 6 6 0 0 1 10 7z'],
    simplicity: ['left things lighter than you found them', 'You took nothing away that we needed, and added nothing we did not.', 'M7 25Q7 7 25 7Q25 25 7 25z M7 25L20 12'],
    equanimity: ['said honestly how much you could do', 'You told us your limit, so we could plan around it and trust the rest.', 'M16 6v21 M6 11h20 M6 11l-3 8h6z M26 11l-3 8h6z M10 27h12']
  };
  const icon = k => `<svg class="approach-icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${APPROACH[k][2]}"/></svg>`;
  const chapterOf = id => G.chapters[Math.floor((id - 1) / 50)];
  function leaned(ch) {
    const n = {}; for (let id = ch.first; id <= ch.last; id++) { const label = G.state.save.choices[id]; if (!label) continue; const c = G.levelAt(id).choices.find(x => x.label === label), k = c && Object.keys(c.stats || {})[0]; if (APPROACH[k]) n[k] = (n[k] || 0) + 1; }
    return Object.entries(n).sort((a, b) => b[1] - a[1]);
  }
  const nameOf = id => G.levelAt(id - (id - 1) % 10).title.split(' / ')[0];

  /* a small landscape for the chapter ahead, drawn from its number so it is always the same place */
  function vista(ch) {
    const h = (ch.id * 47) % 360, r = i => { const x = Math.sin(ch.id * 91.7 + i * 13.3) * 43758.5; return x - Math.floor(x); };
    const hill = (y, a, l) => `<path d="M0 ${y + r(a) * 20}Q100 ${y - 34 + r(a + 1) * 30} 210 ${y + r(a + 2) * 14}T400 ${y - 8 + r(a + 3) * 20}V150H0Z" fill="hsl(${(h + 150) % 360} 22% ${l}%)"/>`;
    return `<svg class="vista" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${G.escapeHtml(ch.region)}"><rect width="400" height="150" fill="hsl(${h} 32% 58%)"/><circle cx="${60 + r(1) * 280}" cy="${30 + r(2) * 20}" r="16" fill="hsl(45 70% 85%)"/>${hill(84, 3, 40)}${hill(108, 9, 30)}${[0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 70 + r(i + 20) * 30} ${112 - r(i + 30) * 14}h22v20h-22z M${37 + i * 70 + r(i + 20) * 30} ${112 - r(i + 30) * 14}l14-12 14 12z" fill="hsl(${h} 18% 18%)"/>`).join('')}${hill(132, 17, 20)}</svg>`;
  }

  function lookBack() {
    const { roman, escapeHtml, focusStory, chapters } = G; const next = chapterOf(G.state.save.level), last = chapters[next.id - 2]; if (!last) return;
    const top = leaned(last), main = top[0]?.[0] || 'awareness', total = top.reduce((s, a) => s + a[1], 0) || 1;
    const el = document.createElement('div'); el.className = 'lookback'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Chapter complete');
    el.innerHTML = `<div class="lookback-card">${vista(last)}<p class="eyebrow">CHAPTER ${roman(last.id)} IS BEHIND YOU</p><h2>${escapeHtml(last.title)}</h2><p>Five pieces of work in ${escapeHtml(last.region)}: ${[0, 1, 2, 3, 4].map(i => escapeHtml(nameOf(last.first + i * 10))).join(' · ')}.</p><p>${escapeHtml(last.guide)} walks you to the edge of ${escapeHtml(last.region)}. “${APPROACH[main][1]}”</p><div class="lean">${top.slice(0, 3).map(([k, v]) => `<div>${icon(k)}<span>${k}</span><i style="width:${Math.round(v / total * 100)}%"></i></div>`).join('')}</div>${vista(next)}<p class="eyebrow">AHEAD: CHAPTER ${roman(next.id)}</p><p><strong>${escapeHtml(next.title)}.</strong> ${escapeHtml(next.description)}</p><button class="button button-primary">Walk on</button></div>`;
    document.body.appendChild(el); const app = document.getElementById('app'); app.inert = true;
    const b = el.querySelector('button'); b.focus({ preventScroll: true }); el.scrollTop = 0; b.onclick = () => { el.remove(); app.inert = false; focusStory(); };
  }

  function decorate() {
    const { state, escapeHtml, chapters } = G, $ = q => document.querySelector(q); const s = G.scene(); if (!s) return; const id = s.id, inCh = (id - 1) % 50, stretch = Math.floor(inCh / 10), step = inCh % 10, story = $('#storyText');
    let beat = $('#beat'); if (!beat) { beat = document.createElement('div'); beat.id = 'beat'; story.before(beat); }
    beat.innerHTML = `<p><strong>${escapeHtml(nameOf(id))}</strong> · piece of work ${stretch + 1} of 5 · step ${step + 1} of 10</p><div class="pips" aria-hidden="true">${[...Array(10)].map((_, i) => `<i class="${i < step ? 'done' : i === step ? 'here' : ''}"></i>`).join('')}</div>`;
    const paras = [...story.querySelectorAll('p')];
    /* the shape of the work repeats: after the third piece of work, fold the familiar lines away */
    if (s.title.includes(' / ') && id > 30) { const base = s.paragraphs.length; if (base >= 3) { const d = document.createElement('details'); d.className = 'familiar'; d.innerHTML = `<summary>${escapeHtml(s.title.split(' / ')[1])}: a familiar turn in the work. Read it.</summary>`; paras.slice(base - 2, base).forEach(p => d.appendChild(p)); const before = story.children[base - 2] || null; story.insertBefore(d, before); } }
    if (id > 50 && inCh === 0) { const last = chapters[Math.floor((id - 1) / 50) - 1], main = leaned(last)[0]?.[0]; if (main) { const p = document.createElement('p'); p.className = 'word-ahead'; p.textContent = `Word has travelled ahead of you. In ${last.region}, they say, you ${APPROACH[main][0]}.`; story.appendChild(p); } }
    document.querySelectorAll('#choices .choice-card').forEach(card => { const label = card.querySelector('strong')?.textContent, c = s.choices.find(x => x.label === label), k = c && Object.keys(c.stats || {})[0]; if (APPROACH[k]) { const t = document.createElement('span'); t.className = 'approach'; t.innerHTML = icon(k) + `<em>${k}</em>`; card.insertBefore(t, card.querySelector('.choice-copy')); } });
  }

  window.QuietRoadbook = { render(game) { G = game; decorate(); }, advanced(game, was) { G = game; const now = G.state.save.level; if (now !== was && (now - 1) % 50 === 0) lookBack(); } };
})();
