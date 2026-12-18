---
"@labpics/ui-core": minor
"@labpics/ui-react": minor
"@labpics/ui": major
"@labpics/ui-tokens": minor
"@labpics/fonts": minor
---

Kbd and Avatar use the project font. Replace `avatarProfile.fontFamily` with the theme family (`--lab-font-family` on the web). Remove direct imports of LabUI-Symbols and SunghyunSans-ExtraBold. Pass a string for one key or `keys` for a sequence. Read `fontWeight` and `letterSpacing` from `kbdProfile.sizes.s` or `.l`.

Avatar size tokens now match the rendered diameters (24, 32, 48). Replace `--lab-size-avatar-dot-*` with one quarter of the corresponding diameter. Numeric status sizes remain available in `avatarProfile.sizes`. Override `--lab-size-avatar-s`, `-m` or `-l` to scale the whole portrait. Compose keeps the selected diameter across image and fallback changes at any text scale.

The demo exports `@labpics/ui-core/proof`, `@labpics/ui/proof`, `@labpics/ui/lit/proof`, `LabProofReact` and `LabProofReactProps` have been removed. Use Chip for a toggleable filter or Switch for a setting.

Regular segmented controls and Tinted tabs derive their inner radius from the track and padding. Segmented tracks now follow the selected shape instead of `--lab-radius-corner-k`. Four horizontal tabs now use the standard inset. Moving the underline keeps icon-only tabs the same size. Use `tabsProfile.list.padding` and `tabsProfile.sizes.m.iconOnlySize` in place of `list.fourHorizontalPadding` and `underlined.bottomIconOnlySize`. Replace `--lab-radius-concentric-min` with an explicit project radius wherever an independent minimum is needed.
