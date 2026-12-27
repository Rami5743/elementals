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
Water and Earth through G1; Fire throws the lever off (shut in); Earth on his plate; Water sits (G1 opens, Fire
comes through to R2); Water stands and Earth steps off (silence): Fire and Water through the hush; Earth back on
(G4): Fire into R4 and sits, Water home; Earth off and through G2 (Fire's seat holds it); Fire stands (silence):
Earth through the hush; Fire sits (G4): Earth home; Fire stands and goes home. The built level follows this; see NOTES.md.

## Twist
The lever that opened the way in is what keeps the hush shut: it has to be thrown OFF, by somebody who shuts
themselves in by doing it. And Fire has to slip through the hush ALONE, early, in the one moment of silence
between Water standing up and Earth stepping on, because only a keeper already beyond G4 can hold it for the last two.

## Wrong plans
- Everyone waits for one big silence and crosses the hush together: then nobody is beyond G4 to hold it, and
  Earth's plate (the only other key) is behind the hush — someone has to go back. Costs a trip.
- Leave the lever on and wait at the hush: it never opens (the lever is a keeper with nobody at it).
- Throw the lever off before anyone else has gone through G1: everyone is shut in R0 — throw it on again.
