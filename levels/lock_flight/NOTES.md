# Lock Flight

**Introduces:** the exact-count gate. Each gate is two doors in the same doorway on the same plates: one opens when k plates are held, the other (inverted) shuts when k + 1 are. So the gate is open for exactly k held plates, and one more shuts it. A plate counts once however many stand on it.

Fire + Water + Earth. Motor challenge off: no timer anywhere, every gate stays as it is until somebody steps on or off a plate, and the only jumps are one-tile hops over the sludge in the doorways.

## The machine

- **A flight of five gates** climbs from the foot basin (left) to the top basin (right), with four small chambers between them. The signs over the gates give their numbers: **two, one, two, one, two**. Because neighbouring numbers differ, the gate in front of a climber and the gate behind it are never open together. The flight works like a canal lock.
- **Five plates**, all wired to all ten doors:
  - at the foot, a **heavy plate** (only Earth holds it) and a **pool plate** at the end of a water alcove under a one-tile roof (only Water can stand there);
  - in the last chamber, the **keeper's plate**, at the bottom of a lava pit under a grating (only Fire can drop in and stand on it; the others walk over the grating);
  - at the top, a **heavy plate** at the mouth of a second water alcove and a **pool plate** at its end.
- **Sludge** fills the floor tile under every doorway, so nobody can stand under a door and hold it up.

## The intended solution

The count is shown in brackets.

1. **Fire goes up first, but only as far as the last chamber.** Water stands on the foot pool plate and Earth on the foot heavy plate (2): gate 1 opens, and Fire hops into chamber 1 (Fire's gem is above it).
2. **Water walks Fire up** by stepping off (1: gate 2), on (2: gate 3) and off again (1: gate 4). Fire drops through the grating onto the keeper's plate (Earth + Fire, 2).
3. **Water climbs second.** Water is already off its plate and the count is 2 (Earth below, the keeper above), so gate 1 is open. Now **the keeper walks Water up**: Fire steps aside in the pit (1: gate 2) and back on (2: gate 3), off (1: gate 4) and on (2: gate 5). Water crosses the grating over Fire's head, goes up into the top basin and swims to the top pool plate. That makes 3 held, and every gate shuts.
4. **Earth climbs third.** Earth steps off the foot plate (keeper + Water, 2: gate 1). The keeper walks Earth up the same way: off, on, off, on (Earth's gem is in chamber 2). Earth steps onto the top heavy plate (3).
5. **The keeper goes home last.** Fire climbs out of the pit (Earth + Water at the top, 2: gate 5) and walks through to its door. Earth steps off its plate and goes home, and Water swims out behind it.

The recorded solution takes 32.1 s; par is 120 s.

## Why each player is needed

- **Earth** is the only one who holds the two heavy plates. The foot one is half of the first climber's two. The top one is half of the keeper's two when the keeper leaves.
- **Water** is the only one who holds the two pool plates. While Fire climbs it is the only plate at the foot that anyone can step off and on.
- **Fire** is the only one who stands on the keeper's plate in the lava pit, which is what walks Water and Earth up. Without a plate halfway up the flight, nobody already up can make the count change for the one climbing.
- Any two of them are one plate short somewhere. `check` confirms it for each player.

## The insight

**Help is what shuts the gates.** Every gate wants an exact number, so arriving at a plate is as likely to close the way as to open it. Whoever is not climbing spends the level stepping *off* plates as much as onto them.

Then the order, which the map does not show. The first climber needs the other two on the two foot plates, so it is whoever cannot hold either: **Fire**. The last climber needs the other two on the two top plates, Earth's and Water's, so that is Fire again. So **the first one up has to be the last one home**, and in between it keeps the lock from its pit, walking the other two past it. Water and Earth may climb in either order. Climbing Water first is tidier, because the top heavy plate stands in the mouth of the top pool alcove. If Earth is up first, it has to step aside to let Water in.

## Likely failures and how players recover

Nothing in the level is spent or latched, and every gate depends only on the count. So every move can be undone: step back on, or off, and walk back through the gate you came by. No state is unwinnable.

- **Everyone helps at once** (Fire stands on its plate while both foot plates are still held): 3 held, and every gate shuts with people in the chambers. Recovery: whoever is meant to climb next steps off, which makes 2.
- **The first one up goes straight home** (Water walks Fire up all five gates): Fire can hold neither top plate, so nobody can ever make 2 again for Water. Recovery: Water and Earth walk Fire back down to the last chamber, stepping on and off at the foot. Scripted below.
- **Earth or Water goes first:** the gate never opens, because Fire cannot hold the plate the climber left (heavy plate or pool). Scripted below.
- **Earth climbs before Water:** this is not a failure. Water steps back onto the foot plate to make the keeper's 2 for Earth, then climbs the same way. At the top, Earth steps off its plate in the alcove mouth to let Water through to the pool plate.
- **The keeper forgets to step back on** after a one-plate gate: the climber waits in a chamber with both gates shut. Recovery: step back on.
- **Somebody misses a hop and falls into sludge:** a restart. The hops are one tile, with four tiles of headroom in every doorway.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **The first one up goes straight home.** Water walks Fire to the top and then tries to climb: gate 1 never opens again, because Fire, at the top, can hold neither plate there.
- **Earth goes first while Fire stands on the foot heavy plate in its place.** Fire is too light for it, so only Water's plate is held (1), and gate 1 never opens for Earth.
- **Fire holds gate 1 open with its body** by standing at the edge of the doorway so that the closing door comes down on it. Fire dies: the doorway is sludge, and a body reaching even 5 px over it touches it. (Probed: no grounded player can overlap a door's column.)
- Checked by hand: every gate is a rock wall from its lintel to the ceiling, so nobody jumps a door from a head. The two doors of a gate are in the same tile, so there is no pocket between them where someone could wait out a change of count (two doors side by side would split the gate into an "at least" half and an "at most" half). The pool plates sit at the far end of three-tile pools under one-tile roofs, so nobody else can press them by jumping across. The keeper's plate is two tiles below the grating, so anyone walking over the grating is out of its reach. There is no crate or boulder, so no object can be left on a plate as a counter.

## Kinship with the campaign

The nearest campaign levels are **Kiln** and **Gondola**, where things move while at least so many switches are on, and this repo's quorum levels (*Attendance*, *Cascade Triad*). All of those count up: more help is always more open. Here the count has a ceiling. Each gate has a number, not a minimum, so the same step that opens one gate shuts its neighbours. *Opposite Steps* and *Bridge Assembly* make players take turns at a shared machine. Here the turn-taking comes from arithmetic alone, and the order (first up, last home) comes from who can stand on which plate. Before settling on this I modelled the flight as a state graph. The exact-count version takes 33 moves where an "at least" version takes 23, so the ceiling is what makes the puzzle.
