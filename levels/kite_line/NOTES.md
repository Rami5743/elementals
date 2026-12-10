# Kite Line — design notes

**Introduces:** a gate held by Air hanging at the top of a breeze, so the gate really belongs to whoever keeps the breeze blowing, and the keepers (Earth on the scale, Fire in her lava, the stone) must relieve each other without the wind ever stopping.

Group: Fire + Earth + Air. Motor challenge: off.

## The machine

- **The gate** (x=16) stands in a tunnel one tile high between the two halls. It is wired to one thing only: the **kite**, a plate hung at the very top of the breeze shaft (x=7).
- **The breeze** (strength 0.9) lifts nobody but Air. Measured: Air rides up in about 140 ticks and stays pinned under the roof with her feet in the kite's strip for as long as the breeze blows, hands-free. When the breeze stops she drops to the floor and the gate shuts.
- The breeze blows while either of two plates is held: the **scale** (x=4, heavy: Earth or the stone) or the **lava key** (x=1–2, a plate over Fire's lava, so Fire stands on it, or the stone floating there).
- **The outer door** (x=32) in front of Fire's and Earth's exits is wired to the scale *inverted*: it is open only while nothing heavy stands on the scale. A sign beside it says so.
- An ice wall (x=22) closes the far hall, where the stone lies. That is the level's one element barrier.

## The intended solution

1. Earth steps onto the scale. The breeze blows and Air rides up to the kite. The gate opens.
2. Fire goes through the gate and melts the ice. (Her gem is under the roof on the way.)
3. **Fire goes back** through the gate to her lava and stands on the lava key. Now the wind has two keepers.
4. Earth steps off the scale (the wind holds: Fire keeps it), goes through the gate, hops over the stone (his gem is on the way) and pushes it back through the tunnel onto the scale.
5. The stone keeps the wind. Fire hops out of her lava over the stone and Earth.
6. **Earth pushes the stone on, off the scale and into Fire's lava**, where it floats on the lava key. The wind still blows, and now the scale is empty, so the outer door opens.
7. Fire, then Earth, go through the gate and on through the outer door to their exits. Air steps off the kite into her nook beside it, where her exit is. (Her gem is on a ledge halfway up the shaft, taken on the first ride.)

The recorded solution takes 33.7 s; par is 70 s (twice the solution, rounded up).

## Why each player is needed

- **Air** is the only one the breeze lifts, so she is the only one who can hold the kite, and the gate opens for nobody else. She cannot hold it without a keeper below.
- **Fire** is the only one who can stand in the lava, so she is the only keeper who is not heavy. She is also the only one who can melt the ice in front of the stone.
- **Earth** is the only one heavy enough for the scale and the only one who can push the stone.
- The wind needs a keeper all the time someone is on the far side. Each keeper also has a job elsewhere, so they have to swap.

## The insight

The gate is not held by Air. It is held by whoever keeps the wind under her, and nobody who keeps the wind can cross. So the keepers must take turns, and Fire, already across, has to go back. The second half is that the stone, brought as the obvious heavy weight for the scale, must not stay there: the door to the exits wants an empty scale. The stone ends up as Fire's stand-in, floating on the plate only she could stand on.

## Likely failures and how players recover

Each is played to a win in `recovery.mjs` (`node levels/kite_line/recovery.mjs`):

1. **Fire keeps the wind first** (the lava key looks like her job), and Earth goes through for the stone, only to find the ice. Earth walks back to the scale and Fire goes to melt it (won at 43.0 s).
2. **Earth steps off the scale before Fire is back in her lava.** The wind stops, Air drops, and the gate shuts with Fire on the far side. Earth steps back on, Air rides up again, and the gate reopens (won at 36.3 s).
3. **The stone is left on the scale** (it keeps the wind, after all). Both cross and find the outer door shut. The stone still keeps the wind, so Earth walks back through the gate and pushes it on into the lava (won at 44.6 s).

Nothing in the level can be lost. The ice is the only thing that goes for good, and it is not needed again. The stone can always be pushed again until it floats in the lava, and from then on it keeps the wind for ever. The lava is at the far end of the start hall, one rock tile beyond the scale, so an Earth who overshoots the scale by a step is still on rock. Nobody's route crosses the lava. No jump in the level is wider than hopping a stone, and a missed hop costs nothing.

## Shortcuts that were closed

Each is scripted in `shortcuts` in `solution.mjs` and fails in `check`:

- **Nobody fetches the stone.** Earth keeps the wind, Fire melts the ice and comes back to keep it, Earth goes home, and Fire runs for the gate. The wind dies the moment she steps out of the lava, Air drops, and the gate is shut long before she reaches it (stopped at x=15.66).
- **Fire holds the gate on her head** (check's `?` note on `gate`). Fire stands in the gateway as Earth leaves the scale. The gate rests on her head, but it stands in a tunnel one tile high, so nobody can pass her: Earth is stuck behind her at x=15.63. A holder only ever lets *themself* through.
- **The stone stays on the scale.** Everybody crosses, and the outer door stays shut (Fire stopped at x=31.66).

**check's `?` note on `outer`.** A body under it as it shuts would skip pushing the stone into the lava. But it shuts only when the scale is pressed, and the scale is only ever pressed by Earth (who is then on the near side) or by the stone, which Earth pushes from the near side. A player is on the far side at that moment only if the gate is open, so the wind must be kept by Fire in her lava (near side) or by the scale (already pressed). Air is in the shaft. So nobody can be under the outer door as it shuts, and holding it skips nothing.

Also checked:

- **Holding the kite without the wind.** Air's nook (floor at row 6) keeps her body clear of the kite's strip. Her ledge halfway up is four tiles below it. A jump from either touches it only for a moment.
- **Reaching the kite another way.** It hangs twelve tiles above the hall floor in a shaft one tile wide. Stacks reach about four.
- **The plates.** The scale stands on rock. The lava key hangs over lava and the kite hangs under the shaft's roof, deliberately (that is the point of each). Nothing can press either from below.
- **Earth at the lava's edge** can just press the lava key from the rock beside it, with a 4 px overhang. That makes him a keeper there instead of on the scale, which changes nothing: a keeper still cannot cross.

## Novelty

`node tools/novelty.mjs kite_line`: **PASS (invented)**, with two new keys in `tools/ideas.mjs`: `kite-holds-the-gate-while-the-wind-is-kept` (the spine) and `stone-floats-on-the-fires-key` (the twist). `twist-backwards` covers Fire going back, and `twist-undo` the stone leaving the scale. The nearest 3-player levels are Sieve, Return Fare and Draught Dispatcher. None of them holds a gate with a hovering player, and none needs keepers of a draught to relieve each other.

## Kinship with the campaign

- **Portcullis** (`l56_portcullis`): "somebody has to keep the gate from shutting." There, a player holds a plate for a gate. Here nobody can hold the gate at all. Air holds it only while somebody else holds the wind, so the holding is two links long, and it is the lower link that has to be handed over.
- **Hoist** (`l72_hoist`): a boulder holds the plate that drives a gale. Here the stone is a keeper too, but it has to be moved on, off the scale and into the lava, because the scale is also the inverted key of the exit door.
- **Updraft** (`l09_updraft`): the fan carries Air where nobody else can go. Here it carries her nowhere useful to herself: her place at the top is the key.
