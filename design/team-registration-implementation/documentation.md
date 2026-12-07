# Inscrições · implementation documentation

This ordinary extension implements only Inscrições at `/inscricoes`; Settings remains deferred. The [brief](brief.md) and [implementation handoff](implementation.md) retain the incumbent CPM world. PRODUCT.md, DESIGN.md, normative frontmatter/tokens and `.impeccable/design.json` remain unchanged: historical native-only records retain their original scope, and this record establishes the current runtime status.

## Shipped system

Native Light/Dark registration frames plus later original-icon and captain-action refinements govern fidelity. Grounding remains in `grounding/`; twelve authored vectors ship in `public/cpm-icons/registration/`. The official logo, semantic CPM palette, Manrope UI and Barlow Condensed headings remain authoritative.

`app/cpm-registration.css` implements a centered 960px content maximum and 24px group rhythm, with 80px desktop, 24px intermediate and 16px narrow gutters. Below 1024px, fields/actions stack and compact roster rows retain identity/action columns. Display headings use 32/40px and 28/32px; UI uses 14/20px and captions 12/16px. Cards retain 16px corners, controls/rows 12px, and actions at least 44px. Flat semantic surfaces supply depth. Paired tonal edit/delete controls, primary-dark Light pictograms, accented roster count, intrinsic desktop paste actions and left-aligned primary labels reflect the final fidelity corrections. These are surface applications, not new global tokens.

`components/screens/RegistrationScreen.tsx` reuses shared `CpmAction`/`CpmPopover` from `components/ui/CpmUi.tsx`; the action gains form type, disabled and busy support while retaining defaults. Focus uses a 2px outline with 2px offset. Shared motion respects reduced motion and the local spinner stops for that preference. Runtime motion is implementation behavior, not inferred native timing.

## Runtime truth

Paste → editable roster → pending submission supports manual entry, add/edit/remove/Undo, optional Discord/position, explicit captain correction and external captains. Required nick/game IDs retain case, Discord snowflakes remain strings, and five to ten players are required. Only a unique exact Discord match identifies a captain automatically.

`lib/registration.ts` owns deterministic parsing and validation. Authenticated `/api/registration/import` bounds source and per-process request rate, optionally invokes server-only Groq with a timeout, validates source-derived identities and falls back to the parser. `/api/registration` validates consent, roster, open competition and taken IDs, then inserts `pendente` through existing caller-authorized Supabase policies. No schema migration is introduced. UI single-flight requests and unconfirmed-send messaging do not establish database-wide idempotency.

Account-scoped memory retains unfinished drafts without browser persistence of roster identities. The regulation dialog preserves the roster and truthfully reports the existing unpublished-content state; no regulation text is authored. Confirmed leaving clears the draft; reload warns.

## Evidence and limits

[Browser results](browser-checks.json) list 48 synthetic captures across 320/390/768/1024/1440/2560px in both themes, eight functional checks and `errors: []`. Checks cover edit/captain/remove/Undo, failed-send recovery, draft/external-captain preservation through the regulation dialog, duplicate validation, editor, capacity and closed events. [API results](api-checks.json) list seven isolated mocked-route checks covering authentication, consent/duplicates, closed/taken IDs, caller-authorized pending insertion, parser completeness/captain precision and bounds. The implementation handoff records passed optimized production build and targeted ESLint. This documentation pass inspected source and records without rerunning those checks.

The [initial independent review](review.md) requested two fidelity fixes: tonal controls/icon roles and primary-action geometry. The [scored-fix verdict](verdict.md) marks both resolved and returns **ship**, without visible immediate regression. This accepts the scored corrections rather than constituting a fresh whole-surface audit.

Fixtures intercepted writes; no real authenticated insertion or Groq inference occurred. The local `GROQ_API_KEY` is absent, while deterministic community-list import works without the provider. Optional server configuration is implemented; live inference remains unverified. A public competition read does not prove authenticated writes. No deployment or comprehensive accessibility/security certification is claimed.

## Not canonized

Historical native-only status and later noncanonical historical headings in DESIGN.md remain documentation drift preserved under this ordinary-extension scope. No restructuring, token repair or sidecar regeneration is authorized. Surface geometry, optional-provider behavior and unpublished regulation content are not global design rules. No new craft-floor defect is established by the inspected source and bounded review records.
