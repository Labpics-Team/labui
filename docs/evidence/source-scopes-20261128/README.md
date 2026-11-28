# Source binding audit — 28 November 2026

This is a source/API comparison, not a pixel acceptance report. The exact scopes
live in `catalog/registry.json`; the catalog projection is generated from it.
`source.json` retains the targeted, read-only Figma measurements for Alert Dialog
and the four singleton overlay components on the Layers page. No design nodes
were changed.

## Verified existing families

- Avatar: the authored 32 px circle, ten colors and four 8 px presence dots map to
  both renderers and Compose. The 24/48 px sizes are API extensions. The current
  fallback textures are real bitmap materials, including native density assets;
  the older November 18 note about an unfinished flat fallback is superseded by
  `../avatar-integration-20261119/README.md`. Sunghyun Sans ExtraBold replaces
  SF Pro Rounded; exact letter contours are not claimed.
- Breadcrumb: one authored M composition with 14/12 typography, an 8 px gap and
  16 px chevron/ellipsis. S/L are extensions. Web links and Compose navigation
  callbacks share current-page, grouping, collapse/reveal, wrapping and RTL
  behavior. The source is not a Size × Separator variant set.

## Authored gaps observed before remediation

| Source | Authored structure | Implementation at audit time |
|---|---|---|
| Alert Dialog | 480 px width; padding and section gap 36; radius 24; heading 20/20, weight 600, tracking −0.33; description 16/24, tracking −0.25; label gap 12; two equal 200 × 48 buttons with an 8 px gap, Neutral Fill then Neutral Tinted | Web inherits generic Dialog S/M/L. Compose uses the 384 dp Small Dialog and intrinsic Cancel/Confirm buttons. Modal semantics are present; this authored composition is not. |
| Layers / Base, component | Overlay/Base paint, ordinary background blur radius 24, noise 0.04 | Web and Compose modal backdrops use only the color role. |
| Layers / Soft, component | Overlay/Soft paint, ordinary background blur radius 12, noise 0.04 | Color role exists; no corresponding complete overlay recipe. |
| Layers / Strong, component | Overlay/Strong paint, ordinary background blur radius 128, noise 0.04 | Color role exists; no corresponding complete overlay recipe. |
| Layers / Ghost, component | Overlay/Ghost paint, one progressive blur pass 0→24, noise 0.06 | Web `overlay-ghost` and Compose `LabVeils.overlayGhost` feed Sheet. Compose does not expose a standalone arbitrary overlay renderer. |

The table preserves the initial audit findings. Alert remediation is recorded below;
Layers remediation is documented in `docs/reference/overlay-layers.md`.

The Base and Soft **component sets** are distinct surface material tiers. They
already map to `materialProfile.tiers` and `LabMaterials` through Solid, Acrylic
and Glass. Likewise, progressive effect styles named ghost/soft/strong are
different from the singleton overlay components. Their recipes cannot serve as
evidence that an identically named overlay is implemented.

The inexpensive common fix for the missing overlay compositions is a dedicated
overlay recipe in the existing material profile: paint role, ordinary/progressive
blur and noise. Web and Compose can derive their execution parameters from that
one source. It should not add another focus/dismiss mechanism or silently reuse
the similarly named surface tier.

Behavior references:
[WAI Alert Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) and
[WAI Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).

## Alert Dialog remediation

The measured composition now has one profile in `packages/tokens/src/components.json`.
Lit and React share its CSS and material contour; Compose derives its metrics and
uses the matching smooth Shape. The M source text renders at 480 × 260 with 36 px
padding, 24 px corners and equal 200 × 48 actions. Stroke alignment is CENTER in both
renderers. S/L widths remain explicit extensions. Confirmation is an intent;
cancellation can be rejected by controlled state. The native modal executor owns
focus and dismissal for both generic Dialog and Alert Dialog.

`LABUI_BROWSERS=chromium node apps/docs/tests/alert-dialog-contract.mjs` exercises
both web renderers: exact geometry and safe initial focus, confirmation/cancellation,
one-time defaults, rejected controlled/native close and Escape, busy, narrow dark
scrolling and retained custom content. Authored and narrow screenshots live here.
The ordinary overlay contract also passed all 15 Chromium checks after this change.
Native qualification uses `AlertDialogAuthoredTest` and `OverlaysInteractionTest`.
The native Glass optical limitation is explicit in `docs/reference/native-overlays.md`:
Haze 2.1.0 supports RoundedCornerShape, so the exact smooth contour uses Acrylic
when Glass is requested. No snapshot dependency or rounded contour substitution.

The shared Neutral Fill paint discrepancy observed during this render was traced
to source button instance `6389:2171`, main component `6227:9523`. Its body uses
`Backgrounds/Neutral/Inverted` (`VariableID:4014:371`); its text uses
`Labels/Neutral/Inverted/Primary` (`VariableID:6009:3903`). The primary action must
consume these shared roles through the Button contract, not an Alert-only color.
