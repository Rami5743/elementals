# Turnover

**Introduces:** the stack has to turn over against the clock. Air reaches the clock turbine only
from Earth's head, and the gate the clock opens is across a pit Earth crosses only on Air's head, so
every crossing starts with Air on top and has to end with Earth on top before the clock runs down.

Earth + Air, motor challenge on (two runs against the same 8-second clock). The idea key is new:
`ladder-then-passenger` (`node tools/novelty.mjs turnover`: PASS, invented).

## The map

- **The ladder room** (west, floor row 12). The clock turbine sits in a one-tile niche in the roof
  at x=1: from the floor Air's jump stops 12 px short of it, from Earth's head it reaches it with
  half a tile to spare. It runs 480 ticks after Air leaves it and drives the gate and the hatch.
- **The gallery** (x=5–10, one tile high). The stone starts in it; Earth pushes it east onto the
  hatch at the far end. One tile high, so nobody overtakes the stone and it only ever moves east.
- **The slot** under the hatch. The hatch needs two inputs: the clock *and* a timed button in the
  slot. Whatever is on the hatch then lands on the head of whoever pressed it, and the slot and the
  bank have a mist floor, so that is always Air: Earth never stands there.
- **The passage** over the gallery takes Air from the ladder room down to the bank: two tiles high
  over a mist strip, then one tile high. Earth alone dies on the mist; Earth riding Air is scraped
  off at the low part onto the mist.
- **The pit** (5 wide, mud at the bottom) between the bank and the four-tile **gate**. Air glides it
  easily with one rider; Earth cannot jump it. The bank's updraft (0.9) lifts Air alone back up to
  the passage; it lifts nobody who carries something.
- **East:** the landing bay, the exit hatch in its floor, a mist moat, and the scale (a heavy plate)
  under a lintel that scrapes a load off Air's head as Air walks into the slot beyond it. That slot
  leads into the wind column home along the roof and down the shaft into the ladder room.
- **Earth's way home:** the mud under the pit runs west to a ladder of one-way rungs that comes up
  through the ladder-room floor.

## The intended solution

1. Earth pushes the stone along the gallery onto the hatch.
2. Earth walks back to the wall under the niche. Air climbs onto Earth's head and jumps: the clock
   starts (8 s), the gate and the hatch are live.
3. Air runs over the gallery through the passage, drops to the bank and presses the button in the slot:
   the stone drops onto Air's head.
4. Air glides the pit with the stone and goes through the gate before the clock runs out.
5. Air walks into the slot past the scale; the lintel scrapes the stone onto the scale and the exit
   hatch in the bay opens. Air goes on into the wind and flies home along the roof (gem on the way),
   down the shaft into the ladder room. Meanwhile Earth fetches its gem down the rungs and comes back
   to the ladder spot.
6. Air climbs onto Earth's head again and starts the clock again.
7. Now both race: Earth runs along the empty gallery onto the hatch while Air runs the passage down
   to the slot. Air presses the button, the hatch drops Earth onto Air's head.
8. Air glides the pit with Earth aboard and through the gate before it shuts, and the pair drop
   through the open exit hatch into the exit room.

The recorded solution runs 28.0 s; each run against the clock uses 339 of its 480 ticks in the
script, which leaves about 2.4 s of slack for people.

## Why each player is needed

- **Air** is the only one who can spin the clock turbine, the only one who can
  stand on the mist of the passage, the slot and the bank, the only one who can cross the pit, and
  the only one the wind lifts.
- **Earth** is the only one who can push the stone (Air cannot move a boulder at all), and the only
  ladder under the clock: there is nothing else in the ladder room to stand on.

`check` confirms both: the level cannot be finished while either one waits in its exit.

## The insight

Air on Earth to start the clock, Earth on Air to beat it: the pair has to turn the stack over inside
one run-down, and that only works if both are back at the ladder spot before every crossing. That
decides the order of everything else. The stone can only cross on Air's head and only Earth can load
it, so it has to go while Earth is still on the west side to be the ladder; Air must then fly the
long way home on the wind, because Earth is the last thing to cross.

## Difficulty, against the checklist

- **Dependent steps:** load the stone → ladder → spin → fetch the stone → cross → scale → fly home →
  ladder → spin → race to the hatch → load Earth → cross → exit. Three map states: stone on the
  hatch, stone on the scale with the exit hatch open, and both players east.
- **Two mechanisms:** the clock (a turbine only reachable from a head) and the hatch (which drops on
  whoever opens it, and only while the clock runs). The clock is what the hatch needs, and the hatch
  is how both cargoes get onto Air's head.
- **Interlock:** after the first crossing Air is on the wrong side with no ladder, and has to take
  the long wind route home; the clock has to be started twice.
- **Counter-intuitive step:** the ladder crosses last, and the one who can fly has to come all the
  way back.
- **One resource, several claims:** Earth's body is wanted as the stone's loader, as the ladder for
  both runs, and as the second passenger; Air's head is wanted by the stone and by Earth, never both.
- **Plausible wrong plans:** see below.

## Likely failures and how players recover

- **"Get Earth over first."** It can't happen: the gallery is single file and the stone is ahead of
  Earth, and Earth cannot reach the bank any other way (mist). The hatch teaches the order.
- **Air goes for the stone before starting the clock.** The hatch does not open: it needs the clock.
  Nothing is lost.
- **Earth walks along the passage to join Air, or Air tries to carry Earth that way.** Earth dies on
  the mist (the low part of the passage scrapes a rider off onto it). A restart, and the mist is in
  plain sight.
- **The second run is too slow** (Earth on Air's head, gate shut): Earth jumps down into the mud pit
  and walks home through the tunnel and up the rungs; Air rides the bank's updraft back to the
  passage. Both are back at the ladder spot and can start the clock again.
- **The first run is too slow** (the stone on Air's head, gate shut): this is the one miss that costs
  a restart. Nothing takes the stone off Air's head except the scale's lintel, and Air carrying
  anything is too heavy for the updraft home. The run is short (start the clock, cross the passage,
  press, glide) and has about 2.4 s to spare; the third hint warns that the hatch only opens while the
  clock runs.
- **Gliding short:** Air falls into the mud and dies (a restart); Earth falling off survives in the
  mud and walks home.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` confirms it fails:

- **Air reaches the clock without Earth** (straight up from under the niche, and a running leap in
  from the far side of the room): the niche is one tile wide over a low roof; Air's jump from the floor stops 12 px short.
- **Earth walks to the bank through the passage** (to ride over first, or to climb onto the stone on
  Air's head and cross with it in one go): Earth dies on the mist strip.
- **Air carries Earth through the passage:** the one-tile-high part scrapes Earth off onto the mist.
- **Air takes the stone before the clock is running:** the hatch needs both the button and the clock.

Others checked by hand:

- **Earth ends up with the stone on its head** (which would let a three-high stack cross once): the
  hatch only drops into the slot, whose floor is mist, so only Air (or Air carrying something) can be
  under it. Earth reaches the bank only by dropping from the hatch onto Air, and by then the stone
  has gone (single file).
- **A boulder on a one-way ledge rides up on the head of whoever jumps through underneath** (measured,
  like a crate), so no one-way tile stands anywhere the stone can come to rest. The rungs of Earth's
  ladder home and the ladder-room floor are the only ones, and the stone never reaches them.
- **Earth carries the stone to the scale:** the scale sits beyond a mist moat that only Air can walk.
- **Air holds the gate with its body:** pointless, since Earth cannot cross without Air.
- The gate and the bay wall run to the roof; the pit is five tiles wide.

## Kinship with the campaign

The nearest campaign levels are **Lend a Hand** (a human ladder up a cliff) and **Hod Carrier** /
**Long Haul** (Air flies a load over a gorge). Here the ladder and the flight are the same two bodies
in the opposite order, inside one timer: the player who is the ladder for the switch is the cargo for
the crossing, and the switch's run-down is all the time there is to swap. Among this repo's 2-player
levels, **Shoulder Dispatch** also has Air start a timed turbine from a partner's shoulders, but there
the partner stays behind; in Turnover the shoulders have to come along, on Air's head.
