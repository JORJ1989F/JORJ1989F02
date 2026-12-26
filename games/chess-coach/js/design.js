/* Chess Coach — game design layer: the coaching ladder, lesson goals, opening names and threat view. */
(function () {
  'use strict';
  const { ui } = window.CC;
  const { COLORS, SERIF } = ui;
  const Chess = window.Chess;
  const { WHITE, typeOf, colorOf, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, FLAG_KCASTLE, FLAG_QCASTLE, FLAG_EP, FLAG_PROMO, sqName } = Chess;
  const VAL = [0, 1, 3, 3, 5, 9, 100];

  // One character per strength. piece is the portrait, tone its backdrop.
  const COACHES = [
    { name: 'Pip', title: 'the Pawn', piece: PAWN, tone: '#4f8a5b', story: 'Pip learned the moves last week and wants to play all of them.',
      hello: 'Hi! I only just learned how the horse moves. Go easy?', check: 'Ooh, check! Did I do that right?', queen: 'Your queen! I have never had one of those before!', win: 'I won?! Can we tell someone?', loss: 'Wow. Pip says: go and see Nell next.' },
    { name: 'Nell', title: 'the Knight', piece: KNIGHT, tone: '#4a6fa5', story: 'Nell plays fast, loves a fork and forgets her back rank.',
      hello: 'Keep up. I like to jump.', check: 'Check. Mind the hooves.', queen: 'That queen was standing right in my jumping square.', win: 'Good run. Watch your loose pieces next time.', loss: 'Clean. Old Barnaby at the club will want to meet you.' },
    { name: 'Barnaby', title: 'the Bishop', piece: BISHOP, tone: '#8a5a9a', story: 'Barnaby has run the chess club for thirty years. He does not give pieces back.',
      hello: 'Sit down, sit down. Touch-move, mind.', check: 'Check, I am afraid.', queen: 'Her Majesty. I did warn you about long diagonals.', win: 'Study that one. There is a lesson on every page of it.', loss: 'Thirty years, and you do that to me. Go on. The Queen is waiting.' },
    { name: 'The Queen', title: 'of the Ladder', piece: QUEEN, tone: '#9a4a45', story: 'Nobody remembers her name. Very few have taken a game from her.',
      hello: 'You climbed all this way. Show me why.', check: 'Check.', queen: 'Without yours, this will be short.', win: 'Again, when you are ready.', loss: 'So. The ladder has a new top rung.' },
  ];

  function beaten() { try { return JSON.parse(localStorage.getItem('cc-ladder') || '[]'); } catch (e) { return []; } }
  function markBeaten(level) { const b = beaten(); if (!b.includes(level)) { b.push(level); try { localStorage.setItem('cc-ladder', JSON.stringify(b)); } catch (e) { /* storage off */ } } return b; }

  function portrait(ctx, app, level, x, y, size) {
    const c = COACHES[level];
    ctx.save();
    ctx.fillStyle = c.tone; ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    ctx.drawImage(app.pieces.get(c.piece | WHITE, size * 0.86), x + size * 0.07, y + size * 0.06, size * 0.86, size * 0.86);
    ctx.restore();
  }

  // ---- lesson goals. state: 'done' | 'failed' | 'open'
  const mine = (play) => play.record.filter((r) => r.mover === play.playerColor);
  const castled = (limit) => (play) => {
    const m = mine(play), i = m.findIndex((r) => r.move.flags & (FLAG_KCASTLE | FLAG_QCASTLE));
    return i >= 0 && i < limit ? 'done' : i >= 0 || m.length >= limit ? 'failed' : 'open';
  };
  // minor pieces that have left their home rank
  const developed = (types, need, limit) => (play) => {
    const rank = play.playerColor === WHITE ? 0 : 7, out = new Set();
    mine(play).slice(0, limit).forEach((r) => { if (types.includes(typeOf(r.move.piece)) && (r.move.from >> 4) === rank) out.add(r.move.from); });
    return out.size >= need ? 'done' : mine(play).length >= limit ? 'failed' : 'open';
  };
  const winIt = (play) => play.result ? (play.result.winner === play.playerColor ? 'done' : 'failed') : 'open';
  const noUndo = (play) => play.undos ? 'failed' : play.result ? (play.result.winner === play.playerColor ? 'done' : 'failed') : 'open';
  const noBlunder = (play) => (play.worst && play.worst.delta >= 200 ? 'failed' : play.result && mine(play).length >= 10 ? 'done' : play.result ? 'failed' : 'open');
  const keepQueen = (play) => (play.captured[play.playerColor ^ 8].some((p) => typeOf(p) === QUEEN) ? 'failed' : play.result && mine(play).length >= 15 ? 'done' : play.result ? 'failed' : 'open');
  const survive = (n) => (play) => (mine(play).length >= n ? 'done' : play.result ? 'failed' : 'open');
  const GOALS = [
    [['Castle within 12 moves', castled(12)], ['Bring out both knights', developed([KNIGHT], 2, 12)], ['Win the game', winIt]],
    [['Castle within 10 moves', castled(10)], ['Develop 4 minor pieces by move 12', developed([KNIGHT, BISHOP], 4, 12)], ['Keep your queen (15+ moves)', keepQueen]],
    [['Castle within 12 moves', castled(12)], ['No blunder of 2 pawns or more', noBlunder], ['Win without undo', noUndo]],
    [['Last 30 moves', survive(30)], ['No blunder of 2 pawns or more', noBlunder], ['Win without undo', noUndo]],
  ];
  const goals = (play) => GOALS[play.level].map(([text, test]) => ({ text, state: test(play) }));

  function drawGoals(ctx, play, x, y, w) {
    ui.text(ctx, 'Lesson goals', x, y, { size: 13, weight: 700, color: COLORS.textDim });
    goals(play).forEach((g, i) => {
      const gy = y + 20 + i * 18;
      const mark = g.state === 'done' ? '✓' : g.state === 'failed' ? '✗' : '□';
      const color = g.state === 'done' ? COLORS.accent2 : g.state === 'failed' ? COLORS.danger : COLORS.text;
      ui.text(ctx, mark, x + 4, gy, { size: 14, weight: 700, color });
      ui.text(ctx, g.text, x + 24, gy, { size: 14, color: g.state === 'failed' ? COLORS.textDim : color });
    });
  }

  // ---- opening names: longest matching line of SAN moves
  const BOOK = {
    'e4': "King's Pawn Opening", 'd4': "Queen's Pawn Opening", 'c4': 'English Opening', 'Nf3': 'Réti Opening',
    'e4 e5': 'Open Game', 'e4 c5': 'Sicilian Defence', 'e4 e6': 'French Defence', 'e4 c6': 'Caro-Kann Defence', 'e4 d5': 'Scandinavian Defence', 'e4 Nf6': "Alekhine's Defence", 'e4 d6': 'Pirc Defence',
    'e4 e5 Nf3': "King's Knight Opening", 'e4 e5 Nc3': 'Vienna Game', 'e4 e5 f4': "King's Gambit", 'e4 e5 Bc4': "Bishop's Opening", 'e4 e5 d4': 'Centre Game',
    'e4 e5 Nf3 Nc6 Bb5': 'Ruy López', 'e4 e5 Nf3 Nc6 Bc4': 'Italian Game', 'e4 e5 Nf3 Nc6 d4': 'Scotch Game', 'e4 e5 Nf3 Nc6 Nc3 Nf6': 'Four Knights Game', 'e4 e5 Nf3 Nf6': "Petrov's Defence", 'e4 e5 Nf3 d6': 'Philidor Defence',
    'e4 e5 Nf3 Nc6 Bc4 Bc5': 'Italian Game: Giuoco Piano', 'e4 e5 Nf3 Nc6 Bc4 Nf6': 'Two Knights Defence',
    'd4 d5': "Closed Game", 'd4 d5 c4': "Queen's Gambit", 'd4 d5 c4 e6': "Queen's Gambit Declined", 'd4 d5 c4 c6': 'Slav Defence', 'd4 d5 c4 dxc4': "Queen's Gambit Accepted", 'd4 d5 Bf4': 'London System',
    'd4 Nf6': 'Indian Defence', 'd4 Nf6 c4 g6': "King's Indian Defence", 'd4 Nf6 c4 e6 Nc3 Bb4': 'Nimzo-Indian Defence', 'd4 f5': 'Dutch Defence',
  };
  function opening(record) {
    let name = '';
    const san = record.map((r) => r.san.replace(/[+#!?]/g, ''));
    for (let n = 1; n <= Math.min(san.length, 8); n++) { const hit = BOOK[san.slice(0, n).join(' ')]; if (hit) name = hit; }
    return name;
  }

  // ---- threat view: your pieces that are attacked and either unguarded or attacked by something cheaper
  function threats(pos, color) {
    const out = [], turn = pos.turn;
    pos.turn = color ^ 8;
    const caps = pos.pseudoMoves(true);
    pos.turn = turn;
    const cheapest = new Map();
    caps.forEach((m) => {
      if (!m.captured || (m.flags & FLAG_EP) || colorOf(m.captured) !== color || typeOf(m.captured) === KING) return;
      const v = VAL[typeOf(m.piece)];
      if (!cheapest.has(m.to) || v < cheapest.get(m.to)) cheapest.set(m.to, v);
    });
    cheapest.forEach((v, sq) => { if (!pos.attacked(sq, color) || v < VAL[typeOf(pos.board[sq])]) out.push(sq); });
    return out;
  }

  window.CC.design = { COACHES, beaten, markBeaten, portrait, goals, drawGoals, opening, threats };
})();
