import { type Locator, type Page, expect, test } from '@playwright/test';
import { expectPositionedCombobox } from './support/combobox';

type Family = 'input' | 'select' | 'combobox';
type Size = 's' | 'm' | 'l';

function specimens(page: Page, family: Family) {
  const suffix = family === 'input' ? 'neutral' : family;
  return [
    {
      renderer: 'lit',
      root: page.getByTestId(`lit-${suffix}`),
      control: page
        .getByTestId(`lit-${suffix}`)
        .locator(
          family === 'select'
            ? 'button.lab-select-trigger'
            : family === 'input'
              ? '.lab-input-frame'
              : 'input.control',
        ),
    },
    {
      renderer: 'react',
      root: page
        .getByTestId(`react-${suffix}`)
        .locator(family === 'select' ? '.lab-select-root' : `[data-lab-${family}]`),
      control: page
        .getByTestId(`react-${suffix}`)
        .locator(
          family === 'select'
            ? '.lab-select-trigger'
            : family === 'input'
              ? '.lab-input-frame'
              : '.lab-combobox-input',
        ),
    },
  ] as const;
}

async function metrics(control: Locator) {
  return control.evaluate((element) => {
    const surfaceStyle = getComputedStyle(element);
    const control = element.matches('.lab-input-frame') ? element.querySelector('input') : element;
    if (!control) throw new Error('The optical field has no native control');
    const style = getComputedStyle(control);
    const box = element.getBoundingClientRect();
    return {
      height: box.height,
      width: box.width,
      font: Number.parseFloat(style.fontSize),
      line: Number.parseFloat(style.lineHeight),
      blockStart: Number.parseFloat(style.paddingBlockStart),
      blockEnd: Number.parseFloat(style.paddingBlockEnd),
      start: Number.parseFloat(style.paddingInlineStart),
      end: Number.parseFloat(style.paddingInlineEnd),
      borderStart: Number.parseFloat(style.borderInlineStartWidth),
      borderEnd: Number.parseFloat(style.borderInlineEndWidth),
      borderTop: Number.parseFloat(style.borderTopWidth),
      borderBottom: Number.parseFloat(style.borderBottomWidth),
      radius: Number.parseFloat(surfaceStyle.borderTopLeftRadius),
      direction: style.direction,
    };
  });
}

for (const family of ['input', 'select', 'combobox'] as const) {
  test(`${family}: optical insets retain row geometry across sizes, scaling and direction`, async ({
    page,
  }) => {
    await page.goto(`/${family}.html`);
    const controls = specimens(page, family);
    for (const { control } of controls) await expect(control).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // A circular corner has an exact area in every renderer. The shared-geometry
    // suite independently verifies the live superellipse K transformation.
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--lab-radius-corner-k', '1');
    });

    for (const scale of [1, 1.25, 2]) {
      for (const direction of ['ltr', 'rtl'] as const) {
        await page.evaluate(
          ({ scale, direction }) => {
            document.documentElement.style.fontSize = `${16 * scale}px`;
            document.documentElement.dir = direction;
          },
          { scale, direction },
        );
        for (const size of ['s', 'm', 'l'] as const) {
          for (const { renderer, root } of controls) {
            await root.evaluate(
              async (element, { renderer, size }) => {
                element.setAttribute(renderer === 'lit' ? 'size' : 'data-size', size);
                await (element as HTMLElement & { updateComplete?: Promise<boolean> })
                  .updateComplete;
              },
              { renderer, size },
            );
          }

          const baseInset =
            (family === 'input'
              ? 16
              : family === 'select'
                ? { s: 12, m: 16, l: 16 }[size]
                : { s: 8, m: 16, l: 24 }[size]) * scale;
          const blockInset =
            (family === 'combobox' ? { s: 4, m: 8, l: 16 }[size] : { s: 8, m: 12, l: 16 }[size]) *
            scale;
          const canonicalRadius = (family === 'combobox' ? 8 : 12) * scale;
          for (const requestedRadius of [0, canonicalRadius, 9999]) {
            for (const { control } of controls)
              await control.evaluate((element, radius) => {
                (element as HTMLElement).style.setProperty('--_lab-optical-radius', `${radius}px`);
              }, requestedRadius);
            const measurements = [];
            for (const { renderer, control } of controls) {
              await expect(control).toHaveAttribute('data-lab-optical', '');
              const measured = await metrics(control);
              const nominalHeight =
                family === 'combobox'
                  ? measured.line + 2 * (blockInset + scale)
                  : Math.max(
                      (
                        { s: family === 'select' ? 32 : 36, m: 48, l: 56 } satisfies Record<
                          Size,
                          number
                        >
                      )[size] * scale,
                      measured.line + 2 * blockInset,
                    );
              const radius = Math.min(requestedRadius, nominalHeight / 2);
              const correction = (2 * radius * radius * (1 - Math.PI / 4)) / nominalHeight;
              const label = `${family}/${renderer}/${size}/${scale}/${direction}/${requestedRadius}`;

              expect(measured.direction, label).toBe(direction);
              expect(measured.blockStart, label).toBeCloseTo(blockInset, 2);
              expect(measured.blockEnd, label).toBeCloseTo(blockInset, 2);
              expect(measured.start, label).toBeCloseTo(baseInset + correction, 1);
              const indicatorBox =
                family === 'select'
                  ? await control.locator('.lab-select-indicator').boundingBox()
                  : null;
              if (family === 'select' && !indicatorBox)
                throw new Error('The Select indicator must be laid out');
              const endInset = indicatorBox
                ? (nominalHeight - indicatorBox.width) / 2
                : (family === 'combobox' ? Math.max(40 * scale, nominalHeight) : baseInset) +
                  correction;
              expect(measured.end, label).toBeCloseTo(endInset, 1);
              expect(measured.radius, label).toBeCloseTo(radius, 1);
              expect(measured.height, label).toBeCloseTo(nominalHeight, 1);

              if (family === 'select') {
                expect(measured.width, label).toBeGreaterThanOrEqual(nominalHeight - 0.05);
                const indicator = control.locator('.indicator, .lab-select-indicator');
                const icon = await indicator.boundingBox();
                const surface = await control.boundingBox();
                expect(icon).not.toBeNull();
                expect(surface).not.toBeNull();
                if (icon && surface) {
                  const centerFromEnd =
                    direction === 'rtl'
                      ? icon.x + icon.width / 2 - surface.x
                      : surface.x + surface.width - icon.x - icon.width / 2;
                  // Physical borders quantize at fractional root sizes; retain that
                  // existing layout border while checking the derived outer edge.
                  expect(centerFromEnd, label).toBeCloseTo(nominalHeight / 2, 1);
                }
              }
              measurements.push(measured);
            }
            for (const key of ['height', 'font', 'line', 'start', 'end', 'radius'] as const) {
              expect(measurements[0]?.[key], `${family}/${key}`).toBeCloseTo(
                measurements[1]?.[key] ?? Number.NaN,
                1,
              );
            }
          }
        }
      }
    }
  });
}

async function comboboxActionMetrics(root: Locator) {
  return root.evaluate((element) => {
    const scope = element.shadowRoot ?? element;
    const input = scope.querySelector<HTMLElement>('input.control, .lab-combobox-input');
    const trigger = scope.querySelector<HTMLElement>('.trigger, .lab-combobox-trigger');
    const icon = scope.querySelector<HTMLElement>('.trigger-icon, .lab-combobox-trigger-icon');
    if (!input || !trigger || !icon) throw new Error('Missing combobox action anatomy');
    const style = getComputedStyle(input);
    const fieldBox = input.getBoundingClientRect();
    const actionBox = trigger.getBoundingClientRect();
    const iconBox = icon.getBoundingClientRect();
    const rtl = style.direction === 'rtl';
    return {
      width: actionBox.width,
      height: actionBox.height,
      end: rtl ? actionBox.left - fieldBox.left : fieldBox.right - actionBox.right,
      iconWidth: iconBox.width,
      iconEnd: rtl ? iconBox.left - fieldBox.left : fieldBox.right - iconBox.right,
      iconCenterFromEnd: rtl
        ? iconBox.left + iconBox.width / 2 - fieldBox.left
        : fieldBox.right - iconBox.left - iconBox.width / 2,
      iconCenterFromTop: iconBox.top + iconBox.height / 2 - fieldBox.top,
      textClearance:
        Number.parseFloat(style.paddingInlineEnd) +
        Number.parseFloat(style.borderInlineEndWidth) -
        actionBox.width,
    };
  });
}

function expectCoordinate(actual: number, expected: number, label: string) {
  // At most two layout subpixels; never hide a border-rounding difference
  // inside a broad tolerance on the nominal row height.
  expect(Math.abs(actual - expected), `${label}: ${actual} vs ${expected}`).toBeLessThanOrEqual(
    1 / 32,
  );
}

for (const scale of [1, 1.25, 1.5, 2]) {
  test(`combobox: the icon follows row height and both action edges work at ${scale * 100}%`, async ({
    page,
  }) => {
    await page.goto('/combobox.html');
    const controls = specimens(page, 'combobox');
    for (const { control } of controls) await expect(control).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--lab-motion-transition-duration', '0s');
      return document.fonts.ready;
    });

    for (const direction of ['ltr', 'rtl'] as const) {
      await page.evaluate(
        ({ scale, direction }) => {
          document.documentElement.style.fontSize = `${16 * scale}px`;
          document.documentElement.dir = direction;
        },
        { scale, direction },
      );
      for (const size of ['s', 'm', 'l'] as const) {
        for (const { renderer, root, control } of controls) {
          await root.evaluate(
            async (element, { renderer, size }) => {
              element.setAttribute(renderer === 'lit' ? 'size' : 'data-size', size);
              await (element as HTMLElement & { updateComplete?: Promise<boolean> }).updateComplete;
            },
            { renderer, size },
          );
          const field = await metrics(control);
          const action = await comboboxActionMetrics(root);
          const nominalHeight = field.line + field.blockStart + field.blockEnd + 2 * scale;
          const expectedWidth = Math.max(40 * scale, nominalHeight);
          const label = `${renderer}/${size}/${scale}/${direction}`;

          expectCoordinate(action.width, expectedWidth, `${label}/action width`);
          expectCoordinate(field.height, nominalHeight, `${label}/field height`);
          expectCoordinate(action.height, field.height, `${label}/action height`);
          expectCoordinate(action.end, 0, `${label}/action end`);
          expectCoordinate(action.iconWidth, field.font, `${label}/icon size`);
          expectCoordinate(action.iconEnd, (nominalHeight - field.font) / 2, `${label}/icon end`);
          expectCoordinate(action.iconCenterFromEnd, nominalHeight / 2, `${label}/icon center`);
          expectCoordinate(action.iconCenterFromTop, nominalHeight / 2, `${label}/vertical center`);
          expect(
            action.textClearance,
            `${label}/text stays outside the action`,
          ).toBeGreaterThanOrEqual(-1 / 32);

          const trigger = root.locator('.trigger, .lab-combobox-trigger');
          const icon = trigger.locator('.trigger-icon, .lab-combobox-trigger-icon');
          // Both the exterior edge and the extra textward hit area must work.
          for (const x of [2, action.width - 2]) {
            await trigger.click({ position: { x, y: action.height / 2 } });
            await expect(control, `${label}/edge ${x}/open`).toHaveAttribute(
              'aria-expanded',
              'true',
            );
            await expectPositionedCombobox(
              renderer === 'lit'
                ? root.locator('.content')
                : page.locator('.lab-combobox-content[data-state="open"]'),
            );
            await expect(icon).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
            const opened = await comboboxActionMetrics(root);
            expectCoordinate(
              opened.iconCenterFromEnd,
              nominalHeight / 2,
              `${label}/open icon center`,
            );
            expectCoordinate(opened.end, 0, `${label}/open action end`);
            await control.press('Escape');
            await expect(control, `${label}/edge ${x}/Escape`).toHaveAttribute(
              'aria-expanded',
              'false',
            );
            await expect(icon).toHaveCSS('transform', 'none');
          }
        }
      }
    }

    // Switch and Input can change independently. Only the common hit target widens this action.
    for (const { renderer, root } of controls) {
      const before = await comboboxActionMetrics(root);
      await root.evaluate((element) => {
        element.style.setProperty('--lab-size-switch-track-s', '8rem');
        element.style.setProperty('--lab-size-input-adornment', '6rem');
      });
      expect(await comboboxActionMetrics(root), `${renderer}: unrelated controls`).toEqual(before);
      const minimum = Math.ceil(before.width) + 16;
      await root.evaluate(
        (element, px) => element.style.setProperty('--lab-size-control-h-m', `${px}px`),
        minimum,
      );
      const wider = await comboboxActionMetrics(root);
      expectCoordinate(wider.width, minimum, `${renderer}/minimum hit area`);
      expectCoordinate(wider.textClearance, before.textClearance, `${renderer}/text reserve`);
    }
  });
}

test('textarea: shared field styles retain multiline spacing without optical row constraints', async ({
  page,
}) => {
  await page.goto('/textarea.html');
  for (const renderer of ['lit', 'react']) {
    const control = page.getByTestId(`${renderer}-neutral`).locator('textarea');
    await expect(control).toBeVisible();
    await expect(control).not.toHaveAttribute('data-lab-optical');
    // The authored multiline profile has asymmetric 20/16 px padding.
    await expect(control).toHaveCSS('padding-inline-start', '20px');
    await expect(control).toHaveCSS('padding-inline-end', '16px');
  }
});
