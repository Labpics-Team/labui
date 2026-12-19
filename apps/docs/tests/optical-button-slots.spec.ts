import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { type Locator, expect, test } from '@playwright/test';

const require = createRequire(import.meta.url);

async function iconGeometry(host: Locator) {
  return host.evaluate((element) => {
    const control = element.shadowRoot?.querySelector('button');
    if (!control) throw new Error('Missing native button');
    const button = control.getBoundingClientRect();
    const icons = [...element.querySelectorAll('svg')].map((icon) => {
      const box = icon.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        fromStart: box.left + box.width / 2 - button.left,
        fromEnd: button.right - box.left - box.width / 2,
        fromTop: box.top + box.height / 2 - button.top,
      };
    });
    return { width: button.width, height: button.height, icons };
  });
}

test('caption remains visible when an assigned text node changes and when slot is empty', async ({
  page,
}) => {
  await page.goto('/_fixtures/optical-buttons.html');
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-button');
    const host = document.createElement('lab-button');
    host.dataset.testid = 'dynamic-caption';
    host.append(document.createTextNode(''));
    document.body.append(host);
    await host.updateComplete;
  });
  const host = page.getByTestId('dynamic-caption');
  for (const label of ['Сохранить', '', 'Готово']) {
    await host.evaluate((element, value) => {
      (element.firstChild as Text).data = value;
    }, label);
    if (label) {
      await expect(host.getByRole('button')).toHaveAccessibleName(label);
      await expect(host.locator('.label')).toBeVisible();
    }
  }
  await host.evaluate((element) => {
    const caption = document.createElement('span');
    caption.slot = '';
    caption.textContent = 'Явный default slot';
    element.replaceChildren(caption);
  });
  await expect(host.getByRole('button')).toHaveAccessibleName('Явный default slot');
  await expect(host.locator('.label')).toBeVisible();
});

test('Vue icon slots keep their Core geometry inside another shadow root', async ({ page }) => {
  await page.goto('/_fixtures/optical-buttons.html');
  for (const size of ['s', 'm', 'l']) {
    const host = page.getByTestId(`vue-${size}-wrapped`);
    await expect(host.getByRole('button')).toHaveAccessibleName('Сохранить');
    for (const iconSize of [size === 's' ? 20 : 24, 32]) {
      await host.evaluate(
        (element, { size, iconSize }) => {
          (element as HTMLElement).style.setProperty(
            `--lab-size-button-${size}-icon`,
            `${iconSize}px`,
          );
        },
        { size, iconSize },
      );
      const geometry = await iconGeometry(host);
      expect(geometry.icons).toHaveLength(2);
      for (const icon of geometry.icons) {
        expect(icon.width).toBeCloseTo(iconSize, 1);
        expect(icon.height).toBeCloseTo(iconSize, 1);
        expect(icon.fromTop).toBeCloseTo(geometry.height / 2, 1);
      }
      expect(geometry.icons[0]?.fromStart).toBeCloseTo(geometry.height / 2, 1);
      expect(geometry.icons[1]?.fromEnd).toBeCloseTo(geometry.height / 2, 1);
    }
  }
});

test('conditional named icons release their boxes and gaps, then return', async ({ page }) => {
  await page.goto('/_fixtures/optical-buttons.html');
  const host = page.getByTestId('vue-m-wrapped');
  await expect(host.locator('svg')).toHaveCount(2);
  const withIcons = await iconGeometry(host);
  await page.getByTestId('toggle-vue-icons').click();
  await expect(host.locator('svg')).toHaveCount(0);
  for (const box of await host.locator('lab-button-icon').all()) await expect(box).toBeHidden();
  const plain = await page.getByTestId('lit-m-text').locator('button').boundingBox();
  expect((await iconGeometry(host)).width).toBeCloseTo(plain?.width ?? -1, 1);
  await page.getByTestId('toggle-vue-icons').click();
  await expect(host.locator('svg')).toHaveCount(2);
  expect(await iconGeometry(host)).toEqual(withIcons);
});

test('adapter SSR sizes icons and preserves an icon-only name before JavaScript', async ({
  browser,
}) => {
  const tokens = readFileSync(require.resolve('@labpics/ui-tokens/tokens.css'), 'utf8');
  const geometry = readFileSync(require.resolve('@labpics/ui-core/control-geometry.css'), 'utf8');
  // A fresh Node process resolves the actual package exports. Playwright's
  // tsconfig paths otherwise redirect the public name to unbuilt TS sources.
  const markup = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      String.raw`
        const { renderButton } = await import('@labpics/ui-vue/ssr');
        const svg = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
        const markup = ['s', 'm', 'l'].map((size) => renderButton(
          { size }, { default: 'Сохранить', icon: svg, iconEnd: svg },
        )).join('') + renderButton({ icon: true, 'aria-label': 'Добавить' }, { icon: svg });
        process.stdout.write(markup);
      `,
    ],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' },
  );
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.setContent(`<style>${tokens}\n${geometry}</style>${markup}`);
    for (const [index, iconSize] of [20, 24, 24].entries()) {
      const host = page.locator('lab-button').nth(index);
      const measured = await iconGeometry(host);
      expect(measured.icons).toHaveLength(2);
      expect(measured.icons[0]?.width).toBeCloseTo(iconSize, 1);
      expect(measured.icons[0]?.height).toBeCloseTo(iconSize, 1);
      expect(measured.icons[0]?.fromStart).toBeCloseTo(measured.height / 2, 1);
      expect(measured.icons[1]?.fromEnd).toBeCloseTo(measured.height / 2, 1);
    }
    await expect(page.getByRole('button', { name: 'Добавить' })).toBeVisible();
  } finally {
    await context.close();
  }
});
