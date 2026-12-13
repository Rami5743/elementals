# Hitchhikers

**Introduces:** warm air as a bus stop. In a thermal (strength 1.54) Air rises with whatever stands
on her, fast, and the tower settles with its **top rider's feet level with the top of the column**,
whoever that is. So at a stop only the top of the tower can step off into the nook beside it, and a
passenger can only step on at the top. The tower is a stack, the stops come in a fixed order, and
whoever has to get off first has to get on last.

Water + Earth + Air, motor challenge **on**: one timed run (the warm air blows for 20 s after Air
leaves the turbine at her launch) and two precise moments (sinking under each nook before its
column). The solution runs 26.0 s with all three gems; par is 55 s.

## The map

- **The rope (left).** Air's cage hangs in a one-wide shaft up to her **launch**, a nook shut by a
  hatch that only the turbine inside opens. The pan on the other end hangs from a snatch block
  (ratio 2) and the cage carries half a body of its own, so the cage rises only under **Water and
  Earth together** ((1 + 2) / 2 = 1.5 against Air's half and the cage's half); Earth alone only ties
  it. Stepping off the pan sends the cage home.
- **The turbine** in the launch opens the hatch and starts all three thermals for 1200 ticks.
- **Stop 1** (x 13–14): a short thermal beside the boarding ledge. Air bobs in it with her head
  just under the ledge, so a passenger steps across onto her, and the next one onto the first.
- **Stop 2** (x 21–22) and **stop 3** (x 29–30): thermals from the stop (row 9) down to the
  tunnel, each with a nook in a rock block on its left at the column's top. **Water's nook**
  (one tile wide) holds her **freeze pad** and her door; a pillar runs from it to the ceiling.
  **Earth's nook** holds his **heavy scale** under his door. Each stop's way on is over a wall
  Air cannot clear while Earth rides her (stop 2's wall stands one row below the column's top, stop
  3's shelf level with it).
- **The shelf** past stop 3: the **gate** (held open by Earth's scale), then **the lake** (frozen
  while Water stands on her pad) in a passage one tile high, then Air's door.
- **Underneath:** the catch floor under stop 1, two rock-floored pits under the route, and the
  return tunnel along the bottom. Every nook, pit and the shelf have a one-way hatch or drain into
  the tunnel, and the tunnel's door opens only from the far side (its mat paves its near side).

## The intended solution

1. Air walks onto her cage. Water and Earth step onto the pan together: Air rises to the launch.
2. Air steps off into the launch. Water and Earth step off the pan (the cage drops home: there is
   one trip) and climb to the boarding ledge, **Earth in front**.
3. Air walks through the turbine (the hatch opens, the warm air starts), glides out and sinks into
   stop 1. **Earth steps onto Air. Water steps onto Earth.**
4. Air glides on, sinks under Water's nook and drifts into stop 2: the tower rises until **Water's**
   feet are level with her nook. (Gem: Water jumps off the top of the tower and lands back on
   Earth.) Water steps left onto her pad: the lake freezes.
5. Air, now carrying only Earth, clears stop 2's wall, sinks into the second pit (gem: Air goes deep
   for hers), slips under Earth's nook and into stop 3: the tower rises until **Earth's** feet are
   level with his nook. (Gem: Earth jumps off the top of the tower.) Earth steps left onto his scale:
   the gate opens.
6. Air, alone, rises level with the shelf, walks over the ice and through the gate to her door.
   Water is in hers (on her pad), Earth in his (on his scale).

## Why each player is needed

- **Air** is the only one the rope lifts (half a body on a rope), the only one who glides, and the
  only one a thermal carries. Without her nobody crosses.
- **Earth** is half the counterweight (nobody else weighs 2 on a rope, and Water alone does
  nothing), and the only one heavy enough for the scale that holds the gate on Air's way home.
- **Water** is the other half of the counterweight and the only one who works the freeze pad that
  turns the lake on Air's way home to ice.
- Every door depends on someone else's stop: Air's way home needs Water on her pad and Earth on his
  scale; Water and Earth can only reach their nooks on Air.

## The insight

**The heavy one rides on top.** A tower is dealt from the top, and the warm air only ever brings
the top rider level with a stop. Water's stop comes first, so Water has to be on top when the bus
gets there, so she has to step on last; Earth, whom everybody puts at the bottom of a tower, steps
on first and rides in the middle.

The twist is that the order is set by where people get off, not by who is heavy or who is closer
to the ledge's edge, and nothing on the map says so until the first stop shows it.

## Likely failures and how players recover

`node levels/hitchhikers/recovery.mjs` plays four of these to a win with nobody dying.

- **The heavy one at the bottom** (Water steps on first). At stop 2 Earth is on top: whoever steps
  off goes into the wrong nook. Both nooks and the shelf have hatches into the tunnel, and everyone
  walks home and goes round again (recovery case 4, 62 s). Most groups see it earlier: at stop 1
  Water can hop back onto the ledge, let Earth on and step on after him (case 2).
- **Ferrying one passenger at a time.** After one trip Air cannot be lifted again: Earth alone ties
  the rope, and Water alone does nothing. The trip has to carry both.
- **A passenger steps off the ledge too early.** They land on the catch floor and climb back up
  the corridor and ladder while Air waits in the warm air (case 1).
- **Air glides straight at stop 2 without sinking.** Water's nook knocks both riders off into the
  first pit, where they land as a tower (Water on Earth). Air sinks down beside them, Earth hops
  onto her with Water riding, and Air walks the tower into the bottom of stop 2's column, which
  lifts it to the stop (case 3).
- **The warm air runs out.** The tower drops into a pit or onto the catch floor; everybody takes a
  drain to the tunnel, works the rope again, and Air passes the turbine again. It costs time, never
  the level.
- Nobody can die anywhere on the route: the only liquid is the lake, which sits behind the gate
  (Earth's scale) in a one-wide passage, and Water's one-wide nook means that whenever Earth is on
  his scale with the bus emptied, Water is standing on her pad.

## Shortcuts that were closed

- **Wrong order works anyway?** Scripted as a shortcut (`the heavy one at the bottom`): it fails
  with Earth in Water's nook, Water in Earth's, and Air on the shelf facing a shut gate.
- **Earth alone works the rope.** Scripted: the cage never leaves the bottom.
- **Water reaches her nook without the bus.** From the boarding ledge her nook is nine tiles away;
  from the catch floor a boost off Earth's head could arc over the nook's block, so the block is a
  pillar to the ceiling and the nook opens only onto stop 2's column. A boost search from the catch
  floor (before the pillar) never got within 1.4 tiles; with the pillar nothing can.
- **Riders reach the launch.** The launch opens only by the turbine inside it, and there is no
  ledge outside the hatch to stand on.
- **Walking the bus between stops on the ground.** The pits are separated by the stops' walls and
  the only way between them is the tunnel, one tile high, where nobody rides on anybody.
- **The tunnel run backwards.** Its door is shut by its own mat, which paves the door's near side.
  `check`'s `?` note on that door: someone standing in the doorway from the far side holds it, but
  nobody can pass them in a tunnel one tile high, and even a two-way tunnel leads only to pits and
  column bottoms where nobody but Air rises.
- **Boarding on the ground** in the first pit (everyone walks off the catch floor, Air glides down)
  is a valid alternative: the order is the same, and it still needs the rope and the turbine.

## Kinship with the campaign

The nearest campaign levels are **Airship** ("Air can glide a whole tower of friends over the
sludge on its head") and **Totem** ("each gate opens for a tower of all three of you, built in the
right order"). Airship flies the tower and Totem reads its order at gates; here the tower is never
read whole: it is taken apart in the air, one rider per stop, and only its top can ever leave, so
the order comes from where each one gets off. Boarding and alighting at warm-air stops is new; at
other player counts **House of Cards** deals a flying stack from the top and **Trapeze** boards a
glider in flight, both without stops that level the top rider with a ledge.

## Review checklist

1. Campaign idea: see above. 2. One element barrier at most: the lake, and it is the reward of a
stop, not a corridor wall. 3. Order forced: the wrong order and one-passenger trips are scripted
shortcuts; stops cannot be revisited (from each stop a glide back west runs below the previous
column or into its wall), and a tower cannot walk between pits. 4. Visible rules: the sign states the stop rule, and stop 1 shows it the
moment the first passenger steps on (the tower rises to put the next step level). 5–7. No: the
stop mechanics are the puzzle, the roles are pad / scale / glider, and the wiring is three
switches. 8. The time is the rope, the boarding, the route and the three gems; nothing waits. 9.
The motor run is retried from the pits or, if the warm air runs out, from the rope. 10. One gem
each, all three on the route's own moves (two jumps off the tower top, one deep sink). 11. Name
checked by `tools/audit.mjs --fast`. 12. The one `?` gate answered above. 13. A rider on Air goes
only where Air goes, and the launch is sealed. 14. The scale and the mat stand on rock. 15. 26 s.
16. Two wrong plans that feel right: heavy at the bottom, and one passenger per trip.

## Length

26.0 s, short of the 30 s aim. The further phase I tried was a release at the end (Air spinning a
turbine on her shelf to open Earth's door, so Earth leaves his scale only once Air is through the
gate). It was an errand readable off the map, the same "someone holds a gate" beat a third time,
so I left Earth's door on his scale. A fourth stop would only repeat the order decision.

## What I tried to invent first

Picking passengers up in mid-glide from ledges along the line, with Water hopping off onto an
island: the pickup windows were far below 1.5 s in a 22-row map, and Water could run-jump from her
ledge to her island without riding at all. Measuring the thermals for a fix turned up the stop
behaviour this level is built on.
