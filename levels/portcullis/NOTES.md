# Portcullis

**Introduces:** a gate that opens only while one of its doors is still on its way. Every gate here is
a fourteen-tile portcullis and a three-tile shutter in the same doorway, on the same key, one of them
inverted. Whichever way the key is set, one of the two is shut, so the doorway looks impassable. But a
door moves 4 px a tick: the shutter changes in under half a second, the portcullis takes nearly two.
For about a second and a half after a key changes, both are up, and that is the only way through.
Whoever turns a key is always too far away to use the window it makes.

## The map

Four rooms in a row (west hall, middle hall, vault, exit room) with a gate between each pair. Each gate
is a doorway in a three-tile-high corridor through a thick wall; above the doorway a slot runs up to
the top of the map, and the portcullis lives in it. Under the doorway is a pit down to a one-tile-high
return tunnel, so every crossing is a running hop over a one-tile gap, and **nobody can stand under a
door** to prop it. The tunnel runs back west to a lift (always shuttling) into the west hall, and every
room has a grating in its floor that drops into the tunnel: anyone can always walk back to the start.

| gate | shutter | portcullis | open just after a key is | keys |
|---|---|---|---|---|
| **A** west → middle | inverted | plain | **let go** | Earth's heavy plate in the mud cellar of the west hall; Air's turbine on the loft of the exit room |
| **B** middle → vault | inverted | plain | **let go** | Fire's plate in the lava cellar of the middle hall; a heavy plate on the vault floor |
| **C** vault → exit room | plain | inverted | **pressed** | Water's plate in the water cellar of the vault; Air's turbine again |

Each key is somewhere only one element can work it: mud, lava and water cellars under one-way
gratings, heavy plates (nothing in the level is heavy but Earth), and a turbine (Air only). Each cellar
holds its owner's gem; Air's gem is on the loft beside the turbine.

The window lasts as long as the portcullis takes to come down past head height after the key changes,
about 1.5 s, but only if the key had been left alone long enough before for the portcullis to go
right up (1.9 s). Turn a key too soon and the window is short or never opens.

## The intended solution

Eight crossings, seven turns of a key. The recorded solution takes 31.1 s; par is 100 s.

1. **Earth wades the west mud cellar to the heavy key** and stands on it. Shutter A drops, portcullis
   A rises. Water, Air and Fire wait at A. When the portcullis is right up, **Earth steps off**: the
   shutter flies up, the portcullis starts down, and the three hop through. Earth is left behind.
2. **Fire drops into the lava cellar** and stands on B's key while Water and Air wait at B. When
   portcullis B is up, **Fire steps off**: Water and Air hop through into the vault. Fire is left
   behind, and stays in his cellar.
3. **Water drops into the water cellar**; Air waits at C, whose portcullis is up (nobody is on a C key).
   **Water steps onto her key**: the shutter flies up, the portcullis starts down, and Air hops through
   into the exit room. Water steps off again, climbs out and waits at C herself.
4. **Air climbs the loft and spins the turbine.** It works A and C at once. On C it is a press, so C
   opens straight away and **Water goes through**. On A it raises the portcullis: Air keeps spinning
   until portcullis A is right up, with Earth waiting at A, then **lets go**, and **Earth comes through
   A**, three gates away from the player who let him in.
5. Earth walks to B. **Fire presses his key again, holds it, and lets go**: Earth through B.
6. **Earth stands on the heavy plate in the vault**, the vault-side key to B. Fire has climbed out and
   waits at B. When portcullis B is up, **Earth steps off**: Fire through B.
7. Earth and Fire wait at C. **Air spins the turbine again**: C opens on the press and **both go
   through** into the exit room. Air lets go, steps off the loft and everyone is home.

## Why each player is needed

- **Earth** is the only one who can wade the mud to the west key, the only key to A that anybody can
  reach at the start, and the only one heavy enough for the vault key, the only key that fetches Fire.
- **Fire** is the only one who can wade the lava to the middle key of B. Nobody is in the vault yet, so
  B's first opening has to come from the middle, and Fire has to open it twice: once for Water and Air
  (Air has to get ahead to the turbine) and once for Earth, who is fetched later.
- **Water** is the only one who can reach the vault key of C. Air can get into the exit room, and so
  reach the turbine, only through C, and only Water can open C before Air is there.
- **Air** is the only one who can spin the turbine, the only far-side key to A: without it Earth never
  leaves the west hall. It is also the only exit-room key to C: without it whoever was last in the
  vault never leaves.

**What stops each from leaving early:** a key holder is always too far from the gate to use the window
they make. Earth, letting go of the west key, has to wade back through the mud, climb out through the
grating and cross the hall: when he reaches the lip of A the portcullis is already right down. The same
for Fire in the lava cellar at B. Water, pressing her key for C, has to stay on it: C's window opens on
the press and closes the moment the key is free again (the shutter drops in half a second). All three
races are written as shortcuts and fail with the portcullis fully closed.

## The insight

Two doors that are never open together are open together while one of them is moving. You open a gate
by changing the key, not by holding it: let go for A and B, press for C. And because the turbine is
the far-side key of the first gate, Air has to run three gates ahead to fetch Earth, which is why Fire
has to let the middle gate go twice and why Earth, once he arrives, is the one who fetches Fire.

The interlock is in every step: every window strands the one who made it, and the order of who
strands whom is forced. Fire must let Air ahead before Earth is even out of the west hall; Water must
send Air on before anyone can fetch Earth; Earth must arrive in the vault before Fire can.

## Likely failures and how players recover

- **Holding the key and waiting for the gate to open.** It never does: holding shuts the shutter. The
  hint says so, and the map shows both doors moving the moment the key is touched.
- **Letting go too soon.** The portcullis was not right up, so it is back down before the shutter is
  clear: no window, or one too short to use. Hold again and wait for it to reach the top of its slot.
- **Missing the window** (the motor part: three players hopping one gap in about a second and a half
  at step 1, two at step 7). Whoever missed waits at the lip; the key holder turns the key again. Nothing
  is lost but time. A hop that falls short drops into the pit and the return tunnel, and the lift brings
  the player back to the west hall.
- **Sending everyone through B at once** (Fire lets Earth's partners go while Earth is still west): it is
  exactly what has to happen. The tempting mistake is the reverse, keeping Air back in the middle to
  "stay near A": then nobody can reach the turbine and Earth is stranded until Fire opens B again.
- **Getting into the exit room in the wrong order** (Earth through C before he has fetched Fire). Fire is
  then stranded in the middle with no vault key pressed. Earth drops through the grating into the
  tunnel, rides the lift up and comes back round; every key is momentary, so walking back to the start
  always restores the level.

## Shortcuts that were closed

- **The holder runs for their own window** (Earth at A, Fire at B, Water at C): blocked by distance.
  The keys sit at the far end of their cellars from the grating, so the holder has to wade back and
  climb out first. Written as three shortcut scripts; each one reaches the lip with the portcullis fully
  down (`earth missed the window at A`, `fire missed the window at B`, `water missed the window at C`).
  The first version had Earth's key next to the grating and he made it: the cellars were mirrored to fix it.
- **Propping a door with a body.** A closing door rests on whoever is under it, which would hold a
  portcullis open for everybody after. Every doorway is over a pit, so nobody can stand there.
- **Getting over or around a shutter.** The corridor roof is rock on both sides of the slot, so the only
  way into the slot is through the doorway itself; the walls go to the top of the map, so no head-stack
  or glide gets from one room to the next.
- **Somebody else on a key.** Mud, lava and water cellars kill anyone else; the heavy plates take Earth
  and nothing else (there is no boulder); the turbine takes only Air.

## Novelty

`node tools/novelty.mjs portcullis`: **PASS (invented)**, with the coined idea
`slow-door-outlives-its-signal`. Doors have always been switches here; this level is built on the
fact that they take time to move, so a pair of doors on one signal has a third state (the changeover)
that neither door has alone. The other ideas are `timed-window` (the changeover is the window) and
`machine-strands-operator` (whoever turns the key is left behind). No level at four players times a
window by a door's own height, and none has a gate that opens on letting go next to one that opens
on pressing, worked by the same key.

## Kinship with the campaign

Nearest is **Interlock** (l30): four sealed quarters whose airlock switches are in someone else's
hands. There the airlock is two rooms and the puzzle is whose hands. Here the airlock is one doorway
with no room in it at all, the switch is in your own hands, and the trick is that it can only be
passed during the second and a half in which the switch has just been turned. Bucket Brigade and Hot &
Cold share the ingredient of a cellar of one's own liquid holding a key for the others.
