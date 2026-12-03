# One Plank Each (`one_plank_each`): Fire + Water + Earth + Air

**Introduces:** a moat built from one strip of each player's own liquid, where every owner standing
in their strip is one plank of the bridge, and nobody can be a plank in two moats at once.

## The map

One corridor two tiles high (rows 16-17) runs the width of the screen over the liquids:

- left bank x1-2: Fire starts here;
- **moat A** x3-14: lava, water, mud, mist (three tiles each);
- **island** x15-22: Water, Earth and Air start here; the exits of Fire, Water and Air are here;
- **moat B** x23-34: mist, lava, water, mud (mirrored at the island: mist is next to it on both sides);
- right bank x35-38: Earth's exit.

A liquid is a floor to its owner and death to anyone else. The roof leaves room for exactly one
rider on a head (30 + 30 px under 64), so a foreign strip is crossed only standing on its owner's
head. At a seam the two owners stand toe to toe and the rider walks from one head onto the next
(Air's head is 2 px lower: stepping off Air onto anyone else takes a tap of jump). A rider gets off
into their own strip, or onto a bank, by walking forward off the head.

## The intended solution

The rule that drives everything: **a strip can be crossed only while its owner stands in it**, and
each player can stand in only one strip at a time.

1. **Out into moat A, nearest strip first.** Air wades into A's mist (next to the island) and carries
   Earth to the mist/mud seam; Earth steps off into the mud. Air comes back for Water, carries her
   to the same seam, she steps across onto Earth's head, Earth carries her to the mud/water seam
   and she steps off into the water. The water strip cannot be manned before the mud and the mist
   are, so the order is forced: Air, Earth, Water.
2. **Fetch Fire.** Fire walks his own lava to the lava/water seam and climbs onto Water's head.
   Water carries him over the water (Fire's gem), Earth over the mud, Air over the mist, and he
   steps off onto the island.
3. **Take moat A down again, last in first out.** Water goes home first (on Earth, then Air: her
   gem is over the mud), then Earth on Air, then Air walks home. Anyone who leaves early strands
   whoever is still further out: if Air walks home first, nobody can cross the mist.
4. **Out into moat B.** Air hops over the three on the island into B's mist (its gem is there),
   ferries Fire to the mist/lava seam (Fire steps into the lava), then Water (Air, then Fire, then
   into the water), then Earth.
5. **Earth crosses.** Air, Fire and Water hand Earth from head to head across mist, lava and water
   (his gem is over the water); he steps into his own mud and walks it to the right bank and his
   door.
6. **Take moat B down, last in first out:** Water home on Fire and Air, then Fire home on Air, then
   Air walks home.

Recorded: 35.4 s, 4/4 gems. Par 100 s.

## Each player's role, and why each is needed

- **Fire** starts stranded on the far left. Nobody else can stand in either lava strip, so moat B
  can never carry Earth until Fire has been fetched across moat A and goes straight back out.
- **Water** starts at home and ends at home, but both moats have a water strip and she is the only
  one who can stand in it. She goes out last and comes back first, twice.
- **Earth** is the reason moat B is built, but he is also the mud plank of moat A: Fire cannot be
  fetched without him.
- **Air** owns the mist strips next to the island on both sides, so it is the first one out and
  the last one home in each moat, and the ferry for everybody else.

`check` confirms the level cannot be finished with any one of the four idling in their door.

## The insight

The players are the bridge. Each of you is one plank, you can only be one plank at a time, and
both moats need all four. Moat A has to be built and then taken down again before moat B can be
built, and the player you just rescued is the plank moat B needs most.

## The interlock

Building moat B costs moat A. Fire is fetched across A only while Air, Earth and Water stand in its
mist, mud and water; the moment they leave, A is uncrossable again, and B cannot be started without
them. Taking the bridge down in the wrong order strands a plank on the far side of a strip nobody
is standing in, and the only way out is to send that strip's owner back out.

## The counter-intuitive step

The two players who are already standing in their doors (Water and Air) do the most wading, and
Fire, the moment he reaches his own door, has to turn round and go back out into the other moat.
And in each moat the plank nearest the island goes out first and comes home last: the order in is
the reverse of the order out.

## Plausible wrong plans

1. **"Send Earth across moat B first; he is already on the island."** Moat B's second strip is
   lava and Fire is on the far left bank: Earth reaches the mist/lava seam and goes no further
   (scripted as a shortcut: Earth walks off Air's head into the lava and dies). Recovery: Air
   carries him back.
2. **"Fetch Fire, everyone walks home, then build B."** Works, but players who try to keep moat A
   standing while starting moat B find nobody to man B's mist (Air is still in A's), or they pull
   Air out of A first and strand Earth and Water in A. Recovery: Air goes back to A's mist and
   brings them home in order (water first, then mud).
3. **"Water goes out first, she has the farthest to go."** She cannot: the mud and the mist between
   the island and her strip are not manned yet. She has to wait for Air and Earth.

## Likely failures and how players recover

- Walking off a head at the wrong seam into a foreign strip kills: the level restarts. The seams
  are three tiles apart and the strips are coloured, so this is a misstep, not a trap.
- Leaving a strip early strands somebody: the owner walks back out and nothing is lost but time.
- A wader walking on while somebody is mid-step: the rider simply drops back onto the head they were
  on, or onto the strip if it is their own. Nothing in the level is consumed or latched, so every
  state can be undone and no mistake forces a restart.

## Shortcuts that were closed

- **Hopping a strip.** Under the two-tile roof nobody rises more than a tile, and a strip is three
  tiles wide: Fire's running leap from the lava over moat A's water onto Earth's head lands in the
  water (shortcut "Fire leaps moat A's water onto Earth's head": Fire dies).
- **Moat B before Fire is fetched** (shortcut above: Earth dies in the lava).
- **Air gliding a rider across.** With a rider on its head Air has no headroom to glide under the
  roof; launched from the island it carries Earth down into B's lava (shortcut "Air glides Earth
  over moat B": Air dies).
- **Two riders on one head** do not fit under the roof (60 + 30 px > 64).
- **Climbing over the moats.** The roof over both moats is solid rock up to row 10; the banks and
  the island are separate pockets.
- **Air hopping over the islanders** is allowed and used: Air needs no one to reach its own mist.

## Kinship with the campaign, and with this repo

Nearest campaign level: none closely. The campaign's carrying levels (riding a partner across a
liquid that is safe for the carrier) use it as a one-off crossing; here it is the whole puzzle and
every player is a carrier.

Nearest in this repo at four players: **Leapfrog Ford** (`leapfrog_ford`), where a pair crosses
stripes of two alternating liquids and the stack turns over at every seam. The shared ingredient is
riding an owner's head over their liquid. The puzzle is different: here four carriers form a chain,
a rider is handed on from head to head without anyone turning over, and the question is never how
two people cross a stripe but who has to be standing where, in which of two moats, and in what
order the bridge is put up and taken down again. Also related to `wader-is-the-ladder` (two
players), which is the single-carrier version of the same physics.

I first tried to build on a pool freezing around Water while she stands in it (measured: she stands
on her own pool's surface, so freezing changes nothing for her) and dropped it.
