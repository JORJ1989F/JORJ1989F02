# JORJ1989F02

Part of [JORJ-DOS](https://jorj1989f.github.io/JORJ1989F/). The games and apps are spread over JORJ1989F01 to JORJ1989F09 so that each repo stays under 1 GB. The front door, the library and the instruction books are in [JORJ1989F](https://github.com/JORJ1989F/JORJ1989F).

Produced by Jack Orville Rose Jr

How each game was made to load faster: [SPEED.md](SPEED.md)

This repo holds 26 games and apps, about 852 MB in all.

| Title | Folder | Extra files |
| --- | --- | --- |
| 0h $hit | `games/budget/` |  |
| Bedlam '99 | `games/bedlam-99/` |  |
| Chess Coach | `games/chess-coach/` |  |
| Critter Haven | `games/critter-haven/` |  |
| Duskbell | `games/duskbell/` |  |
| FreePlay | `games/freeplay/` |  |
| Goose Gate | `games/goose-gate/` |  |
| Hollow Paws | `games/hollow-paws/` |  |
| Iron Perimeter | `games/iron-perimeter/` |  |
| KEPT | `games/kept/` |  |
| Ledgerwell | `games/ledgerwell/` |  |
| Lightning Rod | `games/lightning-rod/` |  |
| Manufacturing Point | `games/manufacturing-point/` |  |
| Night Keeper | `games/night-keeper/` |  |
| PawPrint | `games/pawprint/` |  |
| PetVerse | `games/petverse/` |  |
| PlaySomething! | `games/play-something/` |  |
| Pocket Paws Island | `games/pocket-paws/` |  |
| Quiltwake | `games/quiltwake/` |  |
| Ridgeline Roads | `games/ridgeline-roads/` | `game-data` branch |
| Splitline Rally | `games/splitline-rally/` |  |
| The Quiet Within | `games/quiet-within/` |  |
| Tidelost | `games/tidelost/` |  |
| Tidewright | `games/tidewright/` |  |
| Updraft | `games/updraft/` |  |
| Zoo Garden | `games/zoo-garden/` |  |

## Good to know

- Every game here loads `games/shared/gamekit.js` first. It adds the pause menu (the small button on the edge of the screen, F1, or hold Start), the sound and graphics settings, the iPhone and iPad controls, and the PIN pad that opens every level. What the PIN opens is in each game's own code (`window.GK_ALL`) and in `games/shared/unlocks.js`.
- `games/shared/`, `games/pets-shared/` are code that games here share. The other repos have their own copy of `games/shared/`, so a change there has to be made in each one.
- The `game-data` branch holds the big maps, music, books and models. Games fetch them as they need them. Do not delete it.
- Some games load files from a neighbour in this repo, so move them together: see the front door's README.
- Buttons that say "Back to DOS" open `index.html` here, which passes people on to the front door.
