# Authored FileUpload layouts

Checked on 2026-11-28. The private Figma library was read without modification. The existing FileUpload now presents both authored layouts through one selection, validation, removal and form contract.

## Source and geometry

| Source | Implemented contract |
| --- | --- |
| Drag'n'drop, component set 6178:10656 | Paper illustration, Title/XL, caption and accent large Button; rest, hover, drag, accepted and disabled web states |
| Drag'n'drop input, component set 6202:7210 | Small 40, medium 48 and large 56 px; pill/16 px radii; centered empty chooser or accepted file glyph and name |
| Title/XL, text node 6178:10069 | Geist 24/24, weight 500, tracking −0.5, linked to its source text style |
| Illustration masters 6206:385, 6206:352, 6178:10339 and 7676:740 | Rest/hover/drag/accepted transforms, source paper paths, neutral roles and existing shared shadow levels |
| Drag pattern 6206:1243 | Diagonal neutral strokes with the measured normal pitch; source 2 px accent dotted outline |

The large source is 381.2 px high with a 24 px radius, a 256 × 128 illustration and 24 px content gaps. Drag expands the artwork to 320 × 160 and hides the caption/button. Its stored vertical padding is 48, while the measured arranged content starts at 44.6 because the source frame is constrained; the shared profile preserves that observed arrangement. Horizontal padding shrinks on narrow surfaces. Accepted files replace the illustration with the single source paper and expose a named picker action.

`packages/tokens/src/components.json#fileUpload` owns the geometry, vector data, source roles and typography references. Lit and React project one inert typed SVG tree; Compose projects the same absolute path commands at generation time. Existing color and shadow profiles determine paint. The renderer does not store an independent copy of the geometry.

`source-artwork.json` and `source-master.json` preserve the read-only measurements. `source-text.json` is included in the independent typography source test; no text role is skipped.

## Behavior and real examples

Both web variants use the existing Zag file picker and accepted-file state. Switching layout or size preserves accepted files and FormData. A controlled consumer may reject a selection request; rendering and submitted files then stay unchanged. Extension/MIME, size and total-count restrictions, removal, reset cancellation, disabled fieldsets and required validation use the same existing implementation.

The documented live example changes layout and size on one element. The Compose consumer shows both layouts bound to the same accepted list and FileKit system picker. The application owns network transfer. Native operating-system drop targets are not claimed; native selection uses FileKit on supported targets.

## Completed checks

- Chromium: 12 tests in `apps/docs/tests/file-upload.spec.ts`, including keyboard opening of the real chooser, controlled rejection/acceptance, drag/drop, source dimensions, full-size dotted border, FormData, validation and Axe checks.
- Actual Chromium screenshots in this directory: Lit and React large rest, drag, accepted and compact accepted layouts. Both renderers were visually inspected.
- Core: 4 tests in `test/file-upload.test.ts`, covering constraints, both initial declarative Shadow DOM layouts and rejection of unserializable File objects at the server boundary.
- Tokens: 6 tests in `test/text-styles.test.ts`, including the new independently measured Title/XL tuple.
- Core and React source type checks: `pnpm exec tsc --noEmit --rootDir ../..`.
- Biome on the changed web source, documentation, tests and component generator.
- Native path projection accepts all four source paths and resolves absolute horizontal/vertical commands to Compose line segments.

Compose source includes `FileUploadPresentationTest` for the three compact heights, disabled behavior, accepted state and named picker requests in both layouts. Its execution belongs to the shared Windows native qualification; this record does not claim a local native run or manual screen-reader qualification.

## Primary references

- [Zag File Upload](https://zagjs.com/components/react/file-upload)
- [FileKit supported API and platforms](https://github.com/vinceglb/FileKit)
- [Compose drawing](https://developer.android.com/develop/ui/compose/graphics/draw/overview)
- [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics)

## Lessons from the actual render

The hover selector originally hid the drag artwork because it had greater specificity. State selectors now exclude drag from hover. A native HTML fieldset creates an anonymous layout box that shortened React's absolutely positioned drag outline; the semantic group now contains an explicit visual block. The browser test checks the border against the rendered zone height. These defects were found from the real render after the selection tests had passed.

