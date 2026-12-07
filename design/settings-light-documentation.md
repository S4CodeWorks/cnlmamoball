# Configurações Light · native handoff

Completed 2026-10-10 as an ordinary extension of the established CPM Light world. This record describes editable native Figma artifacts; the application remains unchanged. [Direction contract](settings-light-brief.md) and [independent review](settings-light-review.md) define the bounded acceptance.

## Native sources and coverage

[Metadata](settings-light-metadata.json) identifies Screens `112:18996`, Components `112:18997`, States `112:18998` and Prototype `112:18999`. Settings and Profile each have principal references at 320, 390, 768, 1024, 1440 and 2560px: 12 principal frames, 30 separate states and 22 prototype fixtures. [Native snapshots](settings-light-native/) contain 70 JSON files; [previews](settings-light-previews/) contain 67 individual PNGs and six contact sheets. Three new [native SVG icons](settings-light-icons-svg/) represent sun, device and logout; existing logo, vector artwork, fonts and semantic variables are reused. No new raster artwork or font is introduced.

## Visual continuity

White surfaces sit on the incumbent neutral canvas with dark text and blue controls. Manrope supplies UI text and Barlow Condensed the compact heading hierarchy; existing caption, label, body and title roles remain authoritative in root DESIGN.md. Rounded controls and quiet section grouping retain the incumbent shape vocabulary and 44px action treatment. Desktop identity/navigation rail begins in the supplied 1024px references; 320–768px references use compact identity followed by sequential sections. Theme choices use miniature UI previews, and notification preferences use icons, explicit labels and switches. These are surface compositions, not new global tokens.

## Components and states

[Exact native APIs](settings-light-component-apis.json) record Switch `State` (On, Off, Loading, Disabled, Focus), Theme choice `Theme` (Light, Dark, Auto) and `State` (Default, Selected, Hover, Focus), and Delete confirmation `Account email`. Reused Auth / Nick exposes `Value`; Action / Primary exposes `Label` and Default, Hover, Focus, Disabled, Loading states. Native hover/focus specimens describe intended appearance only.

Coverage includes selected appearance, push on/off/busy/blocked/unsupported/error, empty competitions and signed-out account. Profile is nick-only editing with initial avatar, locked e-mail and read-only role; unchanged, dirty, invalid, saving, error, saved and unsaved-exit references are separate. Sharing, sign-out and permanent deletion have illustrative feedback/confirmation states. Deletion explains account/profile removal while registered match results remain independent, retains account identity, distinguishes keep/delete and provides busy/error/completed references without Undo. It does not promise removal of local browser favorites. Password reset reuses the existing recovery flow.

## Finite prototype and finish

[Audit](settings-light-audit.json) and [reaction readback](settings-light-reactions.json) record 36 stored actions, 36 read-back actions and 36 matched actions, with no mismatches or invalid destinations. Fixture transitions use a finite native navigation graph, including illustrative saving/recovery sequences; this is not arbitrary input, a real timer or a persistent state machine.

The final reviewer disposition is **ship** for the four scored fixes: truthful local desktop navigation, preservation of the dirty nick beneath Unsaved, blocked Settings beneath PushHelp with return to its caller, and recovery secondary links to Login plus restored code verification → new password. Same-path refreshed captures and rebuilt contacts support that bounded verdict. It is not a second whole-surface review; earlier review observations remain historical.

## Implementation boundary

No website implementation, real authentication, account deletion, permission prompt, push operation, API/database mutation or persistence occurs in this task. Fixture account identities and outcomes are illustrative. Runtime navigation, input validation, sharing, recovery, destructive handling, browser permission states and fetch/retry wiring require implementation. Keyboard/focus/ARIA, contrast conformance, reduced motion, responsive browser behavior and real provider rendering still require runtime verification. This acceptance preserves earlier screen reviews and implementation scopes; it does not establish a Settings Dark counterpart.

No token/world change is canonized. Pre-existing system drift and runtime gaps are outside this documentation pass; native fixture styling and outcomes must not be promoted into global rules or runtime guarantees.
