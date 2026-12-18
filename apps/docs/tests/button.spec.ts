import type { LabButton } from '@labpics/ui-core/button';
import { type Locator, type Page, expect, test } from '@playwright/test';
import { decodePng } from '../../../packages/colors/test/fx-render/fx-render.mjs';
import { contrastRatio, normalizeCssColor } from './support/color.js';

/**
 * Button suite — the first PRODUCTION component, verified on BOTH renderers.
 *
 * The fixture (`button.html`) mounts the Lit `<lab-button>` and the native-React
 * `<Button>` with identical specimens under one [data-theme]. These checks are
 * the Button's browser-side definition of done:
 *   1. SSR-free render — both renderers paint a real <button> with a token.
 *   2. Visual parity — for matching specimens, the two renderers resolve the
 *      SAME computed colours. Same --lab-* roles ⇒ same paint (ADR-0001).
 *   3. Behaviour — a click fires; a disabled/loading button does not.
 *   4. a11y — keyboard activation (Enter), focus-visible, aria-busy/disabled.
 *   5. Tokens + theme — re-pointing a role, and flipping [data-theme], re-skins
 *      both renderers (proves var() consumption, not a hardcoded colour).
 */

/** The inner native <button> for a Lit host (shadow-pierced) or a React node. */
function litButton(page: Page, testid: string): Locator {
  return page.getByTestId(testid).locator('button');
}
function reactButton(page: Page, testid: string): Locator {
  // React sets data-testid directly on the <button>, so the node IS the button.
  return page.getByTestId(testid);
}

const bg = (el: HTMLElement) => getComputedStyle(el).backgroundColor;
const fg = (el: HTMLElement) => getComputedStyle(el).color;

test.beforeEach(async ({ page }) => {
  await page.goto('/button.html');
});

test('Figma button metrics survive themes, text scaling and both renderers', async ({ page }) => {
  await expect(reactButton(page, 'react-size-m')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // Figma 6227:8249 / 8347 / 8445. These are component metrics, not control-scale steps.
  for (const theme of ['light', 'dark']) {
    await page.getByTestId('theme-select').selectOption(theme);
    for (const scale of [1, 1.25, 1.5, 2]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = `${16 * value}px`;
      }, scale);
      for (const [size, height, font, line] of [
        ['s', 36, 14, 12],
        ['m', 48, 16, 24],
        ['l', 56, 16, 24],
      ] as const) {
        const measurements = [];
        for (const renderer of ['lit', 'react']) {
          const control =
            renderer === 'lit'
              ? litButton(page, `lit-size-${size}`)
              : reactButton(page, `react-size-${size}`);
          const measured = await control.evaluate((element: HTMLElement) => {
            const style = getComputedStyle(element);
            return {
              height: element.getBoundingClientRect().height,
              font: Number.parseFloat(style.fontSize),
              line: Number.parseFloat(style.lineHeight),
              weight: style.fontWeight,
              gradient: style.backgroundImage,
              shadow: style.boxShadow,
            };
          });
          expect(measured.height, `${renderer}/${size}/${theme}/${scale}`).toBeCloseTo(
            height * scale,
            1,
          );
          expect(measured.font).toBe(font * scale);
          expect(measured.line).toBeCloseTo(line * scale, 2);
          expect(measured.weight).toBe('500');
          expect(measured.gradient).toContain('linear-gradient');
          expect(measured.shadow).toContain('inset');
          measurements.push(measured);
        }
        expect(measurements[0]).toEqual(measurements[1]);
      }
    }
  }
});

test('Figma highlight responds to hover and press without changing the action fill', async ({
  page,
}) => {
  for (const renderer of ['lit', 'react']) {
    const control =
      renderer === 'lit' ? litButton(page, 'lit-size-m') : reactButton(page, 'react-size-m');
    await page.mouse.move(0, 0);
    const before = await control.evaluate((el) => ({
      fill: getComputedStyle(el).backgroundColor,
      gradient: getComputedStyle(el).backgroundImage,
    }));
    await control.hover();
    const hovered = await control.evaluate((el) => ({
      fill: getComputedStyle(el).backgroundColor,
      gradient: getComputedStyle(el).backgroundImage,
    }));
    expect(hovered.fill).toBe(before.fill);
    expect(hovered.gradient).not.toBe(before.gradient);
    await page.mouse.down();
    const pressed = await control.evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(pressed).not.toBe(hovered.gradient);
    expect(await control.evaluate((el) => getComputedStyle(el).boxShadow)).toMatch(/0px 1px 1px/);
    await page.mouse.up();
  }
});

test('Button keeps its name and size through loading and becomes available again', async ({
  page,
}) => {
  const specimens = ['lit', 'react'].map((renderer) => {
    const id = `${renderer}-anatomy`;
    const host = page.getByTestId(id);
    return {
      host,
      button: renderer === 'lit' ? litButton(page, id) : reactButton(page, id),
      description: host.locator('[slot="description"], .lab-button-description'),
    };
  });
  const control = page.getByTestId('anatomy-loading');
  await page.evaluate(() => document.fonts.ready);
  const original = await Promise.all(
    specimens.map(async ({ button, description }) => {
      await expect(button).toHaveAccessibleName('Main Description');
      await expect(button).toBeEnabled();
      await expect(description).toHaveCSS('font-weight', '400');
      await expect(description).toHaveCSS('letter-spacing', '-0.25px');
      const box = await button.boundingBox();
      if (!box) throw new Error('Missing button bounds');
      return [box.width, box.height, await description.evaluate(fg)] as const;
    }),
  );
  expect(original[0]).toEqual(original[1]);
  const mounted = await Promise.all(specimens.map(({ button }) => button.elementHandle()));

  for (const loading of [true, false]) {
    await control.evaluate((input: HTMLInputElement, checked) => {
      input.checked = checked;
      input.dispatchEvent(new Event('change'));
    }, loading);
    for (const [index, { host, button, description }] of specimens.entries()) {
      await expect(button).toHaveAccessibleName('Main Description');
      const loader = host.locator('.main .spinner, .lab-button-main .lab-button-spinner');
      if (loading) {
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute('aria-busy', 'true');
        await expect(loader).toBeVisible();
        await expect(loader).toHaveCSS('width', '24px');
        await expect(loader).toHaveCSS('height', '24px');
        await expect(loader).toHaveCSS('mask-image', /data:image\/svg\+xml/);
      } else {
        await expect(button).toBeEnabled();
        await expect(button).not.toHaveAttribute('aria-busy');
        await expect(loader).toBeHidden();
      }
      const icons = host.locator('svg');
      await expect(icons).toHaveCount(2);
      for (const icon of await icons.all())
        await expect(icon).toHaveCSS('visibility', loading ? 'hidden' : 'visible');
      expect(await button.evaluate((node, initial) => node === initial, mounted[index])).toBe(true);
      const initialBounds = original[index];
      if (!initialBounds) throw new Error('Missing initial button bounds');
      const [width, height] = initialBounds;
      await expect(description).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)');
      const box = await button.boundingBox();
      expect(box?.width).toBeCloseTo(width, 1);
      expect(box?.height).toBe(height);
    }
  }
});

test('Button keeps a visible boundary and keyboard focus in forced colors', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Chromium provides forced-colors emulation');
  await page.emulateMedia({ forcedColors: 'active' });
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);

  for (const renderer of ['lit', 'react']) {
    for (const variant of ['accent-fill', 'neutral-tinted', 'danger-border']) {
      const id = `${renderer}-${variant}`;
      const button = renderer === 'lit' ? litButton(page, id) : reactButton(page, id);
      await button.focus();
      await page.keyboard.press('Shift+Tab');
      await expect(button).not.toBeFocused();
      const boundary = await button.evaluate((element) => {
        const before = getComputedStyle(element, '::before');
        return {
          width: Number.parseFloat(before.borderTopWidth),
          color: before.borderTopColor,
          fill: getComputedStyle(element).backgroundColor,
        };
      });
      expect(boundary.width, id).toBeGreaterThan(0);
      expect(boundary.color, id).not.toBe(boundary.fill);
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused();
      const focus = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          focusVisible: element.matches(':focus-visible'),
          width: Number.parseFloat(style.outlineWidth),
          color: style.outlineColor,
          fill: style.backgroundColor,
        };
      });
      expect(focus.focusVisible, id).toBe(true);
      expect(focus.width, id).toBeGreaterThan(0);
      expect(focus.color, id).not.toBe(focus.fill);
    }
  }
});

test('Figma plain button surfaces respond to hover, press and disable', async ({ page }) => {
  for (const renderer of ['lit', 'react']) {
    const host = page.getByTestId(`${renderer}-anatomy`);
    const button = renderer === 'lit' ? host.locator('button') : host;
    await expect(button).toBeVisible();
    for (const kind of ['border', 'ghost']) {
      await host.evaluate(
        (el, value) => el.setAttribute(el.localName === 'lab-button' ? 'kind' : 'data-kind', value),
        kind,
      );
      await page.mouse.move(0, 0);
      await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      const label = await button.evaluate(fg);
      await host.hover();
      await expect.poll(() => button.evaluate(bg)).not.toBe('rgba(0, 0, 0, 0)');
      await expect(button).toHaveCSS('color', label);
      await page.mouse.down();
      await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await page.mouse.up();
      await host.evaluate((el) => el.setAttribute('disabled', ''));
      await expect(button).toBeDisabled();
      await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      if (kind === 'border') {
        const border = await button.evaluate((el) => getComputedStyle(el).borderTopColor);
        expect(border).toMatch(/rgba\(120, 120, 128,/);
      }
      await host.evaluate((el) => el.removeAttribute('disabled'));
    }
  }
});

test('Lit slot content can arrive after the icon-only first render', async ({ page }) => {
  const host = page.getByTestId('lit-icon-only');
  await host.evaluate((el) => {
    el.removeAttribute('icon');
    el.removeAttribute('aria-label');
    el.append(document.createTextNode('Добавить строку'));
  });
  await expect(host.getByRole('button')).toHaveAccessibleName('Добавить строку');
  await expect(host.locator('.label')).toBeVisible();
});

test('delivered HTML carries the Lit element (React island mounts on the client)', async ({
  request,
}) => {
  const body = await (await request.get('/button.html')).text();
  // The Lit `<lab-button>` is authored in the static markup; the React island is
  // mounted client-side into #react-root, so it is intentionally not in the raw
  // HTML. Both upgrade in the browser — asserted by the parity test below.
  expect(body).toMatch(/<lab-button/i);
  expect(body).toContain('id="react-root"');
});

test('visual parity: Lit and React resolve the same fill colours', async ({ page }) => {
  // Wait for the React island to mount.
  await expect(reactButton(page, 'react-accent-fill')).toBeVisible();

  for (const variant of ['accent-fill', 'neutral-tinted', 'danger-border'] as const) {
    const lit = litButton(page, `lit-${variant}`);
    const react = reactButton(page, `react-${variant}`);

    const litBg = await lit.evaluate(bg);
    const reactBg = await react.evaluate(bg);
    const litFg = await lit.evaluate(fg);
    const reactFg = await react.evaluate(fg);

    expect(reactBg, `${variant}: background parity`).toBe(litBg);
    expect(reactFg, `${variant}: label parity`).toBe(litFg);
  }
});

test('A button accepts clicks again after it is re-enabled', async ({ page }) => {
  const host = page.getByTestId('lit-accent-fill');
  const button = litButton(page, 'lit-accent-fill');
  await host.evaluate((host: LabButton) => {
    host.dataset.clicks = '0';
    host.addEventListener('click', () => {
      host.dataset.clicks = String(Number(host.dataset.clicks) + 1);
    });
  });
  await button.click();
  await expect(host).toHaveAttribute('data-clicks', '1');
  await host.evaluate((host: LabButton) => {
    host.disabled = true;
  });
  await expect(button).toBeDisabled();
  await host.evaluate(async (host: LabButton) => {
    host.disabled = false;
    await host.updateComplete;
  });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(host).toHaveAttribute('data-clicks', '2');
});

test('a11y: loading sets aria-busy and disables; both renderers agree', async ({ page }) => {
  for (const [r, id] of [
    ['lit', 'lit-loading'],
    ['react', 'react-loading'],
  ] as const) {
    const btn = r === 'lit' ? litButton(page, id) : reactButton(page, id);
    await expect(btn, `${r} loading is aria-busy`).toHaveAttribute('aria-busy', 'true');
    await expect(btn, `${r} loading is disabled`).toBeDisabled();
  }
});

test('a11y: keyboard activates the button (Enter) on the React renderer', async ({ page }) => {
  const react = reactButton(page, 'react-accent-fill');
  // Wait for the React island to mount before any raw `querySelector` touches it —
  // a bare `page.evaluate` does not auto-wait the way a locator action does, so
  // attaching the listener too early raced against React's client mount (null
  // button). Resolving the locator first guarantees the node exists.
  await react.waitFor();
  // Record clicks on a window flag so the count survives across evaluate calls.
  await react.evaluate((btn: HTMLButtonElement) => {
    (window as unknown as { __clicks: number }).__clicks = 0;
    btn.addEventListener('click', () => {
      (window as unknown as { __clicks: number }).__clicks += 1;
    });
  });
  // Focus via the locator action and assert with the auto-retrying matcher so the
  // focus-and-check is atomic. Focusing in one `page.evaluate` and reading
  // `document.activeElement` in a SEPARATE round-trip raced on WebKit, which can
  // drop button focus between protocol calls (the same engine quirk the accordion
  // fix addresses). `toBeFocused()` proves the same thing without the race.
  await react.focus();
  await expect(react).toBeFocused();
  // Enter on a focused native button activates it — the platform default, not a
  // re-implemented key handler.
  await react.press('Enter');
  expect(await page.evaluate(() => (window as unknown as { __clicks: number }).__clicks)).toBe(1);
});

test('a11y name: an icon-only button is named via aria-label on BOTH renderers (WCAG 4.1.2)', async ({
  page,
}) => {
  // The icon-only specimen has an EMPTY default slot/children — the icon is the
  // only visible content and is decorative (aria-hidden). The accessible name can
  // therefore come ONLY from the consumer-set `aria-label`. On the Lit element that
  // host attribute must cross the shadow boundary onto the inner <button>; on the
  // React twin it must reach the native <button>. `getByRole(..., { name })` runs
  // the browser's REAL accessible-name computation, identically on Chromium + WebKit
  // — the definition of "has a name" an AT would use, not an attribute proxy.
  await expect(reactButton(page, 'react-icon-only')).toBeVisible();

  // React: the native <button> (the testid node) must resolve the name "Add item".
  await expect(
    reactButton(page, 'react-icon-only'),
    'React icon-only button must be named by aria-label',
  ).toHaveAccessibleName('Add item');

  // Lit: the inner shadow <button> must resolve the SAME name. Scoping the role
  // query under the host pierces the shadow root, so this asserts the host
  // aria-label was forwarded across the boundary onto the inner button (it is NOT a
  // light-DOM ancestor of the shadow button, so nothing names it implicitly).
  await expect(
    page.getByTestId('lit-icon-only').getByRole('button'),
    'Lit icon-only inner <button> must be named by the forwarded aria-label',
  ).toHaveAccessibleName('Add item');

  // The decorative icon must NOT contribute a competing name on either renderer:
  // the resolved name is EXACTLY "Add item", with no leaked glyph/text.
  await expect(page.getByTestId('lit-icon-only').getByRole('button')).toHaveAccessibleName(
    /^Add item$/,
  );
  await expect(reactButton(page, 'react-icon-only')).toHaveAccessibleName(/^Add item$/);
});

test('behaviour: a default-type button inside a <form> does NOT submit (htmlType=button)', async ({
  page,
}) => {
  // htmlType defaults to "button" on both renderers, so activating the button must
  // not submit the surrounding form. We record submit events on the form and click
  // the button; the count must stay zero.
  await expect(reactButton(page, 'react-in-form')).toBeVisible();

  // Lit: the inner <button> lives in the shadow root but the <form> is in light DOM.
  const litSubmits = await page.evaluate(() => {
    const form = document.querySelector('[data-testid="lit-form"]') as HTMLFormElement;
    let n = 0;
    form.addEventListener('submit', () => {
      n += 1;
    });
    const host = document.querySelector('[data-testid="lit-in-form"]') as HTMLElement;
    host.shadowRoot?.querySelector('button')?.click();
    return n;
  });
  expect(litSubmits, 'Lit: a type=button button must not submit the form').toBe(0);

  // React.
  const reactSubmits = await page.evaluate(() => {
    const form = document.querySelector('[data-testid="react-form"]') as HTMLFormElement;
    let n = 0;
    form.addEventListener('submit', () => {
      n += 1;
    });
    (document.querySelector('[data-testid="react-in-form"]') as HTMLButtonElement)?.click();
    return n;
  });
  expect(reactSubmits, 'React: a type=button button must not submit the form').toBe(0);
});

test('Save completes before the caller advances to the next draft', async ({ page }) => {
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-button');
    const scene = document.createElement('section');
    scene.dataset.testid = 'save-next-draft';
    scene.innerHTML = `
      <form id="draft-to-save" aria-label="Draft"><label>Title <input required name="title"></label></form>
      <lab-button html-type="submit" form="draft-to-save" name="action" value="save">Save</lab-button>
      <button type="button">Save and add another</button>
    `;
    const form = scene.querySelector('form');
    const title = scene.querySelector('input');
    const save = scene.querySelector<LabButton>('lab-button');
    const next = scene.querySelector('button');
    if (!form || !title || !save || !next) throw new Error('Draft form did not mount');
    let outcomes: unknown[] = [];
    const record = (entry: unknown) => {
      outcomes.push(entry);
      scene.dataset.outcome = JSON.stringify(outcomes);
    };
    form.addEventListener('invalid', () => record('invalid'), true);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      record([...new FormData(form, event.submitter)]);
    });
    next.addEventListener('click', () => {
      outcomes = [];
      save.click();
      record('returned');
      form.reset();
      title.value = 'next draft';
    });
    document.body.append(scene);
    await save.updateComplete;
  });
  const scene = page.getByTestId('save-next-draft');
  const title = scene.getByRole('textbox', { name: 'Title' });
  const next = scene.getByRole('button', { name: 'Save and add another' });
  await title.fill('first draft');
  await next.click();
  await expect(scene).toHaveAttribute(
    'data-outcome',
    JSON.stringify([
      [
        ['title', 'first draft'],
        ['action', 'save'],
      ],
      'returned',
    ]),
  );
  await expect(title).toHaveValue('next draft');

  await title.clear();
  await next.click();
  await expect(scene).toHaveAttribute('data-outcome', JSON.stringify(['invalid', 'returned']));
  await expect(title).toHaveValue('next draft');
});

test('Enter in a native field uses the first submit action, including a Lab Button', async ({
  page,
}) => {
  await page.evaluate(() => {
    const form = document.createElement('form');
    form.setAttribute('aria-label', 'Profile');
    form.innerHTML = `
      <label>Given name <input name="given" required></label>
      <label>Family name <input name="family" required></label>
      <lab-button html-type="submit" name="action" value="save" formaction="/save-profile">Save profile</lab-button>
      <button name="action" value="discard">Discard changes</button>`;
    form.dataset.submitted = '[]';
    form.dataset.captured = '0';
    form.dataset.bubbled = '0';
    form.addEventListener(
      'click',
      () => {
        form.dataset.captured = String(Number(form.dataset.captured) + 1);
      },
      true,
    );
    form.addEventListener('click', () => {
      form.dataset.bubbled = String(Number(form.dataset.bubbled) + 1);
    });
    const actions: unknown[] = [];
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      actions.push({
        url: event.submitter?.getAttribute('formaction'),
        fields: [...new FormData(form, event.submitter)],
      });
      form.dataset.submitted = JSON.stringify(actions);
    });
    document.body.append(form);
  });
  const form = page.getByRole('form', { name: 'Profile' });
  const given = form.getByRole('textbox', { name: 'Given name' });
  const family = form.getByRole('textbox', { name: 'Family name' });
  const save = form.getByRole('button', { name: 'Save profile' });
  const discard = form.getByRole('button', { name: 'Discard changes' });
  await expect(form.getByRole('button')).toHaveCount(2);
  await family.focus();
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(discard).toBeFocused();

  await family.fill('Chen');
  await family.press('Enter');
  await expect(given).toBeFocused();
  await expect(form).toHaveAttribute('data-submitted', '[]');
  await given.fill('Maya');
  await family.press('Enter');
  const submitted = JSON.stringify([
    {
      url: '/save-profile',
      fields: [
        ['given', 'Maya'],
        ['family', 'Chen'],
        ['action', 'save'],
      ],
    },
  ]);
  await expect(form).toHaveAttribute('data-submitted', submitted);
  await expect(form).toHaveAttribute('data-captured', '2');
  await expect(form).toHaveAttribute('data-bubbled', '2');

  const host = form.locator('lab-button');
  await host.evaluate((element) => {
    element.addEventListener('click', (event) => event.preventDefault(), { once: true });
  });
  await family.press('Enter');
  await form.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
  await expect(form).toHaveAttribute('data-submitted', submitted);
  await host.evaluate((element) => element.setAttribute('disabled', ''));
  await expect(save).toBeDisabled();
  await family.press('Enter');
  await expect(form).toHaveAttribute('data-submitted', submitted);
});

test('A disabled button cannot dispatch a click in either renderer', async ({ page }) => {
  for (const button of [litButton(page, 'lit-disabled'), reactButton(page, 'react-disabled')]) {
    await expect(button).toBeDisabled();
    const clicks = await button.evaluate((button: HTMLButtonElement) => {
      let count = 0;
      const root = button.getRootNode();
      const countClick = () => {
        count++;
      };
      if (root instanceof ShadowRoot) root.host.addEventListener('click', countClick);
      button.addEventListener('click', countClick);
      button.click();
      return count;
    });
    expect(clicks).toBe(0);
  }
});

test('focus-visible: Lit host delegates focus to the inner button', async ({ page }) => {
  await page.getByTestId('lit-accent-fill').evaluate((host: HTMLElement) => host.focus());
  const innerFocused = await page.evaluate(() => {
    const host = document.querySelector('[data-testid="lit-accent-fill"]') as HTMLElement;
    return host.shadowRoot?.activeElement?.tagName.toLowerCase();
  });
  expect(innerFocused).toBe('button');
});

test('tokens: re-pointing --lab-fill-accent re-skins BOTH renderers', async ({ page }) => {
  const lit = litButton(page, 'lit-accent-fill');
  const react = reactButton(page, 'react-accent-fill');
  await expect(react).toBeVisible();

  const sentinel = 'rgb(1, 2, 3)';
  await page.evaluate((value) => {
    document.documentElement.style.setProperty('--lab-fill-accent', value);
  }, sentinel);

  for (const button of [lit, react]) {
    await expect
      .poll(async () => normalizeCssColor(page, await button.evaluate(bg)))
      .toEqual({
        r: 1,
        g: 2,
        b: 3,
        a: 1,
      });
  }
});

test('The white Save label stays legible on the accent gradient in both themes', async ({
  page,
}) => {
  const controls = [
    litButton(page, 'lit-accent-fill'),
    reactButton(page, 'react-accent-fill'),
  ] as const;
  await expect(controls[1]).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const theme of ['light', 'dark']) {
    await page.getByTestId('theme-select').selectOption(theme);
    for (const button of controls) {
      await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)');
      await button.hover(); // The strongest highlight is the least forgiving background.
      const ink = decodePng(await button.screenshot({ scale: 'css' }));
      const paint = decodePng(
        await button.screenshot({
          scale: 'css',
          style:
            '[data-testid$="-accent-fill"] { -webkit-text-fill-color: transparent !important; }',
        }),
      );
      const white = { r: 255, g: 255, b: 255, a: 1 };
      expect([paint.width, paint.height]).toEqual([ink.width, ink.height]);
      const painted = new DataView(paint.rgb.buffer, paint.rgb.byteOffset, paint.rgb.byteLength);
      const labelled = new DataView(ink.rgb.buffer, ink.rgb.byteOffset, ink.rgb.byteLength);
      let minimumContrast = Number.POSITIVE_INFINITY;
      let glyphPixels = 0;
      for (let i = 0; i < labelled.byteLength; i += 3) {
        const r = painted.getUint8(i);
        const g = painted.getUint8(i + 1);
        const b = painted.getUint8(i + 2);
        // Compare with the background actually under the ink, not antialiased edge colours.
        if (
          labelled.getUint8(i) + labelled.getUint8(i + 1) + labelled.getUint8(i + 2) - r - g - b <
          18
        )
          continue;
        ++glyphPixels;
        minimumContrast = Math.min(minimumContrast, contrastRatio(white, { r, g, b, a: 1 }));
      }
      expect(glyphPixels, `${theme}: the label was in the frame`).toBeGreaterThan(0);
      expect(minimumContrast, `${theme}: brightest paint behind Save`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('theme: flipping [data-theme] re-skins both renderers with zero edits', async ({ page }) => {
  const lit = litButton(page, 'lit-neutral-tinted');
  const react = reactButton(page, 'react-neutral-tinted');
  await expect(react).toBeVisible();

  const litDark = await lit.evaluate(bg);
  const reactDark = await react.evaluate(bg);

  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));

  await expect.poll(() => lit.evaluate(bg)).not.toBe(litDark);
  await expect.poll(() => react.evaluate(bg)).not.toBe(reactDark);
});
