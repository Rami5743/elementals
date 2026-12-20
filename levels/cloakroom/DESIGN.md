# Cloakroom — design (written before any JSON)

Players: Fire, Water, Earth, Air (one group). Motor challenge: off. Order 443.

## The rules the level is built on (measured, scratch probe `probe1.mjs`)

One gale (strength 2) is the only road between the lower hall and the upper hall. It is always on,
except while something heavy stands on the **wind plate** at its foot (wired inverted): a calm.

| in the gale | goes up | goes down |
|---|---|---|
| Fire, Water bareheaded | yes | never (the wind holds them up) |
| Fire, Water wearing the crate | never | yes (the hat grounds them) |
| Air, bareheaded or in the crate | yes | never |
| Air carrying Earth (with or without the crate) | yes | — |
| Earth | never (only on Air's head) | yes, he falls |
| during a calm | nobody | everybody drops |

The crate goes on a head only from under a grating (a **rack**) and comes off only by dropping
through one. **Fire's rack** (lower hall) stands over a lava pocket and **Water's rack** (upper
hall) over a water pocket, so only their owners can take the crate off them or put it on them.
Two **plain racks**, one in each hall, are for handing the crate from head to head.

## Core, in one sentence

The crate is Water's door key and also her only way down the gale, so she has to leave it on her
rack and come down on a calm that only Earth can make, and every calm strands Earth at the foot
until Air comes down in it to carry him back up.

## Map of the puzzle

- Everyone starts in the upper hall, near the doors of Fire, Air and Earth.
- Water's door is in the lower hall behind a gate that is open only while the crate is on
  Water's rack upstairs.
- The crate starts on Fire's rack, downstairs.

## Each player's job, and why nobody else can do it

- **Fire**: the only one who can take the crate off his rack (lava pocket).
- **Air**: the only one who carries the crate up the gale, and the only one who carries Earth up.
- **Water**: the only one who can put the crate on her rack (water pocket) — the key to her door.
- **Earth**: the only one heavy enough to hold the wind plate, so the only one who makes a calm.

## Intended solution

1. Earth jumps down the gale (he falls) and stands on the wind plate: calm.
2. Fire and Air drop down in the calm.
3. Fire takes the crate off his rack and leaves it on the plain rack below.
4. Air puts it on. Earth steps off: the wind is back.
5. Air rides up in the crate and leaves it on the plain rack above. Fire rides up bareheaded.
6. Water takes it and puts it on her rack: her gate opens.
7. Earth (still below) stands on the wind plate again: Water drops down to her door, and Air drops
   down beside Earth.
8. Earth steps off; Air carries Earth up on her head. Everyone into their doors.

## Forced order, twist, wrong plans

- Order: Earth must go down first (nobody else can), and Air must come down twice.
- Twist: Water may not use the crate to go down, the obvious way, because it is her key; and the
  calm she needs strands the one who makes it.
- Wrong plan 1: Water wears the crate down — her gate shuts; Air has to bring it back up.
- Wrong plan 2: Air carries Earth up early (with the crate between them, which the gale allows) —
  then nobody is at the foot to make Water's calm; Earth has to jump down again.
- Wrong plan 3: Fire tries to carry the crate up himself — the hat sinks him.

An abstract solver (scratch `hat3.mjs`) finds no state from which the level can no longer be won.

## Ideas

`hat-grounds-the-wearer`, `hat-rises-on-air-sinks-on-fire` (both unused at 4 players), plus a new
key for the twist: the key that is also the keyholder's only way down.
