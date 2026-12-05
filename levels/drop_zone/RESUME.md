# RESUME: drop_zone (4p, motor on, order 383)

## Design
Air is the only flier; Fire and Water must step off its glide into their own liquid pockets (each
the top of a shaft into a tunnel floored with that liquid), and Earth is scraped off by a low roof
into his mud pocket, next to a landing pool that only exists frozen while Water stands on her pad on
the far bank, which she reaches by a lift that Fire's torch (in his tunnel) powers: Fire, Water,
then Earth with Air. Key: `each-rider-alights-in-own-liquid` (+ glide-dismount).

## What passes
level.json validates; spawns safe. Generator: scratchpad/drop_zone/gen.mjs.

## What fails
`solution.mjs has no scripts for this group` (the scaffold is still Fire+Water).

## Next
Write the four scripts: mount Air, glide, hop off over the pocket, tunnels, lift, freeze, final landing.
