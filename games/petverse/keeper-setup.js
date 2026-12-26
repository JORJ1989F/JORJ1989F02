/* Keeper panel setup for this game. */
PetKeeper({
  id: "petverse",
  menu: ".menu-card",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "energy": ["rest", "a proper rest", "Let {n} rest"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "fun": ["fun", "a game together", "Play with {n}"], "social": ["company", "some company", "Spend time with {n}"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = window.PS && PS.Game, s = g && g.s; if (!s || !g.pets || !(s.mode === 'sandbox' || s.mode === 'story')) return null; return { slot: s.mode, day: Math.floor((s.minutes || 0) / 1440) + 1, pets: g.pets.map(function (p) { return { id: p.id || p.species + '-' + p.name, name: p.name, needs: p.needs }; }) }; },
  story: [
  [
    "The house by the water",
    "Your aunt left you a house on the coast, a leaking gutter and a list titled Things That Eat. It is longer than you hoped."
  ],
  [
    "Tide table",
    "You learn the rhythm: the tide, the kettle, the bowls. The gulls learn it too and start arriving early."
  ],
  [
    "Her photographs",
    "A drawer of pictures: your aunt on this porch with a different animal every year, laughing in all of them."
  ],
  [
    "The squall",
    "Rain comes sideways off the sea. Everyone ends up in one room, on one rug, mostly on you."
  ],
  [
    "The town",
    "The harbour master brings fish scraps. The baker brings questions. You seem to be where the animals go now."
  ],
  [
    "Things that eat",
    "You add your own names to the bottom of the list, and draw a line under it that you do not mean to keep."
  ]
]
});
