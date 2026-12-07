# Feedback de ações

Mode: Operate. Native Figma extension of the approved CPM system. User requests all activity/change feedback, modern, discreet, icon-led. Light and Dark use existing semantic variables, Manrope, original shared outline icons, 16px surfaces and 44px actions. No application/database mutation.

One transient host per viewport: bottom-right on Wide; full available width with 16px gutters on mobile, above bottom navigation/safe-area/keyboard. Tablet keeps a bounded 440px host. News, salvos and Partida supply actual context rather than fabricated page scaffolds. Mobile action wraps to a dedicated second row when needed; text is never ellipsized. Inline field validation remains beside its field; account recovery uses existing dedicated confirmation screens.

Shipped context specimens use the exact approved Partida Light/Dark roots at six widths; the separate catalog maps Notícias, Salvos, Avisos, conta and admin copy without cloning those whole pages. Prototype stages are isolated feedback specimens under Salvos, not full new saved-resource screens. Sixty parameterized examples cover the inventoried action families, rather than claiming one screenshot per possible backend error.

Families: success, reversible removal with Undo, restored, copied, pending, recoverable error, permission warning, session-only information, keyboard-focus and long-copy stress. Shared component text APIs retain exact names in exported metadata. Pending uses an indeterminate line, never a fabricated percentage. Error uses icon and explicit problem/recovery, not color alone. Primary palette stays white/black/blue.

Coverage grounded in AppContext, LibraryContext, MatchScreen, LibraryScreens, NewsScreen, ClubScreen, ClassificacaoScreen, AuthScreens, MiscScreens, AdminScreen, AdminAnnouncements and AdminBracketManager. Saved item, favorite and reminder add/remove/restore; copy/share failure; read-state failure; account/profile/auth/registration responses; admin CRUD, image processing, publication and team approval outcomes. Generic templates parameterize entity names; validation messages retain product-specific facts near relevant controls.

Undo is a designed future extension only where the mutation can be reversed (existing saved-resource restoration is real). Never offer Undo for account deletion, publication delivery, denied signup or deleted dependent resources without a proven rollback contract. Browser permission recovery opens relevant settings/help, never promises automatic permission grant. Reminder feedback confirms stored preference only, not notification delivery. Native sharing cancellation produces no toast and copied confirmation only follows clipboard success.

Host behavior specification: success/copy/restored 4s; Undo/info 8s; actionable errors and permission warnings persist until dismissed/resolved; pending persists until settled. Pause dismissal on hover, focus and document inactivity. Announce once via polite status; blocking immediate failures can use alert. No focus theft; Tab reaches 44px actions/close, Escape closes only the focused transient host. Reduced motion retains progress meaning with static busy icon and no translated entry. Queue distinct actions; replace updates for the same operation; latest arrival never obscures an actionable error. No artificial stack of unread activity cards. All durations/queue/ARIA behavior are implementation requirements, not functionality certified by native screenshots.

Motion target: entry 180ms ease-out, 8px rise and opacity; exit120ms; progress segment loops only while pending. Accessible reduced-motion variant uses immediate state replacement. Prototype explicitly demonstrates reversible removal → restored and pending → error → retry → saved, without executing persistence or clipboard.

## Direction contract

THESIS: Activity feedback acknowledges the action and lets the user continue. One icon-led compact surface with a useful recovery action; no explanatory success dialog.

OWN-WORLD: Approved CPM Light/Dark semantic surfaces, blue status/action accents, Manrope 14/20, shared 20px outline icons, 16px surface corners. Shared text/icon APIs and 44px hit areas preserve the system.

STORY: The user sees what changed, can reverse a reversible change, and can retry a failed request. Progress resolves into success or a concrete problem.

FIRST VIEWPORT: Real approved page remains dominant. Wide feedback is bounded at440px in the lower-right. Compact uses viewport minus32px, above navigation, with an action row when required. No hero or introductory paragraph.

FORM: Local Operate extension of the approved CPM world; no new world, seed or raster comp. Signature interaction is Undo replacing the removal acknowledgement with restored confirmation, and retry replacing failure with progress.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
