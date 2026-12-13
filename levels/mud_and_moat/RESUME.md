# Resume: mud_and_moat

## Design
Two 2.7 gales under a low roof: Earth's mud pad throws a rider up and keeps Earth, Water's moat pad lifts Water with her rider (Earth's only way up). The mud wind needs Air on a turbine (180-tick run-down), the moat wind needs a stone (dropped by Fire's torch) on a heavy plate, and that stone must later be pushed onto the exit trapdoor's plate.

## What passes
`node kit.mjs check mud_and_moat`: no problems. 38.0 s, par 80 s, 4/4 gems, four shortcut scripts all fail for the intended reason (Air can't be thrown by the run-down, Earth can't hop the mud wind, Earth holding the gate plate is shut out by the trapdoor, a tower of three is scraped by the low roof). Stone lives in a trench x 27-31 so it can never be lost. Pillar + chimney fence the moat shaft. Sign and hints in.

## What fails
Nothing in check. Still to do: recovery.mjs, NOTES.md final, meta.json, review checklist, novelty, build + catalog.

## Next
recovery.mjs: Earth throws Water by mistake; Earth moves the stone before Air is up; Air lets go of the turbine early.
