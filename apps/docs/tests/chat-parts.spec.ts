import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
const artifactDirectory = process.env.LABUI_CHAT_ARTIFACTS;
if (artifactDirectory) mkdirSync(artifactDirectory, { recursive: true });

for (const renderer of ['lit', 'react']) {
  test.describe(`${renderer} authored chat parts and tooltip`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/chat-parts.html');
    });
    test('requests playback without changing accepted state, then displays accepted playback', async ({
      page,
    }) => {
      const root = page.locator(`#${renderer}-root`);
      const play = root.getByRole('button', { name: 'Воспроизвести: Обновление макета' });
      await play.focus();
      await play.press('Enter');
      await expect(root.locator('[data-request]')).toHaveText('{"id":"clip","action":"play"}');
      await expect(play).toHaveAttribute('aria-pressed', 'false');
      await root.getByLabel('Принимать запрос').check();
      await play.press('Enter');
      await expect(
        root.getByRole('button', { name: 'Приостановить: Обновление макета' }),
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(root.locator('.lab-chat-video-indicator[data-playing]')).toContainText(
        '00:03/00:10',
      );
      await expect(root.getByRole('button', { name: 'Загрузить: Обновление макета' })).toHaveCount(
        0,
      );
    });
    test('renders authored play, hover, loader and icon-button geometry', async ({ page }) => {
      const root = page.locator(`#${renderer}-root`);
      const play = root.locator('.lab-chat-play');
      await expect(play).toHaveCSS('width', '48px');
      await expect(play.locator('svg')).toHaveCSS('width', '20px');
      if (artifactDirectory)
        await root
          .locator('.message')
          .screenshot({ path: join(artifactDirectory, `${renderer}-media.png`) });
      await play.hover();
      await expect(play).toHaveCSS('width', '64px');
      await expect(play.locator('svg')).toHaveCSS('width', '32px');
      await expect(root.locator('.lab-chat-icon-button')).toHaveCSS('width', '44px');
      await expect(root.locator('.lab-chat-icon-button svg')).toHaveCSS('width', '20px');
      await root.getByRole('button', { name: 'Загрузка', exact: true }).click();
      await expect(play).toBeDisabled();
      await expect(play).toHaveCSS('width', '48px');
      await expect(play.locator('.lab-chat-loader')).toHaveCSS('width', '24px');
      await expect(root.locator('.lab-chat-video-indicator')).toBeDisabled();
      await expect(root.locator('.lab-chat-video-indicator .lab-chat-loader')).toHaveCSS(
        'width',
        '20px',
      );
      await expect(root.locator('[data-request]')).toHaveText('');
    });
    test('keeps one to four square previews and scrolls rather than overlapping video controls', async ({
      page,
    }) => {
      const root = page.locator(`#${renderer}-root`);
      for (const count of [1, 2, 3, 4]) {
        await root.getByLabel('Количество').selectOption(String(count));
        await expect(root.locator('.lab-chat-media-item')).toHaveCount(count);
        const squares = await root.locator('.lab-chat-media-item').evaluateAll((items) =>
          items.map((item) => {
            const box = item.getBoundingClientRect();
            return Math.abs(box.width - box.height);
          }),
        );
        expect(squares.every((delta) => delta < 1)).toBe(true);
      }
      const play = await root.locator('.lab-chat-play').boundingBox();
      const indicator = await root.locator('.lab-chat-video-indicator').boundingBox();
      if (!play || !indicator) throw new Error('Missing media controls');
      expect(play.y).toBeGreaterThanOrEqual(indicator.y + indicator.height);
      await expect(root.locator('.lab-chat-media-grid')).toHaveCSS('column-gap', '1px');
      await root.getByRole('button', { name: 'Открыть: Макет 4' }).focus();
      const overflow = await root
        .locator('.lab-chat-media-grid')
        .evaluate((element) => element.scrollWidth > element.clientWidth);
      expect(overflow).toBe(true);
    });
    test('shows accepted progress and attachment actions in RTL', async ({ page }) => {
      const root = page.locator(`#${renderer}-root`);
      await root.getByRole('button', { name: 'Прогресс 75%' }).click();
      await root.getByRole('button', { name: 'RTL', exact: true }).click();
      const progress = root.getByRole('progressbar', { name: 'Прогресс: Обновление макета' });
      await expect(progress).toHaveAttribute('value', '75');
      await expect(progress).toHaveCSS('height', '2px');
      await expect(progress).toHaveCSS('direction', 'rtl');
      await root.getByRole('button', { name: 'Воспроизвести: Комментарий дизайнера' }).click();
      await expect(root.locator('[data-request]')).toHaveText('{"id":"voice","action":"play"}');
      await expect(
        root.getByRole('button', { name: 'Воспроизвести: Комментарий дизайнера' }),
      ).toBeVisible();
    });
    test('renders the authored tooltip tail and preserves focus on Escape', async ({ page }) => {
      const root = page.locator(`#${renderer}-root`);
      const trigger = root.getByRole('button', { name: 'Подсказка', exact: true });
      await page.keyboard.press('Tab');
      await trigger.focus();
      const content = root.getByRole('tooltip');
      await expect(content).toBeVisible();
      await expect(content).toHaveAttribute('data-side', 'top');
      await expect(content).toHaveCSS('padding', '12px');
      await expect(content).toHaveCSS('border-radius', '12px');
      await expect(content).toHaveCSS('font-size', '16px');
      await expect(content.locator('.lab-tooltip-arrow')).toHaveCSS('width', '28px');
      await expect(content.locator('.lab-tooltip-arrow-tip')).toHaveCSS('height', '29px');
      if (artifactDirectory) {
        const box = await content.boundingBox();
        const viewport = page.viewportSize();
        if (box && viewport) {
          const x = Math.max(0, box.x - 24);
          const y = Math.max(0, box.y - 24);
          await page.screenshot({
            path: join(artifactDirectory, `${renderer}-tooltip.png`),
            clip: {
              x,
              y,
              width: Math.min(box.width + 48, viewport.width - x),
              height: Math.min(box.height + 48, viewport.height - y),
            },
          });
        }
      }
      await trigger.press('Escape');
      await expect(content).toBeHidden();
      await expect(trigger).toBeFocused();
    });
    test('follows an inherited direction scope after a dynamic RTL change', async ({ page }) => {
      const root = page.locator(`#${renderer}-root`);
      await root.getByRole('button', { name: 'RTL', exact: true }).click();
      await page.keyboard.press('Tab');
      await root.getByRole('button', { name: 'Подсказка', exact: true }).focus();
      await expect(root.getByRole('tooltip')).toHaveAttribute('dir', 'rtl');
      await expect(root.getByRole('tooltip')).toHaveAttribute('data-placement', 'top-start');
      await root.getByRole('button', { name: 'RTL', exact: true }).click();
      await page.keyboard.press('Tab');
      await root.getByRole('button', { name: 'Подсказка', exact: true }).focus();
      await expect(root.getByRole('tooltip')).toHaveAttribute('dir', 'ltr');
    });
    test('flips the Bubble tail with the positioned surface at the viewport edge', async ({
      page,
    }) => {
      const root = page.locator(`#${renderer}-root`);
      await root.getByRole('button', { name: 'Bubble', exact: true }).click();
      await root.getByRole('button', { name: 'У края', exact: true }).click();
      await root.getByRole('button', { name: 'Подсказка', exact: true }).focus();
      const content = root.getByRole('tooltip');
      await expect(content).toBeVisible();
      await expect(content).toHaveAttribute('data-side', 'bottom');
      await expect(content).toHaveAttribute('data-tail', 'bubble');
      await expect(content.locator('.lab-tooltip-arrow-tip')).toHaveCSS(
        'transform',
        'matrix(-1, 0, 0, -1, 0, 0)',
      );
      const bounds = await content.boundingBox();
      if (!bounds) throw new Error('Missing tooltip bounds');
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.y).toBeGreaterThan(0);
    });
  });
}
test('the documented media example accepts application requests and exposes all attachment parts', async ({
  page,
}) => {
  await page.goto('/_fixtures/chat-parts.html');
  const root = page.locator('#documented-example');
  await root.getByLabel('Количество вложений').selectOption('4');
  await expect(root.locator('.lab-chat-media-item')).toHaveCount(4);
  await root.getByRole('button', { name: 'Воспроизвести: Обновление макета' }).click();
  await expect(
    root.getByRole('button', { name: 'Приостановить: Обновление макета' }),
  ).toBeVisible();
  const paths = new Set<string>();
  for (const kind of ['document', 'video', 'file', 'image']) {
    await root.getByLabel('Тип вложения').selectOption(kind);
    const button = root.getByRole('button', { name: 'Открыть: Комментарий дизайнера' });
    await button.click();
    await expect(root.locator('output')).toContainText('запрос открытия');
    const path = await button.locator('svg path').getAttribute('d');
    if (!path) throw new Error('Missing authored attachment icon');
    paths.add(path);
  }
  expect(paths.size).toBe(4);
});
