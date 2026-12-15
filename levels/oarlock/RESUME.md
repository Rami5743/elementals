# Oarlock — resume notes

## Design (two sentences)
Water + Air, motor off: a boulder floats in a one-tile tunnel over Water's lake and corks it; nobody can push a float, but a shutter (a wide door, inverted on a seat plate in a bay over the lake) shoves it east when Water sits in the bay, and only Water can get there, by riding Air over the mist and dropping in beyond the stone. The stone is rowed onto a wooden ledge at the far end, Air jumps up under it to wear it, carries it back west, and a lintel strips it onto the heavy plate that opens her gate, while Water walks home through the uncorked tunnel.

## What passes
level.json validates; the scripted solution runs: ferry, drop-in, rowing, Air takes the stone through the grating, carries it home under the lintel, gate opens.

## What fails
`water could not reach x=5 (at 6.34)`: Water's final climb out of the stairwell under the west grating.

## Next
Fix Water's last climb; then shortcuts (Air presses the seat? Water skips the ferry by a boost?), gems, par, NOTES, recovery.mjs. Generator lives in the scratchpad: oarlock/gen.mjs (copy kept in this commit message history? no — regenerate by editing level.json if lost).
