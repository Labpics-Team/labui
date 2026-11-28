# Color Picker — 28 November 2026

Source: Figma [Lab UI v2.1](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1), page `6387:6015`, component set `6387:45035`.
`source.json` records the measured geometry, all 120 authored swatches, semantic roles and exported SVG paths.
The changing profile is `packages/tokens/src/components.json:colorPicker`; both web renderers and the native generator consume it.

## Implemented contract

- All 15 combinations: Grid / Spectrum / Sliders × HSB / HSL / LCH / RGB / HEX.
- Concrete CSS values on web; unrounded `LabColorValue` coordinates on native. Model/view changes preserve the accepted color and alpha. RGB/HEX edits explicitly operate in sRGB.
- Color.js 0.7.1 procedural conversions and Compose ColorSpaces use D50 LCH. The two LCH graphs are computed from real colors and gamut membership; P3/Rec. 2020 switches change the preview range, not the selected color.
- Bounded canvas/image rasters are cached by the graph's fixed coordinate. Moving only the thumb or opacity does not regenerate the raster. Display precision is separate from stored precision; focusing and leaving an unchanged field does not commit rounded coordinates.
- Native inputs and Zag's supported inline area behavior provide keyboard/pointer operation. Lit FACE and React's shared form runtime own reset/disabled/readonly semantics. Controlled refusal preserves FormData and selection.
- Browser EyeDropper is capability-detected and abortable. Native exposes an optional platform eye-sampling action. Closing is supplied by the containing panel.

## Verification

- Core and React source `tsc --noEmit --rootDir .`: passed.
- Core Color Picker contract / D50 numerical vectors / real gamut raster / SSR: **4/4 passed**.
- File Upload contract / SSR: **3/3 passed** in the same invocation.
- Chromium source fixtures: **18/18 passed**, comprising ten Color Picker cases and eight File Upload cases. Includes controlled refusal, all 15 presentations, keyboard, native forms, cancelled reset, readonly, invalid editable drafts, gamut switches, real chooser/drop, and scoped Axe WCAG 2 A/AA + 2.1 AA.
- Full consumer build, generated adapters, and Kotlin compilation are performed by the integration workflow. This source check does not claim those results. WebKit could not launch in this Linux environment because its GTK/WebKit native libraries are absent.

The browser check used a temporary Vite configuration with explicit source aliases while shared packages were being rebuilt. The same committed specs are included in the regular docs Playwright build. No workspace package artifacts were overwritten by the source check.

Commands used (repository root unless noted):

```sh
node node_modules/typescript/bin/tsc --project packages/core/tsconfig.json --noEmit --rootDir .
node node_modules/typescript/bin/tsc --project packages/react/tsconfig.json --noEmit --rootDir .
# packages/core
node node_modules/vitest/vitest.mjs run test/color-picker.test.ts test/file-upload.test.ts
# apps/docs, temporary source-only webServer configuration
node node_modules/@playwright/test/cli.js test --config /tmp/labui-calendar-check/color-playwright.config.mjs --project=chromium
```

## Defects eliminated through the component boundary

The React Segmented Control exposed a real 4.48:1 contrast failure on the Elevated surface. The shared segmented profile now uses the primary label for inactive text; the active surface continues to indicate selection. No picker-specific color override was introduced.

HSB editing at black retains the user's hue and saturation instead of losing them in an RGB serialization. Invalid color text stays available for correction. An explicit alpha in pasted text is accepted; editing only HEX/LCH coordinates preserves the separate opacity value.

## Primary sources

- https://zagjs.com/components/react/color-picker
- https://colorjs.io/docs/procedural
- https://colorjs.io/docs/spaces
- https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/colorspace/ColorSpaces
- https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/colorspace/Connector
- https://developer.android.com/develop/ui/compose/touch-input/pointer-input/understand-gestures
- https://zagjs.com/components/react/file-upload
- https://filekit.mintlify.app/dialogs/file-picker


## Final source integration check

After semantic HTML and draft-state refinements, the combined Calendar / Color Picker / File Upload Chromium suite passed **30/30**. Core and React source TypeScript passed, along with **15/15** contract/SSR cases. Biome passed without suppressions. The adjacent Lit and React PNGs show the final source renders. Full packed-framework acceptance and native Maven acceptance remain the integration workflow’s responsibility; this result does not claim them.
