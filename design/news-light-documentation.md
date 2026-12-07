# Notícias Light · native specification and handoff

2026-10-08. Ordinary extension of the approved CPM Light world. The [independent finish review](news-light-review.md) returned **ship**, with no material fixes pending, after inspecting all 50 design exports, the two exact related-Partida clone exports and all 46 actual reactions. The user chose Figma first, site implementation later. Dark remains separate future work. Runtime `NewsScreen` remains incumbent. No application, database read/write, seed, authentication or registration operation occurred in this design task.

## Authority and evidence

[Surface brief](news-light-brief.md), [metadata](news-light-metadata.json), [component APIs](news-light-component-apis.json), [native audit](news-light-native-audit.json) and [prototype audit](news-light-prototype-audit.json) describe the native artifact. Pages: Notícias · Light `83:3580`, Components `83:3581`, Estados `83:3582`, and the separate same-page prototype `83:9997`. Native root snapshots live in `news-light-native/<id-with-hyphen>.json`; corresponding direct exports are `news-light-previews/<id-with-hyphen>.png`.

The current specification has 18 principal scenes and 32 state scenes (50 native roots/direct PNGs), seven derived contact sheets, 12 reusable component masters and 39 prototype copies. Derived contacts are indexes, not additional native design scenes. The refreshed stored native audit covers all 50 design roots with no recorded issues. The 46 stored reactions match their expected native destinations. No native HTML detector applies to these Figma artifacts.

## Visual and responsive rules

Preserve the official CPM identity: white/neutral surfaces, blue actions and black text, Manrope UI/body with Barlow Condensed headings. Native text uses Manrope Regular/Medium/SemiBold and Barlow Condensed SemiBold/Bold. Existing semantic variables supply paints, spacing and geometry; inherited paint overrides were corrected to the exact bound token RGB. These are existing system roles, not new normative tokens.

List and base reading scenes exist at 320, 390, 768, 1024, 1440 and 2560px. Wide begins at 1024px; compact scenes use a full category selector below that boundary. Listing content caps at 1280px, article content at 832px and prose at 704px. The existing `layout/content-max` binding is explicit on 23 listing root contents; refreshed native snapshots preserve geometry. Compact gutters are 16px on mobile and 24px on tablet. Preserve 44px action targets, 12px control corners and 16px surface corners. Let long titles wrap and absent content collapse; do not generate replacement body copy or media. These sampled widths guide later responsive implementation and do not establish every intermediate browser layout.

The list has a heading without explanatory subtitle, one lead fixture and compact editorial rows. Wide shows Todos and all four icon/category counts; compact exposes the equivalent options. The four fictional examples represent Notícias, Resultados, Inscrições and Comunicados, with total four/category one. Icons, date and destination arrows explain the interface; prose is reserved for editorial content.

## Native component APIs

These are separate COMPONENT masters, not a newly invented component-set variant API. Exact property keys, types and defaults remain authoritative in the API JSON. The following keys are all TEXT:

| Master | Native ID | Exposed properties |
| --- | --- | --- |
| Notícias / List / Wide | `83:3729` | `Headline#83:4`, `Excerpt#83:5`, `AllCount#83:6`, `NewsCount#83:7`, `ResultsCount#83:8`, `SubscriptionsCount#83:9`, `AnnouncementsCount#83:10` |
| Notícias / List / Compact | `83:3843` | `Headline#83:11`, `Excerpt#83:12`, `AllCount#83:13`, `NewsCount#83:14`, `ResultsCount#83:15`, `SubscriptionsCount#83:16`, `AnnouncementsCount#83:17` |
| Notícia / Reading / Wide | `83:3891` | `Title#83:0`, `Excerpt#83:1` |
| Notícia / Reading / Compact | `83:3936` | `Title#83:2`, `Excerpt#83:3` |
| Notícia / Resultado / Wide | `83:5196` | `Title#83:0`, `Excerpt#83:1` |
| Notícia / Inscrições / Wide | `83:5279` | `Title#83:0`, `Excerpt#83:1` |
| Notícia / Comunicado / Wide | `83:5341` | `Title#83:0`, `Excerpt#83:1` |
| Notícia / Resultado / Compact | `83:5398` | `Title#83:2`, `Excerpt#83:3` |
| Notícia / Inscrições / Compact | `83:5478` | `Title#83:2`, `Excerpt#83:3` |
| Notícia / Comunicado / Compact | `83:5537` | `Title#83:2`, `Excerpt#83:3` |
| Notícia / Inscrições encerradas / Wide | `83:15135` | `Title#83:0`, `Excerpt#83:1` |
| Notícia / Inscrições encerradas / Compact | `83:15421` | `Title#83:2`, `Excerpt#83:3` |

List APIs expose lead headline/excerpt and five category counts. Reading/category masters expose title/excerpt only. Body, dates, author, cover, nested rows, contextual data and action status are editable native content/instances or separate scenes; they are not exposed Boolean, instance-swap or state properties in these twelve master APIs. Future codegen should create typed runtime adapters without claiming those Figma properties already exist.

## States and destinations

Base article plus Resultado, Inscrições and Comunicado templates cover all four categories. Result uses the existing Partida scoreboard and a matching related-match destination. Inscrições has a competition/status context: open shows registration action; closed removes that action. Comunicado carries related round/programming context. Registration and programming styles express intended destinations, without a complete registration/auth or programming prototype.

Separate states cover list empty, filtered empty, loading and error/retry; article missing and error/retry; absent cover, absent body, saved and copied feedback; all four category filters; compact selector open; and a 320px long title. Most states have 1440/390px counterparts. Closed subscriptions and no-body have both widths. The general Loading scene is a list fixture; no additional article-loading scene is claimed.

The prototype uses copies on one page to respect Figma's same-page navigation restriction while keeping design states separate. Entry copies are `83:9998` (1440 list) and `83:10222` (390 list). Base article copies are `83:10143` and `83:10353`; related Partida copies are `83:14162` and `83:14752`. Stored ON_CLICK navigation uses approximately 120ms dissolve/ease-out and reset scroll. It demonstrates matching article opening, categories/compact selector, clear/retry, list return, saved/copied feedback and related Partida details. It performs no real save, clipboard write, registration, notification, timer, data fetch or backend execution. State examples and filter-empty are synthetic branches, not live query results or persistence guarantees.

## Assets and provenance

The official logo is the original supplied `/mnt/c/Users/essiq/Downloads/cpmlogo.jpg`, reused through the existing shared native Brand/header instances without redrawing, recoloring, cropping or distorted proportions. The lead cover is an authored use of official CPM artwork, not generated photography or a real news upload. Other imagery is optional; implementation must preserve actual uploaded media and its provenance. Shared original native icon instances retain fills/strokes and semantic bindings; do not substitute glyph icons. Result contexts reuse the approved original Partida scoreboard/crest/icon components.

Titles, excerpts, dates, author/context and scores are fictional presentation specimens. They are not reports of real CPM events. No penalties, goal minutes, deadlines, live timer, readership, comments, reactions or publication promise is introduced.

## Future codegen and validation

Ground codegen in native JSON/component APIs and direct PNGs, then inspect incumbent NewsScreen, article field/category semantics and existing destinations before changing application code. Preserve current product logic, optional uploaded cover/body behavior and account/consent save handling. Bind actual publication/category counts and related competition/match/round context to existing data; expose registration only under the incumbent open-state rule. Implement real loading, missing, empty, filter-empty, retry, navigation, saving and share fallback separately from fixture navigation.

Verify all six widths plus intermediate wrapping, long content, optional media/body and closed subscriptions in the browser. Verify whole-row links, keyboard category selection, selector Escape/focus return, accessible names/pressed state, focus visibility, announcements, touch targets and reduced motion. Native semantic paints and focus specimens do not certify WCAG conformance. Do not infer functional acceptance, database validation, Dark completion, deployment or browser parity from these exports.

No durable system change was found: root normative frontmatter, `.impeccable/design.json`, application tokens and historical implementation/review records remain preserved.
