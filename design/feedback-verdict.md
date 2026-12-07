## verdict

1. Resolved — the same `design/feedback-previews/84-16204.png` now visibly shows bookmark for Success/Undo/Focus, check for Restored, share for Copied, progress for Pending, bell for Warning, shield for Info and alert for Error/Long. All four recaptured set PNGs retain the original geometry, colors, wrapping and controls. Current native JSONs bind each Kind to its independent `Icon_<Kind>#` property; all 40 master icon references match their corresponding API defaults and refreshed metadata. An independent comparison of the 280 preserved usage choices against current native JSON roots finds zero mismatches; Dark Compact saved/favorite, long-copy context and pending fixture recaptures preserve those choices. All 58 required PNGs remain present with matching headers/bounds; inspected correction captures are valid. No regressions from this fix batch observed.

## remaining

Clear. Ship covers the scored fix, not the whole surface. The original full review retains its Figma-only scope; this verdict certifies neither motion playback nor future browser/persistence/queue/ARIA/reduced-motion behavior.

disposition: ship
