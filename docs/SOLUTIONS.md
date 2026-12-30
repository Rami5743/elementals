# Solution scripts

Every supported group needs a solution: a script per player that plays the level in the real game. `node kit.mjs check <level>` runs the scripts tick by tick in the game's simulation, records what they pressed as a replay (`replays/<elements>.json`), then plays the replay back and tests it: it must win with no deaths, take every gem, finish within par, and fail when any one player stays idle in their door.

## The file

`levels/<id>/solution.mjs`:

```js
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait } from '../../kit.mjs';

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 12);                      // walk until Fire's centre is at the centre of tile 12
  yield* until(c, () => c.ent('gate').s.open >= 64, 0, 2000, 'the gate'); // stand still until it opens
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 5);
  yield* interact(c);                    // pull the lever here
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water'], scripts: { fire, water } },
    // one entry per group in "supports"; the same script functions can be reused
  ],
  roles: { 'fire,water': { fire: 'Holds the plate.', water: 'Pulls the lever.' } },
};
```

A script is a generator: each `yield` is one tick of input bits for that player (`IN_LEFT` 1, `IN_RIGHT` 2, `IN_DOWN` 8, `IN_JUMP` 16, `IN_INTERACT` 32, combined with `|`; `0` is no input). All scripts advance together, one tick at a time, and read the live game through `c`. When a script ends, that player stands still. The level must be won before 20 000 ticks.

## Shortcuts that must fail

Every level has ways to cheat that you blocked: a barrier someone could jump, a gate a partner could hold, a plate a player could stand on instead of the boulder, a lift wide enough to ride beside the cargo. Writing "blocked" in NOTES.md isn't enough: prove it. Give each group's entry a `shortcuts` list, with scripts that try the cheat as hard as they can:

```js
/** @type {import('../../kit.mjs').Script} */
const earthHoldsThePlate = function* (c) {
  yield* go(c, 24);                      // stand on the heavy plate instead of fetching the boulder
  yield* wait(c, 600);
};

export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [
      { name: 'Earth holds the plate itself', scripts: { water: waterWalksIn, earth: earthHoldsThePlate } },
    ],
  }],
};
```

`check` runs each shortcut (for up to `maxTicks`, default 6000) and reports a **problem** if it finishes the level. When it fails, `check` says why, for example `earth could not reach x=30` or `water died`. Read that reason: it should be the thing you blocked, not a mistake in the script. A shortcut only proves something if it would have worked without the block.

## The solo test

Elementals is a co-op game. The solo test is not a design goal: design for players working together, run it only on a finished level, and never change a level to make it pass.

In the game's **Solo** mode one player plays every character of a group: the controls move one character at a time, the others stand still (they keep holding plates and waiting in their doors), and switching to another character takes a moment. A level lists the groups that can be played that way in its `"solo"` field (format 4). Without it, the level is co-op only, which is the default.

`node kit.mjs solo <level>` tests each group: it plays the group's scripts **turn by turn**. Only one script runs at a time; the others are paused and their players stand still. The turn passes to the next player (in the order of the group) when the running script has pressed nothing for 30 ticks, because it is waiting for someone, or has ended. A script that can't wait that long (someone would sink meanwhile) passes the turn at once with `c.flag('switch'); yield 0;`. Every switch leaves `SOLO_SWITCH_TICKS` (12 ticks, 0.2 s) with nobody moving. A group passes if that finishes the level with no deaths. Gems and par don't count here: solo play is slower.

- `node kit.mjs solo <level> --write` records the groups that pass in level.json's `"solo"` (and removes it if none pass), and saves their solo replays in `replays/solo/`.
- `node kit.mjs check <level>` runs the test again for every group listed in `"solo"`, and reports a problem if one fails.

The co-op scripts often pass as they are. They fail when a paused partner should have kept moving: a script that holds a direction while it waits (`holdAt`, or `until` with bits), a player hovering in a fan, someone riding a lift while another works. Then the group simply isn't solo, which is fine: leave it out of `"solo"`. If the player asks for it and the level already allows it as designed, you may write scripts that work turn by turn and give them to the group as `soloScripts`; the test uses those instead of `scripts`:

```js
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    soloScripts: { fire: fireAlone, water: waterAlone }, // played turn by turn by `solo`
  }],
};
```

In `soloScripts`, wait with `until` and a predicate (yielding 0) wherever the player has to wait for a partner: that is what hands the turn over. Players also have a "bring everyone along" key that makes the others copy the active player's moves and jumps (not Down or Interact); the test doesn't use it, so a group that needs it can't be proven solo by the test.

## Computer partners: the solution as steps

A solution can also be written as each player's **steps**, the way the starter level's is. The same steps then do three jobs: `check` plays them to record the solution replay, the solo test can use them, and they can play as **computer partners** for someone playing alone. A group gives `companions` instead of (or as well as) `scripts`:

```js
import { FOREVER, IN_LEFT, go, gone, goHome, until } from '../../kit.mjs';

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Melting the ice in front of your door',      // what the partner shows over its head
    done: (c) => gone(c, 'ice'),                        // read from the game: is it done?
    *run(c) {                                           // how to do it: a script fragment
      yield* until(c, () => gone(c, 'ice'), IN_LEFT, 600, 'the ice to melt');
    },
  },
  {
    say: 'Waiting for you to open my gate',
    done: (c) => c.ent('gate').s.open >= 64,
    *run(c) {
      yield* until(c, () => c.ent('gate').s.open >= 64, 0, FOREVER); // a partner may be slow: no time limit
    },
  },
  goHome(37),
];

export const solutions = { sets: [{ elements: ['fire', 'water'], companions: { fire, water } }] };
```

How the steps are played: every tick the player works on the **first step that isn't done**, so it never depends on what happened before. It picks up after a death, a restart, or a partner who is slow or does things in a surprising order. Two rules make that work:

- **Wait for the game, never for the other script.** There are no flags between companions: "Water has crossed" is `c.player('water').x > 26 * TILE`, "the box is on the plate" is the box's position. Check the thing itself, not a stand-in for it (a plate is pressed by anyone passing over it; check the box).
- **`done` only has to be right when the step finishes.** Once a player has moved past a step it stays done, until the level restarts, the player dies, or (in the game) the character is handed back to a person. A step the level can undo, that must then be done again (a boulder that can slip back onto a lift), says `undoable: true`.

Each step's `run` should end when its step is done. Steps change only while the player stands on something, so mid-jump checks may flicker. Helpers for steps, besides the script helpers below: `goHome(x)` (the last step: into the door at tile x), `waitFor(say, ready)` (a step that waits for something only a partner can do), `climbOnto(c, partner)` (onto a partner's head: beside them, straight up, then steer onto them), `toFloor(c, row)`, `gone(c, id)`, `FOREVER`.

**`check` tests the partners** with three games for each group that has `companions`: the computer plays everyone; each player in turn does nothing for the first 10 s (a slow partner); and a player keeps taking characters over and handing them back. Each must finish the level. When one doesn't, `check` prints what happened: every step change of every character, with its position and the state of the level's first entities. The bug is usually where the steps stop changing.

When a person can strand the level (someone ends up where nobody can help), give the group `stuck: (c) => ...`, true once nobody can finish from there. The game then suggests a restart, and `check` restarts its game, as a player would.

Computer partners are optional, and only ever an extra: levels are co-op first. They play in the game's Solo mode for built-in levels. A level from My Levels or a play link never runs code from its file, so its partners are tested here and travel with the level when it is taken into the game, but don't play from an imported file.

## Reading the game: `c`

| | |
|---|---|
| `c.me` | this player: `x`, `y` (px, top-left), `vx`, `vy`, `grounded` (1/0), `inDoor` (1 when standing in its own exit), `dead`, `element` |
| `c.cx`, `c.bottom`, `c.tx` | centre x in px, feet y in px, centre x in tiles |
| `c.ent(id)` | `{ def, s }`: the entity's definition (pixel `x`, `y`, `w`, `h`) and state `s`: `on` (1/0), `gone` (ice/fire wall/cracked removed, gem taken), `open` (px a door has opened), `x`, `y` (crates, boulders, lifts), `d` (lift distance travelled) |
| `c.player('water')` | another player's state; `c.playing('air')` says whether Air is in this group |
| `c.state.tick`, `c.state.players`, `c.world` | the whole game state and level |
| `c.flag('name')`, `c.has('name')` | shared flags, so players can wait for each other |

## Helpers

All positions are in tiles (fractions allowed); `go(c, 12)` aims for the centre of tile 12.

| Helper | Does |
|---|---|
| `go(c, x, { tol, hold, max, noHop })` | Walk to tile x and stop. Hops over a partner standing in the way. `hold` adds bits while walking (e.g. `IN_INTERACT`). |
| `run(c, x)` | Run without stopping until the centre passes tile x. |
| `jump(c, dir, { hold, steerUntil, delay })` | Jump (`dir` -1 left, 0 up, 1 right), holding Jump `hold` ticks (default 30 = full height; less = lower), steering until tile `steerUntil`; returns on landing. |
| `runJump(c, from, takeoff, steerUntil)` | Go to `from`, run to `takeoff` and jump at full speed (for gaps and pools). |
| `leap(c, x, hold)` | Jump and steer to land centred on tile x. |
| `steerTo(c, x, glide)` | While airborne, steer toward x (Air glides) until landing. |
| `drop(c)` | Drop through the one-way ledge you stand on. |
| `pound(c)` | Earth: ground pound from the current jump (breaks a cracked floor below). |
| `interact(c)` | Press Interact once (lever, button). |
| `wait(c, n, bits)` | n ticks (pressing `bits`). |
| `until(c, pred, bits, max, what)` | Repeat `bits` until `pred()` is true; fails after `max` ticks naming `what`. Use it to wait for doors, partners and lifts, or to keep pushing a crate. |
| `holdAt(c, x, pred)` | Stay at tile x (also hovering in a fan) until `pred()`. |
| `waitFlag(c, name)` | Stand still until someone calls `c.flag(name)`. |

You can write your own helpers: any generator that yields bits works, e.g. a loop that yields `IN_LEFT` until a crate stops moving.

## Making scripts work

- **Wait for events, not for times.** `until(c, () => c.ent('gate').s.open >= 64)` is robust; `wait(c, 200)` breaks when anything changes.
- **Two players walking into each other both hop and get stuck.** Let one stand still (`until`) while the other passes.
- **Script failures name the problem:** "fire could not reach x=12 (at 9.40) by tick 800", "water died at tick 412 (x=20.1, y=18.0)". The position tells you where it went wrong.
- **Trace:** `node kit.mjs check <level> --trace 30 --ents gate,box` prints every player's tile position and those entities' state every 30 ticks.
- **Probe:** to find out whether a jump is possible, write a small script that builds the world and steps the game yourself:

```js
// probe.mjs (in the kit folder): can Earth jump from the floor onto the ledge at row 17?
import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_RIGHT, IN_JUMP, TILE } from './kit.mjs';
const level = JSON.parse(fs.readFileSync('levels/my_level/level.json', 'utf8'));
const set = ['fire', 'earth'];
const world = buildWorld(level, set);
let s = createState(world);
for (let t = 0; t < 120; t++) {
  s = stepGame(world, s, [0, IN_RIGHT | (t < 30 ? IN_JUMP : 0)]);
  if (t % 10 === 0) console.log(t, (s.players[1].x / TILE).toFixed(2), (s.players[1].y / TILE).toFixed(2));
}
```

- `jump()` can return early when rising through a one-way ledge exactly on a tile boundary; if a jump onto a ledge "lands" too soon, wait until `c.bottom` is at the ledge's top before moving on.
- **Gems:** route the scripts through every gem; the check fails if any gem is left. Raise `parTicks` if the honest solution is slower than par (par should be beatable by players who know the solution, not only by a script).
- The examples in `examples/` show bigger solutions: crates (`l05_box_relay`), fans and gliding (`l09_updraft`), Earth (`l44_flue`) and four players (`l53_counterpoise`). Their `detours.json` adds gem pickups the game's tools recorded separately; your own levels don't need one.

The full list of exports and their types is in `kit.d.mts`.
