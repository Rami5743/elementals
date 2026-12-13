# Dead Even

**Introduces:** a cage you can only board while somebody else is already holding it down. The only door to the foot of Earth's rope cage opens while someone stands on the lowered cage and Air turns the turbine upstairs, so the light pair have to ride the cage down together and then split. Water, who weighs exactly what the crate does, stays aboard as the tie, and Air climbs back up the wind for the key.

Water + Earth + Air. Motor challenge off: no jump wider than a one-tile hole, nothing timed, every machine waits as long as anybody holds it, and nothing in the level can kill.

## The machine

- **The rope.** Cage Q (two wide) and cage P (one wide) hang on one rope with 13 tiles of travel, from the hall at the top to the two rooms at the bottom. On a rope Earth pulls 2, Water 1, the crate 1 and Air ½. The heavier side goes down; **equal sides stay where they are**. A sign in the hall gives the weights.
- **The crate** rides cage P and can never leave it: at both of P's stops it sits four pixels down in a one-tile well, so nobody can push it out. Cage P therefore always weighs at least 1.
- **Two gales** (2.0) lift Water and Air and never Earth. Gale A rises from the start room into the hall. Gale B rises from cage Q's foot into a one-tile loft that runs back over the cage and drops into the hall. Each gale is entered through a doorway one tile high, so nobody gets in with a rider on their head.
- **The cage door** between the start room and cage Q's foot wants two keys at once: a plate just above Q's bottom stop, pressed by whoever stands on the lowered cage, and the turbine in the hall, which turns only for Air. A second sign says so.

## The intended solution

1. Water and Air ride gale A up into the hall and step onto cage Q: 1½ against the crate's 1, so Q sinks to the foot and the crate rises.
2. **The tie.** Air steps off the cage and Water stays: 1 against 1 is a tie, and the cage stays down.
3. Air rides gale B up through the loft and turns the turbine. Somebody is on the lowered cage and the turbine is turning, so the cage door opens.
4. Earth walks through the door onto the cage beside Water. Water steps off (Earth's 2 now holds the cage down on its own) and rides gale B up.
5. Air steps down onto the crate in cage P's well at the top, and Water climbs onto her head: crate, Air and Water make 2½ against Earth's 2. P sinks, and Earth rides cage Q up to the hall.
6. **They stay aboard** until Earth has stepped off upstairs (the crate alone would let him sink straight back), then hop out and ride gale A up. Earth walks to his door, and everybody is home.

The recorded solution takes 33.9 s with all three gems; par is 70 s (twice the solution, rounded up to 5 s).

## Why each player is needed

- **Earth** is the cargo. No wind lifts him, and he outweighs both partners together (2 against 1½), so the only thing that lifts him is the crate with both of them on it.
- **Water** is the only tie. The cage has to stay down with somebody on it while the turbine turns, and only her 1 equals the crate's: Air's ½ lets the cage ride back up, and Earth can't get to the cage until the door is open.
- **Air** is the only one who turns the turbine, so she rides down only to climb straight back up. Her half also decides both rides: Water alone only ties the crate (1 against 1), and the crate with Water only ties Earth (2 against 2).

Every player is necessary (`check` confirms that the level can't be finished while any one of them waits at their door).

## The insight

Earth can board only a cage that somebody is already holding down, and nobody can hold it down alone except the one whose weight exactly matches the crate. So the pair who rode it down must split: the one who weighs the same as the crate stays, and the half-weight goes back up for the key. **Going down is how you get the door to open, and staying is the job.**

The bar, item by item (`references/difficulty.md`):

- **Eight dependent steps** across four states of the map: cage Q up with the crate down; Q down with the tie aboard; Earth aboard Q; Earth up.
- **Two mechanisms that interact:** the rope sets who can be where, and the door reads the rope (a rider on the lowered cage) together with the turbine.
- **The interlock:** riding the cage down strands the light pair at the foot, and Water is stranded there as the tie until Earth relieves her. Each climbs back by the wind, one at a time.
- **The counter-intuitive steps:** you climb up only to ride straight back down; Air rides down only to go back up; Water must *not* leave; and at the end the pair must stay on the crate after it has landed.
- **One resource, several claims:** Water is wanted at the foot as the tie and at the top as ballast, and the order decides which comes first. The crate is the tie's partner first and Earth's counterweight second.
- **Plausible wrong plans** are listed below.
- **The order is not readable from the map:** nothing shows that the pair must split, or who stays.
- **One sentence afterwards:** "Earth can only get on a cage someone else is holding down, and only Water weighs as much as the crate."

## Likely failures and how players recover

Nothing can be lost and nobody can die. There is no liquid anywhere; every fall lands on rock or on a cage; the crate can't leave its cage; and the light pair can always turn the rope by themselves. `recovery.mjs` plays six mistakes and finishes each one with nobody dying.

- **Both light players step off at the foot.** The cage rides back up empty. They climb gale B and ride it down again (recovery case 1).
- **Air stays aboard and Water goes for the key.** Air's ½ can't hold the crate, so the cage carries her back up the moment Water steps off. Neither can Water turn the turbine. They board again the right way round (case 2).
- **They hop off cage P as soon as it lands.** The crate alone can't hold Earth, and he sinks straight back to the foot. They climb gale A and ride the crate down again, and this time they wait (case 3).
- **Earth stands on the crate at the start.** Then 1½ against 3 moves nothing; he steps off and the cage comes down (case 4).
- **A light player walks into cage P's open well upstairs** while P is at the bottom. She falls down the shaft onto the crate in the start room and climbs gale A again (case 5).
- **Earth steps into cage P's empty well** (two tiles deep while the crate is upstairs). He jumps out (case 6).
- The lights and Earth trying to lift Earth without the crate up, or with only one light on the crate, simply move nothing.

## Shortcuts that were closed

Each is a script in `shortcuts` and fails in `check` for the stated reason.

1. **The wrong tie** (Air stays, Water goes up for the key): the cage rides back up with Air, and the door never opens ("earth timed out waiting for the cage door").
2. **Earth stands on the crate while the pair ride cage Q down**: nothing moves ("water timed out waiting for cage Q to sink").
3. **Air carries Earth up gale A on her head** (a 2.0 gale lifts Air with Earth): the gale's doorway is one tile high and scrapes Earth off ("earth could not stay on air"). Gale B's doorway is the same.
4. **Water throws Earth up cage Q's shaft** while the door is open: he tops out 6 tiles above the cage, against 13. A probe of every timing of a three-high tower in cage Q's shaft with Earth on top (both stacking orders) gets his feet no higher than row 8.4, 2.4 tiles below the hall floor. That is why the rope travels 13 tiles and not 12. Cage P's shaft is one wide with the crate at its foot, and no higher.
5. **The door held open with a head** (`check`'s ? note): nothing is skipped. The door opens only in the tie state itself (somebody on the lowered cage and Air at the turbine), and the only player who ever needs to pass it is Earth, who walks through at exactly that moment. Holding it afterwards lets the light pair into the start room, which they reach by gale and cage shaft anyway.
6. **Riding beside the cargo** isn't a hole: cage Q is two wide on purpose, since Water and Earth must stand side by side for the handover. Every load that moves it is counted by the rope.

## Kinship with the campaign

The nearest campaign levels are **Counterpoise** (everybody's weight on one balance lifts what only two of them can move) and **Hoist** (a gale and a weight lift Earth). In Counterpoise the whole team boards together, and the balance is a ratchet. Here the riders have to *split* at the foot, and which of them stays is decided by an exact tie with the crate. The door is keyed by somebody standing on the lowered cage, so boarding is only possible on a cage that is already held down. No wind ever lifts Earth.

Nearest in this repo: **Windage** (3p) also has light players as a rope's counterweight. Its idea is that the counterweight can leave the scale only by the wind, and a gale fills its platform's pit. Here the light players walk off the cage freely. The puzzle is the door, which opens only on a tie, and the weight difference between Water and Air that decides who stays and who goes up for the key. **Casting Vote** (4p) owns Air's deciding half on a rope; here that half is one ingredient beside the tie. Novelty: PASS (invented) on `cage-door-opens-only-on-a-tie`. The core tag shares words with Sentry Box (Earth pushes the stone out of his own cage to go up) and Caryatid (a lift that comes down only onto a heavy load at shoulder height); neither is about a cage that can be boarded only while someone else holds it down.

## Review checklist (`references/review-checklist.md`)

1. Not a campaign action: no campaign level has a door keyed by a rider on a lowered cage. 2. One element barrier at most: the turbine is the only element switch, and there are no ice, flames or cracked floors. 3. The order is forced: the four shortcut scripts and the weight arithmetic show it, and nobody can stand in for the crate, because it can't leave its cage. 4. The rules are visible: the weights are on a sign, the door's two keys on another. 5. Not a quirk: the pulley behaves the plain way. 6. The roles are not interchangeable: swap Water and Air and the tie fails (½ against 1), and the turbine refuses Water. 7. Not a wiring diagram: one door, two keys. 8. No padding: every ride and climb changes the state. 9. The ending is retryable: leaving cage P early lets Earth sink back, and the pair just ride it down again. 10. Every player has a gem. 11. The name is not a campaign name. 12. Gate held with a head: answered above. 13. Riders: the gale doorways are one tile high. 14. No plate stands on a one-way ledge. 15. Length: 34 s. 16. There are wrong plans to try first (see above).
