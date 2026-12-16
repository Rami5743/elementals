# Key in the Car: design notes

**Introduces:** a lift with a heavy plate under each of its stops, so whatever heavy rides in the car
is a key at whichever end it stands. At the bottom it opens the cell of the player who runs the lift;
at the top it opens the way home. The one stone that can be that key starts upstairs, and has to be
sent *down* the open shaft, away from the gate it is for, before it can come back up as anything.

Fire + Water + Earth. Motor challenge off: no timed switch, no gap wider than one tile (the chute under the home gate), every
mistake undoable (see `recovery.mjs`).

## The map

- **The hall** (x 1-25, rows 17-19) with the **landing** at its east end (x 26): the car parks flush in
  the rock floor there, against the wall at x 27. A heavy plate, `landing`, lies on the landing.
- **Fire's cell** (x 1-7) behind the **cell gate** (x 8, three tiles), wired to `landing`. The cell
  floor is lava (x 1-5) with the **hold-button** over it (x 2); the tiles at and inside the gate are
  rock (Fire cannot jump off lava, and a gate that shuts on someone only rests on their head).
- **The shaft**, one tile wide, thirteen tiles from the landing up to the **apron** (x 21-25, floor row
  7). The car (`car`, one tile wide, speed 3) rises while the hold-button is held **or** Water's lever
  is on, and comes down otherwise. At its top stop it is flush with the apron, again against a wall
  (x 27). A heavy plate, `top_scale`, hangs over that stop.
- **The stone** (a rolling boulder) waits on the apron (x 24). West of the apron the floor climbs a
  two-tile slope and then a one-tile step to the **upper gallery** (x 1-19, floor row 4). Pushed up
  the slope the stone only rolls back; it can never climb the step.
- **The home gate** (x 9, three tiles) is wired to `top_scale`. Under it the floor is a one-tile
  **chute** straight down to the hall (x 9): you jump it while the gate is open, nobody can stand
  under the gate to hold it, and whoever misses the jump only falls back to the hall. Behind it are the
  three exits (x 5-7) and **Water's nook** (x 1-3): a water floor under a one-tile roof, with the
  lever at its far end.
- Sign in the hall: "The lift rises while the button is held or the lever is on."

## The intended solution

1. **Earth waits for the car to come down** (it starts at the top) **and steps in.** His weight on the
   landing opens the cell gate.
2. **Fire goes into his cell** and **holds the button**: the car takes Earth up, and the cell gate shuts
   behind Fire.
3. **Earth steps off onto the apron and Fire lets go.** The car goes back down, and the shaft is an
   open hole beside the stone.
4. **Earth hops over the stone and pushes it into the shaft.** It falls thirteen tiles into the waiting
   car. The stone on the landing opens Fire's cell again.
5. **Water climbs onto the stone** in the car, **Fire holds the button**, and the car carries both up.
   At the top the stone presses `top_scale`: the home gate opens.
6. **Water (and Earth) go through the home gate**, and Water walks into her nook to the lever. Fire
   lets go only now: the car takes the stone back down, the home gate shuts behind them, and the
   stone opens the cell.
7. **Fire walks out of his cell and climbs onto the stone.**
8. **Water throws her lever.** The car takes the stone and Fire up; the home gate opens again; Fire
   walks home. The lever stays on, so the car, and the gate, stay up.

31.6 seconds when scripted. Par is 65 s (twice the solution, rounded up to the next 5 s).

A shorter order also works and is just as much the idea: Water rides up on Earth's head in the first
ride, and goes through the home gate while Earth, still standing in the car, holds it open as the key
at the top; then Earth steps out, Fire lets go, and the stone goes down for Fire. It saves Water's
separate ride.

## Why each player is needed

- **Fire** is the only one who can stand at the hold-button: it hangs over the lava of the cell, four
  tiles from the nearest rock. The lift has no other control until somebody has been carried upstairs,
  so nothing moves without him.
- **Water** is the only one who can work the lever: it is at the end of a water-floored nook under a
  one-tile roof. Fire can leave his cell only while something heavy waits in the car below, so he
  cannot press his own button for the ride home; the lever upstairs is the only thing that can raise
  the car with him in it.
- **Earth** is the only one who can open the cell at the start (nothing else heavy is downstairs) and
  the only one who can push the stone into the shaft.
- `check` confirms the level can't be finished while any one of the three waits at the door.

## The insight

The car is weighed at both ends. Whatever heavy stands in it opens Fire's cell when it is down and the
home gate when it is up. Fire, who runs the lift, can only ever leave his cell while a heavy load is
waiting below, so his last ride has to be raised by somebody else, from behind the home gate; and the
one load that can wait below for him and then also keep the home gate open for everybody is the stone.
So the stone, which starts right beside the shaft at the top, has to go *down* first: you push the key
to the way home away from it, into a hole.

Two smaller things the level shows rather than tells: anyone standing on the landing while the car is
up stops it on their head (step off and it comes down), and the stone, once in the car, can never be
pushed out of it again, because there is a wall beside both stops. From then on the car itself is the
key, and every ride either opens Fire's cell or the home gate.

## Likely failures and how players recover

`recovery.mjs` plays four of these and wins after each, with nobody dead.

- **Everyone heads upstairs with the stone left on the apron.** Earth in the car holds the home gate
  for the others, but the moment he steps out it shuts in front of him (the shortcut script plays it).
  Recovery: push the stone into the shaft when the car is down, as planned. Fire is still in his cell
  to run the lift, or can be fetched by Earth riding down.
- **Earth pushes the stone the wrong way, up the slope.** It rolls back onto the level apron. He hops
  over it and pushes it east. (`recovery.mjs`, case 2.)
- **Earth steps onto the landing before the car has come down.** It stops on his head. He steps off and
  it comes down. (Case 1.)
- **Fire walks out of his cell the first time the stone comes down.** Nobody is at the lever yet, so
  nothing can raise the car. The stone is still holding his gate open: he walks back in. (Case 3.)
- **Fire lets go before Water is through the home gate.** The stone goes back down and the gate shuts
  in front of her. He holds again, the stone comes back up, the gate opens. (Case 4.)
- **Somebody falls into the open shaft at the top, or misses the jump over the chute under the home
  gate.** They land in the hall, unhurt, and ride up again. Nothing in the level kills except the lava
  and the water of the two operators' own floors.
- **The cell gate shuts on Fire as he goes through it** (Earth steps out of the car too soon). It rests
  on his head; he walks on in or back out.
- **Earth frees Fire by riding down himself** (the lever brings him down, he opens the cell, Fire
  climbs on his head, the lever takes them up). That works too; the stone still has to go down and
  come up again for the home gate, which costs two more rides.

## Shortcuts that were closed

- **Earth as the key at both ends** (no stone at all): the first shortcut script. Earth rides in the
  car the whole time with Water, and later Fire, on his head, and holds each gate for them in turn; at
  the end he steps out of the car and the home gate shuts before he can reach it. Fails with "earth
  timed out waiting for the home gate".
- **Holding the home gate open with a head:** there is no floor under it, only the chute, so whoever
  stands at the edge with the gate on their head leaves nobody room to pass. `check` does not list it
  as holdable.
- **Holding the cell gate open with a head** (`check`'s one ? note) skips nothing, so it is left plain
  (a tile of sludge there killed Fire whenever the gate shut on him mid-jump). The gate only ever opens
  while something heavy waits in the car below. Water can stand under it as it shuts and let Fire come
  and go, but out of his cell Fire still cannot ride up without somebody at the lever upstairs, which
  Water then is not, and nobody gets home without the stone in the car at the top. Once the stone is in
  the car the gate opens every time the car comes down anyway.
- **Climbing the shaft without the car:** the shaft is one tile wide and thirteen tiles high; a
  three-player boost reaches about 10.7 tiles, and while the car is up at most two players are in the
  hall (Fire is holding it there).
- **Pressing someone else's switch:** the button is four tiles of lava from the nearest rock and the
  lever three tiles of water under a one-tile roof, so no jump reaches either and nobody can stand on
  someone's head there.
- **Wedging or losing the stone:** before it is in the car it lives on the apron, between a slope (it
  rolls back) and the shaft (it falls into the car); it cannot climb the step to the gallery, so it can
  never reach the nook or the home gate. Once in the car, walls at both stops keep it there. The car's
  bottom stop is in the rock floor, so nothing can be pushed under it.

## Kinship with the campaign

The nearest campaign levels are **Ferryman** and **Gondola**: a one-seat carrier that moves only
while switches are held, so someone has to stay behind at the switches. Here the operator is not
simply left behind: he is locked in, and the only key to his cell is a heavy load waiting in the car
itself, which is also the only key to the way home at the other end. What a player does here that
they do not do there is send the exit key the wrong way, down a hole, so that the same load can open
both ends in turn, and hand the lift over to the other control before the operator can be fetched.
**Lend a Hand** ends with "an elevator for whoever stayed below"; here whoever stayed below cannot even
reach the elevator until the stone comes down for him.

The novelty check passes as **invented** (`car-load-is-a-key-at-both-ends`). It notes the core tag
shares words with Metronome's ("the gate is open while the stone swings") and The Drop's ("button opens
the gate and your own floor"): Metronome is a timing level about a pendulum stone, The Drop a timed
button that removes its presser's floor. Neither has a lift, nor a load that is weighed at two places.
