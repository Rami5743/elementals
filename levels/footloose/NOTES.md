# Footloose: design notes

**Introduces:** a ferry that halts the instant anybody stands on it. It is wired inverted to a plate hung at rider height along its whole path, so it runs only while every rider is in the air: you cross it by hopping. And because standing still on it is a switch, the parked ferry is also a key, one that strands everyone not yet aboard.

Fire + Water + Earth. Motor challenge on: the hop ride is the one precision moment (a 3-tile deck, steering each jump back over it). Nothing else in the level is timed.

## The map

- **The near bank** (x 1–8, floor row 14) where everyone starts.
- **The pit** (x 9–27): a six-deep trench under the ferry's lane. Its floor is a **belt** running west at 3.6 px a tick, faster than anyone walks, which washes whoever falls in back to two one-way **ledges** under the near dock (rows 16 and 18). From there it is two hops back up to the near bank once the ferry is not parked overhead.
- **The ferry**: a 3-wide loop elevator on row 14 shuttling x 9 ↔ 25 at 2 px a tick, pausing 1.5 s at each end; it starts at the far dock and comes over to meet the party. It is wired inverted to **deck**, a plate 19 tiles wide on row 13 (the rider's body row) over the whole lane. Empty, it never stops shuttling; with anyone standing on it, it stops dead wherever it is.
- **The far bank** (x 28–38): Fire's exit at x 30, then the **gate** at x 32 (floor to roof, `required: 2`), then Water's exit (34), Earth's exit (36) and a **heavy plate** at x 37.
- The gate's three inputs: **dockA** and **dockB**, one-tile plates at rider height over the two END tiles of the ferry when it is docked at the far bank (x 25 and x 27), and the heavy plate. No single body (22–26 px) can overlap both ends of the deck: the middle tile lies between them.
- Gems hang two tiles above the deck at x 13 (Fire), 18 (Water) and 22 (Earth): taken at the top of a hop on the way over.

## The intended solution

1. **Earth crosses first.** Earth waits for the empty ferry at the near dock, steps on (it stops), and hops: each jump lets the ferry run beneath for as long as Earth is in the air, and Earth steers back over the deck to land on it again. About nine hops later the ferry is at the far dock. Earth takes its gem on the way, steps off and waits by the gate. The empty ferry goes home by itself.
2. **Water crosses the same way** (gem on the way), steps off and waits on the far bank.
3. **Fire crosses last** and this time **stays on the ferry**, standing on its west end (dockA).
4. **Water steps back onto the ferry's east end** (dockB). Two keys: the gate opens.
5. **Earth goes through** and stands on the heavy plate.
6. **Water leaves the ferry and goes through** to her door: Fire's end of the ferry and Earth's plate still make two.
7. **Fire steps off** to his own door on this side of the gate, and **Earth steps off the plate** into his.

About 42 seconds when scripted, a minute or two for people working it out and learning the hop. Par is 100 s.

## Why each player is needed

- **Earth** is the only one who can hold the heavy plate behind the gate, so Earth has to be on the far side of it before anybody else can be let through as one of the two keys.
- **Fire and Water** are the two bodies on the ferry that let Earth through, and one of them stays there to be the second key for the other. Two riders are needed because the plates are on opposite ends of the deck.
- With anyone idling at their own door the level cannot be finished (`check` proves it): two bodies are always needed on the ferry, and the heavy plate is needed while the last of Fire/Water goes through.

## The insight

The ferry is used as two opposite things. To travel, nobody may stand on it. To be the gate key, two must stand still on it, and then it cannot travel at all: it cannot go back for anyone. So the key can only be turned once **all three are across**, and the order of who goes through the gate is forced by the wiring: Earth first (the only one who can hold the plate on the far side), then whichever of Fire and Water has their door behind the gate, and last of all the one whose door is on this side, who is still standing on the ferry when everyone else is home.

## Likely failures and how players recover

- **Everybody climbs on and waits.** The ferry never moves (proved by a shortcut script). The first hint says so.
- **A missed landing.** The rider drops into the trench, the belt carries them to the ledges under the near dock, they hop back up and wait for the ferry, which always comes back empty. No death, no restart.
- **Two stand on the far dock before the third has crossed.** The gate opens but the ferry is parked at the far bank, so the third is stranded on the near bank. Recover: one of the two steps off, the ferry runs home and fetches the third.
- **Somebody waits right at the edge of the near bank** with a shoulder over the lane: that body is in the deck plate and freezes the ferry wherever it is, so the hopper's jumps stop working. Step back from the edge.
- **Water (or Fire) goes through the gate first.** Neither can hold the heavy plate, so the last ferry-rider cannot be let through. Recover: the other two stand on the ferry ends and the one inside walks back out.

## Shortcuts that were closed

- **Standing on the ferry and waiting:** the inverted deck plate covers the whole lane. Script: *everybody stands on the ferry and waits for it to cross*.
- **One body as both keys:** dockA and dockB sit over the deck's two end tiles with the middle tile between them, so a single player (at most 26 px wide) cannot overlap both. Script: *one rider straddles the docked ferry to open the gate*.
- **Walking the trench and climbing out at the far end:** the far wall is six tiles high, and the belt (3.6 px a tick) is faster than anyone walks, so nobody even reaches it. Script: *Water walks the trench and jumps out on the far side*.
- **Jumping the gate:** it runs from the floor to the roof (rows 8–13), so no head-stack gets over it.
- **The heavy plate from outside:** it is behind the gate, so Earth has to be let through to use it.

## Kinship with the campaign

The nearest campaign levels are the ones with loop lifts you board inside the pause; Relay Ferry here is the closest repo level (a ferry whose power is a quorum). Neither ever stops a lift for its own rider. Here the rider's feet are the brake, which turns the crossing into a hopping skill and turns the parked ferry into a key that strands whoever is not yet aboard. Pontoon (a float that moves only for whoever wades beside it) is the nearest in spirit; there a partner moves the float, here nobody moves the ferry and its own rider is what stops it.
