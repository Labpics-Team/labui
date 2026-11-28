import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../apps/docs/package.json', import.meta.url));
const { chromium, webkit, expect } = require('@playwright/test');
const observations = [];

// Standalone HTML: neither Lab UI nor fixture styles are involved in these two
// platform observations. Run with the repository's pinned Playwright 1.55.1.
for (const [name, type] of Object.entries({ chromium, webkit })) {
  if (process.env.LABUI_BROWSERS && !process.env.LABUI_BROWSERS.split(',').includes(name)) continue;
  const browser = await type.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`
      <button id="before" type="button">Before</button>
      <slot-example><button slot="trigger" type="button">Commands</button></slot-example>
      <button id="after" type="button">After</button>
    `);
    await page.locator('slot-example').evaluate((element) => {
      element.attachShadow({ mode: 'open' }).innerHTML =
        '<slot name="trigger"><button type="button">Commands</button></slot>';
    });
    const host = page.locator('slot-example');
    const trigger = host.getByRole('button', { name: 'Commands' }).filter({ visible: true });
    await expect(trigger).toHaveCount(1);
    await expect.poll(() => host.ariaSnapshot()).toBe('- button "Commands"');
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#after')).toBeFocused();
    observations.push({
      browser: name,
      version: browser.version(),
      case: 'assigned slot fallback',
      roleMatches: await host.getByRole('button', { name: 'Commands' }).count(),
      visibleMatches: await trigger.count(),
      ariaSnapshot: await host.ariaSnapshot(),
      fallback: await host.locator('slot > button').evaluate((element) => ({
        rect: element.getBoundingClientRect().toJSON(),
        checkVisibility: element.checkVisibility(),
      })),
    });
    const after = page.locator('#after');
    await after.focus();
    const beforeClick = await page.evaluate(() => document.activeElement?.id);
    await after.click();
    observations.push({
      browser: name,
      case: 'native button click focus',
      beforeClick,
      afterClick: await page.evaluate(
        () => document.activeElement?.id || document.activeElement?.localName,
      ),
    });
  } finally {
    await browser.close();
  }
}
process.stdout.write(`${JSON.stringify(observations, null, 2)}\n`);
