# RESUME — both_banks (4p, motor off, order 384)

**Design.** Both gates open only while a key on EACH bank is held (`required: 2`, one plate west, one east), so nobody is ever first through, the two holders can never use the gate they hold, and every crossing needs a stand-in: the west gate's keys sit over Fire's lava and Water's pool (only those two, or the one floating crate, can hold them), the east gate's are Earth's heavy plate (or the stone) and Air's turbine (timed, the one key that outlasts its holder). The crate starts doing Water's job and has to be moved to do Fire's; the stone does Earth's; and on Air's last spin Air must cross west through both gates while Water still holds hers, before Water herself runs east.

**Passes:** solution wins in 32.3 s (sludge-sill gates, crate down Air's chute into the lava, stone rolls onto heavy plate, two turbine spins). Generator: scratchpad both_banks/gen.mjs.
**Fails:** nothing in check; still no gems, no shortcuts, no NOTES/meta/ideas key.
**Next:** add a phase (lengthen with puzzle), answer ? notes (shortcut scripts trying the holds), gems via tools/gem-spots.mjs, NOTES/meta/ideas key.
