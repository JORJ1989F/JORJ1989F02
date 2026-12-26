/* Keeper panel setup for this game. */
PetKeeper({
  id: "critter-haven",
  menu: "#menu",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "energy": ["rest", "a proper rest", "Let {n} rest"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "fun": ["fun", "a game together", "Play with {n}"], "social": ["company", "some company", "Spend time with {n}"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = window.GAME, s = g && g.state; if (!s || !(g.mode === 'sandbox' || g.mode === 'story')) return null; return { slot: g.mode, day: s.day, pets: s.pets.map(function (p) { return { id: p.id, name: p.name, needs: p.needs }; }) }; },
  story: [
  [
    "The padlock",
    "The Haven has been shut for two winters. The key still turns. Somewhere behind the potting shed, something small has been waiting for the gate to open."
  ],
  [
    "Word gets round",
    "The postwoman saw a light on. By the weekend there is a box on the step with air holes in it and a note that just says please."
  ],
  [
    "The old ledger",
    "You find the last warden’s ledger. Every page ends the same way: fed, watered, sat with. You start writing under her last line."
  ],
  [
    "The storm",
    "The big oak loses a limb in the night. Nobody in the runs is hurt. Three neighbours turn up with saws before you have asked."
  ],
  [
    "Open day",
    "Children press their noses to the fence. One of them asks whether the animals know they are safe. You watch yours sleeping and say you think so."
  ],
  [
    "A haven",
    "The council sends a letter calling it a registered sanctuary. You pin it by the door, below a much more important drawing of a lopsided cat."
  ]
]
});
