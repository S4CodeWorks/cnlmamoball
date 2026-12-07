# Clube detail and Notícias · Dark · native handoff

Completed 2026-10-08. This is an ordinary extension of the approved CPM system in editable Figma. The [direction contract](club-news-dark-brief.md) and [independent finish review](club-news-dark-review.md) govern this scope; disposition is **ship**, with no material fixes pending. The original Light pages and masters remain intact. Application and Supabase work were deferred by the user for this stage.

## Artifact and pages

[Metadata](club-news-dark-metadata.json) records 167 full scene roots/source counterparts and 28 reusable masters. [Native snapshots](club-news-dark-native/) contain the complete scene trees; [previews](club-news-dark-previews/) contain 167 final direct scene PNGs, 14 derived contact sheets and the isolated compact-summary master capture. PNGs are review evidence; the editable native nodes are design authority.

| Page | Native ID |
|---|---|
| Clube · Dark | `97:58975` |
| Clube · Components Dark | `97:58976` |
| Clube · Estados Dark | `97:58977` |
| Clube · Protótipo Dark | `97:58978` |
| Notícias · Dark | `97:58979` |
| Notícias · Components Dark | `97:58980` |
| Notícias · Estados Dark | `97:58981` |
| Notícias · Protótipo Dark | `97:58982` |

Scene counts: Clube has 18 principal scenes, 40 state scenes and 20 prototype/reference scenes; Notícias has 18 principal scenes, 32 state scenes and 39 prototype scenes. Exact root, source, family, state, dimensions and page assignment are in metadata rather than implied by a generic screenshot.

## Theme, type and assets

The paired semantic collection convention reuses existing Dark roles: page, header, card, subtle controls, menu, border, primary/secondary text, action/action ink, hover and selected surfaces. The actual native page/header/card fills are `#0C1017`, `#111824` and `#151E2B`; soft-white text, blue-gray secondary text and pale-blue actions with dark ink retain the established hierarchy. These are incumbent tokens, not new palette primitives. Tonal separation and existing borders distinguish panels and opened menus.

All scene text uses Manrope or Barlow Condensed: compact UI/body/labels use the incumbent Manrope hierarchy, while club/display/score typography preserves Barlow Condensed. This extension adds no normative type scale. Original official logo artwork and proportions, original vector icons, integral news cover logo artwork and explicitly synthetic generic club emblems remain unchanged. No photos, logo redraws or substituted font/icon vocabulary were introduced. Existing 44px controls and 12px/16px corners remain.

## Responsive rules

Principal club Resumo/Jogos/Elenco, news listing and article/category templates have inherited specimens at 320, 390, 768, 1024, 1440 and 2560px. Most exception states are represented at 1440 and 390px; the scene inventory is the exact coverage authority. Do not infer that every state was built at every width, or that discrete Figma frames establish runtime breakpoints.

Club and news listings cap content at 1280px. Club keeps identity/crest/colors and its three icon tabs above the score-led stream; the wide sporting layout pairs content with a 320px rail, while compact content follows a complete ordered stack. Content gutters retain 16px compact, 24px intermediate and 32px wide arrangements. Club results preserve known dates through compact adaptations and keep unknown times as A definir. Compact summary master `97:59444` has an 88px HUG inner summary; its final snapshot and isolated PNG include that correction.

News retains heading/categories, lead and editorial rows. Wide lead artwork/content split becomes stacked compact content. Compact category selection preserves all category choices/counts. Articles cap at 832px with a 704px prose column; title, metadata, optional artwork/body and optional sporting context remain in reading order. Long titles wrap at 320px. Open menu, empty, loading, recovery and feedback examples inherit the same Dark role hierarchy.

## Reusable master APIs

[Fresh component records](club-news-dark-components.json) are the exact native master/API authority. These are COMPONENT masters; independently selected tab/category/status specimens are not undocumented variant properties. The table preserves exact property identifiers and types. An empty API means no exposed component property, although native contents remain editable. Shared nested source components retain original property APIs and Dark semantic overrides.

| Master | ID | Exposed properties |
|---|---|---|
| identity-wide · Dark | `97:58983` | `Club#96:601` (TEXT); `Tag#96:602` (TEXT) |
| tabs-wide · Dark | `97:59012` | None |
| summary-wide · Dark | `97:59028` | `Position#96:617` (TEXT); `Points#96:618` (TEXT); `Jogos#96:619` (TEXT); `Vitórias#96:620` (TEXT); `Empates#96:621` (TEXT); `Derrotas#96:622` (TEXT); `GoalSummary#96:623` (TEXT); `GoalDifference#96:624` (TEXT) |
| roster-wide · Dark | `97:59226` | None |
| games-wide · Dark | `97:59330` | None |
| identity-compact · Dark | `97:59402` | `Club#96:603` (TEXT); `Tag#96:604` (TEXT) |
| tabs-compact · Dark | `97:59428` | None |
| summary-compact · Dark | `97:59444` | `Position#96:625` (TEXT); `Points#96:626` (TEXT); `Jogos#96:627` (TEXT); `Vitórias#96:628` (TEXT); `Empates#96:629` (TEXT); `Derrotas#96:630` (TEXT); `GoalSummary#96:631` (TEXT); `GoalDifference#96:632` (TEXT) |
| roster-compact · Dark | `97:59636` | None |
| games-compact · Dark | `97:59720` | None |
| player-wide · Dark | `97:59784` | `Nick#96:605` (TEXT); `GameID#96:606` (TEXT); `Position#96:607` (TEXT); `Captain#96:608` (BOOLEAN); `Goals#96:609` (TEXT); `Assists#96:610` (TEXT) |
| player-compact · Dark | `97:59802` | `Nick#96:611` (TEXT); `GameID#96:612` (TEXT); `Position#96:613` (TEXT); `Captain#96:614` (BOOLEAN); `Goals#96:615` (TEXT); `Assists#96:616` (TEXT) |
| tabs-Jogos-wide · Dark | `97:59816` | None |
| tabs-Elenco-wide · Dark | `97:59832` | None |
| tabs-Jogos-compact · Dark | `97:59848` | None |
| tabs-Elenco-compact · Dark | `97:59864` | None |
| Notícias / List / Wide · Dark | `97:59880` | `Headline#83:4` (TEXT); `Excerpt#83:5` (TEXT); `AllCount#83:6` (TEXT); `NewsCount#83:7` (TEXT); `ResultsCount#83:8` (TEXT); `SubscriptionsCount#83:9` (TEXT); `AnnouncementsCount#83:10` (TEXT) |
| Notícias / List / Compact · Dark | `97:59993` | `Headline#83:11` (TEXT); `Excerpt#83:12` (TEXT); `AllCount#83:13` (TEXT); `NewsCount#83:14` (TEXT); `ResultsCount#83:15` (TEXT); `SubscriptionsCount#83:16` (TEXT); `AnnouncementsCount#83:17` (TEXT) |
| Notícia / Reading / Wide · Dark | `97:60108` | `Title#83:0` (TEXT); `Excerpt#83:1` (TEXT) |
| Notícia / Reading / Compact · Dark | `97:60155` | `Title#83:2` (TEXT); `Excerpt#83:3` (TEXT) |
| Notícia / Resultado / Wide · Dark | `97:60199` | `Title#83:0` (TEXT); `Excerpt#83:1` (TEXT) |
| Notícia / Inscrições / Wide · Dark | `97:60282` | `Title#83:0` (TEXT); `Excerpt#83:1` (TEXT) |
| Notícia / Comunicado / Wide · Dark | `97:60344` | `Title#83:0` (TEXT); `Excerpt#83:1` (TEXT) |
| Notícia / Resultado / Compact · Dark | `97:60401` | `Title#83:2` (TEXT); `Excerpt#83:3` (TEXT) |
| Notícia / Inscrições / Compact · Dark | `97:60481` | `Title#83:2` (TEXT); `Excerpt#83:3` (TEXT) |
| Notícia / Comunicado / Compact · Dark | `97:60540` | `Title#83:2` (TEXT); `Excerpt#83:3` (TEXT) |
| Notícia / Inscrições encerradas / Wide · Dark | `97:60594` | `Title#83:0` (TEXT); `Excerpt#83:1` (TEXT) |
| Notícia / Inscrições encerradas / Compact · Dark | `97:60656` | `Title#83:2` (TEXT); `Excerpt#83:3` (TEXT) |

Property defaults and original Light source IDs remain in the component records; they are synthetic fixture values, not club/news facts. Identity exposes Club/Tag; summary exposes campaign position, points, results and goal totals; player exposes nickname, game ID, position, captain visibility and goals/assists. News listing exposes headline/excerpt and all/category counts; reading/category masters expose title/excerpt. Container and tab masters intentionally expose no additional API.

## State and fixture coverage

Clube: copied, default, empty, error, focus, knockout-single, knockout-two, live, loading, long, missing, no-comp, results, saved, scheduled-reference, selector-open, unknown.

Notícias: Article, ArticleError, Comunicado, Copied, Empty, Error, Filter / Comunicados, Filter / Inscrições, Filter / Notícias, Filter / Resultados, FilterEmpty, Inscrições, List, Loading, LongTitle, Missing, NoBody, NoCover, Related, Resultado, Saved, SelectorOpen, SubscriptionsClosed.

Single/two-leg knockout context, league/form/roster and sporting/editorial examples remain explicitly synthetic Light fixtures. Missing statistics are unknown, distinct from zero. Known dates remain visible even when times are undefined. There are no penalties, invented winner/tiebreaker rules, club facts, publication deadlines or feature claims.

## Prototype and runtime limits

[Reactions](club-news-dark-reactions.json) contain 140 action records verified against actual native reads; every destination belongs to the Dark root inventory and every stored reaction equals its native counterpart. Click navigation uses finite 120ms ease-out dissolve fixture transitions with scroll reset. These demonstrate tabs/categories, article/related-match navigation, selector, save/copied feedback and recovery specimens. Clube knockout tabs/save/share and Jogos/Elenco save/share retain their approved static Light-example limits.

Prototype fixtures perform no actual queries, storage, authentication, clipboard/share operation, edition persistence or backend write. This handoff does not modify the app, Admin, Supabase, schema, seeds or deployment. Earlier Notícias runtime implementation remains its separately bounded historical scope; this native Dark design does not claim that runtime has been updated to match it. Club site implementation and browser verification remain future work.

## Acceptance and persistence

[Final native audit](club-news-dark-native-audit.json) contains 195 records (167 scenes plus 28 masters), with zero Light-semantic, clipping or contrast warnings. The independent review inspected all scenes, masters, contacts, dimensions, reaction evidence and selected full captures, accepting the theme, topology, responsive adaptations and fixture truth. No HTML detector applies to this native-only artifact. Native checks do not certify browser keyboard/focus/ARIA, screen-reader announcements, touch targets, reduced motion, live data or production accessibility.

Root DESIGN.md receives only a factual status extension; its normative frontmatter, historical records and `.impeccable/design.json` are preserved. PRODUCT.md and the primitive/semantic token sources remain unchanged. No defect or new global rule is canonized by this ordinary theme extension.
