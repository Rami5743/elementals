# Foothold — resume notes

## Design (two sentences)
Fire + Water, motor off. Every hole up is a one-tile hole over a one-tile pocket of one element's liquid, so each hole lets only its owner down (into their own liquid, which is exactly where they then stand as the other's ladder) and lets the other up only from the owner's head: Fire lifts Water up the lava hole to douse the flames, she drops back down the water hole as Fire's ladder, and Fire lights the torch that frees the only ladder that can be left behind (a crate held between two curbs in his lava trough), so Fire, already upstairs, has to come back down, lift Water again, and fetch the crate for his own last climb.

## What passes
`node kit.mjs check foothold`: no problems; solved in 17.1 s (no gems yet). Water's pocket is sunk one tile so each owner's head is level with the bank and the guest just walks on.

## What fails
Too short (17.1 s, floor 20, aim 30). No gems, no shortcuts, no NOTES, no recovery.

## Next
Gems (tools/gem-spots.mjs), shortcut scripts (Water jumps the lava hole from the bank, Fire jumps the water hole from the bank, Fire tries the crate before the torch, Water drops down the lava hole), lengthen with a real phase, then NOTES, recovery.mjs.
