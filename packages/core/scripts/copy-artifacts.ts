/**
 * Copy the non-JS artifacts (CSS) from `src/` into `dist/` after tsup has built
 * the JS/types, so the package's `./theme.css` export resolves for consumers.
 * (The temporary `materials.css` / `glass.css` surfaces were torn down in #41 —
 * the material axis is owned by `@labpics/ui-materials`.)
 *
 * Also copies the generated `shadow.css` from @labpics/ui-shadow into
 * `dist/shadow.css` so consumers can import `@labpics/ui-core/shadow.css` as the
 * canonical elevation-contract entry point, without adding a second dep.
 *
 * Mirrors the same step in @labpics/ui-tokens. tsup only bundles the TS entry;
 * the CSS surface is shipped verbatim.
 */
import { copyFileSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accordionCss } from '../src/components/accordion/styles.js';
import { alertDialogCss } from '../src/components/alert-dialog/styles.js';
import { alertCss } from '../src/components/alert/styles.js';
import { avatarCss } from '../src/components/avatar/styles.js';
import { badgeCss } from '../src/components/badge/styles.js';
import { breadcrumbCss } from '../src/components/breadcrumb/styles.js';
import { calendarCss } from '../src/components/calendar/styles.js';
import { cardCss } from '../src/components/card/styles.js';
import { chartsCss } from '../src/components/charts/styles.js';
import { chatBubbleCss } from '../src/components/chat-bubble/styles.js';
import { chipCss } from '../src/components/chip/styles.js';
import { colorPickerCss } from '../src/components/color-picker/styles.js';
import { dataTableCss } from '../src/components/data-table/styles.js';
import { dockCss } from '../src/components/dock/styles.js';
import { dragButtonCss } from '../src/components/drag-button/styles.js';
import { fileUploadCss } from '../src/components/file-upload/styles.js';
import { inputCss } from '../src/components/input/styles.js';
import { kbdCss } from '../src/components/kbd/styles.js';
import { actionMenuCss } from '../src/components/menu/styles.js';
import { paginationCss } from '../src/components/pagination/styles.js';
import { pinInputCss } from '../src/components/pin-input/styles.js';
import { progressCss } from '../src/components/progress/styles.js';
import { segmentedCss } from '../src/components/segmented-control/styles.js';
import { selectCss } from '../src/components/select/styles.js';
import { selectionCss } from '../src/components/selection/styles.js';
import { sheetCss } from '../src/components/sheet/styles.js';
import { sliderCss } from '../src/components/slider/styles.js';
import { snackbarCss } from '../src/components/snackbar/styles.js';
import { switchCss } from '../src/components/switch/styles.js';
import { tabsCss } from '../src/components/tabs/styles.js';
import { timelineCss } from '../src/components/timeline/styles.js';
import { tooltipCss } from '../src/components/tooltip/styles.js';
import { controlGeometryCss } from '../src/control-geometry.js';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'src');
const dist = join(here, '..', 'dist');

// Resolve the shadow package dist from the workspace — the generated shadow.css
// is the canonical source of truth; we re-export it verbatim.
const require = createRequire(import.meta.url);
const shadowPkg = require.resolve('@labpics/ui-shadow/shadow.css');
const tokensPkg = require.resolve('@labpics/ui-tokens/tokens.css');

function main(): void {
  mkdirSync(dist, { recursive: true });

  // Own source CSS files. selection.css — the UA-chrome binding layer
  // (selection/caret/accent/scrollbar), axis 10 of the foundations census (task 125).
  const ownFiles = ['theme.css', 'selection.css'];
  for (const file of ownFiles) {
    copyFileSync(join(src, file), join(dist, file));
  }

  // Re-export the shadow contract so consumers need only `@labpics/ui-core/shadow.css`.
  copyFileSync(shadowPkg, join(dist, 'shadow.css'));
  copyFileSync(tokensPkg, join(dist, 'tokens.css'));
  writeFileSync(join(dist, 'sheet.css'), sheetCss);
  writeFileSync(join(dist, 'input.css'), inputCss);
  writeFileSync(join(dist, 'select.css'), selectCss);
  writeFileSync(join(dist, 'snackbar.css'), snackbarCss);
  writeFileSync(join(dist, 'card.css'), cardCss);
  writeFileSync(join(dist, 'chip.css'), chipCss);
  writeFileSync(join(dist, 'data-table.css'), dataTableCss);
  writeFileSync(join(dist, 'menu.css'), actionMenuCss);
  writeFileSync(join(dist, 'dock.css'), dockCss);
  writeFileSync(join(dist, 'slider.css'), sliderCss);
  writeFileSync(join(dist, 'pin-input.css'), pinInputCss);
  writeFileSync(join(dist, 'calendar.css'), calendarCss);
  writeFileSync(join(dist, 'file-upload.css'), fileUploadCss);
  writeFileSync(join(dist, 'color-picker.css'), colorPickerCss);
  writeFileSync(join(dist, 'breadcrumb.css'), breadcrumbCss);
  writeFileSync(join(dist, 'accordion.css'), accordionCss);
  writeFileSync(join(dist, 'segmented-control.css'), segmentedCss);
  writeFileSync(join(dist, 'switch.css'), switchCss);
  writeFileSync(join(dist, 'tabs.css'), tabsCss);
  writeFileSync(join(dist, 'selection-controls.css'), selectionCss);
  writeFileSync(join(dist, 'badge.css'), badgeCss);
  writeFileSync(join(dist, 'kbd.css'), kbdCss);
  writeFileSync(join(dist, 'progress.css'), progressCss);
  writeFileSync(join(dist, 'pagination.css'), paginationCss);
  writeFileSync(join(dist, 'drag-button.css'), dragButtonCss);
  writeFileSync(join(dist, 'charts.css'), chartsCss);
  writeFileSync(join(dist, 'alert.css'), alertCss);
  writeFileSync(join(dist, 'alert-dialog.css'), alertDialogCss);
  writeFileSync(join(dist, 'timeline.css'), timelineCss);
  writeFileSync(join(dist, 'chat-bubble.css'), chatBubbleCss);
  writeFileSync(join(dist, 'tooltip.css'), tooltipCss);
  writeFileSync(join(dist, 'control-geometry.css'), controlGeometryCss);
  // Theme-scoped URLs inherit through Shadow DOM; JS contains no image payloads.
  copyFileSync(join(src, 'avatar-material.css'), join(dist, 'avatar-material.css'));
  cpSync(join(src, 'assets', 'avatar'), join(dist, 'assets', 'avatar'), { recursive: true });
  // Keep resource URLs in theme.css's external stylesheet. React injects the
  // component CSS into <style>; moving relative URLs there changes their base.
  writeFileSync(join(dist, 'avatar.css'), avatarCss);

  process.stdout.write(
    `ui-core: copied ${[...ownFiles, 'shadow.css', 'tokens.css'].join(', ')} to dist\n`,
  );
}

main();
