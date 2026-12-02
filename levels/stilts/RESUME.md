# Stilts: resume notes

**Design.** Two sludge pits are crossed on stilts: one-tile upright doors standing twelve tiles up from the
sludge, alternate stilts wired straight and inverted to the same keys, so only half the causeway stands at
a time; a door opens from the bottom with its top fixed, so a stilt keeps bearing whoever stands on it for
its height x 8 ticks (about 1.5 s) after its key turns, while a closing stilt's top is a floor at once, so
every tap of a key makes the whole causeway stand for a moment and the walker must be on the new half when
it runs out. Each causeway's keys sit on its two banks and each is somebody's own: near bank heavy plate
(Earth), island key at the end of a water crawlway (Water), island heavy plate (Earth), far key at the end
of a lava crawlway (Fire), so the relay order is forced: Earth sends Water and Fire to the island, Water
brings Earth, Earth sends Fire on, Fire brings the other two.

**Status.** Design only; probe confirmed the stilt grace (12-tile door holds Fire ~89 ticks after its key).
**Next.** Generator in scratchpad/stilts/gen.mjs, then solution.mjs.
