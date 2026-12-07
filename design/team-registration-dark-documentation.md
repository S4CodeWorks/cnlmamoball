# Inscrição de time Dark · native handoff · 2026-10-10

The existing team-registration specification now has an editable native Dark counterpart. This ordinary extension preserves the approved Light flow, icon refinement and captain correction action. It establishes no new visual world, application behavior or database operation. [Brief](team-registration-dark-brief.md), [metadata](team-registration-dark-metadata.json) and [audit](team-registration-dark-audit.json) define the exact scope.

## Native inventory and responsive coverage

Five separate pages contain principal screens (`111:4735`), components (`111:4736`), states (`111:4737`), finite prototypes (`111:4738`) and icons (`111:4739`). The icon board is `111:4740`. There are 60 scene roots: 18 principal, 23 states and 19 prototype fixtures. Principal scenes cover all three stages at all six widths:

| Width | Lista | Elenco | Enviada |
| --- | --- | --- | --- |
| 320 | `111:7363` | `111:7449` | `111:7845` |
| 390 | `111:6795` | `111:6881` | `111:7277` |
| 768 | `111:7931` | `111:8017` | `111:8413` |
| 1024 | `111:8499` | `111:8627` | `111:9113` |
| 1440 | `111:6053` | `111:6181` | `111:6667` |
| 2560 | `111:9241` | `111:9369` | `111:9855` |

Exception specimens cover empty/parsing/failed/manual/edit/add/optional/captain/external/replace/duplicate/invalid/sending/error/closed/removed/minimum/capacity/excess/taken. Most are 390px; edit, invalid and closed also have 1440px specimens. Prototype copies use 390/1440px, including a dedicated desktop captain picker. Metadata supplies every root/source mapping and instance node map; its component source names retain some historical Light wording, while the [native API readback](team-registration-dark-component-apis.json) records the actual Dark master names.

## Component APIs

Seven separate Dark form/feedback roots preserve editable text, captain visibility and captain-action states:

| Native master | ID | Exact API |
| --- | --- | --- |
| Inscrição / Player row / wide · Dark | `111:5215` | `Nick#104:0` TEXT; `ID#104:1` TEXT; `Captain#104:2` BOOLEAN; `Discord#104:3` TEXT |
| Inscrição / Player row / compact · Dark | `111:5239` | `Nick#104:4` TEXT; `ID#104:5` TEXT; `Captain#104:6` BOOLEAN |
| Inscrição / Paste panel / wide · Dark | `111:5265` | `Source#105:7` TEXT |
| Inscrição / Paste panel / compact · Dark | `111:5292` | `Source#105:8` TEXT |
| Inscrição / Field · Dark | `111:5316` | `Label#105:9` TEXT; `Value#105:10` TEXT |
| Inscrição / Feedback undo · Dark | `111:5325` | No exposed properties |
| Inscrição / Captain correction · Dark | `111:6036` | `State` VARIANT |

Wide and compact rows retain their incumbent property suffixes. Source properties expose the supplied paste fixture as editable Figma text; this is not runtime input. The captain set exposes `State=Default/Hover/Focus/Disabled`; variant IDs are `111:6037`, `111:6041`, `111:6045`, `111:6049`. Adjacent blue **Alterar**, the secondary caption and 44px target remain. Sending retains disabled correction. The 24 icon components have no exposed properties; exact names/IDs are in the API readback and Light→Dark mapping in metadata.

## Incumbent palette and visual authority

The existing Dark roles resolve to page `#0C1017`, header `#111824`, card/inactive step `#151E2B`, editable field `#202D40`, primary text `#EDF2F9`, secondary text `#B8C4D6`, action `#7BAAFF` with ink `#0B1628`, and selection `#203F6A/#C5DCFF`. Editable boundaries retain the existing Dark input-border role. Original geometric icon strokes follow their semantic role. Manrope controls/body and Barlow Condensed headings, existing responsive geometry, 44px controls and 12px/16px corners remain incumbent. This handoff does not redefine normative system tokens.

The first review found white fallback cards despite Dark role metadata. [Palette correction](team-registration-dark-palette-fix.json) records 5,392 native COLOR binding calls and 5,392 corrected paint lists, using exact RGB resolved through existing Dark alias chains alongside retained binding metadata. Binding-only writes had retained the earlier rendered fallback. Updated native JSON and captures establish the corrected visible layer; string metadata alone is insufficient evidence of paint resolution.

## Behavior and finite prototype limits

Paste → review → send preserves required nick/game ID, optional Discord, independent revisable captain, case-sensitive identity strings, 5–10 players and four-character tag limit. Confirmation explicitly means pending staff review. [Reaction readback](team-registration-dark-reactions.json) records 45 native actions remapped to valid Dark roots; audit reports no invalid destinations or mapped text changes. Approximately 120ms dissolve fixtures illustrate navigation, edits, removal/Undo, captain correction, failure/recovery and sending. Blank manual/add/external saves remain bounded specimens.

These finite fixtures do not parse with AI, accept free form input, call real APIs, persist or submit data. Real validation, clipboard/input behavior, parsing, captain persistence, staff submission, keyboard/ARIA, reduced motion and browser responsiveness require future implementation and verification. Native review is not runtime accessibility conformance.

## Assets, provenance and evidence

The official header/logo artwork is preserved. Dark icons clone the existing authored registration symbols and retained incumbent geometry; no replacement icon family, font or generated imagery was introduced. Emoji inside the supplied pasted text are fixture data.

- [Native JSON directory](team-registration-dark-native): 68 parseable snapshots, comprising 60 scenes, the icon board and seven form/feedback roots.
- [Preview directory](team-registration-dark-previews): 62 direct native Figwright PNG captures (60 scenes, component sheet and icon board), plus six derived contact sheets `contact-0.png` through `contact-5.png`. All 68 PNG headers and dimensions were checked during documentation.
- [Native SVG directory](team-registration-dark-icons-svg): 24 exports of the Dark icon masters. These are vector provenance; review PNGs are not shipping raster assets.

The palette correction record identifies final native recapture on 2026-10-10 and contacts derived directly from those PNGs with `/tmp/cpm-registration-dark-contacts.mjs`. No AI imagery or added shipped raster asset is claimed. The documentation pass read all evidence manifests, parsed all native snapshots and checked PNG signatures/dimensions; it did not modify Figma or rerun a browser/detector.

## Review and preserved boundaries

The [initial independent review](team-registration-dark-review.md) returned **fix** for ineffective paint bindings/fallbacks and refreshed evidence. The [final scored-fix verdict](team-registration-dark-verdict.md) returned **ship**: both findings resolved, no visible palette-fix regression and no remaining fixes. This verdict covers those two scored corrections for the native Figma specification; it is not a second full review or application acceptance.

Only new `111:` Dark scope was edited by authoring. Light source nodes, application, authentication, Supabase, deployment, normative DESIGN.md frontmatter/tokens and `.impeccable/design.json` remain preserved. Prior reviews keep their historical scopes. No new system rule is inferred from fixture limitations or the corrected fallback defect.
