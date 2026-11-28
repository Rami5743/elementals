# Airdrop: resume notes

**Design (two sentences).** Earth tips the level's only boulder onto Air's head, and Air glides it
out over a pit to an island plate nobody can stand on: a rock lintel hanging from the roof scrapes
the boulder off mid-glide, so the release point is fixed and the skill is flying in the one-tile
band where the boulder hits the lintel and Air passes under it. The boulder is also what holds the
start-side gate open, so sending it away shuts the way the third player needs, and the delivery has
to come after that player is through (Fire + Earth + Air, motor on).

Idea key (invented): `lintel-unloads-the-glider`. Core tag: `roof-scrapes-the-cargo-off-mid-glide`.

## Status
- Design written; no level.json yet beyond the scaffold.
- Next: probe that Air can carry a boulder, glide with it, and that a lintel scrapes it off cleanly.

## Status (milestone 2-3)
- level.json validates (generator: scratchpad gen.mjs; layout reproduced from the JSON itself).
- solution.mjs runs: gale ride, lift load, tip onto Air all work; the flight does not yet deliver
  (`air timed out waiting for the stone to reach the chute at tick 1207 (at 27.41)`).
- Next: tune the lintel heights / Air's jump hold so the glide passes the window.
