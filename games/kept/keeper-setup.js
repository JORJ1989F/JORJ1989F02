/* Keeper panel setup for this game. */
PetKeeper({
  id: "kept",
  menu: ".mbtns, .modal",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "fun": ["fun", "a game together", "Play with {n}"], "energy": ["rest", "a proper rest", "Let {n} rest"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = window.K && K.game, s = g && g.state; if (!s || !g.running || g.mode === 'vet') return null; return { slot: g.mode, day: s.day, pets: s.pets.map(function (p) { return { id: p.uid, name: p.name, needs: p.stats }; }) }; },
  story: [
  [
    "The lease",
    "The rent is low and the lease has one odd line: something must be kept alive in this house at all times. You sign it anyway."
  ],
  [
    "Settling",
    "The floorboards creak toward whichever room you are not in. Your companion watches the doorway and then, pointedly, their bowl."
  ],
  [
    "The previous tenant",
    "A diary behind the radiator. She fed them at ten every night and says the house never once troubled her after ten."
  ],
  [
    "The candle",
    "The power goes. In the dark you can hear two sets of breathing and count three. You light the candle and it is two again."
  ],
  [
    "Terms",
    "You understand it now. The house does not want to frighten you. It wants to be sure that somebody in it knows how to look after things."
  ],
  [
    "Kept",
    "At midnight the front door locks itself, gently. You were not going anywhere. The house keeps what keeps others."
  ]
]
});
