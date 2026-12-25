# Toll Road: resume

## Design
Two gates in one-tile tunnels (wide doors, so nobody can hold one on a head), each opening only while a key is held on BOTH of its banks; Fire and Water walk round by their own liquid roads (lava between halls 0-1, water between halls 1-2), while Earth and the rolling stone can only go through the gates. Fire's seats are both on the far side of their gates, so the crate (posted into the far seat by Water) and the stone (carried BACK from the homes by Earth into the middle seat) must become his stand-ins.

## What passes
Everything: `check` reports no problems, no warnings, no ? notes (43.0 s, par 90 s, 3/3 gems, nobody can idle, three shortcuts fail for the right reasons, solo passes and is recorded). `recovery.mjs`: four mistakes recovered in place, all win, no deaths. `tools/novelty.mjs`: PASS (invented). `tools/audit.mjs --fast`: ok. NOTES.md with the review checklist.

## What fails
Nothing.

## Next
Finished once build.mjs and catalog.mjs have run and everything is pushed. Playtest feedback only.
