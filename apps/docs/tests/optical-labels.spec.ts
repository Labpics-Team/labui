import { type Locator, type Page, expect, test } from '@playwright/test';

function badge(page: Page, renderer: 'lit' | 'react', variant = 'blue-fill-enabled'): Locator {
  const host = page.getByTestId(`${renderer}-${variant}`);
  return renderer === 'lit' ? host.locator('.badge') : host;
}

function chip(page: Page, renderer: 'lit' | 'react'): Locator {
  return page
    .getByTestId(`${renderer}-neutral`)
    .locator(renderer === 'lit' ? '.item' : '.lab-tags-input-item')
    .first();
}

async function surfaceMetrics(surface: Locator) {
  return surface.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      start: Number.parseFloat(style.paddingInlineStart),
      end: Number.parseFloat(style.paddingInlineEnd),
      radius: Number.parseFloat(style.borderTopLeftRadius),
    };
  });
}

async function chipMetrics(surface: Locator) {
  return surface.evaluate((element) => {
    const preview = element.querySelector<HTMLElement>(
      '.item-preview, .lab-tags-input-item-preview',
    );
    const text = element.querySelector<HTMLElement>('.item-text, .lab-tags-input-item-text');
    const remove = element.querySelector<HTMLElement>('.item-delete, .lab-tags-input-item-delete');
    if (!preview || !text || !remove) throw new Error('Missing chip anatomy');
    const rect = element.getBoundingClientRect();
    const removeRect = remove.getBoundingClientRect();
    const textRect = text.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      height: rect.height,
      start: Number.parseFloat(style.paddingInlineStart),
      radius: Number.parseFloat(style.borderTopLeftRadius),
      deleteHeight: removeRect.height,
      deleteEnd: rect.right - removeRect.right,
      deleteTop: removeRect.top - rect.top,
      deleteGap: removeRect.left - textRect.right,
      gap: Number.parseFloat(getComputedStyle(preview).columnGap),
    };
  });
}

test('badge: rounding adds text space while preserving row height on both renderers', async ({
  page,
}) => {
  await page.goto('/badge.html');
  await expect(badge(page, 'react')).toBeVisible();

  for (const renderer of ['lit', 'react'] as const) {
    const host = page.getByTestId(`${renderer}-blue-fill-enabled`);
    const surface = badge(page, renderer);
    await host.evaluate((element) => element.style.setProperty('--lab-radius-badge', '0px'));
    const square = await surfaceMetrics(surface);

    await host.evaluate((element) => element.style.setProperty('--lab-radius-badge', '9999px'));
    const rounded = await surfaceMetrics(surface);
    expect(rounded.height).toBeCloseTo(square.height, 1);
    expect(rounded.start).toBeGreaterThan(square.start);
    expect(rounded.end).toBeCloseTo(rounded.start, 1);
    expect(rounded.radius).toBeCloseTo(rounded.height / 2, 1);

    await host.evaluate((element) => element.style.setProperty('--lab-font-size-badge', '1.25rem'));
    const largerText = await surfaceMetrics(surface);
    expect(largerText.height).toBeGreaterThan(rounded.height);
    expect(largerText.radius).toBeCloseTo(largerText.height / 2, 1);
    expect(largerText.start).toBeGreaterThan(rounded.start);

    const counter = await surfaceMetrics(badge(page, renderer, 'red-fill-enabled'));
    expect(counter.width).toBeGreaterThanOrEqual(counter.height - 0.05);
  }

  const lit = await surfaceMetrics(badge(page, 'lit'));
  const react = await surfaceMetrics(badge(page, 'react'));
  expect(react.height).toBeCloseTo(lit.height, 1);
  expect(react.start).toBeCloseTo(lit.start, 1);
  expect(react.radius).toBeCloseTo(lit.radius, 1);
});

test('tag chips: rounded text edge and centered delete control share one geometry', async ({
  page,
}) => {
  await page.goto('/tags-input.html');
  await expect(chip(page, 'react')).toBeVisible();

  for (const renderer of ['lit', 'react'] as const) {
    const host = page.getByTestId(`${renderer}-neutral`);
    const surface = chip(page, renderer);
    await host.evaluate((element) => element.style.setProperty('--lab-radius-xs', '0px'));
    const square = await chipMetrics(surface);

    await host.evaluate((element) => element.style.setProperty('--lab-radius-xs', '9999px'));
    const rounded = await chipMetrics(surface);
    expect(rounded.height).toBeCloseTo(square.height, 1);
    expect(rounded.start).toBeGreaterThan(square.start);
    expect(rounded.radius).toBeCloseTo(rounded.height / 2, 1);
    expect(rounded.deleteEnd).toBeCloseTo(square.deleteEnd, 1);
    expect(rounded.deleteEnd).toBeCloseTo(rounded.deleteTop, 1);
    expect(rounded.deleteGap).toBeCloseTo(rounded.gap, 1);

    await host.evaluate((element) => element.style.setProperty('--lab-font-size-xs', '1.25rem'));
    const largerText = await chipMetrics(surface);
    expect(largerText.height).toBeGreaterThan(rounded.height);
    expect(largerText.radius).toBeCloseTo(largerText.height / 2, 1);
    expect(largerText.deleteEnd).toBeCloseTo((largerText.height - largerText.deleteHeight) / 2, 1);
    expect(largerText.deleteGap).toBeCloseTo(largerText.gap, 1);
  }

  const lit = await chipMetrics(chip(page, 'lit'));
  const react = await chipMetrics(chip(page, 'react'));
  expect(react.height).toBeCloseTo(lit.height, 1);
  expect(react.start).toBeCloseTo(lit.start, 1);
  expect(react.deleteEnd).toBeCloseTo(lit.deleteEnd, 1);
});

test('tag chips: editing replaces the preview and preserves the row height', async ({ page }) => {
  await page.goto('/tags-input.html');

  for (const renderer of ['lit', 'react'] as const) {
    const surface = chip(page, renderer);
    const preview = surface.locator('.item-preview, .lab-tags-input-item-preview');
    const text = surface.locator('.item-text, .lab-tags-input-item-text');
    const input = surface.locator('.item-input, .lab-tags-input-item-input');
    await expect(preview).toBeVisible();
    const initial = await surfaceMetrics(surface);

    await text.dblclick();
    await expect(input).toBeVisible();
    await expect(preview).toBeHidden();
    const editing = await surfaceMetrics(surface);
    expect(editing.height).toBeCloseTo(initial.height, 1);
    expect(editing.start).toBeCloseTo(editing.end, 1);

    await input.fill('edited');
    await input.press('Enter');
    await expect(text).toHaveText('edited');
    await expect(preview).toBeVisible();
    await expect(input).toBeHidden();
  }
});
