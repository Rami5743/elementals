# Drag Shoe: design notes

**Introduces:** a crate as a brake that stays. A rolling stone stops dead against a crate and never
pushes it, so a crate parked in front of the stone holds it after everybody has walked away, which no
body can do. But once it is holding the stone nobody can take it back from above: it comes away only
from underneath the grating it stands on, and whoever takes it comes up wearing it and is the brake
now, with the stone leaning on them.

All four (fire, water, earth, air). Motor challenge off: nothing is timed, no jump is wider than a
step, every door that matters is latched or held by the stone, and the stone can never run away (see
"Likely failures").

A drag shoe is the iron wedge a carter slid under a wheel to hold a wagon on a hill.

## The map

- **The upper hall** (x 1-7, rows 2-5), where everyone starts. The **stone** lies in its **berth** at the
  head of a chute, behind the **berth door** (x 8). The door is open only while something stands on
  the first grating (a light plate there), so the stone cannot be launched until something is waiting
  to catch it. Air's **turbine** (x 1) runs a belt in a sealed **loft** above the chute.
- **The chute** runs down to the right: slope, **upper grating** (x 13), slope, **middle grating** (x 17),
  a short flat with a **gate** across it (x 18), slope, **last grating** (x 22), then a wall. Three tiles
  of headroom over the slopes (so a crate worn on a head is never scraped off), and a heavy plate hung
  where a stone held at each grating rests: **hA** over the foot of the first slope, **hB** over the foot
  of the second, **hC** over the third.
- **The shoe** (the crate) lies on the loft's belt. When Air spins the turbine the belt carries it to a
  hole and it drops onto the upper grating. That is the only way it ever enters the chute.
- **hA** opens the **trapdoor** in the upper hall's floor (x 2-4), the only way down to **the lower hall**
  (x 1-9, rows 7-10). A **lever** in the lower hall opens the trapdoor too (recovery only: see below).
- **Water's channel** (x 10-12) runs from the lower hall over her water, under a roof two tiles high, to
  **the lava pocket** under the upper grating: one cell, its floor a tile of lava. Only Water can walk the
  channel, only Fire can stand in the pocket, and Water can carry Fire on her head (the channel is just
  tall enough for the pair).
- **The crawl** (rows 12-13) under the chute, reached by a grating in the lower hall's floor. A grating
  at x 2 drops to **the outer hall** (rows 18-20). Further along, the **pocket door** (x 11) opens only
  while the stone is held at the middle grating (hB); beyond it are a second grating down to the outer
  hall (x 12) and **the pocket under the middle grating** (x 17).
- **The gate** past the middle grating latches open when something heavy stands on the middle grating
  (a heavy plate hung above it, hG): in practice, Earth.
- **The pocket under the last grating** (x 22) has a solid floor and no way out but back up.
- **The vault** off the outer hall: an **outer door** (x 24) that latches the first time the stone is
  held at the last grating (hC), and an **inner door** (x 26) open only while it is held at the middle
  grating (hB). The four exits are beyond.

## The intended solution

1. **Air** spins the turbine. The shoe rides the belt and drops onto the upper grating, and the berth
   door opens.
2. **Earth** pushes the stone out of its berth. It rolls down the first slope and stops dead against
   the shoe, on hA. The trapdoor opens; everyone drops into the lower hall.
3. **Water** carries **Fire** along her channel to the lava pocket under the upper grating, and goes back.
   (Water takes her gem with a hop as she sets off.)
4. Once everyone is down, **Fire** jumps up through the upper grating, under the shoe. He comes up
   wearing it, standing where it stood, and the stone is leaning on him now. The trapdoor shuts:
   nobody needs it again.
5. **Fire** walks down the second slope. The stone follows him and stops wherever he stops. At the
   middle grating it rests on hB: the pocket door opens (and the inner vault door, which nobody can
   reach yet).
6. **Fire drops through the middle grating.** The shoe stays lying there and holds the stone. Fire
   leaves the pocket through the pocket door and drops to the outer hall (his gem is up on its wall).
7. **Earth** goes through the crawl and the pocket door into the pocket under the middle grating, and
   jumps up under the shoe. He wears it now, and his weight on the grating latches the gate.
8. **Earth** walks down the last slope with the stone behind him. At the last grating it rests on hC:
   the **outer vault door latches**.
9. **The twist: Earth pushes the stone back up**, through the gate, to the middle grating, the one
   thing nobody else can do. Standing on the grating with the stone leaning on him, he **drops
   through**: the shoe stays and holds the stone on hB, and the **inner vault door** opens.
10. Earth leaves by the pocket door and the second grating (his gem is on the way), and everyone goes
    into the vault.

24.2 s with all four gems (about 20 s without them). Par 3000 ticks, twice the solution rounded up.

**Length.** The level is under 30 s. Designed for it: the first draft was one relay and ran 17.5 s;
the second relay (Earth's, keyed to his weight) and the push back up were added as real phases, and
took it to 20. The further phase I tried was a third relay, a fourth grating behind a turbine gate for
Air to carry the shoe to. It was not real puzzle: the same move a third time (up under the shoe, walk,
drop), with nothing new to work out and a key that is only a turbine, which is the padding the review
checklist rejects. So the level stops at two relays and the return.

## Why each player is needed

- **Earth** is the only one who can move the stone at all, so he launches it, and later he is the only
  one who can push it back uphill. Only his weight latches the gate past the middle grating, which is
  why he and nobody else carries the shoe the second time.
- **Fire** is the only one who can stand in the pocket under the upper grating (its floor is lava), so
  he is the only one who can come up under the shoe there.
- **Water** is the only one who can get there: the channel is her water, and Fire crosses it only on her
  head.
- **Air** is the only one who can spin the turbine that drops the shoe into the chute, and until it is
  down the stone cannot be launched.
- Swap any two elements and it stops working: Water cannot stand on lava, Fire cannot cross water,
  nobody but Earth pushes the stone or is heavy, nobody but Air spins a turbine.

## The insight

The crate is a brake you can leave behind, but you cannot take it back except from underneath, and
taking it makes you the brake. So the shoe travels with the stone only by being worn, the stone always
follows whoever wears it, and dropping through a grating hands the braking back to the crate. The
vault wants the stone at two places in turn, the far one once (its door remembers) and the middle one
for good, so the second carrier has to take it all the way down and bring it back up.

## Against the bar

- **Dependent steps:** shoe dropped → stone launched → trapdoor → Fire carried to the pocket → Fire up
  under the shoe → stone walked to the middle grating → Fire drops → Earth into the pocket → Earth up
  under the shoe (gate latches) → stone to the last grating (outer door) → pushed back up → Earth drops
  (inner door). Twelve; none can be moved earlier.
- **States of the map:** stone in its berth; stone held at the upper grating (trapdoor open); held at
  the middle grating (pocket door open); at the last grating (outer door latched); back at the middle.
- **Two mechanisms whose interaction is the puzzle:** the stone with its brake, and the pockets under
  the gratings, each of which only certain elements can get into or out of. Who can take the shoe on is
  decided by the pocket under it; where the stone can go is decided by who has it.
- **Interlock:** taking the shoe off the upper grating shuts the trapdoor behind everyone; taking it off
  the middle grating shuts the pocket door and the inner vault door.
- **Counter-intuitive step:** the shoe that is holding the trapdoor open for everybody has to be taken
  away again, from underneath; and the stone that has just opened the outer vault door has to be pushed
  back up the slope it came down.
- **One resource, several claims:** one crate, wanted at three gratings in turn, and a body can stand in
  for it at none of them, because the last one through anything cannot be the brake.
- **Two plausible wrong plans:** (1) Fire walks the stone on past the middle grating: the gate opens
  only under Earth's weight, so he can only drop. (2) Earth leaves the stone at the last grating, where
  the outer door has just opened: the inner door stays shut, and he has to come back up under the shoe
  (from a pocket with no other way out) and push it back.
- **Order not readable off the map:** the map shows three gratings and two vault doors; that the stone
  must visit the last grating and then come back to the middle one, and that it has to change carriers
  on the way, is worked out, not seen.

## Likely failures and how players recover

- **The stone can never run away.** Until the shoe is on the upper grating the berth door holds the
  stone in its berth. After that it is always leaning on the shoe or on whoever is wearing it, and the
  chute ends in a wall. Hopping back over the stone to let it run does not work (tried at every point of
  both slopes and the gate flat: the hat hits the roof, and the courier only pushes the stone ahead).
- **Fire takes the shoe before Earth and Air are down:** the trapdoor shuts on them. Anyone in the lower
  hall pulls the lever and it opens again. (recovery.mjs case 1)
- **Earth drops through the last grating** instead of pushing back: the pocket there has no way out but
  up, so he jumps up under the shoe again and pushes. (case 2)
- **Fire, or Earth, drops straight back through the grating he has just come up through:** the shoe
  stays where it was, holding the stone. Come up again. (cases 3 and 4)
- **Somebody tries to take the shoe at the middle grating instead of Earth:** they come up wearing it,
  the gate will not open for them, and they drop back; the shoe stays.
- **Water walks into the lava pocket, or Fire into the water:** death, as anywhere; both liquids are in
  plain sight at the end of a channel nobody else needs to enter.

`recovery.mjs` plays cases 1-4 and each wins with nobody dead.

## Shortcuts that were closed

Each is a script in `shortcuts` in solution.mjs, and `check` reports why it fails.

- **Fire walks the stone on past the middle grating** (and leaves the shoe at the last one, skipping
  Earth's relay): the gate past the middle grating opens only for something heavy on the grating.
  Fails: Fire cannot get past x 18.
- **A tower in the outer hall lifts Earth into the pocket under the last grating**, so that he could work
  hC himself and latch the outer door without bringing the stone: that pocket's floor is solid, and the
  outer hall is too low for the tower anyway. Fails: Earth cannot get onto the tower. (Standing on one
  head, and with a boost, he reaches 12 px short even of the old grating floor; measured.)
- **Earth leaves the stone at the last grating:** the inner door needs it at the middle one. Fails:
  Earth is shut in the dead-end pocket, the vault never opens.
- **Earth works the heavy plates himself.** hA is reachable only from inside the chute, which is shut
  until the shoe is down; standing there he opens the trapdoor for the others, but he still has to
  launch the stone to get down himself. hB and hC are in the chute below the stone and reachable only by
  whoever is wearing the shoe, with the stone following them. hC is the upper of the two cells a stone
  resting at the last grating covers, the one a stone leaning on Earth's hat presses. Earth could tap it
  by jumping on the last slope, but the only way onto that slope is wearing the shoe with the stone
  behind him, so it never latches the outer door without the stone being there.
- **Somebody pre-places the shoe lower down**, so that the stone needs no carrier: the shoe enters the
  chute only onto the upper grating, and the stone cannot be launched until it is there, so it is always
  in front of the stone and can only go further down on a head, with the stone behind.
- **Water carries the shoe herself:** she cannot stand in the lava pocket, so she can never come up under
  it.

**The `?` notes (doors a body can hold).**
- *The berth door* closes when Fire walks the shoe off the upper grating. Holding it lets someone into
  the top of the chute behind the stone, which leads only to the upper grating (a lava pocket under it)
  and down behind the stone, where nobody can push it. It skips nothing.
- *The pocket door* closes when Earth takes the shoe off the middle grating. Holding it lets someone into
  the pocket under the middle grating, from where they can only come up behind the stone, uphill of it.
  It skips nothing, and at the end the stone is back on hB and the door is open anyway.
- *The inner vault door* is open while the stone is at the middle grating, but the first time that
  happens the outer door is still shut, so nobody can stand in its doorway; afterwards the stone stays
  there for good. Nothing to hold.

## Kinship with the campaign

Nearest is **Avalanche** (`l75`): a boulder down a long slope with someone running ahead of it, who
stops past the heavy plate so the boulder stops against her. There the brake is a body and stays put.
Here the whole level is about not being able to leave a body there: the brake that stays is a crate, it
cannot be taken back from above, and it is passed on from underneath, with the stone handed from carrier
to carrier and finally pushed back up. **Keystone** (`l42`) passes a boulder from head to head; here a
crate rides on heads, and what it carries is the job of holding the stone. **Counterpoise** (`l53`) has a
boulder and a crate but is a seesaw; nothing here weighs anything against anything.

## Novelty

`node tools/novelty.mjs drag_shoe`: **PASS (invented)**, on two keys coined here,
`crate-is-a-brake-that-stays` and `chock-is-taken-from-below-by-the-next-brake` (plus `twist-backwards`).
It warns that the core tag shares the words "from below" with Catchment's
(`water-opens-the-flame-floor-from-below-so-she-always-catches-the-stone`). The shared words are all that
is shared: Catchment's player opens a floor of flames from below so that she is always under the falling
stone to catch it; here nobody catches anything, and what is taken from below is the brake, which makes
the taker the next brake.

## Review checklist (references/review-checklist.md)

1. A campaign idea? No: see Kinship. 2. One barrier per element? No element barriers at all; the liquids
gate pockets, and each role is a mechanism. 3. Order forced? Yes: the stone cannot launch before the
shoe, Fire cannot reach his pocket before the trapdoor, Earth cannot reach his before the stone is at the
middle grating, the inner door cannot open before the outer has latched and the stone come back.
Objects stood in for? No body can replace the shoe (each place it holds has to be left by everyone).
Riding alongside? The pockets are one cell. 4. A rule nobody can see? The stone stopping at the crate is
seen in step 2; the hat is the campaign's own mechanic, and the second sign names the consequence.
5. A quirk plus a walk? No: two carriers, a gate only one can open, and a return. 6. Interchangeable
roles? None. 7. Bookkeeping? Two vault doors, one remembering, one held: readable from the switch badges,
and the point is what the stone has to do, not the wiring. 8. Padding? The time is the relays; the further
phase that would have been padding was dropped (see Length). 9. A demanding ending with no retry? No motor
moments at all. 10. A gem each: yes. 11. A campaign name? No. 12. Gates held with a head: answered above.
13. A rider where only the carrier should go? The lava pocket takes only Fire, who arrives as the rider and
stays; the channel is too low for anything taller than the pair. 14. Plates pressed from below? Two plates hang
directly over gratings: the berth plate over the upper grating and hG over the middle one. Pressing either
from below means jumping up through the grating, which is the intended move anyway (it takes the shoe),
and each pocket is reachable only once its grating already carries the shoe. 15. Too
long or abstract? 24 s, one idea. 16. Nothing but the solution? The wrong plans above are the ones a group
finds first.
