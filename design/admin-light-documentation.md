# Admin Light · native design documentation

This is an ordinary extension of the existing CPM visual world. [DESIGN.md](../DESIGN.md) and [.impeccable/design.json](../.impeccable/design.json) remain unchanged. The club-first composition belongs to this surface; it is not a new global design rule. No application, authentication, database or deployment change is represented here.

## Evidence and scope

Sources checked: [PRODUCT.md](../PRODUCT.md), [confirmed brief](admin-light-brief.md), [grounding](admin-light-grounding.json), [metadata](admin-light-metadata.json), [component APIs](admin-light-component-apis.json), [native audit](admin-light-native-audit.json), [reaction readback](admin-light-reaction-audit.json) and the four programmatically sampled [native page snapshots](admin-light-native/final-page-0.json). Page snapshots 1, 2 and 3 contain states, components and prototype respectively. [Capture report](admin-light-capture-report.json) indexes the native PNG exports. This documentation is a source inspection, not a separate visual acceptance review; [finish review](admin-light-review.md) records that assessment and its correction requirements.

Native page IDs: screens `120:39518`, components `120:39519`, states `120:39520`, prototype `120:39521`. Metadata enumerates 84 scenes: 33 at 1440, 46 at 390, two at 320 and one each at 768, 1024 and 2560. Broad operation coverage is at 1440/390; the other widths are bounded entry references, not a complete responsive matrix. There are 26 finite fixtures. Reaction readback records click destinations and approximately 120ms dissolve transitions; this establishes authored links, not successful playback or persistent behavior.

## Colors

The inspected native components reuse incumbent Light semantic bindings: white header/card surfaces (`surface/header`, `VariableID:2:57`) and the neutral page (`surface/page`, `VariableID:2:56`), dark ink, restrained blue actions and selected context. Their canonical palette remains the root frontmatter. No new palette or one-off defect value is promoted into the global token system.

## Typography

Observed screen text uses Manrope at 12, 14 and 16px and Barlow Condensed at 28 and 32px. The incumbent caption, label/body and section/title roles remain authoritative. Condensed type carries club identity and headings; Manrope carries player identifiers, actions and navigation. The reviewer-requested normalization of the 390 roster shell/return and footer is a correction to these roles, not a new type scale.

## Layout

Desktop Clubes `120:39551` keeps the club selection and roster together. Compact roster `120:39842` is a separate detail with explicit return; fixture list/detail roots are `120:48892` / `120:48980`, and saved roster is `120:50945`. Ten capacity segments communicate the roster slots. These are this admin surface's established composition, not a prohibition on other CPM layouts.

## Elevation & Depth

The sampled component geometry uses flat tonal surfaces and borders. No new shadow vocabulary is established by this extension. Native focus/state specimens are visual references; implemented keyboard handling, focus containment/return and reduced motion still require browser verification.

## Shapes

Player and club rows have softly rounded corners (12px), with 12px internal padding. The player master is 752×76px with 16px horizontal spacing; the club master is 288×80px with 12px spacing. These are observed master dimensions, not fixed responsive implementation constraints. Confirmation uses 12px corners, 24px padding and 24px vertical spacing.

## Components

| Native asset | ID | Authored property API |
| --- | --- | --- |
| Player row / wide | `120:39541` | `Nick#120:13`, `GameID#120:14`, `Position#120:15` (text); `Captain#120:16` (boolean) |
| Club row | `120:39550` | `Name#120:17`, `Detail#120:18` (text) |
| Action set | `120:44991` | `Label#120:21` (text), `Show icon#120:22` (boolean); `State` = Default / Hover / Focus / Disabled; default master `120:44981` |
| Confirmation | `120:48291` | `Question#120:23`, `Description#120:24` (text) |
| Textarea / Light | `120:50839` | `Label#105:9`, `Value#105:10` (text; inherited property identifiers retained) |

Shell references `120:42566` (1440) and `120:42676` (390) accompany the five new reusable assets. Existing CPM components, original logo and original vector icon vocabulary are reused. Destructive actions retain readable labels; the review required trash symbols rather than navigation chevrons for removals.

## Do's and Don'ts

- Do preserve semantic bindings and literal approved geometry when implementing; the incumbent Semantic Binding and Literal Fidelity rules remain in force.
- Do preserve nick/game ID, captain context, optional Discord and roster capacity (5–10), alongside competition memberships and protected confirmations.
- Do keep explicit unknown sporting outcomes. MamoBall has no penalties; W.O. does not create an automatic score and tied results do not establish a winner.
- Do distinguish news publication/deletion from announcement drafts. Do not infer news drafts, news editing or scheduled publication from these fixtures.
- Do not treat synthetic transitions, pending specimens or success acknowledgements as real writes, authorization or data persistence.

No new durable global rule is required. Pre-existing root narrative statements about older screen implementation status can lag PRODUCT.md; this pass preserves that historical drift rather than silently rewriting unrelated acceptance. Reviewer findings and pending runtime validation are not canonized as design-system values. Final visual disposition belongs to the independent review after refreshed captures, not this documenter pass.
