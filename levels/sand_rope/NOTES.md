# Sand Rope

**Introduces:** a rope that is a sand timer: the time you stand on the pan is the time the doors stay open after you step off, and a bank big enough to open anything leaves you at the bottom of a pit you cannot climb out of (`rope-banks-the-time-you-stood`, coined for this level).

Fire, Water and Earth. Motor challenge **on**: two timed runs, each with more than two seconds to spare.

## The machine

- **The rope.** The pan (two tiles wide, left of the near hall) hangs on a slow rope (0.12 px a tick) against a counterweight of 1.5: a crate (the *sand*, 1) on a platform that weighs ½, in a sealed shaft above the hall. So only Earth (2), or two light players stacked (2), can bank alone; one light player (1) does nothing.
- **The mark.** The gate between the halls and the lock in the tunnel are wired to two plates near the top of the sand shaft. They open only once the crate has climbed past the mark, 3.16 tiles of the 5-tile run, and they stay open as long as the crate is above it. Stand on the pan and the crate keeps rising; step off and it runs back at the same slow speed. A full glass gives about **490 ticks (8 s)** of open doors after the last body leaves the pan.
- **The pit.** The mark is deeper than anyone can jump out of the pan's pit (Earth tops out at 2.4 tiles, Fire and Water at 2.7). A bank shallow enough to walk away from never opens anything. A bank that opens the doors leaves the banker at the bottom.
- **The way out of the bottom.** At the foot of the pit there are two ways out. Right is the tunnel: the **lock** (open while the glass is high), then the **bar** (needs two keys at once), then a drop to Earth's door. Left is a notch into the **flue**, an always-on updraft that lifts Fire and Water (never Earth) back up into the near hall.
- **The keys.** The bar's two keys are the far key in the far hall and the near key, on the floor beside the flue at the far left of the near hall.
- **The return corridor.** A step at the end of the far hall leads up into a corridor over both halls, which drops back into the near hall through a one-way ledge. It is the only way back from the far side.
- **The gate's sill** is a tile of sludge, so nobody can stand in the doorway and prop the gate.

## The intended solution

**Phase 1: Earth's glass.**
1. Water walks to the near key (far left) and stands on it. Fire waits at the gate.
2. Earth stands on the pan. The rope sinks; after about 14 s the crate passes the mark and the gate and lock open. Fire hops the sill and stands on the far key.
3. Earth rides on to the bottom of the pit (the glass is now full) and waits for both keys to be held.
4. **Earth steps off and runs.** The sand starts back the moment he leaves the pan. He has 28 tiles of one-high tunnel to the lock (about 355 ticks of his 490) and passes straight through the bar, which the two keys hold open. He drops to his door. About 135 ticks to spare.

**Phase 2: the stranded key-holder.**
5. Water is stranded. The gate is 18 tiles from her key: by the time Earth is through the bar there is about 120 ticks of glass left, and she needs 200. One light body cannot bank (1 against 1.5).
6. So Fire has to come back. He leaves his key, climbs the step at the end of the far hall, takes his gem in the return corridor and drops back into the near hall.
7. Water stands on the pan (nothing happens: she is lighter than the sand); Fire climbs onto her head, and the stack sinks.
8. They ride the second glass all the way down. At the bottom Fire steps down beside Water; Water walks off into the notch (that starts the sand back), up the flue (her gem is in it), over the pit and the sill and through the gate; Fire follows her. Measured: Water through with about 210 ticks to spare, Fire with about 130.
9. Fire and Water go to their doors in the far hall.

Recorded solution: 77.5 s. Par 180 s.

## Why each player is needed

- **Earth** is the only player who can bank a glass alone, and his door is only reachable through the tunnel at the foot of the pan. So he has to be the banker whose glass is spent on the tunnel, and his run needs both other players on keys.
- **Fire and Water** are the two keys of the bar, and they are on opposite sides of the gate: one has to cross in Earth's glass, and one has to stay behind. Neither can hold both (the keys are 22 tiles apart, with the gate between).
- **The interlock:** the near key-holder is stranded by the very run she makes possible. Holding Earth's bar is the step that costs Water her crossing, and the only way to win it back is for the partner who already crossed to give up his place on the far side, come back round, and be the second half of a two-body bank. Every crossing by a light player needs the other one on the pan.

## The insight

The rope does not care how long the door is open for; it only pays back what you put in. Standing longer is the only way to buy time, and it is also the only way into the pit you cannot leave. So the question is never *how do I get across* but *who is on the pan last*, and that has to be the one whose way home is the tunnel. In one sentence: *the time you stand is the time you get, and whoever banks it is stuck at the bottom with it.*

Counter-intuitive steps:
- Riding the pan all the way down into a pit you cannot climb out of is correct; jumping off while you still can (the safe-looking bank) never opens the gate.
- Fire, already across and on his key, has to give up the far side and go back.
- Water, the one left behind, banks by having someone *climb on her*: two bodies are needed to beat the sand, and a stack is the only way two bodies fit on the pan.

## Likely failures and how players recover

- **The shallow bank** (Earth, or anyone, jumps out of the pit before the gate opens): nothing opens; the pan comes back up and you try again. Costs a few seconds.
- **Fire and Water both cross in Earth's glass** (the obvious plan): Earth's bar then needs a near key and nobody is on that side. Recovery: one of them comes back over the return corridor. Costs the corridor walk.
- **Earth steps off before both keys are held**, or is slow in the tunnel: the bar or the lock shuts in front of him. The lock is before the bar, so a late Earth is held in the stretch of tunnel joined to the pit, not sealed between two doors. A pan that has not risen far can be stepped back onto (it rises at 0.12 px a tick). Otherwise Fire and Water bank a stacked glass to bring it back down to him, and leave by the flue while he stands on it.
- **Earth runs through the gate in the light players' glass:** his door is unreachable from the far side. He comes back over the corridor.
- **Water lets go of the near key early:** the bar shuts with Earth between the lock and the bar. Stepping back on the key opens it again; the bar has no clock.
- **A light player left at the bottom of the pit** walks left into the notch and the flue lifts them out. The flue is always on, so this never needs anyone else.
- **The phase-2 race is missed** (the gate shuts in front of them): they are back in the near hall with the pan coming up, and bank again.
- Nothing in the level is spent: the sand never leaves its shaft, no wall melts, and every pan, door and flue can be used again.

## Shortcuts that were closed

All scripted in `solution.mjs` under `shortcuts`; `check` reports each failing for the stated reason.

- **Shallow bank**: Earth rides only two tiles down, jumps out and runs for the gate. The gate opens only past 3.16 tiles of depth, so it is still shut when he gets there (`earth timed out waiting for the gate to open`).
- **Climbing the flue instead of running the tunnel**: Earth after a full bank goes left into the flue and jumps. The updraft does not lift Earth and the flue's ledge is five tiles up (`earth timed out waiting for out of the flue`).
- **Water runs on the tail of Earth's glass**: she lets go of the near key the moment Earth reaches the bar and runs for the gate. The near key is at the far end of the near hall from the gate, so the gate has shut when she arrives (`water timed out waiting for the gate still open`).
- **Fire props the gate for Water**: after Earth is through, Fire runs back and stands in the gateway so the door rests on him. The doorway is a sludge sill, and he dies on its lip (`fire died`). Even a body propping it from the lip would hold the door at body height, and nobody can pass under a door resting on a head.
- **Holding both keys / the pan and a key at once**: the keys are 22 tiles apart; the near key is two tiles from the pan, not under it.
- **A light player alone on the pan**: 1 against 1.5, the pan does not move. Standing with a pixel of your body over the rock beside the pan puts your weight on the rock instead (the rope stops), which only ever costs the stander.
- **Jumping out of the bottom from a partner's head**: at the bottom the rider's feet are still four tiles down, out of any jump.
- Checked by `check`'s co-op test: no player can idle in their door and the others finish.

## Kinship with the campaign

The nearest campaign level is **Portcullis** (`l56_portcullis`: each plate is far from its gate, and somebody has to keep the gate from shutting) and, for the timing, **Flash** (a gate open for a moment). Both are about holding a gate for a partner. Here nobody holds anything: the window is *banked* in advance by standing, and is spent after the banker has gone. Its length is a quantity the players choose, but choosing it costs the banker his way out. No existing level, campaign or here, uses a slow rope as a timer whose charge is the time stood on it.

Ideas: `rope-banks-the-time-you-stood` (new), `quorum` (the bar's two keys on opposite sides of the gate), `twist-stranding` (the near key-holder is stranded by the run she enables and has to be fetched by the one who crossed).
