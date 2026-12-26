/* Chess Coach — new game setup: choose color and AI difficulty. */
(function () {
  'use strict';
  const { ui } = window.CC;
  const { Button, ButtonGroup, COLORS, SERIF } = ui;

  const LEVEL_INFO = [
    'Plays quick, loose moves. Perfect for learning the rules.',
    'Looks two moves ahead and still makes mistakes.',
    'A solid club player that punishes hanging pieces.',
    'Searches deep and plays sharp, accurate chess.',
  ];

  class SetupScene {
    constructor(app) {
      this.app = app;
      this.buttons = new ButtonGroup(app);
      this.t = 0;
    }

    frame() { return [376, 80, 528, 722]; }
    turned() { this.build(); }

    enter() {
      this.t = 0;
      this.color = this.app.settings.defaultColor;
      this.level = this.app.settings.defaultDifficulty;
      this.build();
    }

    build() {
      const tall = this.app.tall;
      this.low = tall ? 62 : 0;   // upright, the four levels take two rows and the rest moves down
      this.buttons.clear();
      this.colorBtns = [];
      [['white', 'White'], ['random', 'Random'], ['black', 'Black']].forEach(([id, label], i) => {
        const b = new Button(label, 400 + i * 165, 250, 150, 52, () => { this.color = id; this.sync(); });
        b.id = id;
        this.colorBtns.push(this.buttons.add(b));
      });
      this.levelBtns = [];
      window.ChessAI.LEVELS.forEach((lvl, i) => {
        const b = new Button(window.CC.design.COACHES[i].name, tall ? 420 + (i % 2) * 228 : 340 + i * 155, tall ? 400 + (i >> 1) * 64 : 420, tall ? 212 : 140, 52, () => { this.level = i; this.sync(); });
        this.levelBtns.push(this.buttons.add(b));
      });
      this.buttons.add(new Button('Back', 440, 620 + this.low, 180, 56, () => this.app.switchTo('title', {}), { key: 'Esc' }));
      this.buttons.add(new Button('Start Game', 660, 620 + this.low, 180, 56, () => this.start(), { primary: true, key: 'Enter' }));
      this.sync();
    }

    sync() {
      this.colorBtns.forEach((b) => { b.toggled = b.id === this.color; });
      this.levelBtns.forEach((b, i) => { b.toggled = i === this.level; });
    }

    start() {
      let color = this.color;
      if (color === 'random') color = Math.random() < 0.5 ? 'white' : 'black';
      // Remember choices as new defaults.
      this.app.settings.defaultColor = this.color;
      this.app.settings.defaultDifficulty = this.level;
      this.app.saveSettings();
      this.app.switchTo('play', { newGame: true, playerColor: color, level: this.level });
    }

    update(dt) { this.t += dt; this.buttons.update(dt); }

    draw(ctx) {
      const low = this.low;
      if (this.app.tall) ui.panel(ctx, 384, 90, 512, 702, 22); else ui.panel(ctx, 300, 90, 680, 640, 22);
      ui.text(ctx, 'New Game', 640, 150, { size: 46, weight: 700, font: SERIF, align: 'center', color: COLORS.accent });
      ui.text(ctx, 'Play as', 640, 222, { size: 18, align: 'center', color: COLORS.textDim });
      ui.text(ctx, 'Choose your opponent — climb the ladder', 640, 330, { size: 18, align: 'center', color: COLORS.textDim });
      const D = window.CC.design, c = D.COACHES[this.level], done = D.beaten();
      if (!this.app.tall) D.COACHES.forEach((o, i) => { D.portrait(ctx, this.app, i, 376 + i * 155, 346, 68); if (done.includes(i)) ui.text(ctx, '✓', 452 + i * 155, 380, { size: 24, weight: 700, color: COLORS.accent2 }); });
      else D.portrait(ctx, this.app, this.level, 616, 340, 48);
      ui.text(ctx, `${c.name} ${c.title} · ${window.ChessAI.LEVELS[this.level].name}${done.includes(this.level) ? ' · beaten ✓' : ''}`, 640, 488 + low + (this.app.tall ? 22 : 6), { size: 18, weight: 700, align: 'center', color: COLORS.accent });
      ui.text(ctx, c.story, 640, 520 + low + (this.app.tall ? 14 : 4), { size: 15, align: 'center' });
      ui.text(ctx, LEVEL_INFO[this.level], 640, 546 + low + (this.app.tall ? 10 : 2), { size: 13, align: 'center', color: COLORS.textDim });
      const lvl = window.ChessAI.LEVELS[this.level];
      ui.text(ctx, `Win to score up to ${(lvl.base + 1000).toLocaleString()} points`, 640, 584 + low, { size: 14, align: 'center', color: COLORS.textDim });
      this.buttons.draw(ctx);
      // a picture of each colour choice
      const king = (color, x) => ctx.drawImage(this.app.pieces.get(6 | color, 34), x, 259, 34, 34);
      king(0, 408); king(0, 571); king(8, 675); king(8, 738);
    }

    mouseMove(x, y) { return this.buttons.mouseMove(x, y); }
    mouseDown(x, y) { this.buttons.mouseDown(x, y); }
    mouseUp(x, y) { this.buttons.mouseUp(x, y); }
    key(e) {
      if (e.key === 'Escape') { this.app.switchTo('title', {}); return true; }
      if (e.key === 'Enter') { this.start(); return true; }
      if (e.key === 'ArrowLeft') { this.level = Math.max(0, this.level - 1); this.sync(); return true; }
      if (e.key === 'ArrowRight') { this.level = Math.min(3, this.level + 1); this.sync(); return true; }
      return false;
    }
  }

  window.CC.SetupScene = SetupScene;
})();
