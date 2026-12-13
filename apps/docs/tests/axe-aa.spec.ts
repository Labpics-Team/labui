import { expect, test } from '@playwright/test';
import { assertAxeAA, assertLabelContrast } from './support/axe.js';

const components = [
  'button',
  'badge',
  'kbd',
  'loader',
  'avatar',
  'switch',
  'checkbox',
  'input',
  'textarea',
  'number-input',
  'slider',
  'tooltip',
  'popover',
  'dialog',
  'alert-dialog',
  'tabs',
  'breadcrumb',
  'pagination',
  'radio-group',
  'accordion',
  'card',
  'progress',
  'select',
  'menu',
  'combobox',
  'pin-input',
  'tags-input',
];
const animated = new Set(['accordion', 'dialog', 'tooltip', 'popover', 'tabs']);

for (const slug of components) {
  const name = slug.replaceAll('-', ' ');
  for (const reduced of animated.has(slug) ? [false, true] : [false]) {
    test(`Accessibility of the ${name} examples${reduced ? ' with reduced motion' : ''}`, async ({
      page,
    }) => {
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/${slug}.html`);

      // A mounted example can be entirely graphical, like Loader.
      await expect(
        page.locator(`lab-${slug}:defined`).first(),
        `Lit ${name} is visible`,
      ).toBeVisible();
      await expect(
        page.locator('#react-root > :not(style, script)').first(),
        `React ${name} is visible`,
      ).toBeVisible();
      await assertAxeAA(page);
    });
  }
}

for (const renderer of ['Lit', 'React']) {
  const prefix = renderer.toLowerCase();
  for (const variant of ['accent-fill', 'neutral-tinted']) {
    test(`${renderer} ${variant.replace('-', ' ')} button text contrasts with its base color`, async ({
      page,
    }) => {
      await page.goto('/button.html');
      const example = page.getByTestId(`${prefix}-${variant}`);
      const button = renderer === 'Lit' ? example.locator('button') : example;
      await expect(button).toBeVisible();
      await assertLabelContrast(button);
    });
  }

  test(`${renderer} entered text contrasts with the input background`, async ({ page }) => {
    await page.goto('/input.html');
    const input = page.getByTestId(`${prefix}-neutral`).locator('input');
    await input.fill('reader@example.com');
    await input.blur();
    await assertLabelContrast(input);
  });
}
