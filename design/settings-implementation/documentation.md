# Settings and Profile · shipped website implementation

The approved Light/Dark Settings and Profile surfaces are implemented and received **ship** in [finish review](review.md). This is an ordinary extension of the incumbent CPM system. [PRODUCT.md](../../PRODUCT.md), [DESIGN.md](../../DESIGN.md), its frontmatter and [.impeccable/design.json](../../.impeccable/design.json) remain unchanged by this documentation pass. The [implementation brief](brief.md) holds the surface direction contract; [native Dark documentation](../settings-dark-documentation.md) retains the separate Figma acceptance scope.

## Overview

The shipped surface keeps compact account management: identity first, then appearance, device/topic preferences and account actions. Profile exposes nick editing with read-only email and role, local feedback and recoverable account states. Implementation lives in [SettingsScreens.tsx](../../components/screens/SettingsScreens.tsx), [cpm-settings.css](../../app/cpm-settings.css) and the existing semantic [tokens](../../app/cpm-tokens.css). [PhoneShell.tsx](../../components/PhoneShell.tsx) connects Settings/Profile and password recovery to existing routes/auth behavior; MiscScreens re-exports the screen owners.

## Colors

The application uses incumbent semantic page/header/card/subtle, text, border, action and selected-state roles in both themes. Light page/cards and Dark ordered grounds retain the approved native values. Fixed theme previews deliberately depict Light, Dark and split Auto rather than inheriting the current page paint. Official artwork and original SVG assets in [settings icons](../../public/cpm-icons/settings/) are retained.

## Typography

Observed account styles use Barlow Condensed at 600 for page/dialog titles (32/40px), section headings (28/32px) and desktop identity (24/28px). Manrope controls/body use 14/20px at 500; supporting details use 12/16px at 500. Compact identity switches to Manrope 16/24px at 600. These are observations of this surface, not changes to normative global roles.

## Layout

Content caps at 1280px, with a 256px desktop rail and 32px grid/section gaps. Desktop padding is 32px; below 1024px the rail becomes an identity stack, rail navigation hides and gutters become 16px. Cards and form padding preserve the approved density. Below 360px profile form actions stack. Dialogs cap at 358px, scroll within the viewport and align to the bottom on compact widths. Six widths—320, 390, 768, 1024, 1440 and 2560px—are captured for Settings and Profile in both themes.

## Elevation & Depth

Flat semantic surfaces and separators carry hierarchy. The modal uses a dark translucent backdrop and the incumbent rounded container. Four complete native motion scans in [motion-and-baselines.json](grounding/motion-and-baselines.json) report zero animated nodes for Light 112:19604/112:19768 and Dark 116:29142/116:29477. The implementation's minimal 120ms dialog entrance is an explicit implementation assumption, not an extracted native motion track; reduced-motion handling suppresses entrance movement, switch transitions and spinner animation.

## Shapes

Containers use 16px corners, controls/icon zones 12px and previews 8px. Touch controls keep the 44px minimum; the switch has a smaller visible track within its hit area. The [detector](detector.json) reports four advisory radius findings: miniature 4px/6px corners and the 20px switch track. Finish review accepts them as native geometry, without extending the global radius scale.

## Components

Theme choices are keyboard radios with roving focus and arrow/Home/End navigation. Notification switches expose names, checked/busy state and disabled behavior; blocked, unsupported and retry states remain visible. Topic keys persist through the incumbent bookmarks preference mechanism. They do not establish topic-filtered push delivery: existing staff Web Push remains broadcast.

Nick is trimmed and validated, with associated error text, disabled unchanged save, busy protection and retry. The implementation contract requires a returned profile row from updateNick. Dirty navigation keeps the draft beneath a discard confirmation and guards browser unload/application navigation. Dialogs focus the safe action, contain keyboard focus, restore the trigger, make background siblings inert and protect busy actions from dismissal.

Share retains nickname/text plus the CPM homepage Web Share handoff, with URL clipboard fallback. It does not create a public profile route. Password recovery opens the incumbent forgot-password flow with the account email. Logout and permanent deletion retain explicit confirmation; deletion calls the existing delete_my_account RPC, explains profile/saved-account removal and retained match results, and offers cancel/busy/error/retry without undo.

## Do's and Don'ts

Preserve the native geometry, original icons, semantic theme roles and truthful recoverable states. Keep delivery/account claims bounded by evidence.

[Browser checks](browser-checks.json) record 46 captures: 24 principal scenes and 22 exception states, plus validation, unsaved navigation, save failure/retry, sharing, preferences, keyboard theme, deletion cancel/failure/retry, logout, blocked/unsupported, guest/empty and recovery checks. Errors are empty. Auth/Supabase requests were intercepted using synthetic identities/competitions; fixtures disabled navigator.locks to isolate cross-context timing, without changing source auth behavior. No real account deletion/change, email or Web Push delivery was exercised. [Previews](previews/) contain the captures and four contact sheets. The finish reviewer inspected these files and source without fresh browser execution. Build, TypeScript and focused ESLint passed as reported by the implementation handoff; this documentation pass did not rerun them or claim comprehensive WCAG conformance.

[Grounding](grounding/) preserves token/icon/context/component evidence and native baselines. The automated component map includes low-confidence and ambiguous candidates, including old MiscScreens ownership; these are not verified reusable component mappings. No uncertain entries were appended to docs/figma-component-map.md.

No new canon was written. The four radius advisories remain local, and pre-existing sidecar narrative that still calls Jogos/Classificação native-only is historical drift left unrepaired under the ordinary-extension boundary. No deployment or production operation is established by this documentation.
