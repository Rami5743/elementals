# RESUME: still_aboard (3p, motor off)

Design (current build): a pulley counts a flier on the pan they left until they land, so Fire leaves the
counterweight pan by the gale and hovers on the cap plate that opens Earth's gallery door while still
holding Earth up; later someone must really land to let Earth back down.

Passes: `kit.mjs check` passes (31.0 s, 3/3 gems, 3 shortcuts fail for the right reasons).

PROBLEM: this is not a new idea at 3 players. `rope-keeps-the-jumper` is already in tools/ideas.mjs
(used by airborne_escrow, 3p), and Windage (`windage`, 3p, Fire+Water+Earth) is nearly the same level
(Earth on the lift, light counterweights blown off the pan, landing lets Earth down). Do NOT publish
as is; the coined key `hover-still-weighs-the-pan` was a duplicate and is not committed.

Measured (probe): a seesaw forgets a rider the instant they leave it by the wind (tilt goes straight
back), while the rope keeps them until they land. Next: rebuild the core around that contrast (two
weighing machines at the foot of one gale that disagree about a flier), or give up and report.
