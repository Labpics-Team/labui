# Native input families

Compose renders these fields with Foundation primitives, the shared Lab Input,
selection and Chip components, and the authored component profiles. No Material
widget supplies their visual design.

## Input composition

`LabInput` keeps the native `TextFieldState` editor while its decoration changes.
Its `leading` composable receives `LabInputIconScope.color` and `size`: the current
caption role (including focus, error and disabled state) and the authored 16 dp icon.
The field reserves the source's 32 dp side slot, with 12 dp outside and 4 dp inside;
the editor and caption start at 36 dp. Without an icon they retain their 20 dp start.
Logical start/end mirror in RTL. S/M/L retain their 36/48/56 dp control heights.

```kotlin
LabInput(
    state = query,
    label = "Search",
    leading = { Icon(search, tint = color, size = size) },
)
```

The icon composable comes from the application's icon package; Lab UI does not
depend on a particular provider. Use a decorative icon when the field label already
names its purpose. `trailing` keeps its own composable actions and dimensions.
`prefixContent` remains a separate row above the editor, for example the accepted
chips in TagsInput; it does not become a leading icon. A leading slot on multiline
`LabInput` is an API extension to the authored Textarea profile.

[Source Left-content](https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1),
[recorded measurements](../../native/compose/fixtures/input-leading-source.json)
and `InputAdornmentRenderTest` cover the side-slot geometry, real text displacement,
RTL, both themes, retained selection/focus and coexistence with prefix/trailing content.

## State and acceptance

`LabCombobox`, `LabTagsInput` and `LabSlider` receive the accepted `value` and an
`onValueChange` request callback. A callback does not update the visible accepted
value. The caller may accept immediately, accept later, or reject the request.
Reset means assigning the accepted value explicitly.

`LabNumberInput` and `LabPinInput` receive a `TextFieldState`, following `LabInput`.
That object is the editing state, including selection and IME composition.
`onValueChange` on those two editors observes an applied change; it is not an
acceptance callback. Use `rememberTextFieldState()` for local saveable editing
state, or keep the state in the screen model. Reset with `state.edit { ... }`.
Programmatic state changes are explicit; native input filters apply to user edits.

Combobox and Tags Input keep the search/draft separate from accepted values.
An optional `inputState` lets the caller retain or reset that draft. The search
text is never substituted for a selected option key. A rejected tag addition
keeps both the accepted tags and the unfinished draft.

## Components

| Family | Accepted state and behavior |
| --- | --- |
| `LabCombobox` | `List<String>` of stable option keys with `List<LabSelectItem>`. Empty keys are valid. Single mode accepts at most one value. Case insensitive substring search, disabled option exclusion, empty results, optional multiple selection and removable chips. |
| `LabNumberInput` | `TextFieldState` with decimal drafts, finite parsing, optional finite `min`/`max`, positive finite `step`, increment/decrement buttons, Arrow and Page key stepping. Bounds clamp on commit. Incomplete or nonfinite text remains a draft and displays validation after commit. |
| `LabPinInput` | One `TextFieldState` and a positive `count`. Numeric, alphabetic or alphanumeric ASCII filtering; paste fills one bounded code. Programmatic state must fit its count and character set. Default masking uses `BasicSecureTextField`; `otp` adds the platform SMS code autofill hint. |
| `LabTagsInput` | Controlled `List<String>`, delimiter, optional maximum and duplicate policy. Enter or a typed delimiter proposes an addition. Optional pasted delimiter splitting, per-position deletion, F2/Enter or long press editing, accessible Edit action. Duplicate strings remain independently removable when allowed. |
| `LabSlider` | Nonempty, ordered, finite `List<Float>` within finite `min < max`; positive finite step. One or several thumbs. Pointer, keyboard and accessibility requests snap to the step and cannot cross neighboring accepted thumbs. Horizontal/vertical, RTL, marks and optional displayed value. |

`enabled = false` removes actions. `readOnly = true` preserves the readable
editor/value while preventing edits. Labels are required accessible names. Error
text uses the danger role and a polite announcement. Localization strings belong
to the caller: option labels, empty results, step actions, tag actions/rejections,
and slider value descriptions are explicit parameters.

## Keyboard and accessibility

- Combobox keeps native editor focus while the nonmodal list is open. Up/Down,
  Home/End and Enter operate enabled options; Escape or Tab closes the list.
  The highlighted option scrolls into view. Opening/closing never creates a
  selection. External item changes resolve a closed label against the full list.
- Number Input exposes increment/decrement as ordinary labeled buttons and as
  accessibility actions. Arrow keys move one step, Page keys move ten. Mouse wheel
  stepping is opt-in and only applies while the field is focused.
- Pin Input is one native edit node rather than several independent IME sessions.
  Arrow keys, selection, replacement, Backspace and paste therefore retain native
  editing semantics. Clicking a cell selects that character. Masked cells do not
  expose duplicate decorative text to assistive technology.
- Tags Input keeps edits as a draft until accepted. Backspace on an empty editor
  focuses the last tag; Delete/Backspace requests removal. Arrows move between
  tags, F2/Enter begins editing, Escape returns to the editor or cancels editing.
  IME composition never commits a partially composed tag.
- Each slider thumb exposes its accepted range and `setProgress`, its own label
  and value description, and keyboard focus. Home/End reach the available bounds;
  Page keys move ten steps. `onValueChangeEnd` reports the final request of a drag,
  key gesture or accessibility action.

## Authored profiles

`pinInput` records the author’s 48 × 56 cell, 12 radius, 2 stroke, 8 dot and 12
gap. Four and six cells use the same native editor. At a constrained width the
cells share the available row width. `slider` records the linear 4 track, 12
thumb and 3 inside stroke. The same `LabSlider` API selects `Linear`, `Circular` or `Large` through
`LabSliderVariant`, independently from `LabSliderOrientation`. Circular uses the
author’s 96px ring and clockwise origin, with seam clamping during a drag. Large
uses a 56px track, radius 16, clipped label, gradient and 3×16 drag indicator.
All variants retain ordered accepted values, step, keyboard and accessibility.

Combobox, Number Input and Tags Input are extensions composed from `LabInput`.
Its Caption notch, type metrics, disabled/read-only behavior and helper layout
remain shared. Optional `inputTransformation`, `onKeyboardAction`,
`editorModifier`, `prefixContent` and `trailing` slots expose native editing and
composition without duplicating the field outline.

## Examples and verification

The installed consumer includes `AdvancedFieldsExample.kt`, a complete local
form with accepted selections, editable drafts, validation and reset.
`FieldValueContractTest` checks decimal stepping, filtering, duplicate/maximum
rejection, key navigation and constrained slider requests.
`AdvancedFieldsRenderTest` exercises native semantics and state, refused and
accepted changes, disabled transitions, and phone-width rendering in both
appearances at normal and larger font scales.

Primary platform references:

- [State-based Compose text input](https://developer.android.com/develop/ui/compose/text/user-input)
- [InputTransformation](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/input/InputTransformation)
- [BasicSecureTextField](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/BasicSecureTextField.composable)
- [Compose semantics](https://developer.android.com/develop/ui/compose/accessibility/semantics)

Обычные Solid-поверхности полей достаточно обернуть в `LabTheme`.
`LabScene` требуется для Glass/Acrylic, которые читают настоящий фон сцены;
открытие Solid-списка не создаёт такую зависимость.
