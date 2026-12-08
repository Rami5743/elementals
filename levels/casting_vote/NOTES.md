# Casting Vote

**Introduces:** a rope where Air's half-weight is the casting vote, and a crate that has to be spent as ballast before it can be anybody's stand-in.

Four players, Fire + Water + Earth + Air, motor off. Solution 35.0 s, par 65 s.

The map: everyone starts in the bottom room; the doors are upstairs. A 2.0 wind (x15-16) lifts Fire, Water and Air (never Earth), but it blows only while **both** plates are held: the heavy plate at the right end of the bottom room (x27-28, Earth or the boulder) and the plate over Water's one-tile pool (x10, Water or a crate floating there). The pool is at the far end of a short dead end left of everything: pool x10, a dry tile x11, then the foot of the rope (x12). Earth's only way up is a one-tile rope: its near end waits upstairs two tiles down a well (x12) with the crate beside it on the wind's side (x13), its far end at the bottom (x19). On the rope Fire, Water and the crate pull 1, Earth 2, Air ½, and equal sides do not move. The boulder waits upstairs next to a shaft (x28) that drops straight onto Earth's plate.

## The intended solution

1. Water walks left over the rope's foot into her dead end and stands in her pool, on its plate; Earth stands on his heavy plate. The wind blows. Air rides it up and glides left across the crate and the rope's well to the floor beyond (x10-11); Fire rides it up and lands beside the crate (x14).
2. Water leaves the dead end (she does not need to hold the wind now) and waits right of the wind. Earth leaves his plate and steps onto the far end of the rope.
3. Fire pushes the crate left into the well onto the near end: 1 against Earth's 2, nothing moves. Fire jumps down onto the crate: 2 against 2, still nothing. **Air steps onto Fire's head: 2½ against 2.** The stack sinks six tiles and Earth rises.
4. Upstairs, Earth climbs out of the far well, takes his gem, walks to the boulder and pushes it down the shaft: it lands on his heavy plate. Downstairs, Air steps off the stack to the right, then Fire, and Fire pushes the crate left off the rope's foot, along the dry tile, and over the edge into Water's pool, where it floats on her plate.
5. Both plates are held by stand-ins: the wind blows for good. Fire, Air and Water ride it up; Fire fetches his gem on the left ledge; everyone walks to the doors (hopping the rope's two wells, the wind's mouth and the boulder shaft).

## Why each player is needed

- **Earth** is the only body that holds the heavy plate at the start, and the only one who can push the boulder that later replaces him. He is also the one who cannot fly, so he is what the whole rope is for.
- **Water** is the only one who can stand in her pool, so she is the only one who can hold the wind's other plate at the start; the crate is what later relieves her of it.
- **Fire** is the weight that, with the crate, exactly ties Earth (1 + 1 = 2), and the one who loads the crate and pushes it into the pool. Water cannot be that weight: she is holding the wind while the light ones go up.
- **Air** is the casting vote. Crate + Fire tie Earth; crate + Air (1½) or Fire + Air (1½) are too light; only crate + Fire + Air (2½) outweighs him. Air's half is the only weight on the board that breaks a tie.

## The insight

Earth weighs exactly what Fire and the crate weigh, so the rope stands still until Air, the lightest player, climbs on top: Air decides. And the crate, which looks like the counterweight that should stay upstairs, has to ride down, because downstairs it can be pushed off the rope's foot into Water's pool, and it is the only thing that can relieve Water. Spending it as ballast is the only way to deliver it as a stand-in. Earth relieves himself the same way, with the boulder, once he is up.

## Likely failures and how players recover

`node levels/casting_vote/recovery.mjs` plays each of these mistakes and then hands over to the level's own steps; all five still win.

- **Water steps off her plate while someone is riding the wind** (onto the dry tile beside her pool): the wind stops and the rider falls back to the floor. Step back on and go again. (Proven, recovery 1.)
- **Earth steps off his plate while someone is riding the wind:** the same. (Proven, recovery 2.)
- **Air jumps onto the crate before Fire** (crate + Air = 1½): nothing moves (the proof checks the rope stays put); Fire jumps onto Air's head and the stack sinks all the same, Air in the middle. (Proven, recovery 3.)
- **At the bottom, someone steps left off the stack and then pushes the crate right, toward the wind.** The dry tile x11 is what makes this possible, and it is harmless: the floor from the rope's foot to the wind and beyond is level, so the crate just stands on it, and Fire walks round it and pushes it back over the rope's foot into the pool. (Proven, recovery 4: Air does it, Fire undoes it.) Only by pushing it seven tiles right, past the wind, into the far end's empty well after the ride, could it be lost.
- **Fire jumps into the rope's well before Earth is on the far end:** Fire alone outweighs the empty far end and rides down. Earth and Water are still holding the wind, so Fire walks right off the rope's foot (away from the pool), flies up again, steps into the far end's well (now upstairs) and rides it back down, and flies up a third time: the rope is back where it started. (Proven, recovery 5.)
- **Fire pushes the crate into the well before Earth is on the far end:** the crate rides down alone and the far end comes up. Not a dead end: push the crate into Water's pool (it relieves her), then Fire, Water and Air (2½) are Earth's ballast instead: Earth boards the near end at the bottom, the three step onto the far end upstairs, and once Earth is up he drops the boulder so the wind blows for the three again. Slower, but it is the same casting vote (Fire + Water tie Earth; Air decides).
- **Only Fire and Air try to lift Earth** (1½), or **crate and Fire without Air** (2, a tie): the rope does not move. (Proven: shortcuts 1 and 2.)
- **Water is still in her dead end when the stack lands:** the crate on the rope's foot shuts her in. Once the riders are off, she jumps from the dry tile onto the crate (one tile up, with three tiles of headroom) and steps down to the right; then Fire pushes the crate in. Only time is lost (not scripted).

**The pool is in a dead end nobody walks toward.** Every route anybody needs runs right of the rope's foot: the wind, Earth's plate, the far end of the rope and every recovery above. Riders leave the stack to the right; even someone who steps left lands on the dry tile x11, not in the pool. The only way into the pool is to walk past the dry tile on purpose, to the end of a short dead end that leads nowhere, and only Water ever has a reason to go there. Whoever pushes the crate in follows it onto the dry tile and, if he keeps walking, onto the crate itself, which by then is floating in the pool and fills it. So nobody but Water ever stands beside an empty pool unless they go out of their way to.

Nothing upstairs can be lost: the crate there can only move one way (into the well: its right side is the wind's mouth, and nobody can stand on its left, over the well, to push it there). The boulder can only go down its own shaft onto Earth's plate.

## Shortcuts that were closed

- **Ballast without the crate, or without Air** — fails on weight alone (scripted: "Fire and Air lift Earth without the crate", "crate and Fire lift Earth without Air").
- **Earth rides Air up the wind** (a 2.0 draught carries Air with Earth on her head) — the wind needs Earth's own plate, so it is dead whenever Earth is anywhere else, until the boulder is down, and by then Earth is upstairs (scripted: "Earth crosses to the wind to ride up on Air").
- **Earth boosted up a shaft.** Earth jumps only 2.4 tiles, so the tallest stack he can climb is two partners; standing on Water on Fire, with Earth jumping about 15 ticks after the two of them, his feet rise 7.1 tiles, which was enough to get out of the 6-tile shafts this level first had. So the bottom room sits two rows lower: every way up (the wind's mouth, both rope wells, the boulder shaft) is 8 tiles from the bottom floor to the top floor (scripted, at the strongest timing found: "Earth is boosted up the wind hole off Water on Fire": his feet stop at row 11.9, under the top floor's row 11).
- **The crate dropped down the wind's mouth** — nobody can stand on the crate's left (the well) to push it right.
- **Riding beside the stack** — the rope is one tile wide and its top stop is two tiles down a well, so nobody stands next to the stack and nobody overhangs a floor edge on the way down.
- No doors: `check` prints no "?" notes. The audit counts no element barriers; the only element-specific places are Water's one-tile pool and Earth's heavy plate, both part of the machine.

Review checklist 12-16: 12, no gates at all. 13, a rider on a carrier reaches nothing new: every shelf is the top floor, which the wind and the rope already serve, and the boost is closed above. 14, both plates stand on rock (the heavy plate on the bottom floor; the light plate over the pool, which only Water or a floating crate can overlap). 15, about 35 s, all of it the two machines. 16, the wrong plans are real: two light players as ballast, crate and Fire without Air, keeping the crate upstairs.

## Kinship with the campaign

Nearest is **Counterpoise** (l53): it takes everyone to lift what only two of them can move, on a seesaw. Here the rope only ever compares two sides, the tie is the point, and the lightest player is the deciding weight; and the counterweight's real job is somewhere else entirely (as Water's stand-in). Hoistway (this repo, 4p) trades Earth and the boulder as each other's counterweight; here the boulder is never ballast, only Earth's stand-in.

I tried first to build a pure "half-weight casting vote" rope puzzle with no wind; a search over the rope's states showed the upstairs weight can never grow by riding alone (every ride is an exact swap plus Air's half), so the wind and its two stand-ins are what let the party end up upstairs at all.

The first version had Water's pool directly beside the rope's foot, on the way to the wind, so anyone stepping left off the stack before the crate was in it drowned. This version moves the wind to the other side of the rope, puts the pool at the end of a dead end with a dry tile in front of it, and has Fire push the crate in along that tile.
