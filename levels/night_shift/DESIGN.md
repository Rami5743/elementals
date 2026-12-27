# Night Shift — design (written before the JSON)

**Core, one sentence:** the gate in the middle opens only while nobody, and nothing, is holding a
key anywhere, so the party has to cross it in the moments between shifts.

- `core`: `cross-in-the-hush`
- `ideas`: `hush-gate-counts-every-keeper` (coined), `lever-left-on-is-a-keeper` (coined), `twist-undo`, `machine-strands-operator`

## The machine
Five rooms in a row, R0 (start) to R4 (exits), joined by four gates over sludge sills:
- G1 (R0|R1) opens on the **lever** in R0 (starts ON) or **Water's seat** in R2 (a plate in a water pocket under a grating).
- G2 (R1|R2) and G4 (R3|R4) open on **Earth's heavy plate** in R1 or **Fire's seat** in R4 (lava pocket under a grating).
- G3, the **hush gate** (R2|R3), is wired INVERTED to all four keys: open only while none is held.

## Jobs
- **Water**: the only one who can sit in the water seat (R2) — it frees whoever shut themselves in R0.
- **Earth**: the only one heavy enough for the plate in R1 — it opens the gates on both sides of the hush at once.
- **Fire**: the only one who can sit in the lava seat (R4) — the far keeper who holds G4 (and G2) for the last two.
- Somebody (Fire, in the intended run) stays in R0 and throws the lever off.

## Forced order (checked by an abstract BFS solver: 22 moves, no dead state)
1. Water and Earth go through G1 (the lever holds it). 2. Fire throws the lever OFF: G1 shuts with him inside.
3. Earth stands on his plate (G2 opens). 4. Water goes to R2 and sits: G1 opens, Fire comes to R2.
5. Water stands up and Earth steps off: now nothing is held and the hush opens — Fire alone goes through.
6. Earth steps back on: G2 and G4 open (hush shuts); Fire goes into R4 and Water into R3? No: Water cannot (hush shut) —
   Fire goes on into R4 and sits: G4 and G2 are held from the far side.
7. Earth steps off; Fire's seat still keeps the hush shut, so Fire stands up: silence again; Water and Earth cross the hush.
8. Fire sits again: G4 opens; Water and Earth go into R4. Fire stands, everyone home.
(The exact order of 5–8 is what the solver prints; the script will follow it.)

## Twist
The lever that opened the way in is what keeps the hush shut: it has to be thrown OFF, by somebody who shuts
themselves in by doing it. And Fire has to slip through the hush ALONE, early, in the one moment of silence
between Water standing up and Earth stepping on, because only a keeper already beyond G4 can hold it for the last two.

## Wrong plans
- Everyone waits for one big silence and crosses the hush together: then nobody is beyond G4 to hold it, and
  Earth's plate (the only other key) is behind the hush — someone has to go back. Costs a trip.
- Leave the lever on and wait at the hush: it never opens (the lever is a keeper with nobody at it).
- Throw the lever off before anyone else has gone through G1: everyone is shut in R0 — throw it on again.
