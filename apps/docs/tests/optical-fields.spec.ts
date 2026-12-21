import { type Locator, type Page, expect, test } from '@playwright/test';
import { decodePng } from '../../../packages/colors/test/fx-render/fx-render.mjs';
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

async function setSize(root: Locator, renderer: 'lit' | 'react', size: Size) {
  await root.evaluate(
    async (element, { renderer, size }) => {
      element.setAttribute(renderer === 'lit' ? 'size' : 'data-size', size);
      await (element as HTMLElement & { updateComplete?: Promise<boolean> }).updateComplete;
    },
    { renderer, size },
  );
}

async function measureRows(control: Locator, radii: number[], direction: 'ltr' | 'rtl') {
  return control.evaluate(
    (element, { radii, direction }) => {
      const input = element.matches('.lab-input-frame') ? element.querySelector('input') : element;
      if (!input) throw new Error('The optical field has no native control');
      const arrows = element.querySelectorAll('.lab-select-indicator');
      const marker = arrows.length === 1 ? arrows[0] : null;
      const label = element.querySelector('.lab-select-value-text');
      return radii.map((radius) => {
        (element as HTMLElement).style.setProperty('--_lab-optical-radius', `${radius}px`);
        const style = getComputedStyle(input);
        const box = element.getBoundingClientRect();
        const icon = marker?.getBoundingClientRect();
        const text = label?.getBoundingClientRect();
        return {
          optical: element.getAttribute('data-lab-optical'),
          height: box.height,
          width: box.width,
          font: Number.parseFloat(style.fontSize),
          line: Number.parseFloat(style.lineHeight),
          blockStart: Number.parseFloat(style.paddingBlockStart),
          blockEnd: Number.parseFloat(style.paddingBlockEnd),
          start: Number.parseFloat(style.paddingInlineStart),
          end: Number.parseFloat(style.paddingInlineEnd),
          radius: Number.parseFloat(getComputedStyle(element).borderTopLeftRadius),
          direction: style.direction,
          indicator:
            icon && marker && text
              ? {
                  visible:
                    icon.width > 0 &&
                    icon.height > 0 &&
                    marker.checkVisibility({
                      opacityProperty: true,
                      visibilityProperty: true,
                    }),
                  width: icon.width,
                  centerFromEnd:
                    direction === 'rtl'
                      ? icon.left + icon.width / 2 - box.left
                      : box.right - icon.right + icon.width / 2,
                  centerFromTop: icon.top + icon.height / 2 - box.top,
                  textGap: direction === 'rtl' ? text.left - icon.right : icon.left - text.right,
                }
              : null,
        };
      });
    },
    { radii, direction },
  );
}

async function expectArrowPaint(control: Locator, renderer: string) {
  const arrow = control.locator('.lab-select-indicator');
  const ink = decodePng(await arrow.screenshot());
  const clear = decodePng(
    await arrow.screenshot({ style: '.lab-select-indicator { opacity:0 !important; }' }),
  );
  expect([ink.width, ink.height], renderer).toEqual([clear.width, clear.height]);
  // A chevron paints a small part of its box. Reject both missing ink and an unmasked square.
  const changed =
    ink.rgb.filter((byte, i) => Math.abs(byte - (clear.rgb[i] ?? byte)) > 32).length /
    ink.rgb.length;
  expect(changed, `${renderer}: Select arrow must be visible`).toBeGreaterThan(0.01);
  expect(changed, `${renderer}: Select arrow must not fill its box`).toBeLessThan(0.5);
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
          for (const { renderer, root } of controls) await setSize(root, renderer, size);
          if (family === 'select' && scale === 1 && size === 'm')
            for (const { renderer, control } of controls)
              await expectArrowPaint(control, `${renderer} ${direction}`);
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
          const radii = [0, canonicalRadius, 9999];
          const [lit, react] = await Promise.all([
            measureRows(controls[0].control, radii, direction),
            measureRows(controls[1].control, radii, direction),
          ]);
          for (const [index, requestedRadius] of radii.entries()) {
            const context = `${family} ${size} at ${scale * 100}% ${direction} radius ${requestedRadius}`;
            const litField = lit[index];
            const reactField = react[index];
            if (!litField || !reactField) throw new Error(`Missing field measurement: ${context}`);
            for (const [renderer, measured] of [
              ['lit', litField],
              ['react', reactField],
            ] as const) {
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
              const label = `${renderer} ${context}`;
              const arrow = measured.indicator;
              if (family === 'select') {
                if (!arrow) throw new Error(`${label}: Select needs text and one arrow`);
                expect(arrow.visible, `${label}: arrow is visible`).toBe(true);
                expect(
                  arrow.textGap,
                  `${label}: text does not overlap the arrow`,
                ).toBeGreaterThanOrEqual(0);
                expect(arrow.centerFromEnd, `${label}: arrow horizontal center`).toBeCloseTo(
                  nominalHeight / 2,
                  1,
                );
                expect(arrow.centerFromTop, `${label}: arrow vertical center`).toBeCloseTo(
                  nominalHeight / 2,
                  1,
                );
                expect(measured.width, label).toBeGreaterThanOrEqual(nominalHeight - 0.05);
              }
              const endInset = arrow
                ? (nominalHeight - arrow.width) / 2
                : (family === 'combobox' ? Math.max(40 * scale, nominalHeight) : baseInset) +
                  correction;
              expect(measured, label).toMatchObject({
                optical: '',
                direction,
                blockStart: expect.closeTo(blockInset, 2),
                blockEnd: expect.closeTo(blockInset, 2),
                start: expect.closeTo(baseInset + correction, 1),
                end: expect.closeTo(endInset, 1),
                radius: expect.closeTo(radius, 1),
                height: expect.closeTo(nominalHeight, 1),
              });
            }
            expect(reactField, `${context}: React should match Lit`).toMatchObject({
              height: expect.closeTo(litField.height, 1),
              font: expect.closeTo(litField.font, 1),
              line: expect.closeTo(litField.line, 1),
              start: expect.closeTo(litField.start, 1),
              end: expect.closeTo(litField.end, 1),
              radius: expect.closeTo(litField.radius, 1),
            });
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
      direction: style.direction,
      fieldHeight: fieldBox.height,
      font: Number.parseFloat(style.fontSize),
      line: Number.parseFloat(style.lineHeight),
      blockStart: Number.parseFloat(style.paddingBlockStart),
      blockEnd: Number.parseFloat(style.paddingBlockEnd),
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
          await setSize(root, renderer, size);
          const action = await comboboxActionMetrics(root);
          const nominalHeight = action.line + action.blockStart + action.blockEnd + 2 * scale;
          const expectedWidth = Math.max(40 * scale, nominalHeight);
          const label = `${renderer} combobox ${size} at ${scale * 100}% ${direction}`;

          expect(action.direction, `${label}: field direction`).toBe(direction);
          expectCoordinate(action.width, expectedWidth, `${label}/action width`);
          expectCoordinate(action.fieldHeight, nominalHeight, `${label}/field height`);
          expectCoordinate(action.height, action.fieldHeight, `${label}/action height`);
          expectCoordinate(action.end, 0, `${label}/action end`);
          expectCoordinate(action.iconWidth, action.font, `${label}/icon size`);
          expectCoordinate(action.iconEnd, (nominalHeight - action.font) / 2, `${label}/icon end`);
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
            expect(opened.direction, `${label}/open direction`).toBe(direction);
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
