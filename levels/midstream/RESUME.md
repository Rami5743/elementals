# Midstream — resume

**Design.** Both bridges to the island hang from one rope, so a bridge holds you only while somebody stands on the other at the bottom of its pit. Water is the only one who can wade round to the far bank to sink P2, and Fire, home already, must drop back onto P2 as the weight and then walk out through his lava.

**Passes.** `node kit.mjs check midstream`: no problems; solved in 32.8 s (par 70 s), 2/2 gems, no deaths, both idle tests, both shortcut scripts fail for the right reason, all four computer-partner games. `node levels/midstream/recovery.mjs`: 5/5 mistakes recover with no death. `node tools/novelty.mjs midstream`: PASS (invented), coined `counterweight-walks-out-of-its-own-pit`. `tools/audit.mjs --fast`: ok.

**Fails.** Nothing.

**Next.** Finished: build and catalog regenerated in the same commit. Only player feedback would change it.
