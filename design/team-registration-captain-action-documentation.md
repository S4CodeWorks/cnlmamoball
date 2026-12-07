# Captain correction action · native handoff · 2026-10-09

The narrow Light refinement replaces 18 combined captions with secondary “Identificado pela lista” and an adjacent blue “Alterar” text button. The [brief](team-registration-captain-action-brief.md), [metadata](team-registration-captain-action-metadata.json), [24 native snapshots](team-registration-captain-action-native/) and [14 direct native PNGs](team-registration-captain-action-previews/) are the evidence. The [full review](team-registration-captain-action-review.md) found one component-organization defect; the [scored-fix verdict](team-registration-captain-action-verdict.md) returns **ship**, resolving that defect without an immediate visible regression. It scores the correction rather than repeating the whole review.

The row preserves existing semantic Light paints and Manrope Caption (12px/16px Regular) and Label (14px/20px Medium). Caption/action have an 8px gap and remain adjacent at 320/390/768/1024/1440/2560px. The action has a minimum 44×44px target, 8px padding/radius and a 61×44px default footprint; Focus measures 65×44px with a 2px inside stroke. Hover uses the incumbent pale blue fill. Replacing a 16px caption with a 44px row produces 28px of automatic vertical reflow; unchanged overall heights are not claimed. No raster assets, fonts or icons were added.

Reusable set **Inscrição / Captain correction** (`110:12506`, parent `104:2507`) exposes `State=Default|Hover|Focus|Disabled`. It persists at `(0,1800)`, sized 358×272px, with four 310×44px variants, 16px separation and 24px padding. The overlapping-master defect is resolved in the final set snapshot and capture.

| State | Component | Action frame | Label |
| --- | --- | --- | --- |
| Default | `110:12490` | `110:12488` | `110:12489` |
| Hover | `110:12495` | `110:12493` | `110:12494` |
| Focus | `110:12500` | `110:12498` | `110:12499` |
| Disabled | `110:12505` | `110:12503` | `110:12504` |

Metadata maps all 18 source captions, parents, roots, replacement instances and action IDs. Sending roots `105:7049` and `105:10522` use Disabled; the other 16 replacements use Default. The exact recorded public variant API is State; text node IDs above identify the native labels without implying additional exposed text properties.

Six stored reaction reads establish approximately 120ms dissolve/ease-out finite navigation:

| Source | Destination |
| --- | --- |
| Desktop review `105:9180`, action `I110:12563;110:12488` | Desktop selector `110:12582` |
| Mobile review `105:9588`, action `I110:12567;110:12488` | Incumbent 390px selector `105:10271` |
| Removed fixture `105:10811`, action `I110:12575;110:12488` | Incumbent 390px selector `105:10271` |
| Desktop selector back `110:12593` | Desktop review `105:9180` |
| Desktop selector cancel `110:12644` | Desktop review `105:9180` |
| Desktop selector choose `110:12623` | Desktop review `105:9180` |

The three new Alterar actions demonstrate fixture navigation. Other selector options, including `110:12641`, remain static; selection does not demonstrate actual editable input. No actual AI parsing, API, form, persistence, app or browser verification occurred, and no application changes were made. Earlier registration/icon records remain historical; these latest captain-action snapshots and captures govern this refinement. Normative DESIGN.md frontmatter/tokens and `.impeccable/design.json` remain unchanged.
