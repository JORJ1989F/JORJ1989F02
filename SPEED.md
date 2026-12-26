# What was done to make these games load faster

Produced by Jack Orville Rose Jr

Every page in this repo was loaded and timed. The slow ones were profiled, and the slowest start-up steps were rewritten. The numbered lists below say what was changed in each one. Levels, rules, sounds and pictures are meant to be the same as before.

**On a Windows PC with Intel graphics.** The first visit is mostly spent building shaders, and the table below does not show that, because it was timed without a graphics card. Measured on a Windows PC with Intel UHD 630 graphics: twenty ordinary shaders took about 10 seconds one after another and 4.7 seconds started together. The texture painters that were split up went from 9 to 2.4 seconds (Kitefur), from 7.8 to 1.2 seconds (Duskbell, Quiltwake, Tidelost) and from over 60 seconds to about 1 second for ten materials (Seamrippers). These are shader timings, not whole page loads. After the first visit Chrome keeps the finished shaders.

**How it was timed.** The original page and the patched page were opened one after the other in Chrome with an empty profile, over a stand-in for GitHub Pages held to 100 Mbit a second and 30 ms, on a slow two-core computer with no graphics card. "Ready" is when the first screen is up and answers. Each figure is one visit, and two visits to the same page can differ by a tenth, so a small change either way means nothing. That computer cannot show what is gained from more processor cores or from a graphics driver that builds shaders side by side.

**Later visits.** What a game has downloaded is kept on the computer, so it starts without asking the site for each file again, and it also starts without a connection. A new publish clears it.

**If you build a game again** from its source folder, run `node speed/repatch.mjs ../JORJ1989F02/games/the-game` from the JORJ1989F10 repo afterwards. It puts the three.js patches back.

| Game | Ready before | Ready now | Changes |
|---|---:|---:|---:|
| 0h $hit | 0.3 s | 0.2 s | 3 |
| Bedlam '99 | 8.2 s | 7.9 s | 14 |
| Chess Coach | 0.8 s | 0.4 s | 5 |
| Critter Haven | 1.8 s | 1.5 s | 10 |
| Duskbell | 2.2 s | 1.8 s | 12 |
| FreePlay | 4.5 s | 4.4 s | 12 |
| Goose Gate | 4.5 s | 4.4 s | 13 |
| Hollow Paws | 3.6 s | 3.0 s | 11 |
| Iron Perimeter | 1.9 s | 1.7 s | 15 |
| KEPT | 1.9 s | 1.3 s | 12 |
| Ledgerwell | 0.2 s | 0.1 s | 1 |
| Lightning Rod | 1.2 s | 1.0 s | 11 |
| Manufacturing Point | 1.1 s | 1.3 s | 11 |
| Night Keeper | 1.0 s | 0.9 s | 10 |
| PawPrint | 3.2 s | 2.0 s | 12 |
| PetVerse | 2.1 s | 1.9 s | 11 |
| PlaySomething! | 0.9 s | 0.9 s | 4 |
| Pocket Paws Island | 1.5 s | 1.2 s | 12 |
| Quiltwake | 2.6 s | 2.3 s | 10 |
| Ridgeline Roads | 1.1 s | 1.0 s | 12 |
| Splitline Rally | 0.9 s | 1.1 s | 8 |
| The Quiet Within | 0.5 s | 0.4 s | 2 |
| Tidelost | 2.7 s | 2.3 s | 10 |
| Tidewright | 0.2 s | 0.2 s | 3 |
| Updraft | 3.2 s | 3.1 s | 16 |
| Zoo Garden | 1.9 s | 1.3 s | 12 |

## 0h $hit
`games/budget/`

1. 5 typeface files are fetched with the page, so words do not appear late.
2. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
3. Pointing at Play in the library starts its downloads before you click.

## Bedlam '99
`games/bedlam-99/`

1. The start-up code waits for all of the game’s own scripts, so a fast download can no longer run it too early.
2. The three helper threads that sculpt people now always have work waiting. The crowd is sculpted three people ahead while the page paints the one before, instead of one at a time.
3. The brawlers and the referee of the first match are sculpted while the crowd is being made, so they are ready when their turn comes.
4. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
5. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
6. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
7. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
8. Laptops with two graphics chips are asked for the faster one.
9. 22 files the game waits for before anything else are marked as urgent, so they go ahead of the rest of the downloads.
10. 22 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
11. 4 typeface files are fetched with the page, so words do not appear late.
12. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
13. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
14. Pointing at Play in the library starts its downloads before you click.

## Chess Coach
`games/chess-coach/`

1. 13 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
2. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
3. 1 PNG picture is packed tighter with not one pixel changed, which saves 8 KB.
4. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
5. Pointing at Play in the library starts its downloads before you click.

## Critter Haven
`games/critter-haven/`

1. The garden gate opens as soon as the garden is ready, not a quarter of a second later.
2. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
3. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
4. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
5. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
6. 6 typeface files are fetched with the page, so words do not appear late.
7. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
8. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
9. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
10. Pointing at Play in the library starts its downloads before you click.

## Duskbell
`games/duskbell/`

1. The shader that paints the textures was one giant program for all materials; it is now one small program per material, all built side by side (same picture).
2. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
3. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
4. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
5. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
6. Laptops with two graphics chips are asked for the faster one.
7. 3 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
8. 5 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## FreePlay
`games/freeplay/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 30 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
8. 36 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
9. 2 typeface files are fetched with the page, so words do not appear late.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Goose Gate
`games/goose-gate/`

1. The loading screen leaves as soon as the river is ready.
2. Words show at once in a stand-in typeface and change over when the game’s own arrives, instead of staying invisible.
3. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
4. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
5. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
6. Laptops with two graphics chips are asked for the faster one.
7. 4 files the game waits for before anything else are marked as urgent, so they go ahead of the rest of the downloads.
8. 34 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
9. 3 typeface files are fetched with the page, so words do not appear late.
10. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
11. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
12. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
13. Pointing at Play in the library starts its downloads before you click.

## Hollow Paws
`games/hollow-paws/`

1. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
2. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
3. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
4. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
5. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
6. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
7. 4 typeface files are fetched with the page, so words do not appear late.
8. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
11. Pointing at Play in the library starts its downloads before you click.

## Iron Perimeter
`games/iron-perimeter/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shaders are built once, for the picture the game draws into. They used to be built a second time for a screen format that was never used.
4. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
5. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
6. Laptops with two graphics chips are asked for the faster one.
7. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
8. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
9. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
10. 11 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
11. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
12. 5 typeface files are fetched with the page, so words do not appear late.
13. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
14. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
15. Pointing at Play in the library starts its downloads before you click.

## KEPT
`games/kept/`

1. The splash leaves as soon as the house is ready, not a quarter of a second later.
2. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
5. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
6. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
7. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
8. 4 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Ledgerwell
`games/ledgerwell/`

1. Pointing at Play in the library starts its downloads before you click.

## Lightning Rod
`games/lightning-rod/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 5 files the game waits for before anything else are marked as urgent, so they go ahead of the rest of the downloads.
7. 8 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
8. 3 typeface files are fetched with the page, so words do not appear late.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
11. Pointing at Play in the library starts its downloads before you click.

## Manufacturing Point
`games/manufacturing-point/`

1. Words show at once in a stand-in typeface and change over when the game’s own arrives, instead of staying invisible.
2. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
3. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
4. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
5. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
6. Laptops with two graphics chips are asked for the faster one.
7. 3 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
8. 4 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
11. Pointing at Play in the library starts its downloads before you click.

## Night Keeper
`games/night-keeper/`

1. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
2. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
3. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
4. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
5. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
6. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
7. 3 typeface files are fetched with the page, so words do not appear late.
8. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
9. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
10. Pointing at Play in the library starts its downloads before you click.

## PawPrint
`games/pawprint/`

1. The splash leaves as soon as the room is drawn, not 0.7 seconds later.
2. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
5. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
6. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
7. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
8. 6 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## PetVerse
`games/petverse/`

1. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
2. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
3. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
4. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
5. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
6. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
7. 6 typeface files are fetched with the page, so words do not appear late.
8. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
11. Pointing at Play in the library starts its downloads before you click.

## PlaySomething!
`games/play-something/`

1. 2 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
2. 30 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
3. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
4. Pointing at Play in the library starts its downloads before you click.

## Pocket Paws Island
`games/pocket-paws/`

1. The splash leaves as soon as the bar is full.
2. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
5. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
6. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
7. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
8. 6 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Quiltwake
`games/quiltwake/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 25 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 4 typeface files are fetched with the page, so words do not appear late.
8. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Pointing at Play in the library starts its downloads before you click.

## Ridgeline Roads
`games/ridgeline-roads/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 21 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
8. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
9. 3 typeface files are fetched with the page, so words do not appear late.
10. The connection to the store of big files (game-data) is opened early.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.

## Splitline Rally
`games/splitline-rally/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
7. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
8. Pointing at Play in the library starts its downloads before you click.

## The Quiet Within
`games/quiet-within/`

1. 4 typeface files are fetched with the page, so words do not appear late.
2. Pointing at Play in the library starts its downloads before you click.

## Tidelost
`games/tidelost/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. 25 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
7. 3 typeface files are fetched with the page, so words do not appear late.
8. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
9. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
10. Pointing at Play in the library starts its downloads before you click.

## Tidewright
`games/tidewright/`

1. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
2. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
3. Pointing at Play in the library starts its downloads before you click.

## Updraft
`games/updraft/`

1. Every shader the first view needs is started at once, so the graphics driver builds them side by side instead of one after another.
2. Whenever something new comes into view, all the shaders it needs are started together. Before, the game started one, waited for it, drew, and only then started the next.
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. Large pictures for the 3D surfaces are unpacked on other processor cores, so loading them no longer freezes the page.
5. Laptops with two graphics chips are asked for the faster one.
6. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
7. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
8. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
9. 19 code files are asked for at the top of the page, all together. Before, each was found only after the one before it had arrived.
10. 1 file the game waits for before anything else is marked as urgent, so it goes ahead of the rest of the downloads.
11. 2 pictures, models and data files start downloading at once, behind the code, instead of waiting for the game to ask.
12. 4 typeface files are fetched with the page, so words do not appear late.
13. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
14. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
15. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
16. Pointing at Play in the library starts its downloads before you click.

## Zoo Garden
`games/zoo-garden/`

1. The splash no longer has a shortest time of 0.7 seconds.
2. The animals’ bodies are worked out only near the skin: empty air and solid inside are skipped four steps at a time (same shape).
3. Shader logs are no longer read back after every build. Each read made the page stop and wait for the graphics card.
4. The lighting script starts building its five picture shaders as soon as the canvas exists, not on the first frame.
5. The lighting script’s safety check on the first six surfaces is remembered, so only the first visit waits for it.
6. The lighting script no longer reads the view size back from the graphics card. That made every single frame wait.
7. 1 picture, model and data file start downloading at once, behind the code, instead of waiting for the game to ask.
8. 5 typeface files are fetched with the page, so words do not appear late.
9. The loading cover clears in 0.15 seconds once the game is ready, instead of a slow fade.
10. What it downloads is kept on the computer, so later visits do not ask the site for each file again. A new publish clears it.
11. Distances are worked out with a routine about five times faster than the browser’s own Math.hypot, from the first line of the page.
12. Pointing at Play in the library starts its downloads before you click.
