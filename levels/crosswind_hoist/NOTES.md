# Crosswind Hoist

**Introduces:** two rides powered crosswise: Air's turbine runs Earth's lift, and the load Earth's lift carries up runs Air's wind.

## The intended solution

1. Air walks left towards the turbine at the far end of the ground floor. Earth pushes the stone left from the far right until it drops into the lift's one-tile notch and lands on the platform.
2. Earth walks onto the stone (its top is level with the floor) and stands on it.
3. Air touches the turbine. The lift (on for 15 s after the touch) carries the stone with Earth on top up to the top floor.
4. The stone now sits on the heavy plate hung at the lift's top stop, which powers the 0.9 draught at the left. Air walks into the draught, rides it to the top floor and takes her gem in the rafters.
5. Only now does Earth step off to the left and push the stone right across the lift and along the top floor onto the key plate at the far right. The key opens the gate of the exit room downstairs.
6. Both drop back down the draught's shaft (it is still once the stone has left the lift, and 0.9 never lifts Earth). Earth takes his gem by the turbine, and both walk through the gate to their doors.

## Why each player is needed

- **Air**: only Air can work the turbine, which is the only thing that moves the lift, and the turbine is at the far end of the ground floor, so Air can never ride the lift she sends.
- **Earth**: only Earth can push the stone, and only the stone can hold the key while both players stand in their doors. Earth is also the only one who can push the stone off the lift at the top, so he has to ride up with it.
- **The interlock**: Air cannot get upstairs until Earth's lift has arrived *loaded*, and Earth's lift cannot leave until Air has gone to the far end and started it. Each ride runs on the other's key.

## The insight

The lift is one tile wide, so Earth cannot stand beside the stone, but he can stand **on** it. And at the top, the stone has to stay on the lift for a while: it is what blows Air's wind. Pushing it straight to the key, which is what the map invites, switches the wind off under the partner still downstairs.

## Likely failures and how players recover

- **Sending the stone up alone.** The wind blows and Air can fly up, but nobody upstairs can push the stone, and Earth has no way up. When the turbine runs out the lift brings the stone back down; start again.
- **Earth riding up without the stone.** Earth on the lift holds the top plate himself, so Air can fly up, but then the stone is still downstairs. Earth can stand on the key, but then he is not in his door. Both drop down the draught's shaft (still once Earth leaves the lift) and do it properly.
- **Pushing the stone off the lift before Air has flown.** The wind stops. Recovery: Earth pushes the stone back onto the lift top (it is right next to it), or waits for the lift to come home, rides it back up after Air touches the turbine again and stands on it at the top himself. Either way the wind blows again.
- **Falling into the empty notch** while the lift is up: it is one tile wide and two deep on Earth's side only, behind a wall from the exit room; the lift comes back onto the platform's own stop. Nobody needs to cross it after the start.
- Nothing is irreversible: the turbine can be touched again, the lift always comes back, and the draught shaft is always a way down.

## Shortcuts that were closed

- **The stone goes up alone** (scripted in `shortcuts`): fails, Earth cannot get upstairs to push it, so the gate never opens.
- **Earth rides up alone and holds the key in person** (scripted): fails, Earth is on the key and not in his door, and the gate closes when he leaves it.
- **Air rides the lift**: the turbine is 18 tiles from the lift, so the lift has left long before Air could reach it.
- **Earth up the draught**: 0.9 lifts only Air, and the shaft is 15 tiles tall; no stack reaches.
- **Into the exit room without the gate**: the room is walled off from the lift bay and the gate reaches the ceiling.

## Kinship with the campaign

The nearest campaign level is **Brake** (a lift that comes and goes, and a boulder that has to be on it). There the lift is the clock and the stone the cargo; here the cargo, parked at the top, is also the power for the other player's ride, and the person who started the lift is the one waiting on it. The novelty check printed PASS (invented) for `rides-powered-crosswise`.
