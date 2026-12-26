# Heavy Return

**Introduces:** the passenger turned counterweight. The three light players can pull Earth up a
rope but can never pull the stone (it pulls 3, they pull 2 1/2 together), so the Earth they have
just lifted is the only weight that can send the stone up: he rides up only to ride straight back
down, and the stone he sends up is what brings him home.

All four (Fire, Water, Earth, Air). Motor challenge **off**: nothing is timed, every jump is a hop
over a one-tile shaft, and every machine waits for whoever is late. Solution 28.5 s, par 50 s.

## The map

A **yard** below (row 19) and a **loft** above (row 11), eight tiles apart: no stack of players,
and no jump from one, gets near. The only ways up:

- **The gale** (strength 2, left): lifts Fire, Water and Air, never Earth. It is entered from a
  tunnel one tile high, and the wind starts a row above the tunnel floor, so you jump into it from
  the tunnel and nobody can come in riding on anybody's head. Fire's **lamp** starts it; **flames**
  across the tunnel mouth are Water's to put out.
- **Earth's rope**: a three-wide pan in the yard (Earth starts beside it) and a three-wide
  counterweight pan at the far left of the loft. Equal sides stay put; the heavier side sinks.
- **The stone's rope**: a three-wide counterweight pan in the loft and, far right, a one-wide pan
  in the yard with the **stone** on it, pinned between two posts so it can never be pushed off.

The exits are in a **pit** under a floor **hatch** in the middle of the loft. The hatch latches
open only when BOTH heavy plates are pressed at once: one where the stone arrives at the top of its
shaft, one at the foot of the stone rope's counterweight shaft. A second, **far gale** beside
Earth's pan starts on the same latch: it is only ever needed to recover (see below).

Rope weights: Air 1/2, Fire 1, Water 1, Earth 2, the stone 3.

## The intended solution

1. Water puts out the flames, Fire lights the lamp: the gale blows.
2. Earth stands on his pan in the yard. All three lights fly up and step onto his rope's
   counterweight pan: 2 1/2 against his 2. (Fire and Water alone tie it and nothing moves: Air's
   half decides.) They sink to the yard, Earth rises to the loft.
3. Earth walks over the shut hatch onto the stone rope's counterweight pan. Two lights fly up again
   and join him: 3 1/2 against the stone's 3. They sink, the stone rises, and with the stone at the
   top of its shaft and Earth at the foot of the other, the hatch latches open.
4. At the foot, Fire steps off (into the gale). Earth and Air, 2 1/2, are now lighter than the
   stone, which comes back down and **pulls Earth back up**.
5. Everyone drops into the pit: Earth and Air from the pan, Fire and Water up the gale.

## Why each player is needed

- **Earth**: the only weight that outweighs the stone with company (3 1/2 or 4 against 3), and
  the one that has to be at the foot of the counterweight shaft for the latch. He cannot fly, so
  his only way up is to be pulled.
- **Air**: her half is the casting vote. Fire and Water alone tie Earth and nothing moves.
- **Fire**: the only one who lights the lamp; without the gale nobody reaches the loft. Also a
  whole weight on both ropes.
- **Water**: the only one who puts out the flames across the gale's tunnel, and the third weight
  that lifts Earth.

Fire and Water are interchangeable as weights (both pull 1): their element is needed for the lamp
and the flames, not for the ropes.

## The insight

The stone is heavier than all three of you, and Earth is not. So the job is not "lift the stone",
it is "get Earth to the top so that he can come straight back down". The step that looks done
(Earth is up!) is the one that has to be undone, and the thing you send up is your ride back: once
a light steps off at the foot, the stone outweighs what is left and lifts Earth home.

Two plausible wrong plans:

- **The lights load the stone rope themselves.** Two and a half against three: nothing moves.
  They walk back over the gale and pull Earth up first.
- **Earth waits in the yard for the stone to go up.** He cannot be the counterweight from below,
  and nobody else can push the stone. He has to go up first.

## Likely failures and how players recover

Nothing in the level kills, and nothing can be lost:

- **Earth steps off the stone rope's pan first** (at the foot, before a light does). What is left,
  Fire and Air (1 1/2), is lighter than the stone, so the stone takes the two lights back up and
  leaves Earth in the yard, with the hatch already open between the lights and Earth's rope. This
  is what the far gale is for: it starts with the hatch, so the lights drop down the open shaft of
  Earth's counterweight pan into the yard, fly the far gale up to his pan and pull him up a second
  time. Proved in `recovery.mjs`.
- **The lights try the stone rope first.** Nothing moves; they walk back. Proved in `recovery.mjs`.
- **Earth wanders back onto his own pan after the lights have left its partner.** It sinks with
  him; the lights fly up and pull him up again, as in step 2.
- Falling down any open shaft lands you in the yard, beside a gale.

Every rope pan rests at the bottom of its shaft on a one-way grating, so nobody can stand in a
pocket under a pan and be pinned by it, and the stone can never leave its pan to jam one.

**Length.** 28.5 s, under the 30 s mark. Two further phases were tried and dropped:

1. *The walk home across a pan.* The first layout put the exits beyond Earth's rope, so the way
   home crossed one of its pans, which sinks under whoever walks on it unless the other pan
   carries as much. That is a real phase, but it is `rope-trapdoor-held-by-the-party`, another
   4-player level's idea. Fire and Water could not cross at all once Earth had (nobody was left to
   hold it), so it needed a gap no motor-off level may ask for. The exits moved into the pit.
2. *Earth loads the stone himself before his first ride.* The stone starts loose in the yard and
   Earth must push it onto its pan before he leaves, since nobody else can. But a stone that can
   leave its pan can be pushed into the empty pocket of a raised pan, and that jams the rope for
   good (a soft-lock). Pinning it made the step disappear. It was a chore, not a puzzle.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` fails if one finishes:

- **The three lights load the stone rope without Earth**: 2 1/2 against 3, nothing moves.
- **Earth rides up the gale on Air's head**: the tunnel is one tile high, so she cannot carry him
  in, and in the shaft alone he jumps about five tiles of the eight.
- **Earth drops down the stone shaft through its top plate** (a plate senses mid-air bodies, and
  the hatch latches): the foot plate is empty at that moment, so the latch never sees both.
- **Earth stands in for the stone**: he can press either plate, never both. The stone is pinned
  to its one-wide pan, so nobody rides up beside it.
- **Stacks and boosts**: eight tiles is beyond any stack (Air from the top of three bodies reaches
  about 6.6).
- `check` reports no gate a body can hold: the only gate is the latched hatch.

## Kinship with the campaign

Nearest: **Counterpoise** (*it takes everyone to lift what only two of them can move*), where
the party's summed weight on a seesaw lifts what only Earth can push. Here the sum lifts a person,
not cargo, and that person then becomes the weight for the cargo. Nobody in Counterpoise is sent
up in order to come down.

In this repo, the nearest 4-player levels are **Ballast Band** (`climb-up-to-ride-down`: climbers
go up only to ride down as the passenger's weight, which is step 2 here), **Wrong Floor** (Earth
rides the counterweight down to send the stone up, and is flown back to unload it) and
**Hoistway** (Earth and the boulder take turns as each other's counterweight). The new parts are
the passenger who, once lifted, is the only possible counterweight for a cargo heavier than all
his lifters together, and is carried home by that same cargo when one rider steps off. The other
is the latch that reads both ends of the rope at once, so only "stone up, Earth down" opens it and
no body can fake it. The core tags share words with those levels; the action differs in the second
half, where Earth's trip down is what both opens the way and, by stepping one light off, brings him
back.
