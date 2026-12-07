# Chat parts and Tooltip evidence

Checked on 2026-11-28 from the source renderers. The private Figma library was read without modification; the public source bindings use the symbolic names below.

## Source contract

`components.json` owns Chat `Play-button`, `Video-indicator`, `Progress-indicator-compact`, `Content/Quantity`, `Chat-icon-button`, and Tooltip `Tail` / `Tooltip Direction`. Lit, React and Compose consume these profiles. Exact authored icon and tail paths are included in the profile.

Chat exposes accepted media/attachment data and action requests through the existing Chat Bubble API. The application accepts or rejects playback, download and open requests. The components do not decode or fetch video. Quantity is one to four square previews with a 1 px gap; narrow video rows scroll to preserve the play and metadata controls. Application-owned previews remain supported.

Tooltip uses the positioned side after collision handling, including logical Start/End under RTL. Chevron and Bubble tails share their authored geometry across renderers. Web follows inherited direction changes and keeps a focused tooltip open when the browser scrolls the trigger into view; Escape dismisses it without moving focus.

## Completed checks

- Chromium: `apps/docs/tests/chat-parts.spec.ts`, 15 checks across Lit and React, including the real documented example.
- Chromium: `apps/docs/tests/color-picker.spec.ts`, 10 checks after changing outlines, checkerboard roles and surface ordering.
- Core: `test/chat-parts.test.ts` and `test/color-picker.test.ts`, 7 model and declarative Shadow DOM checks.
- Core and React source type checks: `pnpm exec tsc --noEmit --rootDir ../..`.
- Biome: 24 changed source, documentation and test files.
- The media and tooltip PNGs in this directory show actual Chromium renders, not design mockups.

Compose source and its two interaction / two positioning tests are ready for the shared native build. This record does not assert their execution, nor manual screen reader qualification.

## Primary references

- [Zag Tooltip](https://zagjs.com/components/tooltip)
- [WAI-ARIA Tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
- [Compose PopupPositionProvider](https://developer.android.com/reference/kotlin/androidx/compose/ui/window/PopupPositionProvider)
- [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics)
- [Compose drawing](https://developer.android.com/develop/ui/compose/graphics/draw/overview)
