# Score alignment review

Disposition: **ship**.

## persistence

The correction lives in the club and Jogos stylesheets, scoped to their horizontal-layout breakpoints (1280px and 600px respectively). Existing compact stacked rows remain in force below those breakpoints. No functional changes are required for this request.

## fidelity

The supplied screenshot shows the score detached from the home name and the away crest intervening before the away name. The new club desktop capture places the score directly between Aurora FC and Atlético Paulista, with crests outside the pair. Jogos follows the same arrangement, including the narrower 768px capture. This satisfies the explicit screenshot feedback while retaining the existing page design.

## ceiling

The local alignment is clear and balanced: both names have equal 24px spacing from the score, confirmed by the supplied measurements for every visible horizontal score across both themes. The representative desktop club, tablet Jogos, and mobile Jogos captures show readable names and scores without clipping. Mobile retains the established two-row score presentation. The evidence covers initial 1000px-high viewports; this review does not claim a full scroll-content or functional audit.

## material_fixes

None within the requested alignment correction. The supplied overflow checks are false at all twelve route/theme/width combinations, and the layout detector reports no findings. Hidden horizontal-score measurements on compact layouts are not alignment evidence; those layouts are assessed through their stacked presentation.

## keep

Keep the equal spacing around horizontal scores, crests on the outside, natural-width names with wrapping where necessary, and the compact stacked score rows. Preserve the current typography, card geometry, theme palette, and match metadata hierarchy.
