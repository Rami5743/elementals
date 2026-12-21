# Standing Water

**Introduces:** the crate that relieves the keeper is borrowed from the keeper's own front door, so the move that frees her locks her out of home, and her partner has to sit in for it at the end.

Fire + Water, motor off (nothing is timed: every gate and the bridge are held by bodies or the crate, and no jump is wider than one tile). Solution 24.6 s, par 50 s.

## The intended solution

The **bridge** over the shaft between the start bank and the middle bank is a lift. It stands at the level of the banks only while something presses the **plate over the water** in the channel under the start bank, and it sinks back to the bottom of the shaft as soon as nothing does. The same plate opens the **gate** in the one-tile tunnel that leads from the middle bank into the far hall. The **crate** floats in a two-tile canal of lava in the far hall, on a **seat** (a plate over the lava) that holds **Water's home door** open in the loft above the tunnel.

1. Water stops over the drop at the left end of the start bank and falls into her channel. Water is a floor to her, so she stands on the plate: the bridge rises and the gate opens.
2. Fire walks over the bridge, through the tunnel and gate into the far hall, hops over the floating crate into the lava behind it and pushes it out of the canal. Taking it off the seat shuts Water's home.
3. Fire pushes the crate all the way back: through the gate (still open, because Water is still in the water), over the bridge (still up, for the same reason), along the start bank and off its left end, down the drop into the channel beside Water. It floats and holds the plate.
4. Water climbs out (onto the ledge, up through the grating). The crate holds the bridge and the gate now.
5. Fire walks on ahead into the far hall and wades out to the seat in the lava where the crate used to float: Water's home door opens. Water crosses the bridge, goes through the gate, jumps up into the loft and walks home. Fire jumps up to his gem over the belt and goes to his door by the tunnel mouth.

Gems: Water's hangs high over the start bank (one jump once she is out of the water); Fire's hangs over the return belt beyond the canal (one jump from the seat at the end).

## Why each player is needed

- **Water** is the only body that can stand in water, so she is the only player who can ever hold the bridge and the gate. That is exactly why she can never use them herself until something else holds them.
- **Fire** is the only player who can wade lava: the crate floats in his canal and moves only for someone standing in the lava behind it (Water pushing it from the bank would walk in after it), and the seat that opens Water's home is in that lava. Without him the crate never comes back, and her home never opens again once it is gone.
- Each door is on the far side of something only the other can provide, so `check`'s co-op tests confirm the level cannot be finished while either waits at home.

## The insight

The crate already has a job when you find it: it is holding Water's home door open. The only way to free Water from her post is to take it away from there, which locks her out of the home she is about to walk to, and the only other body the seat accepts is Fire. So the crate and Fire trade places as Water's two keys: the crate takes over her bridge, Fire takes over her door. The second half of the insight is the direction: the crate is fetched from the far end of the level and has to go all the way back to the start, over the bridge Water is holding up, because her water is under the start.

## The order, and why it is forced

Fire can cross only while Water is in the water (the bridge is down otherwise). The crate is behind the gate she holds, so it can only be fetched while she stays put. It can come back over the bridge only while she still stays put. Only once it floats beside her can she climb out. And her home is shut from the moment the crate leaves the seat until Fire sits there himself. Every step depends on the one before it, and the map does not show the order: the obvious reading is "carry the crate to the bridge".

## Likely failures and how players recover

- **Letting the bridge down so the crate rides to the water** (the plausible wrong plan, and what the lift-and-seat level Sent Up teaches). Fire pushes the crate onto the bridge and Water climbs out so that it sinks. It goes down to the bottom of the shaft, where there is no water: the channel is behind the shaft's wall. Recovery: Water drops back into her water, the bridge rises with the crate (and Fire, if he rode it), and Fire pushes it on along the start bank into the drop. Costs about ten seconds.
- **Water climbs out as soon as Fire is across.** The bridge sinks and the gate shuts with Fire in the far hall. Recovery: she drops back into the water and everything opens again.
- **Fire pushes the crate the wrong way in the canal.** It slides onto the belt beyond, which carries it back to the canal. He hops round it again.
- **Water waits right under the drop and the crate lands on her head.** She walks under the one-tile roof in the middle of the channel, which scrapes it off into the water.
- **Fire walks off the start bank while the bridge is down.** He lands on the bridge at the bottom of the shaft and climbs out onto the ledge and up through the grating.
- **Fire leaves the seat before Water is through her door.** It shuts; he sits down again.

Nothing can be lost: the crate cannot be cornered (the start bank ends in the drop into the channel, the far hall ends in a belt that brings it back, and in water it floats on the plate wherever it is), nobody can fall anywhere they cannot climb out of, and every door reopens when its key is held again. `recovery.mjs` plays each of these.

## Shortcuts that were closed

All four are scripted in `shortcuts` and fail for the reason given.

- **Fire holds the gate up on his head** (the ? note on the gate): Fire stands under the gate while Water climbs out, so it closes onto him. It skips nothing: without someone in the water the bridge is down, and Water cannot cross the shaft to reach the gate at all. She ends at the bottom of the shaft.
- **Jumping the shaft**: it is four tiles wide; a running jump from the start bank lands on the lowered bridge at the bottom.
- **The crate rides the lowered bridge down and goes into the water from the shaft**: the shaft's floor is walled off from the channel, so the crate has nowhere to go.
- **Fire props the sinking bridge on his head** (he drops through the grating to the ledge and onto the shaft floor under the risen bridge): it comes to rest on him 2.6 tiles below the banks, and Water can indeed jump from it up to the middle bank, but the gate is shut and she gets no further. The plate is the only key to the gate, and only the crate can hold it once she is out.

Other checks: the start bank's drop is one tile wide, so walking players pass over it (a drop needs a stop on it); the shaft's only climb-out leads to the start bank, never the middle one; the shaft floor under the bridge's lowest stop is walled off from the water, so a floating crate can never get under the bridge and jam it.

## Length

24.6 s. The further phase I designed for was a seal: wire the gate to the plate inverted, so that the crate landing in the water shuts the far hall. Then Fire would have to go back into the hall before the crate arrives, and Water would have to deliver her own relief. I dropped it because the crate can never leave the water once it is in, so a delivery made in the wrong order would shut Fire out of the seat for good, and that is a soft-lock. Putting Fire's door back at the start instead only adds a walk over the held bridge, which is padding.

## Hard requirements (difficulty.md)

1. Steps that depend on each other: drop in, cross, fetch (shuts the home), push back through the gate, over the bridge, into the drop, climb out, cross, sit, go home. Map states: bridge down and empty; bridge up with Water as the key; the crate as the key and Water free; the seat held by Fire.
2. Two interacting mechanisms: the plate in the water (bridge and gate) and the seat in the lava (home door), with one crate that both want.
3. Interlock: taking the crate off the seat shuts Water's home. Leaving the water strands Fire behind the gate.
4. Counter-intuitive steps: the crate goes back to the start, away from where everyone is going; the bridge must not be let down; you have to undo the open door you were given.
5. One resource, several claims: the crate, wanted on the seat and in the water.
6. Wrong plans: let the bridge down to deliver the crate (no water down there); Water leaves early (Fire shut in).
7. The order is not on the map: the channel is out of sight under the start, and the crate is found holding a door open.
8. One sentence: "Water holds up the bridge and can't cross it, so Fire takes the crate off her front door, carries it back to the start for her, and sits on her door himself."

## Kinship with the campaign

Nearest in the campaign are **Box Relay** and **Foundry** (a crate floated onto a pool's plate) and **Jack** (a bridge that sinks when you let go). Here the plate is in one player's own liquid, so only she or a float can hold it, and the bridge she holds is the one she cannot cross. The crate is not lying around: it is already holding her door, and taking it is the price of her freedom.

Nearest in this repository is **Sent Up** (a lift wired to a seat over a liquid pocket, with a floating crate as the stand-in). Its central move, the keeper getting up so that the lift carries the relief to him, is the *wrong* plan here: the bridge never has to move, and letting it down sends the crate to a shaft with no water. Standing Water is solved by carrying the stand-in backwards past the keeper's own post to the start, and by the borrowed-door swap at the end.
