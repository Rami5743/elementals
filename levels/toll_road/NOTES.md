# Toll Road

**Introduces:** gates that open only with a key held on each of their banks, in a level where
Fire and Water can always walk round by their own liquid roads, so the gates are there only for the
two who cannot: Earth and the stone.

Group: Fire + Water + Earth. Motor challenge: off. Solution 43.0 s, par 90 s.

## The map

Three halls in a row. Hall 0 is the start, hall 2 holds the homes. Between them are two gates,
each a wide door in a tunnel one tile high:

- **gate0** (hall 0 | hall 1) opens while plate **p0** (hall 0) *and* Fire's seat **s1** (hall 1)
  are both held.
- **gate1** (hall 1 | hall 2) opens while plate **p1** (hall 1) *and* Fire's seat **s2** (hall 2)
  are both held.

A **seat** is a hole two tiles deep with lava at the bottom and a plate in it. Fire drops in and
sits there; nobody else survives it; a crate or stone dropped in floats there, holds the plate, and
can never be taken out again. A **plate** takes any body or object.

Above each gate runs a **road**: a tube one tile high floored with one element's liquid. **Fire's
lava road** joins halls 0 and 1, **Water's water road** joins halls 1 and 2. Nobody else survives a
road, nobody can ride a head through a tube one tile high, and no crate or stone can climb the
two-tile step up to a road. **Earth has no road.** The **crate** and the rolling **stone** both start
in hall 2, by the homes.

## The intended solution

1. Fire takes his road to hall 1 and sits in s1. Earth stands on p0. gate0 is open.
2. Water walks through gate0, takes her road to hall 2, and pushes the crate into s2. That seat is
   held for good: gate1 now only wants p1.
3. Water goes **back**: by her road to hall 1, through gate0 (still open) into hall 0, and takes p0
   from Earth. Earth walks through gate0 into hall 1. Water is now shut in the start hall.
4. Fire gets out of s1 and stands on p1: gate1 opens on Fire and the crate. Earth goes through into
   hall 2, gets behind the stone and pushes it **back** through gate1 into hall 1, where it stops
   against Fire.
5. Fire steps off p1 (gate1 shuts), hops the empty seat and takes his road back to hall 0. Earth
   pushes the stone into s1, where it stays: gate0 now only wants p0.
6. Water steps off p0, Fire stands on it, Water walks through gate0 into hall 1 and stands on p1.
   Earth walks through gate1 to his home; Fire takes his road back to hall 1, hops over Water, and
   walks through gate1 to his. Water steps off p1 and takes her road to hers.

## Each player's role

- **Fire** is the far key of both gates: his seats are both on the far side of their gates (s1
  beyond gate0, s2 beyond gate1). He can only ever sit in s1, because his road ends in hall 1, and
  his second job is the plate p0 behind Water, which he reaches by walking round.
- **Water** is the only one who can reach the homes early, so she is the one who posts the crate
  into s2; and she is the near key behind Earth at gate0, which means walking all the way back to the
  start and being shut in there until the stone is in place.
- **Earth** is the only one with no road, and the only one who can move the stone. He has to go
  through both gates, and he has to take the stone back from the homes to the middle.

## Why each player is necessary

- Without **Fire** nobody can sit in s1, and s1 is the only key on hall 1's side of gate0 until the
  stone is in it; the stone can only be got to hall 1 through gate1, which needs Earth in hall 2,
  which needs gate0. Fire's lava is also the only way anyone gets round gate0 to hold p0 behind
  Water.
- Without **Water** nobody reaches hall 2 before gate1 opens, so nothing ever holds s2 (Fire cannot
  get there and Earth cannot push the crate in from hall 1).
- Without **Earth** the stone never moves, and s1 can never be held while its only sitter is on p0.
- The roles cannot be swapped: the roads and seats are element-owned, and only Earth pushes a stone.

## The insight

Count the keys. Every gate needs one hand on each side, and Fire's seats are both on the far sides,
so every crossing needs somebody already across: the walkers, who can go round, are always the ones
already across. Then: Fire can never sit in the seat by the homes, so that seat needs a stand-in,
and the only ones are in the homes hall; and when Fire has to go back to hold p0 for Water, s1 needs
a stand-in too. Both stand-ins have to be fetched *backwards*: the crate into the far seat before
anyone but Water has crossed, and the stone carried back out of the homes, through the gate it is
about to hold open, into the middle seat.

The two counter-intuitive steps are Water going back to the start (the free player locking herself
in the first hall) and Earth's first visit to the homes being to take the stone away from them.

## Likely failures and how players recover

`recovery.mjs` plays four of them from the mistake to a win, with nobody dying:

1. **Earth pushes the stone the wrong way** (up the slope toward the raised floor, which is the
   natural direction when he comes in behind it). The slope ends at a face one tile high, so the
   stone stops there; when he jumps up onto the raised floor it rolls back down on its own, and he
   drops down behind it. The far ends of the homes hall and the start hall are slopes for this
   reason: there is no corner a stone can be pushed into and lost.
2. **Earth steps off p0 while Water is still away.** gate0 shuts in front of her on the way back;
   he steps on again.
3. **Fire leaves s1 before Earth is through gate0.** It shuts on Earth; Fire sits down again.
4. **The plausible wrong plan: the stone is left on p1** (it holds gate1 open with the crate, so it
   looks like the end) and Fire and Earth head home. Water is then shut in the start hall, because
   s1 can no longer be held while Fire holds p0. Earth walks back through gate1, still open on the
   stone and the crate, pushes the stone off p1 into s1, and the ending goes on as intended.

The other plausible wrong plan is to put the stone to use *before* the crate, or to keep Water
moving forward: Earth cannot even reach the stone until the crate is in s2, and gate0 cannot let
Earth through unless somebody is in hall 0 with him, which only Water can be. Both are found by
trying and cost only a walk.

There is no lethal place on the path except the liquids themselves: the lava roads and seats, which
read plainly, and the empty seat s1, which only Water and Earth ever need to hop, and in the
intended solution they only ever pass it with Fire or the stone in it. An abstract model of the
whole level (every position of every player and object, the seats as permanent and the plates as
reversible) has 486 reachable states and not one of them is a dead end.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and `check` proves each one fails, for the stated reason:

- **Holding a gate on a head.** A one-tile door rests on whoever stands in it, and a queue in the
  tunnel could file through behind the holder with nobody on the keys. Both gates are *wide* doors
  (2 x 1): shutting, a wide door grows to the right and shoves whoever is in it out of its far end,
  so it never rests on anybody. Script: Water stands in gate0's doorway and Earth steps off p0 to
  follow her; the door shuts in his face (`earth timed out ... at 8.59`). `check` reports no `?`
  notes.
- **Riding a walker's road.** A road is a tube one tile high: a rider is scraped off at its mouth.
  Script: Water rides Fire's head into his lava road; she is left on the landing and the lava kills
  her when she follows (`water died`).
- **Leaving the stone on p1.** The wrong plan above, scripted to the end without the recovery:
  Water is shut in hall 0 for good (`water timed out waiting for gate0`).
- No crate or stone can enter a road (the landings are two tiles up and there is no one-way ledge
  anywhere for a crate hat), and every wall reaches the ceiling, so nobody climbs over a gate off a
  head.

## Kinship with the campaign

The nearest campaign levels are **Undercurrent** (`l25_undercurrent`) and **Hot & Cold**
(`t02_hot_and_cold`), where Fire and Water travel through their own liquids while Earth walks
elsewhere. There the liquids are the puzzle's obstacles; here they are private roads that make the
walkers *free*, and the puzzle is that freedom: the free players are the only ones who can be on
the far side of a gate, so they have to spend it holding gates for the two who are not free. **Ore
Run** (`l52_ore_run`) also starts its boulder on the wrong side; here the stone is on the side you
are trying to reach and has to be brought back against the direction of travel. Within this repo,
**Both Banks** (4p) uses the same both-banks gate rule with a stand-in per key; at 3 players nothing
else does, and nothing anywhere pairs it with private roads. **Understudy** (3p) also carries a
stand-in backwards, but because its last gate is keyed in the first room; here every gate is keyed
from both of its own banks and the roads decide who can stand on which.

## Core tag against near names

`novelty.mjs`: PASS (invented) on `walkers-go-round-the-stone-goes-through`, coined for this level
in `tools/ideas.mjs`. The core tag `walkers-wade-round-and-tolls-pass-the-cargo` draws no warnings.

## Length

43.0 s for the recorded solution, over the 30 s mark. The time is the six phases above; the walking
between halls is the roads and gates themselves, and every trip changes who is on which bank.

## Review checklist

1. Campaign idea? No campaign level keys a gate from both banks, and none gives walkers private
   roads round the gates (see Kinship).
2. One barrier per element? No element barriers at all; the roads and seats are the mechanism.
3. Order forced? Yes: in the abstract model both stand-ins are needed and the crate must be in s2
   before the stone can move; nothing can be done in hall 2 before the crate is in s2, and the stone cannot reach s1 before
   Earth has been through gate0.
4. Invisible rule? The two signs state both rules (a gate needs a hand on each side; Fire sits in a
   seat, a crate or stone dropped in stays). The wide doors are visible as doors.
5. A quirk as the level? No; the level is the counting of keys and banks.
6. Interchangeable roles? No: Fire's lava, Water's water, Earth's stone.
7. Bookkeeping? Two gates and four keys, all in plain sight; the reasoning is about where people
   can be, not about wiring.
8. Padding? Every trip moves a key holder or a stand-in.
9. Demanding ending without retry? No motor beat anywhere.
10. A gem each: Fire's in the tunnel under his own landing, Water's high over her landing in the
    homes hall, Earth's over p1.
11. Name: no campaign level is called Toll Road.
12. Head-held gates: impossible (wide doors), scripted.
13. Riders: roads are one tile high, scripted.
14. Plates on one-way ledges: none.
15. Length: 43 s, all of it puzzle.
16. Wrong ideas to form: at least two (use the stone first / leave it on p1; keep Water moving
    forward), both recoverable.
