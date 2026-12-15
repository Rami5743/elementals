# Call the Ferry

**Introduces:** a ferry that frees each passenger only by shutting itself in as the key, and is let
out only by the passenger it freed, calling from that passenger's own post. The first caller is the
second lock's key, so she is across the pit, out of reach of any call, when the ferry is shut in
the second time.

Water + Earth + Air, motor off. 38.7 s recorded, par 80 s.

## The intended solution

The map: a pit too wide for anyone but Air (eight tiles; her glide carries one rider), Water and
Earth each shut in a cell on the near bank, and on the far bank a key cell that Air reaches by
riding a breeze to a keyhole at its top and dropping down a shaft deeper than her jump. Both cells
open from the plate in the key cell. Earth's cell also needs a second key, Water's post: a pocket of
water under a one-way ledge at the far end of the corridor. There are two ways out of the key cell.
A door in a crawl opens while Water stands in her call, a pocket of water in the floor of the pit.
A trapdoor in the cell's floor opens while Earth stands on the heavy plate on the near bank.

1. Air glides over alone, rides the breeze up, goes through the keyhole and drops onto the key.
   Water's gate opens. Earth's stays shut, because nobody is in the post.
2. Water walks out. She does not go to the lip, because the ferry is shut in. She goes down the
   steps into the pit and drops into her call. The crawl door opens.
3. Air jumps up the shaft, goes out through the crawl and down the chute, rides the breeze again
   and glides home. Water climbs out of her call and back up the steps, taking her gem on the way.
4. Water climbs onto Air's head and Air carries her over. Water drops into her post.
5. Air rides the breeze into the key cell a second time. With the post and the key both held,
   Earth's gate opens. Water is across the pit now and cannot call again.
6. Earth walks out to the heavy plate. The trapdoor opens, Air drops through it into the corridor,
   rides the breeze and glides home. Earth hops for his gem and Air takes hers.
7. Earth climbs onto Air and she carries him over. Water climbs out of her post and everyone goes
   home.

## Why each player is needed

- **Air** is the only crossing (the far wall is five tiles above the pit floor, more than any stack
  reaches), and the only one who can get into the key cell: the breeze lifts nobody else, and lifts
  nobody standing on her head. She has to be on the key for either cell to open.
- **Water** is the only one who can stand in her water: her call (the crawl door) and her post (the
  second key to Earth's cell) are both pockets of it.
- **Earth** is the only one heavy enough for the call plate that opens the trapdoor.
- Swapping roles breaks it. Earth cannot stand in water and Water cannot hold a heavy plate. Air
  cannot hold the post and also be on the key.

## The insight

To let a passenger out, the ferry has to lock itself in. Once the passenger is free, they have to
turn away from the ferry and let it out before it can carry them. Then comes the second insight:
the second stranding cannot be ended the way the first one was. Earth's lock wants Water across the
pit, and her call is on this side, so the only way out for Air the second time is the call that was
useless the first time, because Earth was still locked up then. Each way out of the key cell works
for exactly one of the two strandings.

Length: the level was designed for two strandings from the start (the one-stranding draft solved in
18 s). Both phases are puzzle: each has its own key, its own caller and its own way out.

## Likely failures and how players recover

Nothing in the level can be used up. Every plate opens its door again whenever it is pressed again.
Air can always fly back into the key cell. Anyone who falls into the pit walks back up the steps on
the near side. Nobody walks into water by accident, because both of Water's pockets are under a
one-way ledge that only a deliberate Down drops through. `recovery.mjs` plays nine mistakes and
wins every time with nobody dead:

- Air carries nobody, then waits for Water: Water is locked in. (This is the usual first try. It
  costs nothing.)
- Air steps off the key before Water is out, and the gate shuts again. She steps back on.
- Water, once free, runs to the lip. Air is still shut in. Water goes down to her call.
- Water climbs out of her call before Air is through, and the crawl door shuts. She drops back in.
- Air shuts herself in the second time before Water is in her post. Earth's gate waits for Water.
- Water leaves her post before Earth is out, and his gate shuts. She drops back in.
- Earth heads for the lip and Air is still shut in. He goes back to the plate.
- Earth steps off the plate before Air is through, and the trapdoor shuts. He steps back on.
- Earth, or Air on a short glide, ends up in the pit and climbs back out by the steps.

## Shortcuts that were closed

- **Air leaves through the crawl the second time too, so Earth never calls.** This is shortcut 1 in
  solution.mjs. Water is in her post across the pit, so the crawl door stays shut. Air waits at it.
- **Water stays behind and calls both times.** This is shortcut 2. With nobody in the post, Earth's
  gate never opens however long Air holds the key.
- **Someone other than Air holds the key.** The keyhole is at the top of a 0.9 breeze, which lifts
  only Air, and lifts nobody standing on her head (measured: Air with Water or Earth on her head
  stays on the floor). The shaft from the corridor chute up to the crawl is seven tiles. Air with
  Water on her head, jumping up that chute, gets Water's feet to about row 5.7, short of the crawl's
  floor at row 6. Even there, the shut crawl door is in the way.
- **Crossing the pit without Air.** The pit is eight tiles across and the far wall is five tiles
  above its floor. Water and Earth are never free on the near bank at the same time (Earth is freed
  only once Water is in her post), so the only stack anyone can build in the pit has Air at the
  bottom. Water on Air reaches about 3.6 tiles.
- **Air does not need the breeze to come home.** Measured: she glides back from the far lip with a
  rider. That changes nothing, because whoever is across has nothing left to do on the near bank,
  and Air can only fetch someone once she is out of the key cell.
- **The `?` notes on both cell gates.** A body under a closing cell gate holds it, but each cell
  holds only one player, who is walking out as it closes. Holding a gate open lets nobody skip
  anything. The trapdoor (one tile in a floor) and the crawl door (one tile in a one-tile crawl)
  cannot be held in a way that matters. The trapdoor has three tiles of chute under it. A body held
  in the crawl door walks on, and the door shuts behind it.
- The sign's banner and the gate columns gave no false "can jump over door" warning.

## Kinship with the campaign

The nearest campaign levels are **Airship** (Air glides a tower over the sludge, no way back),
**Chimney Sweep** (passengers on Air's head reach hatches) and **Ferryman** (a one-seat gondola
moved by switches). In all of them, the ferry carries people. Here, carrying is the easy part. The
puzzle is that the ferry must shut itself in to free each passenger, and be freed by them in turn,
in their own element, from a place they are about to leave for good. No campaign level asks a
player to lock themselves up for somebody else.

In this repo the nearest is **Return Fare** (same idea family: Air ferries over a chasm and has to
be sent home). There, the breeze home is kept by Fire standing in lava, and the landing is frozen by
Water. Here there is no Fire, no freeze pad and no landing to make. The ferry is a key that strands
itself, and the second stranding has to be ended by a different caller. The novelty tool's warning
that the core tag looks like Crossed Hatches's ("first", "second") is about shared words only.
Crossed Hatches is about hatches across liquids opened from underneath.

## Review checklist (answered)

1. Not a campaign action: no campaign level has a ferry that locks itself in. 2. No element barriers
at all. 3. The order is forced (shortcuts 1 and 2). There are no objects to stand in for anyone, and
the ferry seats one. 4. The rules are visible: the shaft is visibly too deep, a sign says the cells
open from the key, and the hints name both calls. 5. No physics quirk carries it. 6. No two roles
can be swapped. 7. Five plates and four doors, each with one meaning. Of the doors, the two cell
gates are wired to the same key. 8. Both phases are puzzle. The time is two crossings each way and
two short climbs, with no widened walks. 9. No precision anywhere. 10. A gem each, each a detour: a
hop in the pit for Water, a hop over the call plate for Earth, a step past it for Air. 11. A new
name. 12. Held gates answered above. 13. A rider cannot get anywhere only Air should be (shortcut
notes). 14. No plate on a one-way ledge: Water's plates are inside her pockets, below the ledge.
15. 38.7 s. 16. Wrong plans first: carry everyone at once, run to the lip when freed, call twice
with Water.
