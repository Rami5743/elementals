# Toll Gate — Earth + Air, mind

**Introduces:** a seesaw used as a gate. One half is the floor of a one-tile crawl and the other half
lies out in the open as a pan, the toll. Whenever the toll is heavier than whatever stands on the crawl
half, that half rises and fills the crawl. You get through only by outweighing the far pan, a rider on
your head and a partner at the far end both count, and the gate shuts again as soon as you step off.

## The intended solution

1. **Gate A (start room → toll room).** The stone lies on gate A's toll pan: 3 against Earth's 2. Earth
   hops onto the near end of the crawl and Air hops onto his head: 3 against 3, the plank levels and
   the crawl opens. Earth walks in; the roof scrapes Air off, but she lands on the same pan, so it
   stays level until Earth is through. He drops into the toll pit beside the stone. (Another way that
   works: once through, Earth stands on the crawl's inside end in the toll room and pays for Air from
   there while she walks through to him.)
2. **Move the toll.** Air is shut out behind 3 again. Earth pushes the stone off the toll pan and down
   the slope. It rolls onto the pan of gate B, which is also the key plate that unlocks gate B's
   crawl. Earth has just set his own next toll at 3, heavier than he is.
3. **Power Air's breeze.** The breeze up to the high corridor blows only while something heavy lies on
   gate A's toll pan, which has just been emptied. Earth steps off so Air can walk through gate A
   (with him on it, his 2 would be her toll), then climbs back onto the pan. The breeze lifts Air to the
   corridor, and she glides off its end, over a gap, into the shaft above gate B's far end. (If Air
   came through gate A the other way, with the stone still on its pan, the stone powers the breeze
   and she can fly before Earth moves it.)
4. **Gate B.** Earth climbs the step into the one-body nook at gate B's near end; Air stands on the far
   end. 2 + 1 against the stone's 3: level. Earth walks through, Air steps off into the exit hall, and
   Earth follows her down.
5. **Gate C (Air's cell).** Air's door is behind a third gate whose toll is two crates sealed in a
   pocket: exactly Earth's weight, twice Air's. Air cannot go in alone. **Earth goes first**, into her
   cell, and stays on the far end of the crawl; Air walks through on 1 + 2 against 2. Earth steps aside
   so she can reach her door, then hops back onto the pan (2 against 2, level) and walks out to his own
   door on the bump in the hall.

Recorded: 25.1 s, par 50 s (twice the solution, rounded up to 300 ticks), both gems.

## Why each player is needed

- **Earth** is the only one who can move the stone, and the stone has to go from the first pan to
  the second. His weight (2) is the only body heavy enough to power the breeze from gate A's pan and
  to tie the two crates at gate C.
- **Air** is the only one who can reach gate B's far end: up a breeze that never lifts Earth, along a
  one-tile corridor, then a glide over a gap that a walker falls into. Her weight (1) is the casting
  vote at gates A and B (Earth's 2 against 3), and at gate C she is the one who has to be let in.
- `check` confirms that neither can finish while the other waits in their door.

## The insight

**The toll is whatever lies on the other pan, and you pay it with everything on your side.** Two
bodies pay what neither pays alone, from the same end or from opposite ends of the crawl. The turn
in the middle: the stone that blocked you has to go back onto a pan, the pan of the gate you are about
to cross, because that pan is also its key. So you raise your own toll, and your partner has to go
round by her element's road and pay it from the far end. At the last gate the roles flip: the light
one's door is behind a toll only the heavy one can pay, so the heavy one goes into her room first.

## Likely failures and how players recover

Nothing in the level can kill (there is no liquid), every fall lands somewhere with a way back, and
every machine answers again to whoever stands on it. `node levels/toll_gate/recovery.mjs` plays five
mistakes and wins from each:

- **Earth tries gate A alone.** The crawl stays full. He needs Air on his head.
- **Earth climbs back onto toll A before Air is through.** His 2 is now her toll; he steps off, she
  comes through, he climbs back on.
- **Earth steps off toll A while Air is in the breeze.** It stops and she falls back down to the floor.
  He steps back on and she flies again.
- **Air walks off the corridor without gliding.** She falls into the pit and walks back into the toll
  room. Earth weighs the pan down again.
- **Air drops into the exit hall before Earth has crossed gate B.** The hall's breeze lifts her back up
  beside gate B's far end and she pays again.
- **Earth walks through Air's cell and off the pan before she is on gate C.** Two crates outweigh her;
  he hops back onto the far end and holds it.
- **The stone stops short of gate B's pan.** Earth pushes it the rest of the way; it can never go back
  up the slope or into a crawl.

## Shortcuts that were closed

Each is a script in `shortcuts` in solution.mjs, and `check` reports that it fails, and why:

- **Earth goes through gate A alone:** the crawl stays full (2 against 3).
- **Earth crosses gate B before the stone is on its pan** (with an empty toll the crawl would be open):
  gate B's crawl has a key door that opens only while something heavy lies on its pan. Two plates
  read the pan level and sunk, so the door stays open through the crossing.
- **Air rides on Earth's head into gate B instead of flying round:** the near end is a one-body nook
  roofed one Earth-height above the raised pan, so nobody fits on his head there, and the two of them
  can never be on that pan together.
- **Earth rides Air up the breeze:** measured, Earth hopping on Air's head *does* climb a breeze. Earth
  can reach the toll room with the stone still on toll A (step 1's other way), so the breeze can blow
  while he is free. This really happens in the script: they climb the shaft and Earth walks the
  corridor. But the corridor ends in a gap with a wall a tile below its floor, two tiles out: a glide
  clears it with almost a tile to spare, and a walker (Earth, or Air not gliding) hits its face and
  falls into the pit. The pit's floors are 8 tiles or more below the wall top, beyond any boost.
- **Air walks into her cell alone:** two crates outweigh her.
- **Tunnels under a raised pan.** Planks pass through rock, so the plank's own row has to be open, and
  a raised crawl pan would leave a body-high tunnel under it. Both crawl rows (and gate C's) are
  plugged with input-less doors, so nobody, and no stone, gets under a pan.
- **The `?` note on the key door** (a door a head could hold open): nothing is skipped. Without the
  stone it opens only while Earth stands on gate B's pan, and then his 2 lifts the crawl pan into the
  crawl, so nobody fits under the door. With the stone on the pan it is open for good and needs no
  holding.
- Gem placement was proved with `tools/gem-spots.mjs`. Both gems are detours in the start room: Earth
  jumps into the top corner, and Air uses her high jump while Earth is working.

## Length

25.1 s, under 30. What I tried that would have made it longer:
- **A breeze that blows only while gate B's pan is empty**, to force Air to fly before the stone is set.
  Dropped: a stone rolled onto that pan too early can never be taken off it, so Air would be stranded
  for good, a soft-lock.
- **A seesaw lift to a balcony for Air's door**, with Earth as the counterweight. It was not puzzle:
  Earth only had to stand still.
- **A fourth gate in the hall where Earth pays from inside a cell again.** That just repeated gate C.

Every one of the five steps above is part of the puzzle. The rest of the time is walking between them.

## Kinship with the campaign

No two-player campaign level uses a seesaw. The campaign's scales (Assay, Counterpoise) add up
weights to balance a pan under a floating plate or to hoist cargo. Steelyard here uses a beam as a
lift between storeys. In all of those the plank is a machine you ride or load. Here it is a **door**:
you never ride it anywhere, you pay it to let you past. The nearest two-player campaign level by its
pair is **Dust Devil** (Earth the pusher, Air the wind). Here Air's wind is only her road to the far
end of a gate, and the puzzle is the weights on the pans.
