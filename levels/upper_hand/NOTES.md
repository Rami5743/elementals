# Upper Hand

**Introduces:** the key is held by whoever is outweighed. Two plates hang over the *raised*
positions of a rope's two platforms, a body's height above where anybody can stand, so a plate is
pressed only by what rides up into it, and what rides up is always the lighter side. The weight
never holds the key; it holds up whoever does. And because a rope with equal sides stays wherever
it is, a tip set by a heavy body is kept by anything that weighs the same as what it is holding
up: at the end two crates hold the vault door open between them with nobody aboard.

Fire + Water + Earth + Air. Motor challenge off: no timers anywhere, no jump wider than two tiles,
nothing that has to be hit inside a window. The rope moves slowly (0.6 px a tick) so every tip can
be watched.

## The machine

- **The rope.** A pulley with two three-tile platforms side by side in the middle of the hall,
  `range` 1. The lowered platform sits flush with the floor (walk on, push a crate on); the raised
  one is a one-tile step up, and a raised platform is a solid side wall to a crate, so nothing can
  be shoved underneath one. It starts with the left platform up and the right one down, both empty.
  On a rope Air weighs ½, Fire, Water and a crate 1, Earth 2. Heavier side goes down; **equal sides
  stay where they are**.
- **The keys.** `eastKey` hangs over the left platform's raised position and opens the east door
  (the vault with the four exits, and crate B). `westKey` hangs over the right platform's raised
  position and opens the west door (the closet with crate A). Nothing that stands on the floor or
  on a lowered platform reaches either.
- **The west closet.** Crate A floats in a three-tile lava basin at the far end, behind an inner
  door. The inner door opens only while something heavy stands on the shelf plate, and the only
  heavy thing that can get up there is Earth.
- **The east vault.** Crate B floats in a two-tile water pool at the far end, beyond the exits.
- **The bridge.** A walkway of one-way ledges over the rope, reached by steps at either end, so
  people can cross the hall without stepping on a platform. Crates cannot climb it.

## The intended solution

1. **Water** steps up on to the raised left platform: one against nothing, so the left goes down
   and the right comes up, empty.
2. **Air** hops on to the raised right platform. Half against one: it stays up, and Air is
   standing in `westKey`. The west door opens. *First state: Water and Air are now pinned. Air is
   the key and Water is the weight, and it cannot be the other way round (see below).*
3. **Earth** walks into the west closet and climbs on to the shelf. The inner door opens.
4. **Fire** walks under the shelf, through the inner door, hops over crate A into the lava (gem)
   and floats it out: across the basin, under Earth, through both doors and along the hall on to
   the lowered left platform beside Water. Left now weighs 2 against Air's ½.
5. Earth comes down, leaves the closet (the inner door shuts behind him, which is fine) and climbs
   the steps on to the bridge. *Second state: crate A is out, the closet is done with, and the
   west door no longer matters.*
6. Earth drops off the bridge on to the right platform beside Air: 2½ against 2. **The rope tips
   the other way**: the right goes down, the left comes up carrying Water and crate A into
   `eastKey`, and the east door opens. The west door shuts as Air comes down.
7. Water jumps up off the raised left platform on to the bridge, crosses, and goes into the vault.
   Crate A alone (1) is still outweighed by Earth and Air, so it stays up in the key. Air steps off
   on to the east floor (Earth's 2 still outweighs the crate), takes its gem from the bridge over
   the rope, and waits there.
8. Water hops over crate B into the water pool (gem) and floats it out westward, through the vault
   and on to the right platform beside Earth.
9. **Earth hops off over crate B.** The rope does not move: crate against crate, 1 against 1, and
   equal sides stay where they are. Crate A is still up in `eastKey`, the east door stays open, and
   nobody is on the rope. *Third state: the machine is holding itself.*
10. Everyone walks into the vault: Air, Fire and Water over the bridge or along the east floor,
    Earth last to the nearest door.

**The other order also works, on the same two ideas.** Earth stands on the lowered right platform
and a light player hops on to the raised left one, into `eastKey`; Water floats crate B out on to
the right platform. Then Water and Air together (1½) on the left outweigh crate B (1), so crate B
rides up into `westKey` and becomes the west key itself, held up by the two of them while Earth and
Fire do the closet. Water alone would only balance it, so Air's half is what tips it, and all four
are still busy at once. Crate A comes out on to the left platform, the two light players step off
(crate against crate: it stays), and Earth tips it the other way and steps off again.

## Why each player is needed

- **Air**: half a weight on a rope. In step 2 the right platform has to stay up with somebody on
  it while Fire and Earth are both in the closet, and the only partner left is Water. Water up and
  Air as the weight is ½ against 1, and Water sinks straight back out of the key. Only Air can be
  held aloft by one other player. (A shortcut script proves it.)
- **Water**: the weight that holds Air up, and the only one who can stand in the water pool behind
  crate B to float it out.
- **Earth**: the only body heavy enough for the shelf plate, without which Fire never reaches crate
  A; then the weight that tips the rope back and that crate B replaces.
- **Fire**: the only one who can stand in the lava behind crate A to float it out.

All four are busy at once in steps 2 to 4: Air in the key, Water under it, Earth on the shelf, Fire
in the lava. No three of them can do it.

## The insight

Look at who is pressing the plate, not who is making it happen. The plate rides on the light side,
so "hold the switch" means "be lifted": Air, the lightest, is the natural key, and the heavy players
are only ever counterweights. Then the second half: a crate weighs exactly what a crate weighs, so
once Earth has tipped the rope with crate A up in the key, crate B can take his place and the rope
stays where it is. The person who sets a tip never has to be the one who keeps it.

**The counter-intuitive step** is step 9. The level looks as if it needs somebody standing on the
rope forever (whoever is the weight can never go home), and the instinct is to look for a lever or
a latch. There is none: the second crate is not a key, it is a *replacement for Earth*, and it only
works as one because the rope remembers equal loads. It is also backwards: crate B is fetched
through a door that crate A is holding open, in order to keep crate A where it is.

## Likely failures and how players recover

- **Water climbs into the key with Air as her weight.** Half against one: the right platform sinks
  under her and the west door shuts again after a moment. Swap places. Costs a few seconds.
- **Earth plays the weight in step 2** (he works perfectly well as Air's or Water's counterweight).
  Then nobody heavy is on the shelf, Fire finds the inner door shut and crate A out of reach. Earth
  has to be replaced by Water, which is the whole first idea of the level.
- **Somebody steps off the rope at the wrong moment.** Every platform move is reversible: put the
  weight back and the rope goes back. Players trapped in a closet when its door shuts are let out by
  re-making the hold: any light player aloft with any partner at least as heavy under them reopens
  the west door; crate A on the lowered left platform is enough of a weight for Air on its own.
- **Earth steps off at the end before crate B is aboard.** Crate A alone is heavier than an empty
  platform, so it sinks out of the key and the east door shuts on whoever is still outside. Earth
  gets back on (2 against 1, it comes back up), Water fetches crate B. (A shortcut script.)
- **A crate in the wrong place.** A crate pushed at a raised platform stops against its side and
  waits on the floor; on a lowered one it slides aboard. Crates can be floated back out of either
  liquid by its owner, and none can be lost: there are no ledges they can be pushed on to and no
  gap under a platform they can fall into.
- **Crate A on the right platform, crate B on the left?** It cannot happen: with `range` 1 the two
  platforms are never level, so whenever the near one is flush with the floor the far one is a
  tile up and a wall. Each crate reaches only the platform on its own side.

## Shortcuts that were closed

- **Nobody on the rope at the end without crate B**: crate A sinks out of the key. Script: *Earth
  hops off at the end with no crate B to take his place*: fails at the east door.
- **Fire fetches crate A while Earth does something else** (stays as the counterweight, for
  instance): the inner door is wired to a heavy plate only Earth reaches. Script: *Fire goes for
  crate A while Earth stays out of the closet*: fails at the inner door.
- **Water as the key, Air as the weight**: ½ cannot hold 1 up. Script: *Water rides up into the
  west key with Air as her counterweight*: the west door is never held open; the half-second it
  opens while Water sinks is not enough for Earth and Fire to bring a crate back out through it.
- **Reaching a key without riding**: the keys are a body's height above the floor and above a
  lowered platform. Jumping through one opens its door for a moment; it can let somebody slip into
  a closet but never lets them bring a crate back out, and the vault needs everyone inside at once,
  so the last one through always needs the door held.
- **Standing on the bridge over a key**: the bridge is one row above the keys, so a body standing
  on it is clear of them. Dropping through it onto a platform is the same as boarding.
- **Crossing on the rope**: stepping on a raised platform tips it. The bridge is there so that the
  only weights on the rope are the ones the players chose.

## Kinship with the campaign

The nearest campaign level is **Counterpoise** (`l53_counterpoise`): four players and weights on a
balance. There the scale is a pair of pans to be equalised under a floating plate, and the weight is
what presses things. Here the plate rides on the *light* side, so the key-holder and the weight are
always different people, Air's half weight on a rope decides who can be lifted, and the finish is a
memory trick that a seesaw cannot do: equal crates keep a tip that a heavy body set. Among this
repo's levels the closest is **Makeweight** (heavy plate counts max, plank counts the sum), where
Earth rides up to a plate in a loft; there nothing ever has to stay up without a rider.
