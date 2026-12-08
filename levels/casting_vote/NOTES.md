# Casting Vote

**Introduces:** a rope where Air's half-weight is the casting vote, and a crate that has to be spent as ballast before it can be anybody's stand-in.

Four players, Fire + Water + Earth + Air, motor off. Solution 30.8 s, par 65 s.

The map: everyone starts downstairs; the doors are upstairs. A 2.0 wind (x7-8) lifts Fire, Water and Air (never Earth), but it blows only while **both** plates are held: the heavy plate on the right (x27-28, Earth or the boulder) and the plate over Water's one-tile pool (x11, Water or a crate floating there). Earth's only way up is a one-tile rope: its near end waits upstairs at the bottom of a two-deep well (x12) beside the crate, its far end at the bottom (x19). On the rope Fire, Water and the crate pull 1, Earth 2, Air ½, and equal sides do not move. The boulder waits upstairs next to a shaft (x28) that drops straight onto Earth's plate.

## The intended solution

1. Water walks across to her pool and stands on its plate; Earth stands on his heavy plate. The wind blows. Air rides it up and glides across the well; Fire rides it up and lands on the ledge left of the crate.
2. Earth leaves his plate (the wind stops; nobody needs it now) and steps onto the far end of the rope.
3. Fire pushes the crate into the well onto the near end: 1 against Earth's 2, nothing moves. Fire jumps down onto the crate: 2 against 2, still nothing. **Air steps onto Fire's head: 2½ against 2.** The stack sinks and Earth rises.
4. Upstairs, Earth climbs out of the far well, walks to the boulder and pushes it down the shaft: it lands on his heavy plate. Downstairs, Air and Fire step off the stack to the right, Water steps off her plate to the left of the wind, and Fire tips the crate off the rope's foot: it drops straight into Water's pool and floats on her plate.
5. Both plates are held by stand-ins: the wind blows for good. Fire, Air and Water walk over the floating crate to the wind and ride it up; everyone walks to the doors (hopping the rope's two wells and the boulder shaft).

## Why each player is needed

- **Earth** is the only body that holds the heavy plate at the start, and the only one who can push the boulder that later replaces him. He is also the one who cannot fly, so he is what the whole rope is for.
- **Water** is the only one who can stand over her pool, so she is the only one who can hold the wind's other plate at the start; she is then the one stuck downstairs until the crate relieves her.
- **Fire** is the weight that, with the crate, exactly ties Earth (1 + 1 = 2), and the one who loads the crate and tips it into the pool. Water cannot be that weight: she is holding the wind while the light ones go up.
- **Air** is the casting vote. Crate + Fire tie Earth; crate + Air (1½) or Fire + Air (1½) are too light; only crate + Fire + Air (2½) outweighs him. Air's half is the only weight on the board that breaks a tie.

## The insight

Earth weighs exactly what Fire and the crate weigh, so the rope stands still until Air, the lightest player, climbs on top: Air decides. And the crate, which looks like the counterweight that should stay upstairs, has to ride down, because once it is downstairs the rope's foot drops it into Water's pool and it is the only thing that can relieve Water. Spending it as ballast is the only way to deliver it as a stand-in. Earth relieves himself the same way, with the boulder, once he is up.

## Likely failures and how players recover

- **Water or Earth steps off a plate while someone is riding the wind:** the wind stops and the rider falls back to the floor. Step back on and go again. (Proven: `recovery.mjs` 1 and 2.)
- **Fire steps into the rope's well before Earth is on the far end:** Fire alone outweighs the empty far end and rides down. Earth and Water are still holding the wind, so Fire flies up again, steps into the far end's well (now upstairs) and rides it back down, and flies up a third time: the rope is back where it started. (Proven: `recovery.mjs` 3.)
- **Fire pushes the crate into the well before Earth is on the far end:** the crate rides down alone and the far end comes up. Not a dead end: tip the crate into Water's pool (it relieves her), then Fire, Water and Air (2½) are Earth's ballast instead: Earth boards the near end at the bottom, the three step onto the far end upstairs, and once Earth is up he drops the boulder so the wind blows for the three again. Slower, but it is the same casting vote (Fire + Water tie Earth; Air decides).
- **Only Fire and Air try to lift Earth** (1½), or **crate and Fire without Air** (2, a tie): the rope does not move. (Proven: shortcuts 1 and 2.)
- **Air jumps onto the crate before Fire** (crate + Air = 1½): nothing moves; Fire climbs on top of Air and the stack sinks all the same.
- **Stepping left off the stack at the bottom before the crate is in the pool** drops you into Water's pool. This is the one deadly place: it is a visible pool next to a step, never on a route anyone needs; in the intended flow everyone steps right. The one recovery route that crosses the empty pool (Fire riding the rope down alone) does it with a one-tile hop down from the rope's foot.

Nothing can be lost: the crate upstairs can only move one way (into the well: the ledge on its left is a step up, and nobody can stand on its right over the well); once tipped off the rope's foot it can only land in the one-tile pool, where it is supposed to be. The boulder can only go down its own shaft onto Earth's plate.

## Shortcuts that were closed

- **Ballast without the crate, or without Air** — fails on weight alone (scripted: "Fire and Air lift Earth without the crate", "crate and Fire lift Earth without Air").
- **Earth rides Air up the wind** (a 2.0 draught carries Air with Earth on her head) — the wind needs Earth's own plate, so it is dead whenever Earth is anywhere else, until the boulder is down, and by then Earth is upstairs (scripted: "Earth crosses to the wind to ride up on Air").
- **Boosting up a shaft instead of riding** — every shaft is seven tiles from the bottom floor to the top floor; a throw off a jumping partner tops out near 6.3.
- **The crate dropped down the wind's hole** — the ledge at x9 is a step up the crate cannot climb, and nobody can stand on the crate's far side to push it left.
- **Riding beside the stack** — the rope is one tile wide and its top stop is two tiles down a well, so nobody stands next to the stack and nobody overhangs a floor edge on the way down.
- No doors: `check` prints no "?" notes. The audit counts no element barriers; the only element-specific places are Water's one-tile pool and Earth's heavy plate, both part of the machine.

Review checklist 12-16: 12, no gates at all. 13, a rider on a carrier reaches nothing new: every shelf is the top floor, which the wind and the rope already serve. 14, both plates stand on rock (the heavy plate on the raised floor; the light plate over the pool, which only Water or a floating crate can overlap). 15, about 31 s, all of it the two machines. 16, the wrong plans are real: two light players as ballast, crate and Fire without Air, keeping the crate upstairs.

## Kinship with the campaign

Nearest is **Counterpoise** (l53): it takes everyone to lift what only two of them can move, on a seesaw. Here the rope only ever compares two sides, the tie is the point, and the lightest player is the deciding weight; and the counterweight's real job is somewhere else entirely (as Water's stand-in). Hoistway (this repo, 4p) trades Earth and the boulder as each other's counterweight; here the boulder is never ballast, only Earth's stand-in.

I tried first to build a pure "half-weight casting vote" rope puzzle with no wind; a search over the rope's states showed the upstairs weight can never grow by riding alone (every ride is an exact swap plus Air's half), so the wind and its two stand-ins are what let the party end up upstairs at all.
