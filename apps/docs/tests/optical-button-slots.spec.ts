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

test('A compact Lit button keeps its label and focus', async ({ browserName, page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto('/_fixtures/optical-buttons.html');
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-button');
    const host = document.createElement('lab-button');
    host.dataset.testid = 'compact-name';
    host.innerHTML =
      '<svg slot="icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor"><title>Floppy disk</title><path d="M2 2h12v12H2zM5 2v4h6V2"/></svg>' +
      '<span><span aria-hidden="true">BETA</span>Save draft</span>' +
      '<kbd slot="description">Ctrl+S</kbd>';
    document.body.append(host);
    await host.updateComplete;
  });
  const host = page.getByTestId('compact-name');
  const control = host.locator('button');
  const setIcon = (icon: boolean) =>
    host.evaluate(async (element, value) => {
      const button = element as HTMLElementTagNameMap['lab-button'];
      button.icon = value;
      await button.updateComplete;
    }, icon);
  await expect(control).toHaveAccessibleName('Save draft Ctrl+S');
  await control.focus();
  await setIcon(true);

  // The matcher computes a name from DOM. Read Chromium's actual AX tree as well.
  const nativeButton = browserName === 'chromium' ? await control.elementHandle() : undefined;
  const nativeName = async () => {
    if (!nativeButton) throw new Error('Missing native button');
    const node = await page.accessibility.snapshot({ root: nativeButton, interestingOnly: false });
    expect(node?.role).toBe('button');
    return node?.name;
  };
  if (browserName === 'chromium') await expect.poll(nativeName).toBe('Save draft');
  await expect(control).toHaveAccessibleName('Save draft');
  await expect(control).toBeFocused();
  expect(await host.locator('.label').boundingBox()).toMatchObject({ width: 1, height: 1 });
  expect(await iconGeometry(host)).toMatchObject({
    width: 48,
    height: 48,
    icons: [{ fromStart: 24, fromTop: 24 }],
  });
  await host.evaluate((element) => element.setAttribute('aria-label', 'Override'));
  await expect(control).toHaveAccessibleName('Override');

  if (browserName !== 'chromium') return;
  await host.evaluate((element) => {
    const glyph = element.querySelector('svg');
    if (!glyph) throw new Error('Missing titled icon');
    glyph.removeAttribute('aria-hidden');
    element.replaceChildren(glyph);
    element.removeAttribute('aria-label');
  });
  // An empty caption must not change the engine's own naming of the titled glyph.
  await setIcon(false);
  const titleName = await nativeName();
  await setIcon(true);
  await expect.poll(nativeName).toBe(titleName);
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
        const compactCaption = renderButton({ icon: true }, {
          default: '<span>Save draft</span>',
          icon: svg.replace('<svg ', '<svg aria-hidden="true" '),
        });
        process.stdout.write(markup + '<div id="compact-caption">' + compactCaption + '</div>');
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
    await expect(page.locator('#compact-caption button')).toHaveAccessibleName('Save draft');
  } finally {
    await context.close();
  }
});

test('A compact Lit button keeps its glyph name while loading', async ({ browserName, page }) => {
  test.skip(browserName !== 'chromium', 'Read native Chromium AX for a titled SVG');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/_fixtures/optical-buttons.html');
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-button');
    const host = document.createElement('lab-button');
    host.dataset.testid = 'busy-glyph-name';
    host.icon = true;
    host.innerHTML =
      '<svg slot="icon" viewBox="0 0 16 16" style="clip-path: inset(1px)"><title>Save draft</title><rect x="1" y="1" width="14" height="14" fill="#ff00a9"/></svg>';
    document.body.append(host);
    await host.updateComplete;
  });
  const host = page.getByTestId('busy-glyph-name');
  const control = host.locator('button');
  const nativeButton = await control.elementHandle();
  if (!nativeButton) throw new Error('Missing native button');
  const nativeName = async () => {
    const node = await page.accessibility.snapshot({ root: nativeButton, interestingOnly: false });
    expect(node?.role).toBe('button');
    return node?.name;
  };
  const glyph = host.locator('svg[slot="icon"]');
  const showGlyph = (visible: boolean) =>
    glyph.evaluate((element: SVGElement, visible) => {
      element.style.visibility = visible ? '' : 'hidden';
    }, visible);
  const picture = () => control.screenshot({ animations: 'disabled' });

  await expect.poll(nativeName).toBe('Save draft');
  const originalGeometry = await iconGeometry(host);
  const idle = await picture();
  await showGlyph(false);
  expect(await picture(), 'The authored glyph paints before loading').not.toEqual(idle);
  await showGlyph(true);

  await host.evaluate(async (element) => {
    const button = element as HTMLElementTagNameMap['lab-button'];
    button.loading = true;
    await button.updateComplete;
  });
  await expect(control).toBeDisabled();
  await expect(control).toHaveAttribute('aria-busy', 'true');
  await expect(host.locator('.icon-spinner')).toHaveCSS('display', 'block');
  await expect.poll(nativeName).toBe('Save draft');
  expect(await iconGeometry(host)).toEqual(originalGeometry);
  const busy = await picture();
  await showGlyph(false);
  expect(await picture(), 'Only the spinner paints during loading').toEqual(busy);

  await host.evaluate((element) => {
    const glyph = element.querySelector<SVGElement>('svg[slot="icon"]');
    if (!glyph) throw new Error('Missing glyph');
    glyph.style.removeProperty('visibility');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.insertAdjacentHTML(
      'afterend',
      '<svg slot="icon-end" viewBox="0 0 16 16"><title>Decorative tail</title><path d="M2 8h12"/></svg>',
    );
  });
  await expect.poll(nativeName).toBe('');

  await host.evaluate(async (element) => {
    const button = element as HTMLElementTagNameMap['lab-button'];
    button.querySelector('svg[slot="icon"]')?.removeAttribute('aria-hidden');
    button.querySelector('svg[slot="icon-end"]')?.remove();
    button.loading = false;
    await button.updateComplete;
  });
  await expect(control).toBeEnabled();
  await expect.poll(nativeName).toBe('Save draft');
  expect(await picture(), 'The authored glyph paints again after loading').toEqual(idle);
});
