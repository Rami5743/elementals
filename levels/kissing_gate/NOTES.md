# Kissing Gate

**Introduces:** a kissing gate: a one-body cell between two doors, floored by a heavy plate, the far door wired to the plate and the near door wired to it inverted. The way on opens only while something heavy is inside, and while it is inside the way in is shut. So nobody can hold it for anyone, a partner gets through only riding on Earth's head, and nothing ever comes back through it.

Elements: Fire + Water + Earth. Motor challenge: off (nothing timed, no jump wider than a hop, every state recoverable).

## The intended solution

The map: the start hall on the left, the gate in the middle of its right wall, the far hall up a ramp on the other side with Fire's and Water's doors. Earth's door is at the far left of the start hall. Below everything runs the moat tunnel. Its only way in from the far hall is a grating at x=34 over a seven-tile drop, so it runs one way, home. It has a five-tile pool in the middle (no one but Water crosses it unless it is frozen) and an ice wall east of the pool. There is a freeze pad at each end of the moat: one in the start hall's west corner and one in the far hall.

1. Water wades into the moat for her gem and comes back to the west pad. The pool freezes.
2. Fire walks down the ramp into the tunnel, over the ice, and melts the ice wall at x=28. That is the only road home for anyone who has gone through the gate. Fire comes back.
3. Fire climbs onto Earth's head. Earth walks into the gate: the plate shuts the door behind them and opens the one in front. They climb the ramp into the far hall. Under the roof niche at x=30, Fire jumps from Earth's head for its gem, then goes to its door.
4. Earth takes its gem, steps on the grating, drops into the moat and walks home west over the ice Water is still holding.
5. Water leaves the pad and climbs onto Earth's head. Earth carries her through the gate the same way.
6. Water stands on the far pad and the pool freezes again. Earth drops into the moat once more and walks all the way home to its own door in the west corner. Water walks to her door.

Either partner can ride first. If Water goes first she holds the far pad the whole time: Fire crosses her ice from the start side to melt the wall, then Earth comes home and fetches Fire. The scripted order uses both pads.

## Why each player is needed

- **Earth** is the only body heavy enough to open the gate, so every crossing is Earth's. It is also the one player whose door is back at the start, so it has to go home through the moat after every delivery.
- **Water** is the only one who can freeze the moat, and the moat is Earth's only way home. Without her, Earth crosses once and is stranded on the far side (`check`: the level can't be finished while Water waits at her door).
- **Fire** is the only one who can melt the ice wall across the tunnel. Until it is gone, the moat leads nowhere and Earth can never come home (`check`: the level can't be finished while Fire waits at its door).

## The insight

Standing in the gate never holds it open for anyone. Whoever is in it is already on the way out, and the door behind has closed. What the gate does let through is anything Earth carries, so the partners go through on Earth's head, one per trip. The twist: Earth's own door is back where everyone started. Delivering a partner strands Earth on the wrong side, so every delivery has to be paid back by a walk home through the moat. That walk needs both partners: Water's ice, and Fire's melted wall, which Fire has to deal with before its own ride.

## Gems, and how they interlock

- **Fire's gem** is in a one-tile niche in the far hall's roof. Fire's own jump stops a tile short (head at 204 px against the gem's 186 px box). Only a jump from Earth's head reaches it, so it is taken at the end of Fire's ride, before getting down.
- **Water's gem** hangs over the middle of the moat pool, where only Water can wade. The moat only ever flows home, so once Water has been carried through the gate the gem would cost her the whole trip again. It has to be taken before her ride.
- **Earth's gem** floats in the far hall, a jump above the floor. Earth only stands there in the moments after a delivery, so it is taken then, before the drop home.

## Likely failures and how players recover

- **Earth walks into the gate first to "hold the door".** The door behind shuts at once and Earth comes out on the far side alone. Recovery: Water holds a pad (the west one) and Earth walks home through the moat, if Fire has melted the wall. If not, Fire goes into the tunnel over Water's ice and melts it first. It costs one trip.
- **A partner tries to follow Earth closely.** The near door comes down on them, or they end up alone in the cell after Earth leaves; the near door opens again as soon as the plate is empty, so they just walk back out.
- **Earth comes home with nobody holding the ice.** Earth cannot cross the pool and waits at its edge in the tunnel. Someone stands on a pad and Earth walks on.
- **Water rides first and nobody is left at the west pad.** That is fine: the far pad does the same job.
- **Somebody falls into the moat from the far hall.** The moat leads home, so it only costs the trip.

No state is a dead end: both pads can always be reached, the wall only has to be melted once, and the gate always accepts Earth from the start side.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **Fire walks through the gate alone.** The plate is heavy, so the far door never opens ("fire could not reach x=27").
- **Earth holds the gate and Water follows close behind.** The near door is wired inverted to the same plate. It shuts on Water the moment Earth steps on, and Water ends up alone in the cell behind Earth with the far door shut ("water could not reach x=30").
- **Fire crosses the frozen moat and climbs out up the drop shaft.** The shaft is seven tiles, one wide ("fire could not reach x=38").

Also closed by the geometry:

- Two partners stacked on Earth would be three bodies, 90 px, in a 64 px cell.
- The pool is five tiles wide in a two-tile tunnel, beyond anyone's jump.
- Both gate doors have solid rock above them to the top of the map.

`check` warns that Earth "can jump over door kout from the left". That is its door test walking Earth into the cell, which presses the plate one tile from the door and opens it. Earth going through is the point of the gate, not a way over it.

## Kinship with the campaign

The nearest campaign level is **Two High** (`l63_two_high`), where Air brings the crate through on its head and one player is too short to hold the gate. There, the gate is held by a player and the head carries cargo past a height limit. Here, nobody can hold the gate at all: it opens only for the body already inside it, and that body is the one going through. A head is the only way a second player gets in. **Ferry** (`l67_ferry`) also has one carrier taking one player through at a time. But its carrier is a boulder, and its cost is a bridge for the others. Here the carrier is a player whose own door is behind it, so the cost is the carrier's walk home after every trip.

Ideas: `kissing-gate-passes-only-what-earth-carries` (new, coined here), `head-stack`, `freeze-bridge`, `one-way-drop`.
