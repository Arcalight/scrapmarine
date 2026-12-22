# Space defense game: version 1 build brief

Build a browser game I can play on my phone. It is inspired by the wave-defense loop in playable mobile ads: one hero fights waves, collects resources, and stands on pads to spend them. Use original art, names and code.

## Core loop

1. Alien bugs attack the base in waves.
2. The space marine auto-fires at the nearest bug in range. The player only controls movement.
3. Dead bugs drop scrap metal. Walking near it picks it up, and it stacks visibly on the marine's back.
4. The player carries scrap to the robot trader, where customers wait in line. Standing on the trader's pad hands scrap over piece by piece, and each customer served pays coins.
5. Standing on a build pad drains coins into it. When it is fully paid, the turret is built or upgraded.
6. Waves get harder, so the player keeps choosing between fighting, trading and building.

## Controls

- Default: a thumb joystick that appears wherever the thumb touches down.
- Alternative: tap to walk to a spot.
- A settings toggle switches between them and remembers the choice.
- Mouse and WASD also work, for testing on a computer.

## Version 1 scope

- One map, portrait, with the base core in the middle and the camera following the marine
- Marine with health; if he goes down, he respawns at the core after a few seconds
- Base core with health; the game is over when it reaches zero
- Three bug types: basic, fast and weak, slow and tough
- Four laser turret pads, each with three levels
- One trader with a line of customers
- One pad that upgrades the marine's damage, and one that upgrades how much he can carry
- Ten waves with a short break between them, then a win screen
- Coins, scrap carried, wave number and core health always visible
- Restart button, pause button, and a sound on/off toggle

## Pad behavior

- Show the cost remaining on the pad, counting down as coins go in.
- Partial payments stay in the pad if the player walks away.
- Coins visibly fly from the marine to the pad.

## Look and feel

- Sci-fi: dark alien ground, glowing pads, bright lasers, simple bold shapes drawn in code
- Satisfying feedback: hit flashes, small bursts on kills, a pop when something is built
- Keep all theme art, names and colors in one separate file, so the game can be switched to a medieval theme later without touching the game logic

## Technical

- HTML5 canvas and plain JavaScript modules, with no framework unless there is a good reason
- Runs smoothly on a phone; no page scrolling, zooming or text selection while playing
- Respects phone notches and safe areas
- Put all balance numbers (costs, health, damage, wave sizes, drop rates) in one config file
- Make it installable to the home screen, and tell me how to open it on my phone

## Not in version 1

Walls, more heroes, troops, multiple maps, saved progress between runs, online features. Walls are planned for version 2, so leave room for them in the design.

## How to work

1. First build the marine, joystick, one bug type and shooting, and let me try it on my phone.
2. Then add scrap, the trader and coins.
3. Then add turret pads and upgrades.
4. Then add the full waves, the other bug types, sound and polish.

Stop after each step so I can play it and give feedback.
