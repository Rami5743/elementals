# Windage

**Introduces:** a counterweight that can leave the scale only by the wind. One platform of a pulley lies at the foot of a gale in a sealed pit; Fire and Water are its counterweight, they can get onto it only by dropping in from above and off it only by being blown out, and Earth, whom no wind lifts, rides the other platform.

Fire + Water + Earth. Motor challenge off: no jump wider than two tiles, every machine waits for you, the gale's 7 s button can be pressed again, nothing can be lost.

## The machine

- **The rope.** The windy platform (4 wide, in the pit under the gale, flush with the loft floor at its top stop) and Earth's lift (2 wide, between the bottom hall and the deck, 8 tiles apart) hang on one rope. On a rope Fire, Water and the crate weigh 1 each and Earth 2. The heavier side goes down; **equal sides stay where they are**.
- **The pit.** Rock on both sides; the only ways in are walking on at the top stop or dropping down the gale column, and the only way out from anywhere lower is the gale (2.0: it lifts Fire and Water, never Earth, not even on a partner's head). A timed button on each wall, at the bottom stop and halfway, runs it for 7 s.
- **The rope remembers fliers.** A body the gale lifts off the platform still weighs on the rope until it lands somewhere else. So leaving the scale means being blown out of the pit and landing in the loft or the top corridor.
- **The crate** starts on the windy platform and can never leave the pit: a one-tile lip at the loft's edge stops it being pushed out at the top stop.
- **The seal** (heavy plate on the deck) latches Earth's trapdoor in the bottom hall and the loft gate in front of Fire's and Water's doors. Only Earth is heavy enough.
- **Routes for the light players only:** from the top of the gale along the top corridor, down a one-way hatch onto the deck, and from the bottom hall back up the far updraft (also 2.0, so it never carries Earth).

## The intended solution

1. **The lift is on the wrong side.** The crate sinks the windy platform as the level starts, so Earth's lift goes up to the deck, empty, out of Earth's reach. Fire and Water drop into the pit beside the crate, press the gale and ride it out over the top, along the corridor and down the hatch onto the deck.
2. **The counterweight rides the lift.** Fire steps onto Earth's lift: 1 against the crate's 1 is a tie and nothing moves. Water steps on too: 2 against 1, and the lift sinks to the bottom hall with both of them.
3. **The handover.** Water steps off (Fire alone against the crate: a tie, the lift stays), Earth steps on, Fire steps off over Earth. Earth (2) now holds its lift down against the crate.
4. **Back into the pit.** Fire and Water ride the far updraft up, walk back along the top corridor once the gale has stopped, and drop down the column onto the windy platform, which is up at the loft floor. Crate and Fire against Earth is a tie (nothing moves); Water lands last: 3 against 2. The windy platform sinks to the bottom of the pit and Earth rises to the deck.
5. **The seal.** Earth takes its gem and stands on the seal: its own trapdoor downstairs and the loft gate latch open. Earth steps back onto its lift; nothing moves (3 against 2).
6. **Blown off the scale.** Fire and Water press the gale at the bottom of the pit and are carried up, taking their gems; they land in the loft and go home through the open gate. Only when they have landed does the rope let go of them: the crate alone (1) cannot hold Earth (2), and Earth rides down to the bottom hall and drops through its trapdoor into its door.

The recorded solution takes 51.8 s; par is 120 s.

## Why each player is needed

- **Earth** is the only one heavy enough for the seal, which opens every door including the light players'. Earth is also the cargo: it rides up only against all three of Fire, Water and the crate.
- **Fire and Water** are the counterweight. Either alone, with the crate, only ties Earth, and a tie leaves Earth at the bottom. Both are also needed to fetch the lift down in the first place: one of them against the crate is a tie, two are 2 against 1.
- Nobody else can be the counterweight: Earth can never be lifted out of the pit by the wind, and the crate cannot leave it.

## The insight

The players who make Earth's lift go up are the same players who have to get off it to make Earth come down, and the only way off is the wind. The second half of the insight is at the start: to load a counterweight you first need the lift down, and to get it down the counterweight has to cross over and stand on the lift itself, two of them, because one only ties the crate.

## Likely failures and how players recover

- **Dropping into the pit before Earth has a lift:** with Fire, Water and the crate in the pit, Earth's lift sits up at the deck, empty. Press the gale, fly out, and fetch it down as in step 2.
- **Only one of them goes to fetch the lift:** 1 against 1, the lift does not move. The other has to come too.
- **Earth steps off its lift at the bottom before the others are back:** the crate pulls the empty lift back up to the deck. Fetch it again.
- **Water drops in before Fire is back, or one of them stays out:** crate plus one is a tie, Earth only rides up with all three. Earth can jump on its lift as much as it likes: the rope keeps counting a jumper, so the lift never creeps more than about a tile (scripted below).
- **Pressing the gale while Earth is still at the bottom, or before Earth has stepped back on at the top:** the counterweight leaves too early. Drop back in and do it again; the button can be pressed as often as you like and the crate can only ever hide one of the two buttons at each height.
- **Earth on the deck while the others have already flown home:** the empty lift stays at the deck; Earth steps on and rides down.
- Nobody can die: there are no liquids, and nothing in the level can be lost or jammed for good. Someone standing in Earth's shaft when the lift comes down only stops it until they walk out onto the bottom hall.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **Earth pumps its lift up by jumping** with only the crate and Fire against it. On a seesaw this works (the plank forgets anyone in mid-air, so each jump lightens the jumper's side), which is why this level is built on a rope: the rope keeps counting a jumper, and the lift never rises above row 15.75 against a deck at row 9. This is also why the first version of the level, on a seesaw, was thrown away.
- **Fire carries Earth up the far updraft** to reach the top corridor and the hatch: a 2.0 gale does not lift Fire with Earth on its head.
- **Fire and Water stand on the seal together**: a heavy plate reads the heaviest single body, so two light players are worth one.
- Not scripted, checked by hand: Earth cannot reach the deck from its lift at the bottom (8 tiles) even from a partner's head; the hatch is five tiles above the deck floor, out of reach of Earth on a partner's head; Earth's shaft has no ledges, so a balanced Earth cannot step off and climb; the crate cannot be pushed into the loft (the lip) and so can never be lost.

## Kinship with the campaign

The nearest campaign levels are **Ballast** (l38: someone has to lift Earth, and Fire and Air together are only just as heavy) and **Hoist** (l72: a gale to lift Earth). Both use weight and wind to raise Earth. Here no wind ever lifts Earth: the wind is what takes the counterweight *off* the scale, the only exit from the pit it sits in, and it is the one thing that can send Earth back down. In this repo, **Airborne Escrow** uses the fact that a rope remembers a jumper; Windage relies on that fact too (it is what makes the lift unpumpable and makes leaving mean landing), but its puzzle is the sealed pit and the order of loading, not a permit read in mid-air.

What I tried to invent first: the same idea on a seesaw, where the gale really does take a rider off the plank at once. It worked, but the plank forgets *every* airborne body, Earth included, so Earth could pump its own pan up to the deck by jumping. The rope version keeps the idea and closes that hole.
