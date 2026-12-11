import assert from 'node:assert/strict';
import { decodePng } from '../../../../packages/colors/test/fx-render/fx-render.mjs';
import { displayPixels } from './display-pixels.mjs';

const xs = Array.from({ length: 240 }, (_, index) => index + 40);
const variance = (pixels) => {
  const values = pixels.map((pixel) => pixel[0]);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
};

/** Qualify public layers against the same capture's plain CSS blur control.
 * WebKit/Firefox snapshots can omit effects which the compositor displays.
 * The existing headed material job supplies actual display pixels instead.
 */
export async function verifyOverlayLayers(page, origin, browser, display) {
  await page.goto(origin);
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent =
      'body{margin:0}.region{position:relative;width:320px;height:240px;overflow:hidden;background:repeating-linear-gradient(90deg,#111 0 8px,#eee 8px 16px)}.region>div{position:absolute;inset:0}';
    document.head.append(style);
    document.body.innerHTML = '<div class="region"><div id="probe"></div></div>';
  });
  const probe = page.locator('#probe');
  const sample = async (rowY = 50) => {
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    if (display) return variance(await displayPixels(page, xs, rowY));
    const png = decodePng(await page.screenshot());
    return variance(
      xs.map((x) => {
        const offset = (rowY * png.width + x) * 3;
        return png.rgb.subarray(offset, offset + 3);
      }),
    );
  };
  const setBlur = (value) =>
    probe.evaluate((element, blur) => {
      element.style.setProperty('-webkit-backdrop-filter', blur);
      element.style.setProperty('backdrop-filter', blur);
    }, value);
  await setBlur('none');
  const sharp = await sample();
  await setBlur('blur(12px)');
  const blurred = await sample();
  assert(sharp > 50, `${browser}: plain CSS control contains high-frequency detail`);
  const measurable = blurred < sharp * 0.3;
  const required =
    browser === 'chromium' || (display && (browser === 'firefox' || process.platform === 'darwin'));
  assert(!required || measurable, `${browser}: this supported capture must render plain CSS blur`);
  const control = {
    browser,
    capture: display ? 'display' : 'snapshot',
    plainCss: { sharp, blurred },
    measurable,
  };
  if (!measurable) {
    const row = { ...control, status: 'capture-does-not-render-backdrop' };
    console.info(`MATERIAL_OVERLAY_PIXELS_ROW=${JSON.stringify(row)}`);
    return [row];
  }
  await probe.evaluate((element) => element.removeAttribute('style'));
  await page.evaluate(async () => {
    const api = await import('/runtime.js');
    window.disposeOverlayProof = api.mountMaterialRuntime(document);
  });
  const rows = [];
  try {
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const recipe of ['soft', 'base', 'strong']) {
        await probe.evaluate((element, value) => {
          element.removeAttribute('style');
          element.removeAttribute('data-veil');
          element.dataset.overlay = value;
        }, recipe);
        const filtered = await sample();
        await setBlur('none');
        const unfiltered = await sample();
        assert(unfiltered > 50, `${browser}/${theme}/${recipe}: visible sharp control`);
        assert(
          filtered < unfiltered * 0.3,
          `${browser}/${theme}/${recipe}: layer blurs actual backdrop pixels`,
        );
        rows.push({ ...control, theme, recipe, filtered, unfiltered, status: 'verified' });
      }
      await probe.evaluate((element) => {
        element.removeAttribute('style');
        element.dataset.overlay = 'ghost';
        element.dataset.veil = 'top';
      });
      await page.waitForFunction(
        () => document.querySelectorAll('#probe .lab-veil__strip').length > 0,
      );
      assert.equal(await probe.locator('.lab-veil__noise').count(), 1);
      const topBefore = await sample(50);
      const bottomBefore = await sample(190);
      assert(topBefore < bottomBefore * 0.5, `${browser}/${theme}/ghost: top edge blurs`);
      await probe.evaluate((element) => {
        element.dataset.veil = 'bottom';
      });
      const topAfter = await sample(50);
      const bottomAfter = await sample(190);
      assert(
        bottomAfter < bottomBefore * 0.5,
        `${browser}/${theme}/ghost: the bottom edge gains blur`,
      );
      assert(
        topAfter > bottomBefore * 0.5,
        `${browser}/${theme}/ghost: the former top edge releases blur`,
      );
      rows.push({
        ...control,
        theme,
        recipe: 'ghost',
        topBefore,
        bottomBefore,
        topAfter,
        bottomAfter,
        status: 'verified',
      });
    }
  } finally {
    await page.evaluate(() => window.disposeOverlayProof());
  }
  for (const row of rows) console.info(`MATERIAL_OVERLAY_PIXELS_ROW=${JSON.stringify(row)}`);
  return rows;
}
