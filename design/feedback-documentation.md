# Feedback de ações · native handoff · 2026-10-08

Native editable Light/Dark extension of the approved CPM world. Application, authentication, database, Admin workflows and deployment are unchanged. The [initial independent review](feedback-review.md) inspected all 58 required native captures and identified one material icon/API issue. The [final scored-fix verdict](feedback-verdict.md) returned **ship**: that issue is resolved, with no fix-batch regressions observed and no remaining material fixes. The final verdict covers the scored correction; it is not a second whole-surface review. Both reviews retain Figma-only scope.

## Artifact and coverage

[Direction contract](feedback-brief.md), [native metadata](feedback-metadata.json) and [122-callsite source inventory](feedback-source-inventory.json) define the scope. Four new pages are Feedback · Components (`84:15701`), Feedback · Light (`84:15702`), Feedback · Dark (`84:15703`) and Feedback · Interações (`84:15704`).

Four component sets contain 40 variants: Light/Dark × Wide/Compact × Success, Undo, Restored, Copied, Pending, Error, Warning, Info, Focus and Long. Twenty-four catalog boards repeat 60 parameterized examples in both themes and layouts; four additional control/inline-validation boards make 28 boards total. These cover saved items/favorites, reminders/read state/share, account/registration, staff publishing/matches/clubs/competitions and recovery/stress examples. Generic errors parameterize entity names. Product-specific field validation remains beside the relevant field; this is family coverage, not one plate for every source message or backend exception.

Twelve context scenes extend exact approved Partida roots at 320, 390, 768, 1024, 1440 and 2560px, in both themes. These scenes retain original match content/artwork; no new news, saved or staff page redesign is implied by the catalog. Fourteen isolated Salvos feedback prototype stages represent Removed, Restored, Saving, Failed, Retrying, Saved and Dismissed in each theme.

## Component API

[Exact native API export](feedback-component-apis.json) is authoritative for complete property names and defaults. Each set has Theme, Layout and Kind variants plus editable Message/Action text; Action appears on the applicable variants.

| Set | Native ID | Message property | Action property |
| --- | --- | --- | --- |
| Feedback / Light / Wide | `84:16201` | `Message#84:118` | `Action#84:119` |
| Feedback / Light / Compact | `84:16202` | `Message#84:126` | `Action#84:128` |
| Feedback / Dark / Wide | `84:16203` | `Message#84:134` | `Action#84:136` |
| Feedback / Dark / Compact | `84:16204` | `Message#84:142` | `Action#84:144` |

Every Kind exposes its own `Icon_<Kind>#…` INSTANCE_SWAP property. Use the exact identifier from the API export; a single shared StatusIcon property is obsolete. Distinct properties prevent an icon swap from changing sibling defaults. Default roles are bookmark for Success/Undo/Focus, check for Restored, share for Copied, native progress for Pending, alert for Error/Long, bell for Warning and shield for Info. The correction preserves all 280 existing usage icon choices. [Icon correction audit](feedback-icon-fix-audit.json) records the final native/API checks.

## Visual contract

Feedback reuses existing semantic paints, spacing, radius and text styles: surface/menu, text/primary, text/secondary and action/primary; Manrope UI text (14/20), shared outline icons (20px), surface corners (16px) and action/close hit areas (44px). Existing Barlow Condensed remains on contextual sports headings. No global token, YAML frontmatter or `.impeccable/design.json` change is required.

Wide/tablet feedback is bounded at 440px; desktop places it lower-right. Compact uses available width minus 32px, with 16px side gutters above bottom navigation. Long messages wrap without ellipsis; Compact moves applicable actions to a separate row. A transient host overlays a small portion of underlying content. Safe-area and keyboard-aware positioning remain runtime obligations.

Pending displays an indeterminate line, without percentage. Error combines icon, explicit problem and useful recovery. Focus specimens and Default/Hover/Focus controls document visible treatment, without proving keyboard behavior.

## Prototype and motion evidence

[Stored reaction audit](feedback-reaction-audit.json) records 16 native reactions with matching destination IDs: Undo → Restored; Saving → Failed → Retrying → Saved; and applicable close controls → Dismissed, in each theme. Saving/Retrying use synthetic 1600/1200ms stage delays with 120ms ease-out dissolve transitions. These delays illustrate a request result and do not represent automatic dismissal, network requests or persistence.

[Motion context](feedback-motion-context.json) and metadata record one native 180ms Position preset with an 8px move on Light Removed feedback (`84:22685`, preset `AnimationPresetId:84:23213`). This Motion-context read predates the later prototype-heading correction, as its `_evidenceNote` records. The final motion reread failed after MCP transport closed; the original native preset read is preserved while final root geometry/PNG evidence is current. Playback/video, entry/exit opacity, progress looping and a complete motion system are not certified.

## Implementation obligations

Use one transient host. Intended dismissal: success/copied/restored 4s; Undo/info 8s; errors/permission warnings until dismissed or resolved; pending until settled. Pause dismissal on hover, focus and document inactivity. Queue distinct actions; replace updates for the same operation; retain actionable errors rather than allowing the latest arrival to obscure them.

Announce once through polite status; immediate blocking failures may use alert. Preserve focus; Tab reaches named actions/close, and Escape closes only the focused host. Reduced motion uses immediate state replacement and static busy indication. Target entry is 180ms ease-out with 8px rise/opacity, exit 120ms; progress loops only while pending. These are future host specifications, not native functionality.

Confirm saved preferences only after persistence settles. Existing saved-resource restoration has a real incumbent path, but other Undo examples require a proven reversible mutation contract before implementation. Do not attach Undo to account deletion, delivered publication, denied registration or dependent-resource deletion without rollback support. Reminder acknowledgement confirms stored preference, without claiming notification delivery. Permission recovery opens relevant settings/help. Native share cancellation is silent; copied confirmation follows successful clipboard access only. Preserve current authentication confirmations and inline validation facts.

## Evidence and limits

[Native audit](feedback-native-audit.json), [PNG exports](feedback-previews/) and [native root records](feedback-native/) provide 58 required roots: four component sets, 28 boards, 12 contexts and 14 stages. Direct exports use node-derived names (`84-….png` / `.json`); contact sheets are derived navigation aids. Native metadata carries original Partida base IDs and root/destination mappings. The new shared progress icon has a direct [SVG export](feedback-assets/84-15724.svg) and [native source record](feedback-native/84-15724.json); all other icons reuse original shared masters recorded in the API/metadata. All raster output is native Figma export; no generated raster comp or app screenshot is used.

Opaque semantic-token contrast samples range from 4.56:1 to 18.31:1 in the recorded text/action pairs. Those calculations, static focus specimens and native bounds do not establish runtime WCAG conformance. No HTML detector applies because no browser code was produced. Fixtures execute no save, Undo backend, clipboard/share, permission grant, publication, delivery, real timer/queue, ARIA or reduced-motion logic. Implementation requires real operation wiring and browser keyboard, screen-reader, touch, viewport/keyboard/safe-area and motion verification. Prior screen design/implementation reviews retain their original scopes.
