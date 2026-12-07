# Clube Light · native handoff · 2026-10-08

Clube Light is complete as an editable native Figma extension of the approved CPM world for the proposed `/clube/nome` surface. The [full finish review](club-light-review.md) inspected all 78 required root captures and found two date omissions. The [scored-fix verdict](club-light-verdict.md) returned **ship**, both corrections resolved and no fix-batch regression observed. The verdict reread the five changed roots and compact Jogos master; it is not a second whole-surface review. No material fixes remain.

This is the approved Light-first, visual-first scope: club identity, Resumo, Jogos and Elenco; league versus single-match/two-leg knockout; six widths and separate states. The [direction contract](club-light-brief.md) remains the authority: recognize the club, understand its current sporting moment, inspect matches or players and open the relevant sporting detail. This ordinary extension introduces no new world, normative token, application/database change or deployment. Historical work remains preserved.

## Evidence and artifact inventory

- [Metadata](club-light-metadata.json): four native pages — Light `96:37664`, Components `96:37665`, States `96:37666`, Prototype `97:50811`; 78 root records and 16 master IDs.
- [Final component trees](club-light-components.json): 16 reusable native masters. [Grounding](club-light-grounding.json) retains original variables, styles and API reads; metadata holds exact component property definitions.
- [Native trees](club-light-native/): one final JSON per root. [Previews](club-light-previews/): 78 direct native root PNGs and seven derived `contact-0`–`contact-6` sheets. Root filenames replace `:` in the native ID with `-`.
- [Stored reaction reads](club-light-reactions.json): 126 audited sources, 94 active/94 actions and 32 intentionally cleared. Every active destination belongs to the root inventory. Metadata's broader planned reaction list is not the final active-count authority.

Of the 78 roots, 58 are design references: 18 principal Resumo/Jogos/Elenco scenes across 320/390/768/1024/1440/2560, six Jogos Resultados references and 34 separate states. Eighteen are isolated prototype copies at 1440/390; two are scheduled Partida destination references. Separate states cover empty summary/matches/roster, no competition, loading, error, missing club, saved/copied feedback, long club/player names, unknown roster identity/stat fields, live, focus, selector open and both knockout formats. State coverage is principally 1440/390, not an exhaustive six-width state matrix. The generic crest is the missing-art fallback; no bespoke club art is fabricated.

## Layout and visual system

Identity leads beneath the incumbent official CPM header: Voltar/favorite/share toolbar, a 64px crest, 32px club name, tag and two color swatches with explicit Preto/Branco meaning. Three icon-and-label tabs — Resumo, Jogos, Elenco — are 72px tall with an 8px gap and a visible selected treatment. Toolbar actions retain 44px targets; compact action labels shorten to fit the approved arrangement. Names grow/wrap in their separate long-name references.

| Viewport | Main content width | Content padding/gutter | Composition |
| --- | --- | --- | --- |
| 320 | 288 | 16px | Compact single column |
| 390 | 358 | 16px | Compact single column |
| 768 | 720 | 24px | Compact single column |
| 1024 | 976 | 24px | Wide identity/summary; compact recent-result rows |
| 1440 | 1280 | 32px minimum; centered cap | Wide |
| 2560 | 1280 | 32px minimum; centered cap | Wide |

Content uses centered `maxWidth: 1280`; these six native samples do not define tested browser breakpoints. The wide summary has a 24px gap between its flexible match stream and 320px competition/campaign rail (936px stream at the cap, 632px at 1024). Compact reading order is next/live match → competition → campaign → recent results. Wide keeps match stream and recent results on the left, participation/campaign on the right. The reused header is 88px at wide/1024 and 72px at compact; the 768 header retains 16px internal horizontal padding while page content uses 24px.

Vertical identity spacing is 16px; summary sections and columns use 24px; games/roster lists use 16px. Player rows use 16px padding and a 12px gap. Existing four-pixel scale, 12px control/row and 16px card corners, flat white/neutral surfaces, restrained border separation and semantic blue selection/focus remain. No new global shadow, spacing or palette rule is introduced.

Original text styles are retained: Manrope Caption 12/16 regular, Label 14/20 medium, Body 16/24 regular with semibold player/club emphasis; Barlow Condensed Brand 24/28 semibold, Title 32/40 semibold, Section 28/32 semibold, Score 80/80 bold and compact score 44/48 bold. Compact result scores use the existing 32/40 title scale. Semantic Light paints and dimensional bindings derive from the original grounding; no new primitive or local alias is added.

## Reusable components and exact APIs

Masters use native auto layout, editable TEXT and nested approved match/icon instances. The six exposed API records below are TEXT except `Captain`, which is BOOLEAN. Preserve full Figma property keys when applying overrides. Other masters expose their editable native child structure; they do not have additional exposed property APIs in this inventory.

| Master | Native ID | Exposed property keys |
| --- | --- | --- |
| Identity wide | `96:37696` | `Club#96:601`, `Tag#96:602` |
| Identity compact | `96:38114` | `Club#96:603`, `Tag#96:604` |
| Player row wide | `96:47490` | `Nick#96:605`, `GameID#96:606`, `Position#96:607`, `Captain#96:608`, `Goals#96:609`, `Assists#96:610` |
| Player row compact | `96:47907` | `Nick#96:611`, `GameID#96:612`, `Position#96:613`, `Captain#96:614`, `Goals#96:615`, `Assists#96:616` |
| Resumo wide | `96:38669` | `Position#96:617`, `Points#96:618`, `Jogos#96:619`, `Vitórias#96:620`, `Empates#96:621`, `Derrotas#96:622`, `GoalSummary#96:623`, `GoalDifference#96:624` |
| Resumo compact | `96:38862` | `Position#96:625`, `Points#96:626`, `Jogos#96:627`, `Vitórias#96:628`, `Empates#96:629`, `Derrotas#96:630`, `GoalSummary#96:631`, `GoalDifference#96:632` |

Remaining masters: Resumo tabs wide `96:37714` / compact `96:38131`; Jogos tabs wide `96:49888` / compact `96:49922`; Elenco tabs wide `96:49905` / compact `96:49939`; Jogos wide `96:38935` / compact `96:39000`; roster wide `96:38014` / compact `96:38405`. These are separate tab masters, not a claimed component-set variant API. Identity defaults are Aurora FC/AUR; player defaults are Atlas, #12345678, GK, captain true, 4 goals/1 assist. Summary defaults are 3º, 10 points, 5 games, 3 wins, 1 draw, 1 loss, `9 pró · 5 contra`, `+4 saldo`.

## Sporting truth and fixture scope

All example clubs, nicknames, game IDs and sporting records are illustrative, not database seeds or claims about production standings. Aurora FC/AUR uses black/white colors and the original generic crest. Liga Paulista 2026 shows 3º, 5 matches, 3V/1E/1D, 10 points, 9 goals for/5 against/+4 difference. Form reads earliest → latest V,E,D,V,V. Recent results read newest first: 04 out 3–1, 01 out 2–0, 28 set 0–2, preceded by 1–1 and 2–1. The next match is 08 out 20h30 versus Atlético Paulista; the other scheduled example retains 12 out with unknown time **A definir**. Five illustrative roster rows include captain Atlas. Unknown identity, optional position or missing stats use explicit unavailable marks rather than guessed zero; zero is used only for provided fixture values.

Known dates survive every approved adaptation: 1024 Resumo retains `04 out · Final`, `01 out · Final`, `28 set · Final`; compact upcoming rows retain `08 out · Rodada 6`, `12 out · Rodada 7` beside prominent `20h30` / `A definir`. The corrected compact Jogos master is `96:39000`.

The competition selector is club scoped. League participation uses position/points/campaign; knockout samples use stage/tie, with a single match or Ida/Volta/aggregate context, without league points or inferred advancement. Every later dynamic panel must derive from its selected edition. Tied/unfinished sporting outcomes remain unresolved. MamoBall has no penalties; no substitute tiebreaker, chronology/minutes/possession, invented foundation date/titles/biography, formation or public Discord/contact is authorized. Missing club must never resolve to the first available club. Back should preserve the originating context when implemented.

## Prototype behavior and boundaries

The final 94 active actions are finite ON_CLICK native NODE navigation fixtures with 120ms dissolve/ease-out, recorded destination IDs and scroll reset. Principal design references demonstrate tab navigation at all six widths; richer 1440/390 isolated copies demonstrate upcoming/results switching, selector opening and choosing isolated league/single/two-leg samples, saved/copied feedback and scheduled-match access. Two scheduled Partida references provide matching native destinations. The JSON reads establish stored reaction targets; no playback/video or real operation claim is made.

Knockout samples intentionally retain static tabs/favorite/share; selecting an edition does not establish persistent filtering across tabs. Favorite/share on Jogos/Elenco remain static controls; saved/copied feedback is demonstrated on league Resumo copies. This is not a faithful operation-state machine and must not be described as preserving or resetting an actual edition. The 32 cleared reactions avoid misleading copied links. The design does not establish actual storage, sharing/clipboard, authentication, input, queries, persistence, notifications, keyboard or ARIA behavior. Focus specimens specify a visual treatment only. No web detector applies to this native Figma task.

## Asset provenance and later implementation

The official integral CPM logo reuses the approved original JPG supplied at `/mnt/c/Users/essiq/Downloads/cpmlogo.jpg`, with original proportions/artwork. Existing generic crest and original SVG icon families are reused as native components; no AI-generated crest, photography, banner or new shipping raster is introduced. All 78 root PNGs are direct Figwright exports of the connected native Figma file at the recorded dimensions. The seven contacts are derived local browser-contact-script composites of those exports, for review only. These PNGs document provenance and visual evidence; they are not installed website assets or implementation screenshots.

Implementation remains later work. It must reproduce these references, wire actual club resolution and club/edition-scoped match/roster/stat queries, preserve game-ID identity where available, route match/competition access truthfully and connect consent/account/session action semantics. Dark club design is not authored here. Responsive browser validation, real touch/keyboard/focus/tab/selector behavior, accessible names/non-color status, ARIA/live announcements, reduced motion, query recovery and persistence/share integration require their own evidence. No runtime accessibility conformance, live database validation or complete six-width state coverage follows from native review acceptance.
