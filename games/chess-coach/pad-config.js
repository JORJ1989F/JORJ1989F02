/* The controller for Chess Coach: the painted buttons and the 64 squares, for shared/hubpad.js. D-pad or stick moves from one to the next, A picks up and puts down. Produced by Jack Orville Rose Jr. */
(() => {
  const BX = 70, BY = 60, T = 85;
  window.PAD_SPOTS = () => {
    const a = window.__app, s = a && a.scene; if (!s || a.transition || a.tall) return []; const r = a.canvas.getBoundingClientRect(), out = [];
    const put = (key, x, y, w, h, main) => out.push({ key: a.sceneName + ':' + key, x: r.left + a.offX + x * a.scale, y: r.top + a.offY + y * a.scale, w: w * a.scale, h: h * a.scale, main });
    const group = g => { for (const b of (g && g.buttons) || []) if (b.visible && b.enabled) put(b.label + '@' + b.x + ',' + b.y, b.x, b.y, b.w, b.h, b.primary && !/white|random|black/i.test(b.label)); };
    if (a.sceneName !== 'play') { group(s.buttons); return out; }
    if (s.paused) { group(s.pauseButtons); return out; } if (s.showOver && s.result) { group(s.overButtons); return out; }
    if (s.promo) { s.promoLayout().forEach((q, i) => put('promo' + q.t, q.x, q.y, T, T, !i)); return out; }
    for (let i = 0; i < 64; i++) put('sq' + i, BX + i % 8 * T, BY + (i >> 3) * T, T, T, i === 52); group(s.buttons); return out;
  };
  window.PAD_HOOKS = { 9() { const a = window.__app; if (a && a.sceneName === 'play') return false; return true; } };      // Start pauses a game, and does nothing in the other menus
})();
