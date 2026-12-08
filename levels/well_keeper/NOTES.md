# Well Keeper

**Introduces:** the freezer is the counterweight. The only freeze pad hangs at the bottom of a
rope well that nobody can walk into, so the lake upstairs freezes only when Water rides down there
as weight, and the rope is geared so that it takes both light players to lift Earth.

Fire + Water + Earth, motor off. Solution 32.8 s, par 70 s.

## The map

- **The rope.** Left pan (2 wide) from the hall floor down a ten-tile well to the pocket; right
  pan (2 wide) from a tile above the hall floor up to the bank. The right pan hangs from a snatch
  block (ratio 2) and weighs one of its own, and the sign says so. On this rope, in rope units:
  Earth on the right pan pulls 1.5, Water or Fire alone on it 1, the empty pan 0.5. So Fire +
  Water (2) lift Earth; Fire or Water alone (1) do not; Earth (2) lifts Water or Fire.
- **The pocket.** The left pan's bottom stop, with the freeze pad hung over it (it reads whoever
  stands on the pan down there) and Earth's door beside it. Its only way out is a one-tile-high
  belt crawl running at 4 px a tick, faster than anybody walks: everyone can leave, nobody can
  come in. The belt drops you in a small room with a ramp up to the hall (the ramp ends a tile
  under the hall floor, under one-way ledges, so the hall is unbroken and you hop up into it).
- **The lake.** Five tiles of water on the bank, frozen by the pad (300 ticks of grace).
- **The gale** (strength 2, Fire and Water rise, Earth never) at the right end of the hall, up
  into Fire's sealed chamber. It needs **two keys at once**: Earth on the heavy plate across the
  lake, and Water in her **seat**, a one-tile pit floored with water beside the left pan (a light
  plate in the pit, so only someone standing in the water reaches it, and only Water can).

## The intended solution

1. **Earth boards the right pan first.** Then Fire and Water step on the left one: 2 against 1.5,
   so they sink into the well and Earth rises to the bank. Water lands on the pad: the lake
   freezes under Earth's feet.
2. Earth crosses the ice and stands on the far plate.
3. Fire (once Earth is off his pan, or Water alone would be outweighed and pulled back up) rides
   the belt out, walks up the ramp and waits at the foot of the gale.
4. **Water gives up the pad.** She rides the belt out, walks up into the hall, hops the right pan
   and sits in her seat. With Earth on the plate the gale blows and Fire rises to his door. The
   moment she left the left pan, the rope ran back (its right pan weighs one), and the ice is
   gone too: Earth is stranded on the far side.
5. Water climbs out of her seat and **rides the left pan down alone** (1 against the empty pan's
   0.5). The right pan rises empty to the bank, and the lake freezes again.
6. Earth walks back over the ice and steps onto the right pan: 1.5 against Water's 1, so he goes
   down and lifts Water out of the well.
7. Water steps off the left pan; Earth steps off the right one to the left (in that order, or
   Water sinks again); Water hops over Earth onto the right pan; Earth steps onto the left one:
   2 against 1, so he sinks into the pocket, his door, and Water rises to the bank and swims home
   (the lake no longer matters to her).

## Why each player is needed

- **Water** is the only one who can freeze the lake, the only one who can sit in the seat, and one
  half of the weight that lifts Earth. She is needed in two places at once twice: on the pad and
  in the counterweight (the rope puts her in both), and later on the pad and in the seat (it can't,
  which is why she rides down a second time).
- **Earth** is the only body heavy enough for the far plate, and the only weight that can lift
  Water at the end. He needs the ice twice, out and back.
- **Fire** is the other half of Earth's counterweight: Water alone pulls 1 against Earth's 1.5. His
  door is in the chamber that only the gale reaches.

## The insight

The heavy one goes up and every light body goes down, and the ice is laid by the descent itself:
the counterweight is the freezer. Then the same rope has to run the other way, with the player it
lifted as its weight.

## Likely failures and how players recover

Every one below is proved by `recovery.mjs` (`node levels/well_keeper/recovery.mjs`), which plays
the mistake and then wins.

- **Fire and Water step on before Earth is aboard**: the rope runs off with them and the right pan
  goes up empty. They step off at the bottom (the rope comes back by itself), take the belt out and
  walk up the ramp. Costs about 13 s.
- **The obvious plan: Earth is the weight, Fire rides.** Earth and Water outweigh Fire, Fire goes
  up and crosses the ice, and finds his door walled off: it is only reached by the gale. He walks
  back onto the right pan, Earth leaves the well (Water alone ties with Fire, nothing moves), then
  Water leaves, and Fire comes down. Costs about 17 s.
- **Swapping pans in the wrong order at the end**: Earth steps onto the left pan before Water has
  the right one and sinks alone. He steps off at the bottom, the rope comes back, he walks up and
  they swap again.
- **Water walks down to the pad** (the ramp is open from the hall): the belt keeps her out of the
  pocket. She walks back up. And even standing on the pad she would be the half of Earth's weight
  that is missing, so there is nothing to gain.
- **Water stays on the pad while Fire waits at the gale**: nothing blows. She has to go.
- **Earth or Water lets go of a gale key too soon**: the gale dies and Fire drops back to the hall
  floor unhurt. Whoever let go steps back onto their key and Fire rides again.
- **Water leaves the pad while Earth is on the ice**: he drowns 5 s later. A death restarts the
  level, it does not strand it.
- **Anyone falls into Water's seat** other than Water: death, restart.
- **Nothing can be stranded.** The pocket always empties by the belt; whoever is in the room or on
  the ramp walks up to the hall; the right pan returns by itself whenever the left one is emptied;
  the far bank is only ever reached on the rope, and the rope can always be brought back by
  freezing the lake from below (Water rides down alone at any time the left pan is up).
- The right pan rests a tile **above** the hall floor rather than flush with it, so the floor
  under it stays solid: a flush pan leaves a one-tile notch when it rises, and a pan coming back
  down onto someone standing in that notch would pin them.

## Shortcuts that were closed

All four are scripts in `solution.mjs` (`shortcuts`), and `check` fails if any finishes.

- **Fire rides up, Earth and Water are the weight.** Fire's door is in a chamber sealed from the
  bank by rock; only the gale reaches it. (Fails: Fire cannot reach x=26.)
- **The gale on Earth's plate alone**, Water staying on the pad: the gale needs both keys.
  (Fails: Fire never rises.)
- **Water walks to the pad**: the belt into the pocket runs at 4 px a tick, faster than Water's
  3.2; the crawl is one tile high, so nobody hops it. (Fails: Water cannot walk up the belt.)
- **Fire jumps off Earth's head into his chamber** with the gale off: the chamber floor is five
  tiles above the hall floor, and the column is one tile wide. (Fails: Fire falls short.) A
  three-high stack gets the top player's feet about 4.6 tiles up, still short of 5, and only
  Fire's door is up there anyway.
- **Climbing to the bank without the rope**: the bank is five tiles above the hall, reached only
  by the right pan's two-tile shaft; a stack tops out at 4.6. Even if Fire got up, the bank gives
  him nothing (see the first shortcut); Earth on top of a stack reaches less.
- **Riding beside the cargo**: there is no cargo. Every useful extra rider on the right pan makes
  it heavier than anything that can go on the left: Earth with anyone beside him or on his head
  pulls 2.5 or more against at most 2.
- **Holding the seat from outside**: the seat's plate senses the bottom of the pit, a tile below
  the hall floor, and the pit's floor is water; only somebody standing in it reaches the plate.
- **Racing the thaw** instead of Water's second ride down: she leaves the pad about 9 s before
  the gale can blow (belt, ramp, hall, seat), and the ice lasts 5 s after she leaves, so Earth
  (who must hold the plate until Fire is up) can never be on the near bank before it melts.
- `check` reports **no ? notes**: the level has no doors at all.

## Novelty

`tools/novelty.mjs`: PASS (invented), `freezer-is-the-counterweight`. It notes the core tag is
close to Cold Front's (`the-tile-that-stills-the-wind-only-freezes-for-water`): both share
"water" and "freezes" and nothing else. Cold Front is about a freeze tile that also stills a
gale; here there is no wind on the ice at all, and the question is who has to sink on a rope so
the right person rises, with the freeze as the side effect of the sinking.

## Kinship with the campaign

The nearest campaign levels are **Tidewater** (one freeze pad, two pools that take turns) and
**Assay** (a scale nobody can weigh alone). Tidewater is about which pool one pad serves; here
there is one pool and the question is how Water gets to its pad at all, and the answer is as
counterweight. Assay weighs a boulder on a scale; here nothing is weighed but the players, and the
weighing is a lift: who goes up is decided by who agrees to go down. The rope-river pattern of
the campaign's pulley levels (one player lifts another, then they swap) is the last beat here,
but the reason for it is the ice: Earth has to come back over the lake while Water still holds it,
and only his weight can then bring her up.

## Weak spots, honestly

- The rope's gearing is the rule the whole level rests on. It is visible (the snatch block, the
  right pan travels half as far, a sign) and quickly felt (Fire alone on the left pan does not move
  Earth; Fire and Water do), but it is a number a player has to discover.
- Fire's role is the thinnest: half a counterweight and a passenger of the gale.
- The right pan resting a tile above the hall floor means people hop onto it and over it; the
  hall is otherwise flat, so it is a small cost for the pinning trap it removes.
- About a third of the 33 s is walking: the belt, the ramp and the hall between the seat and the
  gale. Each walk is part of a phase, but a faster level would have them shorter.
