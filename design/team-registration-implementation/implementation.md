# Inscrições · site

The approved registration flow is implemented at `/inscricoes`, optionally `?competicao=<id>`. Settings remains deferred.

## Native fidelity

Grounding uses original Light/Dark frames plus later icon and captain-action refinements. Shared CPM variables, Manrope/Barlow Condensed and official logo remain authoritative. Twelve authored native vectors ship under `public/cpm-icons/registration/`. Shared `CpmAction` now supports form type, disabled and busy states while retaining existing defaults. Native content max is 960px; compact layout starts below1024px. Motion is a 120ms opacity/4px transition and shared press feedback, respecting reduced motion. The native file has no authored transition timings; these motions are implementation behavior.

## Function

Paste community list → authenticated import → editable roster → pending submission. Manual input, add/edit/remove/Undo, optional Discord/position, unique exact Discord captain identification, explicit captain change and external captain are supported. Nick and case-preserved alphanumeric game ID are required; five to ten players. All IDs stay strings, preserving Discord snowflakes. Team/tag/count/duplicate/consent/event/taken-ID checks run server-side as well as in the form.

`POST /api/registration/import` authenticates caller, bounds input and rate, optionally invokes Groq, validates source-derived output, and falls back to the local parser. `POST /api/registration` authenticates caller and writes through existing Supabase RLS into `inscricoes` with `pendente`. No schema migration. Admin approval now prefers exact captain game ID over an ambiguous nickname.

Drafts use account-scoped memory, never browser persistence of roster identities. A shared regulation dialog preserves the roster; it currently reflects the existing official page's unpublished-content state. Confirmed leaving clears the draft; reload warns. Requests are single-flight with timeouts; ambiguous submission failures remain explicitly unconfirmed. Database-wide idempotency is not claimed.

## Verification and limits

Optimized Next production build and targeted ESLint passed. Seven isolated API checks cover authentication, malformed/duplicate payloads, closed event, taken IDs, pending insert under caller authorization, parser completeness and size bounds. Browser fixtures exercise both themes across320/390/768/1024/1440/2560px; final `browser-checks.json` is the authoritative result and PNG inventory. Synthetic fixtures intercept all writes, so these tests create no real records. A public read confirmed the live CPM competition data; no real authenticated insertion was performed.

Groq is prepared through server-only `GROQ_API_KEY` and optional `GROQ_REGISTRATION_MODEL`; the local key is absent. Live inference remains unverified. The supplied community list works with the deterministic parser without the provider.

Review and bounded visual fixes are recorded in `review.md` and final reviewer verdict. This is an ordinary extension, not a replacement design system. Settings, other redesigned screens, production deployment, regulations authoring and production/provider credentials are outside this change.
