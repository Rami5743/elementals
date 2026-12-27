# Lock Keeper

**Introduces:** at two players, a lift that comes down onto the one holding the partner's trapdoor open, so the keeper has to let the trapdoor shut before the lift will take them; then the same lock again with the roles turned round.

Earth + Water, `mind`. Solution 20.4 s, par 45 s (twice the solution, rounded up to 5 s).

## The intended solution

1. Earth stands on the heavy plate in the hall. It opens hatch 1 in the hall floor, and Water, standing on the hatch, drops into garden 1 below.
2. Water throws lever 1. Lift 1 comes down its shaft onto the plate, which is where Earth is standing, and stops on his head: a lift never crushes.
3. Earth steps off the plate. Hatch 1 shuts over Water (she is already through), and the lift lands where he stood. He hops aboard.
4. Water throws lever 1 back and the lift carries Earth to the top floor. He takes his gem at the west end and drops down the chute into the pool room.
5. Water walks east out of garden 1 into the pool room and stands in her own pool, one tile of water. The light plate over it opens hatch 2, and Earth, waiting on that hatch, drops into garden 2.
6. Earth throws lever 2. Lift 2 comes down onto the pool, which is where Water is standing, and stops on her head.
7. Water steps out of the pool. Hatch 2 shuts over Earth, lift 2 lands over the pool, she hops aboard, and Earth throws lever 2 back to send her up to her door on the top floor. Earth walks to his door in garden 2.

## Why each player is needed

- **Earth** is the only one heavy enough to hold plate 1, and the only one who can be carried by lift 1: Water never gets a ride on it, because its lever is down in garden 1 and nobody else is left in the hall to throw it.
- **Water** is the only one who can stand on plate 2, because it hangs over her own pool and the water kills Earth. She is also the only one who can throw lever 1, because only someone below hatch 1 can.
- Each lever lies under a hatch that only the other player can open, so neither lift can be worked by its rider.

## The insight

The plate that holds the hatch open lies exactly where the lift lands. While the keeper stands on it, the lift stops on their head and can't land. The keeper can only ride once they have let go, which shuts the hatch, so the partner has to be down it already. It is the same rule twice, from both sides. In round 1, Earth learns that he must give up the plate before his ride can come. In round 2, Water holds the plate, Earth is the one who drops through, and the lever is in his hands.

## Likely failures and how players recover

- **Earth waits on the plate for the lift to arrive.** It stops on his head and stays there. He steps off and it lands. (Shortcut script 2 proves it never lands on him.)
- **Water throws lever 1 back while the lift rests on Earth, or while he rides it up.** It goes back up empty, or brings him back down. She throws it again. (recovery.mjs, traps 1 and 2.)
- **Water lets go of plate 2 before the hatch has opened under Earth.** It shuts again; she steps back on. (Trap 3.)
- **Earth sends lift 2 back up before Water is aboard.** It goes up empty and he calls it again; if she is back on the plate, it stops on her head again. (Trap 4.)
- Nothing is spent. Every lever can be thrown again and every lift comes back. The only one-way moves are the two drops through the hatches and the chute, and all three are on the solution's own path, so no mistake costs more than time. There is no liquid or sludge anywhere a player can step by mistake: the only water is Water's own pool, walled off from Earth's side, and no jump wider than one tile anywhere. `node levels/lock_keeper/recovery.mjs` plays the four mistakes and wins after each.

## Shortcuts that were closed

- **Holding a gate on your head** (the kit's `?` note): the gates are hatches lying in the floor, so nobody can stand under one and prop it. The first draft had upright doors. Propping door 2 let Water follow Earth into garden 2, where she could never climb out (a soft-lock). Sludge under it fixed that but made Earth's late hop under a three-tile roof a death that restarts the level, so both doors became hatches.
- **Following the partner down the hatch:** a hatch shuts at 4 px a tick (16 ticks), and Earth needs about 60 ticks to run from plate 1 to hatch 1. Shortcut script 1 tries it.
- **Earth holds plate 1 and rides at once:** the lift never lands while he stands there. Shortcut script 2.
- **Hatch 2 without Water:** nothing else can stand on plate 2. It hangs over her pool, and a rock wall closes the pool's east side, so Earth's half of the pool room (the chute, the hatch) never touches the water. That wall is also why Earth can't drown there by walking the wrong way. Shortcut script 3.
- **Other ways up:** the hall and the pool room are roofed in rock, and each lift shaft and the chute is one tile wide. Earth jumping from Water's head under the open shaft of lift 1 gets nowhere near the top floor. Garden 1 lies three tiles below the hall and garden 2 three below the pool room, more than either of them jumps, so nobody climbs back out.
- **Riding beside the other:** both lifts are one tile wide.

## Kinship with the campaign

Nearest are **First Steps** (one holds the door, the other opens the way) and **Lend a Hand** (an elevator for whoever stayed below). In both of those, holding a door costs nothing. Here, holding the hatch is what keeps the keeper's own lift away, so the keeper must give up the post before being carried. Also near is **Portcullis** (plates far from their gates, somebody keeps the gate from shutting). Here the plate is not far from anything: it is the lift's own landing, one tile of floor with two claims on it. The idea key is `scale-under-the-landing`, used by `under_the_ice` at a different player count. No 2-player level has it. The core-tag warnings from `novelty.mjs` only share the words "each", "other", "lift" and "door" with their cores: Crossed Lids, Doldrums, Shoulder Keys and Ember Kite are about keys over liquids and held doors, and Split Shaft is about a door cutting a lift's shaft. None has a lift that refuses to land while its rider holds the plate under it.

## Length

The level runs 20.4 s, under the 30 s mark. Round 2 is the phase beyond the bare core, designed in from the start. I tried one more phase, a third landing that would bring Water back down to her door in the hall by lift 1. It needed lever 1 thrown from garden 1 after Earth had dropped into garden 2, and nobody can reach that by then. Making it reachable meant a second lever 1 on the top floor, and the phase became one more ride with no decision in it, so it was cut. Before this design I tried to build on a rope where the makeweight has to ride up first, with Water climbing a private stair to ride down as weight. An exhaustive search of that rope showed that no ballast leaves it free of dead states (the crate riding down in the heavy cage can never come back), so it was dropped rather than shipped with a soft-lock.

## Review checklist

1. The action is not a campaign level's action: see Kinship. Nothing in the campaign has a lift that waits on its rider's own plate.
2. There is no element barrier at all.
3. The order is forced, and the three shortcut scripts are the "can somebody stand in / ride along" checks.
4. The rule is shown, not hidden: the lift visibly stops on the keeper's head, and a sign in the hall says so.
5. It is not a quirk plus a walk. Each round is one decision (who drops, who holds, when to let go).
6. The roles are element-bound: Earth for the heavy plate, Water for the plate in her pool. Swapping them breaks both rounds.
7. It is not bookkeeping: two plates, two hatches, two levers, each visibly next to what it works.
8. There is no padding: the time is the two lift rides and one chute.
9. The ending can be retried (trap 4).
10. Each player has a gem.
11. "Lock Keeper" is not a campaign name.
12. No gate can be held with a head (hatches).
13. Neither lift carries a rider beside its passenger.
14. Both plates are hung in open air over rock or water, not on a one-way ledge.
15. It is short and concrete.
16. There are wrong plans to form first: waiting on the plate for the lift, and letting go too soon.
