/* Keeper panel setup for this game. */
PetKeeper({
  id: "pocket-paws",
  menu: "#menu",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "fun": ["fun", "a game together", "Play with {n}"], "energy": ["rest", "a proper rest", "Let {n} rest"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = window.PS && PS.game, s = g && g.state; if (!s || s.mode === 'vet') return null; return { slot: s.mode, day: s.day, pets: s.pets.map(function (p) { return { id: p.id, name: p.name, needs: p.stats }; }) }; },
  story: [
  [
    "Washed up",
    "The ferry leaves you on a jetty with one suitcase. The island is small enough to walk round before lunch, and something follows you the whole way."
  ],
  [
    "The empty hut",
    "You patch the roof with driftwood. By morning there are sandy prints in a neat ring around your bed."
  ],
  [
    "The lantern post",
    "An islander says the lantern stays lit while the animals are happy. You notice it has burned a little brighter all week."
  ],
  [
    "Low tide",
    "The sea draws back and shows an old path to the reef. Your companion runs it first, then comes back to make sure you are coming."
  ],
  [
    "The festival",
    "Everybody brings a dish. Somebody’s hermit crab takes the prize for best costume and there is an inquiry."
  ],
  [
    "Islander",
    "The ferry calls. The captain asks if you are leaving. You look at what is sitting on your foot and wave the boat on."
  ]
]
});
