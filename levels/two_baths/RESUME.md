# RESUME — two_baths (2p, Fire + Water, motor off, order 187)

Design: one rope with two pans whose bottom stops lie in two different baths (lava under the left,
water under the right), so only the bath's owner can ever step off a pan at the bottom, and since
Fire, Water and the one crate all pull 1 on the rope, every ride down lifts somebody else up.
The party has to use the crate and the ballast to get each owner down to their bath's work and
both back up, in an order the weights force.

Passes: level.json valid; scripts solve it (11.1 s, both gems).
Fails: check: "the others finish without water" - the crate alone outweighs pan B's 0.5 ballast, so
Fire sends it down alone and needs nobody.
Next: redesign the gating with the search model (scratchpad two_baths/model.mjs) so both are needed.
