import { ELEVATION_LEVELS, ROLE_TO_SIZE, SHADOW_SLOTS } from '@labpics/ui-shadow';
import { type Page, expect, test } from '@playwright/test';
import { normalizeCssColor, relativeLuminance } from './support/color.js';

async function stacks(page: Page) {
  const values = await page.getByTestId(/^card-/).evaluateAll((cards) =>
    cards.map((card) => {
      for (const motion of card.getAnimations()) motion.finish();
      return [card.getAttribute('data-testid'), getComputedStyle(card).boxShadow] as const;
    }),
  );
  const byId = new Map(values);
  return (name: string) => {
    const shadow = byId.get(`card-${name}`);
    if (!shadow || shadow === 'none') throw new Error(`Missing shadow on ${name}`);
    return shadow;
  };
}

function geometry(shadow: string) {
  return shadow.split(/,(?![^(]*\))/).map((ply) => {
    const [x, y, blur] = ply.match(/-?[\d.]+(?:e[+-]?\d+)?px/gi)?.map(Number.parseFloat) ?? [];
    if (x === undefined || y === undefined || blur === undefined) throw new Error(ply);
    return { x, y, blur };
  });
}

test('rotating the light preserves depth, size aliases and local tint at a larger text scale', async ({
  page,
}) => {
  await page.goto('/_fixtures/shadow.html');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '20px';
  });
  const control = page.getByTestId('angle-input');
  await page.getByText('Advanced', { exact: true }).click();
  await expect(control).toHaveValue('0');
  const initial = await stacks(page);
  await control.fill('45');
  const diagonal = await stacks(page);
  for (const { x, y } of geometry(diagonal('xl'))) {
    expect(x).toBeGreaterThan(0);
    expect(x).toBeCloseTo(y, 2);
  }
  await control.press('End');
  await expect(page.getByTestId('angle-output')).toHaveText('90°');
  const rotated = await stacks(page);

  for (const state of [initial, diagonal, rotated]) {
    for (const [role, size] of Object.entries(ROLE_TO_SIZE))
      expect(state(role), role).toBe(state(size));
    expect(state('tinted-xl')).not.toBe(state('xl'));
    expect(geometry(state('tinted-xl'))).toEqual(geometry(state('xl')));
  }
  for (const name of ELEVATION_LEVELS) {
    const upright = geometry(initial(name));
    expect(upright).toHaveLength(SHADOW_SLOTS.length);
    for (const ply of upright) expect(ply.x).toBe(0);
    expect(geometry(rotated(name)), name).toEqual(
      upright.map(({ y, blur }) => ({ x: expect.closeTo(y), y: expect.closeTo(0), blur })),
    );
  }
  const depth = (name: string) => Math.max(...geometry(initial(name)).map((ply) => ply.blur));
  expect(depth('xl')).toBeGreaterThan(depth('xs'));

  await control.press('Home');
  const restored = await stacks(page);
  for (const name of [...ELEVATION_LEVELS, ...Object.keys(ROLE_TO_SIZE), 'tinted-xl']) {
    expect(restored(name), name).toBe(initial(name));
  }
});

async function ink(page: Page, shadow: string) {
  const colors = shadow.match(/(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\([^)]*\)/g) ?? [];
  expect(colors).toHaveLength(SHADOW_SLOTS.length);
  const [ply, tail] = await Promise.all([
    normalizeCssColor(page, colors[0] ?? ''),
    normalizeCssColor(page, colors.at(-1) ?? ''),
  ]);
  if (!ply || !tail) throw new Error(`Cannot resolve ${shadow}`);
  expect(tail.a, 'the farthest ply is painted').toBeGreaterThan(0);
  return relativeLuminance(ply);
}

test('elevation changes animate and dark mode keeps shadows darker than the card', async ({
  page,
}) => {
  await page.goto('/_fixtures/shadow.html');
  const button = page.getByTestId('theme-toggle');
  const card = page.getByTestId('card-m');
  const xl = page.getByTestId('card-xl');
  const initial = await stacks(page);
  expect(await ink(page, initial('xl'))).toBeGreaterThan(0);
  await expect(button).toHaveCSS('box-shadow', initial('resting'));
  const tokens = [
    '--lab-light-angle',
    ...SHADOW_SLOTS.map((slot) => `--lab-shadow-alpha-${slot}`),
    ...ELEVATION_LEVELS.map((size) => `--lab-shadow-${size}`),
    ...Object.keys(ROLE_TO_SIZE).map((role) => `--lab-elevation-${role}`),
  ];
  const values = await page.locator('html').evaluate((el, names) => {
    const style = getComputedStyle(el);
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
  }, tokens);
  expect(values['--lab-light-angle']).toBe('0deg');
  for (const name of tokens) expect(values[name], name).toBeTruthy();
  for (const slot of SHADOW_SLOTS)
    expect(Number(values[`--lab-shadow-alpha-${slot}`])).toBeGreaterThan(0);

  for (const target of [button, card]) {
    const changed = await target.evaluate((el) => {
      if (el.matches('button'))
        el.style.setProperty('--lab-elevation-resting', 'var(--lab-shadow-xl)');
      else el.style.boxShadow = 'var(--lab-shadow-xl)';
      const animation = el
        .getAnimations()
        .find((a) => a instanceof CSSTransition && a.transitionProperty === 'box-shadow');
      animation?.finish();
      return { animated: !!animation, shadow: getComputedStyle(el).boxShadow };
    });
    expect(changed).toEqual({ animated: true, shadow: initial('xl') });
  }
  await page.getByText('Advanced', { exact: true }).click();
  await page.getByTestId('angle-input').fill('45');
  const projected = await stacks(page);
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const surface = await normalizeCssColor(
    page,
    await xl.evaluate((el) => getComputedStyle(el).backgroundColor),
  );
  if (!surface) throw new Error('Cannot resolve dark surface');
  const dark = await stacks(page);
  expect(dark('modal')).toBe(dark('xl'));
  expect(geometry(dark('tinted-xl'))).toEqual(geometry(projected('xl')));
  expect(dark('tinted-xl')).not.toBe(dark('xl'));
  expect(dark('tinted-xl')).not.toBe(projected('tinted-xl'));
  const darkInk = await ink(page, dark('xl'));
  expect(darkInk).toBeGreaterThan(0);
  expect(darkInk).toBeLessThan(relativeLuminance(surface));
});
