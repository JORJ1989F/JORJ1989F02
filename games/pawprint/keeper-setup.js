/* Keeper panel setup for this game. */
PetKeeper({
  id: "pawprint",
  menu: "#title",
  needs: {"hunger": ["food", "a good meal", "Feed {n}"], "thirst": ["water", "fresh water", "Give {n} fresh water"], "happy": ["happiness", "a game together", "Play with {n}"], "hygiene": ["cleanliness", "a wash or a brush", "Wash or brush {n}"], "energy": ["rest", "a proper rest", "Let {n} rest"], "health": ["health", "to feel better", "Tend {n}’s health"]},
  read: function () { var g = typeof Game !== 'undefined' ? Game : null, s = g && g.S; if (!s || !s.pets || s.mode === 'vet') return null; return { slot: s.mode, day: s.day, pets: s.pets.map(function (p, i) { return { id: p.sp + '-' + p.name, name: p.name, needs: p.s }; }) }; },
  story: [
  [
    "Moving in",
    "The flat still smells of paint. You unpack one box, give up, and set up the bed and bowls first. Priorities."
  ],
  [
    "The first night",
    "There is a small noise at three in the morning. You get up. It turns out you are the kind of person who gets up."
  ],
  [
    "Routine",
    "You find yourself leaving work on time. Your colleagues think you have joined a club. In a way you have."
  ],
  [
    "The neighbour",
    "Mrs. Ito downstairs hears every zoomie. She knocks to complain and stays an hour with a lap full of fur."
  ],
  [
    "Sick day",
    "Someone is off their food and the whole flat feels wrong. You sit on the floor with them until it passes."
  ],
  [
    "Home",
    "Somebody asks where you live and you almost describe a pawprint on the window instead of the street."
  ]
]
});
