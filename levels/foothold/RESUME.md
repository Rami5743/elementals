# Foothold — resume notes

## Design (two sentences)
Fire + Water, motor off. Every hole up is a one-tile hole over a one-tile pocket of one element's liquid, so each hole lets only its owner down (into their own liquid, which is exactly where they then stand as the other's ladder) and lets the other up only from the owner's head: Fire lifts Water up the lava hole to douse the flames, she drops back down the water hole as Fire's ladder, and Fire lights the torch that frees the only ladder that can be left behind (a crate held between two curbs in his lava trough), so Fire, already upstairs, has to come back down, lift Water again, and fetch the crate for his own last climb.

## What passes
`node kit.mjs check foothold`: no problems, 20.4 s (loft ending added: Water's exit is in a loft over Fire's pocket upstairs). Layout v4: water hole x1 (Water's sunk pocket), lava hole x4 (Fire's sunk pocket), trough: near hole x7 (lava, hatch opened by the torch) and the crate on a one-step-higher stall x8-9, so the crate can only ever go down off the step under the near hole (one-way: no soft-lock). Flames x12 guard the torch x14 upstairs.

## What fails
Short of the 30 s aim (20.4 s). No gems, shortcuts, NOTES, recovery, meta.

## Next
A real extra phase (ideas: Water's exit on a shelf only Fire's head reaches at the end), gems via tools/gem-spots.mjs, shortcuts, NOTES, recovery.mjs, meta.json, novelty.
