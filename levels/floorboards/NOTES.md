# Floorboards

**Introduces:** a cracked floor is one piece however long it is. Measured: Earth pounding one tile
of a two-wide panel removed the whole entity. Here one slab runs from under a heavy plate at the
end of a one-tile siding, under solid rock, to the floor of a room behind a door. Earth can only
jump, and so pound, in that room, and the pound drops everything on the slab at once: the people in
the room, and the stone on the plate on the far side of the wall, which nobody in the room can see
or reach.

## The intended solution

The map, left to right: the lobby (the stone, 3 tiles of headroom), a stair at its left end up to a
two-tile gallery, and the gallery running right over a one-tile siding to the room's door **D**. The
siding's floor has one tile of Water's pool in it (the **ford**), and it ends in the heavy plate
**P**. A grating in the gallery floor over the siding is a one-way chute down beside the plate. D
needs two keys: P and Fire's torch on the gallery wall. In the room are Water's freeze pad (it
freezes the ford) and a ledge, three tiles up, with Air's lever. Under the whole slab is the lower
storey: a pocket under the plate with a second heavy plate **H** directly below P, a hall under the
room, and the last gate **X** (keys: H and Air's lever) before the exits.

1. **Everybody climbs into the gallery.** Water first, then Air, then Fire, who lights the torch as
   he passes it. Earth comes last.
2. **Earth goes down the chute and stands on P himself.** With the torch lit, D opens.
3. **Water goes in first, onto her pad.** The ford in the siding freezes, and stays frozen while she
   stands there (her gem is high in the room, a jump on the way to the pad). Air goes in too and
   climbs to her ledge.
4. **Earth gives the plate up.** D shuts behind Water and Air. Earth walks back along the siding
   over the ice into the lobby (his gem is up in its corner), hops over the stone, and pushes it
   right, over the frozen ford, to the end of the siding and onto P. D opens again, and stays open.
5. **Fire's gem hangs in the chute.** Once Earth is out of the siding, Fire drops through the
   grating, takes it, and walks out over Water's ice behind Earth.
6. **Earth and Fire climb the stair again** and go through D into the room. Air pulls the lever on
   her ledge.
7. **Earth breaks the floor.** One pound in the room: the slab goes from end to end. Earth, Fire and
   Water fall into the hall, Air stays on her ledge (it is rock), and the stone falls from the end of
   the siding straight onto H in the pocket. X now has both keys and opens.
8. Air drops into the hall, takes her gem in the pocket where the stone came down (through a low
   passage, then a jump only she makes), and everyone goes through X to the exits.

About 34 seconds; par 70 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Earth** is the only one who can push the stone, the only thing heavy enough for P besides
  himself, and the only one who can break the slab. He cannot be on the plate and in the room, and
  the room is the only place on the slab where anyone can jump.
- **Water** is the only one who can freeze the ford, and the stone cannot cross it unfrozen. Her pad
  is inside the room, so she has to be let in before the stone can travel, which is what makes Earth
  hold the door himself first.
- **Fire** lights the torch, D's second key, so nobody gets into the room without him.
- **Air** is the only one who climbs onto the ledge, three tiles up from the room floor, alone. Her
  lever is X's second key. Fire or Water could reach it only from Earth's head, at a moment when
  Earth has nothing else to do, so in practice she is the one who pulls it.

## The insight

The cracked floor in the room looks like Earth's own way down. It is also the floor under the plate
in the siding, on the other side of a wall: the stone that holds the door open is standing on the
same trapdoor, right over the plate the last gate needs. So the stone is both keys in turn. It keeps
the door open for the one person who has to get through it last, and the pound that drops everyone
also delivers the stone, without anyone touching it again, to the one place it is needed downstairs.
The second insight is the order: the stone cannot go first (the ford is not frozen yet), so Earth
has to be the door's key himself just long enough to let Water in, and then give that up.

## Likely failures and how players recover

- **Earth holds the plate and waves everyone in.** Then nobody is left who can hold it for him: the
  room is sealed against Earth. Water and Air can wait inside; Earth fetches the stone.
- **The stone goes first.** Pushed before the ford is frozen, it drops into the pool tile and floats
  there, and Earth cannot follow it. Once Water is in and on her pad, the stone stands on the ice:
  Earth pushes it back out into the lobby, goes round it and tries again.
- **Water leaves her pad too early.** The ford thaws after 5 s; she steps back on.
- **Someone falls down the chute at the wrong time.** They are in the siding between the ford and
  the plate, and can walk out over the ice as soon as Water is on her pad. Air can jump back up
  through the grating.
- **Somebody is still upstairs when the floor goes.** The hole under the plate leads into the
  pocket, which has a low passage to the hall, so they drop in and walk out. (Nobody can get into
  the room any more: with the stone gone, D is shut for good. Only the hole under the plate is left.)

## Shortcuts that were closed

- **Earth on the plate instead of the stone.** Earth cannot be on P and in the room, and the room is
  the only place on the slab with headroom to jump. P is under a one-tile roof, so he cannot pound
  there; the chute lands him on rock beside it, never on the slab. *Shortcut script: "Earth holds
  the plate himself and leaves the stone".*
- **The stone over the ford before the ice.** It drops into the pool. *Shortcut script: "The stone
  is pushed to the plate before the ford is frozen".*
- **? note on D, a gate held on a head.** D stands in the last two tiles of the gallery, which are
  one tile high: whoever is under it when it shuts holds it, but nobody can be behind them. *Shortcut
  script: "Air holds D on her head so Earth gets in without the stone"* (it fails with Earth stuck
  behind Air at 16.6). This matters: with D held, Earth could get into the room without the stone,
  pound, and strand the stone upstairs for good.
- **? note on X, the last gate.** Holding it skips nothing: it only ever opens once both its keys are
  on, the stone lying on H and Air's lever, and both stay on for the rest of the level, so nobody
  ever needs to hold it.
- **Head stacks.** The ledge is three tiles up: Fire or Water could jump onto it from Earth's head,
  which only swaps who pulls the lever. Nothing else in the level is out of reach for a stack.
- The `can jump over door` check passes: D's column has rock above it up to the ceiling.

## Kinship with the campaign

The nearest campaign level is **Convergence**, where Earth cracks a floor as his own step in the
order: there the floor is a barrier only Earth removes, under his own feet. Here the floor is the
only connection between two places with a wall between them, and the pound is used for what it does
to the far end, under the stone. **Portcullis** (each plate far from its gate) and **Last Shift**
(a boulder held on a plate while a gate opens) share the stone-on-a-plate part. Neither drops the
key on purpose, and neither makes the heavy player hold the door himself first because the key cannot
travel yet.

Tried first and dropped: a sealed vault with the stone inside and nothing else (the pound was then
always right, so there was nothing to work out), and a version where the partners land in sorted
cells (too close to this week's *every-rider-alights-in-its-own-liquid*).
