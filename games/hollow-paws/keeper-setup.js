/* Keeper panel setup for this game. */
PetKeeper({
  id: "hollow-paws",
  menu: "#menu, #modal",
  needs: {"food": ["food", "a good meal", "Feed {n}"], "water": ["water", "fresh water", "Give {n} fresh water"], "mood": ["mood", "some company", "Spend time with {n}"], "energy": ["rest", "a proper rest", "Let {n} rest"], "clean": ["cleanliness", "a clean-up", "Clean up for {n}"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = window.HP && HP.game, s = g && g.S; if (!s || !g.running || s.mode === 'vet') return null; return { slot: s.mode, day: s.day, pets: s.pets.filter(function (p) { return !p.ghost; }).map(function (p) { return { id: p.id, name: p.name, needs: p.s }; }) }; },
  story: [
  [
    "The sexton’s cottage",
    "The cottage comes with the churchyard wall and a warning about the bell. The last sexton kept animals. Their bowls are still on the step."
  ],
  [
    "Company after dark",
    "Whatever walks between the stones stops at your fence. It seems to have an understanding with anything that is well fed and cared for."
  ],
  [
    "The names",
    "Under the moss on the oldest wall are small names, cut with care. Pets, all of them. Somebody came every night to say them."
  ],
  [
    "The cold week",
    "The frost does not lift for seven days. You bring the bowls indoors, and something outside taps the glass, politely, twice."
  ],
  [
    "The sexton’s note",
    "“They do not keep the dead away,” he wrote. “They remind the dead there is someone home, and the dead are courteous.”"
  ],
  [
    "Keeper of the yard",
    "You ring the bell at dusk, as he did. Every creature lifts its head. The yard goes quiet, and stays kindly quiet."
  ]
]
});
