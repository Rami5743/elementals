# Foothold — resume notes

## Design (two sentences)
Fire + Water, motor off. Every hole up is a one-tile hole over a one-tile pocket of one element's liquid, so each hole lets only its owner down (into their own liquid, which is exactly where they then stand as the other's ladder) and lets the other up only from the owner's head: Fire lifts Water up the lava hole to douse the flames, she drops back down the water hole as Fire's ladder, and Fire lights the torch that frees the only ladder that can be left behind (a crate held between two curbs in his lava trough), so Fire, already upstairs, has to come back down, lift Water again, and fetch the crate for his own last climb.

## What passes
`node kit.mjs check foothold`: no problems; 17.9 s. v3 layout: water hole x1, lava hole x4 (separate pocket), trough x7-10 with torch-hatched holes at both ends, curb held by the key upstairs.

## What fails
Too short (17.1 s, floor 20, aim 30). No gems, no shortcuts, no NOTES, no recovery.

## Next
Gems (tools/gem-spots.mjs), shortcut scripts (Water jumps the lava hole from the bank, Fire jumps the water hole from the bank, Fire tries the crate before the torch, Water drops down the lava hole), lengthen with a real phase, then NOTES, recovery.mjs.
