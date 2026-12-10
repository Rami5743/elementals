# Kite Line — design notes

**Introduces:** a gate held by Air hanging at the top of a breeze, so the gate really belongs to whoever keeps the breeze blowing. The keepers (Earth on the scale, Fire in her lava, the stone) must relieve each other without the wind ever stopping. A second kite on a wind only the scale drives takes Air over the roof at the end.

Group: Fire + Earth + Air. Motor challenge: off.

## The machine

- **Two breeze shafts**, both strength 0.9, which lifts nobody but Air. Each has a plate, a **kite**, hung at its very top. Measured: Air rides up in about 140 ticks and stays pinned under the roof with her feet in the kite's strip, hands-free, for as long as her breeze blows. She drops the moment it stops.
- **The near kite** (x=7) holds **the gate** (x=16), which stands in a tunnel one tile high between the halls. The near breeze blows while the **scale** (x=4, heavy: Earth or the stone) or the **lava key** (x=1–2, a plate over Fire's lava) is held.
- **The far kite** (x=25) holds **the outer door** (x=32) in front of Fire's and Earth's exits. The far breeze blows from **the scale alone**. A sign beside it says so.
- **A corridor along the roof** (rows 4–5) joins the tops of the two shafts. It is Air's road between the kites, and her exit is in it. A wooden ledge across the top of the far shaft, level with the corridor floor, catches her if she walks out over that shaft while it is still. The breeze lifts her up through the ledge.
- **A rock lip** (x=3) between the scale and the lava keeps the stone out of the lava. It also means an Earth who overshoots the scale meets rock, not lava.
- An ice wall (x=22) closes the far hall, where the stone lies. That is the level's one element barrier.

## The intended solution

1. Earth steps onto the scale. Both breezes blow. Air rides up the near shaft, taking her gem from a ledge halfway up, and hangs at the near kite. The gate opens.
2. Fire goes through and melts the ice. Her gem is under the roof on the way.
3. **Fire goes back** through the gate and stands in her lava on the lava key. The near wind now has two keepers.
4. Earth steps off the scale. Fire keeps the near wind, so the gate stays open. Earth goes through, hops the stone (his gem is on the way) and pushes it back through the tunnel onto the scale.
5. The stone now keeps both winds. Earth goes through the gate, and Fire hops out of her lava over the lip and the stone and follows. Both walk to the outer door, which is shut.
6. **Air gives up the near kite for good.** The gate shuts behind the party. She walks along the roof to the far shaft and hangs at the far kite, which opens the outer door.
7. Fire and Earth go through to their exits. Air steps off the far kite into her exit beside it.

The recorded solution takes 32.8 s; par is 70 s (twice the solution, rounded up).

## Why each player is needed

- **Air** is the only one the breezes lift, so she alone can hold either kite. She is also the only one who can walk the roof between them. She has two jobs, the near gate and then the far door, and can never do both at once.
- **Fire** is the only light keeper: she alone can stand in the lava. She is also the only one who can melt the ice in front of the stone.
- **Earth** is the only one heavy enough for the scale and the only one who can push the stone.
- The near wind needs a keeper all the time someone is on the far side. The far wind needs one on the scale at the very end, when Fire and Earth are both away at the outer door. Only the stone can be that keeper.

## The insight

The gates are not held by Air. They are held by whoever keeps the wind under her, and nobody who keeps the wind can cross. So the keepers take turns, and Fire, already across, has to go back.

The second half: the far wind answers only to the scale, and at the end both people who could stand on it are on the wrong side. So the stone has to be on the scale. Air, who has held the near gate all along, has to let it shut behind everyone and walk over the roof to hold the other.

## Likely failures and how players recover

Each is played to a win in `recovery.mjs` (`node levels/kite_line/recovery.mjs`):

1. **Fire keeps the wind first.** The lava key looks like her job, and Earth goes through for the stone, only to find the ice. Earth walks back to the scale and Fire goes to melt it (won at 42.8 s).
2. **Earth steps off the scale before Fire is back in her lava.** The wind stops, Air drops, and the gate shuts with Fire on the far side. Earth steps back on, Air rides up again, and the gate reopens (won at 35.3 s).
3. **Air wanders over the roof while Earth is fetching the stone.** The far breeze is still, so the ledge catches her instead of dropping her into the far hall. The gate has shut with Earth on the far side. She walks back over the roof into the near breeze, which Fire keeps from her lava, and the gate opens again (won at 36.6 s).

Nothing in the level can be lost. The ice is the only thing that goes for good, and it is not needed again. The stone can always be pushed again, and the lip keeps it out of the lava. Air can always get back to the near kite along the roof, and the ledge means she never falls into the far hall. Whenever Fire and Earth are both across, the stone is on the scale, so both winds blow. No jump is wider than hopping a stone, and a missed hop costs nothing.

## Shortcuts that were closed

Each is scripted in `shortcuts` in `solution.mjs` and fails in `check`:

- **Nobody fetches the stone.** Earth keeps the wind, Fire melts the ice and comes back to keep it, Earth goes on, and Fire runs for the gate. The wind dies the moment she steps out of the lava (stopped at x=15.66).
- **Fire holds the gate on her head** (check's `?` note on `gate`). The gate rests on her, but in a tunnel one tile high nobody can pass her (Earth stuck at x=15.63). A holder only ever lets *themself* through.
- **Earth keeps the far wind from the scale instead of the stone.** Fire goes on alone, Air opens the outer door and Fire walks home, then Air returns to the near kite. Earth cannot leave the scale without the wind dying behind him (stuck at x=15.59).
- **Fire holds the outer door on her head** (check's `?` note on `outer`). Early on, with Earth keeping both winds, Air opens the outer door, Fire stands in the doorway and Air goes back to the near kite. The door rests on Fire, but Earth still cannot leave the scale without losing the gate (stuck at x=15.59). The door can only be opened while something keeps the scale, and the only keeper that frees both people is the stone. So holding the door skips nothing.
- **The stone straight into Fire's lava** (the skip an earlier draft had) is physically impossible: the rock lip stops the stone on the scale.

Also checked:

- **Holding a kite without the wind.** The corridor floor (row 6) keeps Air's body clear of both kites' strips, and so does the ledge across the far shaft at the same height. Her gem ledge is four tiles below the near kite. A jump from any of them touches a kite only for a moment.
- **Reaching a kite or the roof another way.** Both are twelve tiles above the hall floor, in shafts one tile wide. Stacks reach about four.
- **The plates.** The scale stands on rock. The lava key hangs over lava and the kites hang under the roof, deliberately (that is the point of each). Nothing can press any of them from below.

## Novelty

`node tools/novelty.mjs kite_line`: **PASS (invented)**, with two new keys in `tools/ideas.mjs`:
- `kite-holds-the-gate-while-the-wind-is-kept` (the spine);
- `second-kite-blows-only-from-the-scale` (the twist).

`twist-backwards` covers Fire going back. `twist-stranding` covers Air shutting the near gate behind everyone for good.

The nearest 3-player levels are Sieve, Return Fare and Draught Dispatcher. None of them holds a gate with a hovering player, and none needs the keepers of a draught to relieve each other.

## Kinship with the campaign

- **Portcullis** (`l56_portcullis`): "somebody has to keep the gate from shutting." There, a player holds a plate for a gate. Here nobody can hold a gate at all. Air holds it only while somebody else holds the wind, so the holding is two links long, and it is the lower link that has to be handed over.
- **Hoist** (`l72_hoist`): a boulder holds the plate that drives a gale. Here the stone is the last of three keepers, and it is wanted on the scale precisely because the far wind ignores Fire's key.
- **Updraft** (`l09_updraft`): the fan carries Air where nobody else can go. Here her place at the top is itself the key, and the roof between two such places is her road.
