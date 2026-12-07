# Authored overlay layers

The singleton Layers components are decorative effects over an existing scene.
They are separate from the similarly named material surface tiers and progressive
effect styles. Measurements are retained in
[`source-scopes-20261128/source.json`](../evidence/source-scopes-20261128/source.json).

| Recipe | Paint | Authored background blur | Grain |
| --- | --- | --- | --- |
| Base | `bg-overlay-base` | Uniform radius 24 | Screen, 0.04 |
| Soft | `bg-overlay-soft` | Uniform radius 12 | Screen, 0.04 |
| Strong | `bg-overlay-strong` | Uniform radius 128 | Screen, 0.04 |
| Ghost | `bg-overlay-ghost` | One progressive pass, 0 → 24 | Screen, 0.06 |

`packages/materials/src/profile.json` owns these recipes. Colors owns their paint
roles. The existing renderer conversion maps authored blur radius to CSS sigma
and Haze radius. Noise reuses the material bitmap and Screen blend.

## Web

Import `@labpics/ui-materials/material.css`, then place a sized decorative layer
over the scene. Ordinary blur and grain work before JavaScript starts.

```html
<div data-overlay="base" aria-hidden="true"></div>
<div data-overlay="ghost" aria-hidden="true"></div>
```

`mountMaterialRuntime(scope)` activates Ghost through the existing progressive
veil engine; retain and call its disposer when that scope is removed. Ghost is
strongest at the top by default. `data-veil="bottom|left|right"` chooses another
edge; the existing axis API remains available for custom compositions.

The layer does not intercept input. Its consumer owns position, size, clipping
and any modal behavior. Lit and React Dialog apply Base to their existing
backdrops, keeping native top-layer modality and dismissal. Sheet keeps its
authored Ghost direction and extent, using the same Ghost recipe.

Keep a progressive host free from opacity, filters, masks and blend modes:
those properties would create a backdrop root and change what its strips sample.
The runtime creates only the existing retained veil strips and grain; changing
the overlay attribute releases or restores them.

## Compose

```kotlin
LabScene(background = { WorkspaceContent() }) {
    LabOverlayLayer(LabOverlayRecipes.base, Modifier.matchParentSize())
}

LabOverlayLayer(
    LabOverlayRecipes.ghost,
    Modifier.fillMaxWidth().height(160.dp),
    edge = LabOverlayEdge.Bottom,
)
```

`LabOverlayRecipes` contains the four generated recipes; consumers cannot
construct contradictory paint/effect combinations. `LabOverlayLayer` uses the
existing Haze source, radius conversion and grain renderer. A uniform pass does
not allocate a progressive gradient. Sheet retains its filtered source selection
and passes its Ghost recipe to the same renderer.

The layer adds no focus, dismissal or action semantics. `LabScene` provides the
retained backdrop. Without a captured source, the overlay paints an opaque
fallback rather than introducing a hidden scene requirement for Solid Dialog.
Glass, Acrylic and Sheet continue to require their explicit scene.

## Preferences and verification

Reduced transparency and increased contrast disable blur and grain and use an
opaque `bg-primary` fallback. Web forced colors follow the platform palette.
Unavailable web backdrop filtering uses the same opaque fallback.

`overlay-profile.test.ts` compares recipes with the recorded Figma source.
`overlay-layers.spec.ts` checks actual blurred pixels, the progressive edge,
Shadow DOM, recipe transitions, pointer access and preference changes.
`OverlayLayersRenderTest` checks native rendered pixels and fallback behavior.

Lifecycle, structure and preference checks run in Chromium, Firefox and WebKit.
The ordinary Playwright pixel assertions use Chromium: Firefox and WebKit
snapshots omit backdrop effects which can be visible in the real window
([Mozilla 1657997](https://bugzilla.mozilla.org/show_bug.cgi?id=1657997)).
The Material pixels job checks the public Base, Soft, Strong and Ghost recipes
in both themes through the actual compositor, including WebKit on macOS and
Firefox on Linux/macOS. A separate plain CSS blur control qualifies the capture
before SDK assertions. A capture which cannot render that control is recorded
as unavailable, never as a successful SDK pixel comparison. Supported display
captures must pass the control and the layer assertions.

The [recorded CI observations](../evidence/materials-20261117/overlay-compositor-20261128.json)
retain the control and layer measurements for each browser and capture method.
Ghost samples both edges before and after a direction change; an independent
negative check that disables only the bottom blur fails the same assertion.

The public `layers.html` page and `OverlayLayersExample.kt` demonstrate actual
compositions. Reference APIs:
[CSS backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter),
[Haze sources and effects](https://chrisbanes.github.io/haze/2.1.0/core-concepts/).
