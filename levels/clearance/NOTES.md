# Clearance — notes

**Introduces:** a lift that reads the height of its load. The lift in the shaft has no floors to stop
at. While its lever is on it climbs until the top of whatever it carries touches the roof of the
shaft, and it waits there for as long as the load stays. (Measured: the platform itself runs
through rock; only what stands on it collides.) So the load's height decides where it parks. A
crate alone parks one storey higher than a crate with somebody standing on it. Three plates hang
in the shaft, and a parked load holds the rows it fills. The low plate needs the *tall* load,
which is backwards from how a lift looks. Two hatches in the shaft lower the roof one notch each.
After each notch, the same load parks a row lower.

## The layout

- **The hall** (rows 16-18, five tall around the shaft). The lift lever is at x=25, three tiles
  from the shaft, where no rider can touch it.
- **The shaft** (x=20). Its foot is a grating flush with the hall floor, with a kerb block on each
  side. The one crate lives on that grating. The lift parks under the grating, rises through it
  and picks up whatever stands there. Coming down, it leaves its load back on the grating. Because
  of the kerbs, the crate can never leave the shaft, so it cannot be lost and it can never jam the
  lift.
- **In the shaft, from the top:**
  - row 3: rock, the fixed roof
  - row 4: hatch 1, a 1×1 door, open while its lever is off
  - row 5: hatch 2, also a 1×1 door
  - rows 4, 5 and 6: plates p4, p5 and p6
- **The water room**, top left. You reach it up a climb of three gratings and along a one-tall
  corridor floored with water. Its gate needs p4 and p5. It holds Water's gem and lever 1, which
  shuts hatch 1.
- **The lava room**, top right. Same shape, floored with lava. Its gate needs p5, p6 and lever 1. It
  holds Fire's gem and lever 2, which shuts hatch 2.
- **The exit gate** in the hall needs p6 and lever 2.

Where each load parks (the top of the load is against the roof):

| roof | crate alone | crate + one player |
|---|---|---|
| open (row 4) | p4 | p4, p5: opens the water room |
| hatch 1 shut (row 5) | p5 | p5, p6, lever 1: opens the lava room |
| hatch 2 shut (row 6) | p6, lever 2: **exit** | p6 (+ row 7) |

## The intended solution

1. Fire steps from the kerb onto the crate. Water pulls the lift lever. Crate and Fire rise until
   Fire's head meets the open roof. The crate holds p5 and Fire holds p4: the water gate opens.
2. Water crosses the empty grating, climbs the left gratings and crosses the water corridor. She
   takes her gem and pulls lever 1. Hatch 1 comes down and rests on Fire's head, so the load stays
   where it is and the gate stays open.
3. Water climbs back down and pulls the lift lever off. Crate and Fire come down, and hatch 1
   closes behind them.
4. Fire hops off to the right and goes to the lever. Water hops over Fire and steps onto the crate.
   Fire pulls the lever. The same two-high load now parks a row lower, under hatch 1, and holds
   p5 and p6: the lava gate opens (it also wants lever 1).
5. Fire climbs the right gratings and crosses the lava. He takes his gem and pulls lever 2. Hatch 2
   rests on Water's head.
6. Fire comes back and lowers the lift. Hatch 2 closes. Water steps off.
7. Fire sends the crate up **alone**. Under the twice-lowered roof it parks with its top at row 6
   and holds p6. With lever 2 on, the exit gate opens and both walk home.

Recorded solution: 46.5 s (par 120 s).

## Each player's role

- **Fire:** the rider on the first trip. On the second trip he works the lever, goes to the lava
  room and lowers the roof again.
- **Water:** works the lever on the first trip and lowers the roof from the water room. On the
  second trip she is the rider.

## Why each player is needed

- A room's gate opens only while a two-high load is parked in the shaft, and that load is the crate
  plus a player. The player who goes to the room cannot be the one riding. The lever sits three
  tiles from the shaft, so a rider cannot pull it, and nobody can pull it and then catch the
  rising load: probed from every take-off point, with every delay and every jump length. So each
  trip takes both players, one as the top storey of the load and one on the lever and then in a
  room.
- The water corridor kills Fire and the lava corridor kills Water. Water must therefore be free on
  the first trip and Fire on the second, which fixes who rides when. The roles swap halfway.
- `check` confirms that neither player can finish while the other waits at the exit.

## The insight

**The lift stops where the load hits the roof, so the low plate needs the tall load.** Once that
clicks, the room levers read correctly: they do not open anything, they lower the ceiling. The last
step is the backwards one. Both players have to be free at the end, so nobody can ride. The roof
has to come down twice, until the bare crate, the shortest load there is, parks as low as a
rider-plus-crate did before.

**The interlock.** Every trip strands its rider. They are the top storey of the load, pinned under
the roof, and nobody aboard can reach the lever. A room's gate stays open only while they stay
there, so the partner's errand is bought with the rider's time. The partner has to come all the
way back to the hall before the rider can move again, and the roles then have to swap, because
each room is behind the other player's deadly liquid.

## Likely failures and how players recover

- **The wrong player rides first** (Water on the crate). The water gate opens, but the only free
  player is Fire, who cannot cross water. Lower the lift and swap: it costs one ride.
- **The crate goes up alone at the start, or after one notch.** It parks at p4 or p5, and nothing
  opens that matters. Lower it and try again.
- **A rider stands off-centre on the crate.** Their head catches the mouth of the one-tile shaft and
  the lift waits there, still in the tall part of the hall. Step to the middle and it carries on.
  Two players side by side on the crate are too wide for the shaft, so they always stall in the
  hall, where they can step off.
- **Somebody stands on the grating while a load comes down on them.** The lift settles on their
  head and waits. Whoever was riding steps off into the hall and pulls the lever: the load goes back
  up and frees them. Anyone who drops through the grating into the parking cell can jump back up
  through it. If the lift comes down on them there, it rests on their head and leaves the crate on
  the grating; the partner pulls the lever to lift it off them (probed).
- **A hatch lever pulled again** just reopens that hatch, and the levers are always there to fix it.
- Every lever toggles and the crate cannot leave the shaft. Nothing in the level is spent, so no
  mistake costs more than time. Dying in the wrong liquid restarts the level.

## Shortcuts that were closed

- **Gates held by passing loads.** A rising load sweeps past every plate below its parking row.
  Every gate therefore needs a *pair* of adjacent plates that only a parked load can fill:
  - The water gate wants p4 and p5. Nothing reaches row 4 without parking there.
  - The lava gate wants p5 and p6 and lever 1. With hatch 1 shut, nothing passes row 5.
  - The exit wants p6 and lever 2. With hatch 2 shut, nothing passes row 6.
  - A crate or a single body is under a tile tall, so it never fills two plates at once.
  - Scripted: *Water rides first, so Fire is free for the lava room before the roof is lowered*.
    The lava gate never opens.
- **Skip the lava room.** After one notch, the crate alone parks at p5. Scripted: *the crate goes up
  alone under the roof lowered once*. The exit gate never opens.
- **The crate alone at once.** Scripted: *the crate goes up alone under the open roof*. It parks at
  p4.
- **Both players in the shaft**, with nobody left to bring it down. The lever is out of reach from
  the crate, and a probe (scratchpad, every take-off point, delay and jump length) found no way to
  pull it and then land on the rider's head before the load enters the shaft. Without a centred
  stack, two bodies are too wide for the shaft.
- **Climbing to the plates.** They hang ten or more tiles above the hall, in a one-tile shaft with
  rock walls. A boost reaches about seven.
- **Crossing the other's corridor.** Both corridors are one tile tall, so nobody can jump, and the
  liquid is three tiles long.

## Novelty

`tools/novelty.mjs`: **PASS (invented)**, with `roof-reads-the-load-height` coined in
`tools/ideas.mjs`. It warns that the core tag shares the words *crate* and *plate* with Service
Lift (a crate stands in for a plate holder) and Backstop (a crate jammed on a door holds a belt's
plate). Those are words, not ideas. Here the crate never sits on a plate. It is part of a load
whose *height* is measured by the roof of a lift shaft, and the puzzle is changing that measuring
stick. The rider is the second storey of the load, not someone standing on a switch.

## Kinship with the campaign

The nearest is **Low Bow** ("A gate stops at the height of whoever holds it up"), where a closing
door rests on whatever stands under it. Clearance turns that over. There, the obstacle comes down
to the load. Here, the floor goes up until the load meets a fixed roof. What gets decided is not
whether someone fits under a gate, but *where the floor itself stops*, and with it which plates in
the shaft are held. The second mechanism, lowering the roof with hatches, has no campaign
counterpart. **Dumbwaiter** and **Brake** also put a load on a lift, but their lifts stop at fixed
ends of a path.
