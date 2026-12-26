/* Keeper panel setup for this game. */
PetKeeper({
  id: "zoo-garden",
  menu: "#title, #modal",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "energy": ["rest", "a proper rest", "Let {n} rest"], "fun": ["fun", "a game together", "Play with {n}"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "social": ["company", "some company", "Spend time with {n}"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var m = window.MENAGERIE && MENAGERIE.game, s = m && m.state; if (!s || !s.pets || !(m.mode === 'sandbox' || m.mode === 'story')) return null; return { slot: m.mode, day: s.day, pets: s.pets.map(function (p) { return { id: p.id, name: p.name, needs: p.needs }; }) }; },
  story: [
  [
    "The glasshouse",
    "The garden behind the house has a cracked glasshouse and a brass plate that reads Zoological Society, Members Only. You seem to be the only member."
  ],
  [
    "Humidity",
    "You learn that happiness, for some, is exactly twenty-nine degrees and a damp piece of bark."
  ],
  [
    "The founder’s notes",
    "The society’s founder filled margins with one rule: watch first. An animal tells you before it is ill, if you are looking."
  ],
  [
    "Heating failure",
    "The boiler dies on the coldest night. You sleep out there with blankets and hot water bottles and nobody is lost."
  ],
  [
    "A visitor from the society",
    "An elderly woman with a walking stick inspects every enclosure in silence, then asks to renew her membership."
  ],
  [
    "The garden",
    "You polish the brass plate and scratch out Only."
  ]
]
});
