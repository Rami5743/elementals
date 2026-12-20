# Overleap — resume notes

## Design
A shuttle runs from the start hall through a slit at the foot of a wall that only its deck fits, over a deep pit and up a one-wide shaft to the far bank; riders are scraped off at the wall, so every crossing is Air (one rider on her head) rising in the breeze, over the wall top and down the chamber beyond onto the shuttle as it comes out of the slit. The shuttle runs only while two of four element keys are on (near: Earth's heavy plate, Water's notch; far: Fire's torch, Water's notch) and goes home below two, so the order is forced: Fire first (lights the torch), Water second, Earth last (hopping on Air's head to climb the breeze).

## What passes
Everything: `node kit.mjs check overleap` reports no problems (49.2 s, 4/4 gems, par 6000, three shortcut scripts fail for the right reasons); `node levels/overleap/recovery.mjs` (three mistakes recover); `node tools/novelty.mjs overleap` PASS (invented); audit ok. NOTES.md, meta.json, hints, signs written.
Measured: landing window 190 ticks (Air may leave the wall top 130 ticks before to 60 after the shuttle starts), same for all three riders; Earth's hop-climb works for any hop period 12..24 ticks.

## What fails
Nothing.

## Next
Build + catalog, commit, push. Done.
