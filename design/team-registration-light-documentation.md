# Inscrição de time Light · native handoff · 2026-10-09

The editable native specification extends the incumbent CPM world. The [independent finish review](team-registration-light-review.md) returned **ship**, with no material fixes pending. This is design acceptance; the existing application remains unchanged.

The [direction contract](team-registration-light-brief.md) establishes paste-first registration: Importar → Revisar → Enviar. The official header/logo, Manrope UI text, Barlow Condensed sporting headings, incumbent Light white/page/subtle/blue roles, 44px actions and 12px/16px corners remain the authority. No normative token, frontmatter or `.impeccable/design.json` change is needed.

## Inventory and responsive coverage

[Metadata](team-registration-light-metadata.json) is the node inventory and current link map. Pages are Light (`104:2506`), Components (`104:2507`), Estados (`104:2508`) and Protótipo (`105:9099`). [Native JSON](team-registration-light-native/) contains 69 snapshots: 59 scene roots and ten reusable masters/icons.

The three principal scenes, Lista/Elenco/Enviada, each cover 320/390/768/1024/1440/2560px, totaling 18 roots. There are 23 exception specimens: empty, parsing, failed, manual, edit, add, optional, captain, external, replace, duplicate, invalid, sending, error, closed, removed, minimum, capacity, excess and taken; edit/invalid/closed additionally cover 1440px, with the other specimens at 390px. Eighteen separate finite prototype copies cover principal 1440/390px paths and selected exceptions; these are separate from the principal/state inventory.

[Previews](team-registration-light-previews/) contains 59 direct native PNG exports and five derived contact sheets (`contact-0.png` through `contact-4.png`). Width coverage is sampled design geometry, not browser breakpoint verification. Compact roster rows preserve nick/game ID and tap-sized edit/remove controls; optional Discord is available in editing, while wide rows expose it directly. The raw-list specimen deliberately clips scrollable content while keeping actions visible.

## Exact native component APIs

These keys are evidenced by child `componentPropertyReferences` in exported native JSON, with row keys corroborated by metadata. The exports do not include full property-definition objects; no unobserved variant/default API is inferred.

| Master | Node | Observed property bindings |
| --- | --- | --- |
| Player row / wide | `104:3350` | Text `Nick#104:0`, `ID#104:1`, `Discord#104:3`; visibility `Captain#104:2` |
| Player row / compact | `104:3367` | Text `Nick#104:4`, `ID#104:5`; visibility `Captain#104:6` |
| Paste panel / wide | `104:5937` | Raw-list text `Source#105:7`; nested primary-button text `Label#2:10` |
| Paste panel / compact | `104:5950` | Raw-list text `Source#105:8`; nested primary-button text `Label#2:10` |
| Field / Light | `105:11173` | Text `Label#105:9`, `Value#105:10` |

Wide/compact row masters are 784×96px and 310×108px with 12px corners. Paste masters are 960×468px and 358×532px with 16px corners. These are master dimensions, not universal fixed layout requirements. The field master is 336×68px. Row edit/remove source controls are `104:3344`/`104:3347` wide and `104:3361`/`104:3364` compact.

Five original editable geometric SVG icon masters complete the ten additions: clipboard `104:3318`, edit `104:3321`, trash `104:3324`, plus `104:3327`, hash `104:3330`. They use 20px frames and 1.5px vector strokes with incumbent semantic ink binding. Official artwork and existing shared controls are reused; pasted community emoji are source content, not the interface icon system.

## Identity and submission contract

Team name/tag and player nick/game ID are required; Discord and imported position are optional. Preserve case-sensitive alphanumeric game IDs and Discord snowflakes as strings. The team tag is at most four characters and a complete roster contains 5–10 players. The Real Crime/RC source contains eight players; its trailing empty ninth marker is ignored. Supplementary capacity/minimum/conflict examples are illustrative fixtures, not new club facts or persisted records.

Parsed values are reviewable suggestions. The source's captain mention matches ghsetw's Discord exactly; the identified captain remains revisable. Captain identity can be entered separately and must not be inferred from nickname or the registration submitter. Manual entry, editing, addition/removal, original-list replacement, identity conflicts, capacity limits, optional Discord, regulation consent, sending/retry and closed registration have distinct specimens. Missing/duplicate/taken identities and roster limits visibly block submission. Success means “Inscrição enviada” and “Em análise”, pending staff review, never approved membership.

## Finite prototype and evidence limits

[Stored reaction reads](team-registration-light-reactions.json) record 39 native actions; metadata's current links match that inventory. Transitions are NAVIGATE with DISSOLVE/EASE_OUT at approximately 120ms and scroll reset. The mobile path runs paste → parsing → review → sending → pending confirmation; parsing and sending use one-second AFTER_TIMEOUT fixtures. Principal scenes also retain direct demonstration links.

Selected fixture interactions demonstrate moneyfpaper editing, neji removal/Undo, ghsetw captain selection and original-list replacement. Blank add/manual/external save actions remain disabled; entering arbitrary values is unsupported. The desktop path and exception routes are bounded demonstrations, not a fully functional registration prototype. No actual AI parsing, clipboard access, free-form input, API, database write or persistence is established.

Provenance is the persisted editable native nodes and their direct PNG/screenshots; contact sheets derive only from those captures. These images are documentation evidence, not new shipping raster assets. No credentials are included. Static/native review does not verify browser focus, keyboard/ARIA, live validation, reduced motion or accessibility conformance. Implementation, real parsing/identity recovery and browser validation remain future work. No application build/runtime check applies to this documentation-only native-design completion.
