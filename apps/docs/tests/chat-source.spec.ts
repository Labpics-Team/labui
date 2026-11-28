import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { decodePng, sampleRegion } from '../../../packages/colors/test/fx-render/fx-render.mjs';

// Use the installed public evaluator already required by the Colors package.
const colorsRequire = createRequire(
  new URL('../../../packages/colors/package.json', import.meta.url),
);
const colorsEngine = await import(pathToFileURL(colorsRequire.resolve('@labpics/colors')).href);
test.beforeAll(async () => {
  await colorsEngine.init({
    module_or_path: readFileSync(colorsRequire.resolve('@labpics/colors/pkg/labcolors_bg.wasm')),
  });
});

function paintOnBackground(paint: string, background: number[]): number[] {
  const channels = paint.match(/[\d.]+/g)?.map(Number);
  if (!/^rgba?\(/.test(paint) || !channels || channels.length < 3)
    throw new Error(`Expected an sRGB status paint, got ${paint}`);
  const alpha = channels[3] ?? 1;
  return channels
    .slice(0, 3)
    .map((value, index) => Math.round(value * alpha + (background[index] ?? 0) * (1 - alpha)));
}

function expectContrast(foreground: number[], background: number[], minimum: number) {
  const hex = (rgb: number[]) =>
    `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
  const assessment = colorsEngine.evaluateWcag22(
    hex(foreground),
    hex(background),
    'sc-1.4.3-text-default',
  );
  const bounds = [assessment.foregroundLuminanceQ55, assessment.backgroundLuminanceQ55].sort(
    (a, b) => (BigInt(a.lower) < BigInt(b.lower) ? -1 : 1),
  );
  const scale = BigInt(assessment.q55Scale);
  expect(100n * (20n * BigInt(bounds[1].lower) + scale)).toBeGreaterThanOrEqual(
    BigInt(minimum * 100) * (20n * BigInt(bounds[0].upper) + scale),
  );
}

const artifactDirectory = process.env.LABUI_CHAT_SOURCE_ARTIFACTS;
if (artifactDirectory) mkdirSync(artifactDirectory, { recursive: true });

for (const renderer of ['lit', 'react']) {
  test.describe(`${renderer} authored Chat compositions`, () => {
    test('matches Additional geometry and all seven authored color choices', async ({ page }) => {
      for (const color of ['orange', 'blue', 'mint', 'green', 'indigo', 'purple', 'pink']) {
        await page.goto(`/_fixtures/chat-source.html?color=${color}`);
        const root = page.locator(`#${renderer}-root`);
        await expect(root.locator('[data-lab-chat-bubble]')).toHaveAttribute('data-color', color);
        const quote = root.locator('.lab-chat-quote');
        await expect(quote).toHaveCSS('height', '60px');
        await expect(quote).toHaveCSS('padding-top', '8px');
        await expect(quote).toHaveCSS('border-left-width', '2px');
        await expect(quote).toHaveCSS('border-radius', '8px');
        await expect(root.locator('.lab-chat-quote-thumbnail')).toHaveCSS('width', '44px');
        await expect(root.locator('.lab-chat-quote-copy .lab-chat-body')).toHaveCSS(
          'margin-top',
          '-4px',
        );
        await expect(root.locator('.lab-chat-additional')).toHaveCSS('height', '96px');
      }
      for (const [query, height] of [
        ['signature=0', '68px'],
        ['reply=0', '24px'],
      ] as const) {
        await page.goto(`/_fixtures/chat-source.html?${query}`);
        await expect(page.locator(`#${renderer}-root .lab-chat-additional`)).toHaveCSS(
          'height',
          height,
        );
      }
    });

    test('distinguishes delivery paints and puts media status inside its authored overlay', async ({
      page,
    }) => {
      const paints: string[] = [];
      for (const delivery of ['sent', 'delivered', 'read']) {
        await page.goto(`/_fixtures/chat-source.html?delivery=${delivery}&reply=0`);
        const root = page.locator(`#${renderer}-root`);
        paints.push(
          await root
            .locator('.lab-chat-delivery')
            .evaluate((element) => getComputedStyle(element).color),
        );
        await expect(root.locator('.lab-chat-status time')).toHaveCSS('width', '48px');
        await expect(root.locator('.lab-chat-status')).toHaveCSS('height', '16px');
        await page.goto(
          `/_fixtures/chat-source.html?kind=content&delivery=${delivery}&ratio=1.7777777777777777`,
        );
        await expect(root.locator('.lab-chat-surface')).toHaveCount(0);
        await expect(root.locator('[data-lab-chat-bubble]')).not.toHaveAttribute('data-tail');
        await expect(
          root.locator('.lab-chat-footer[data-chat-status-overlay] .lab-chat-status'),
        ).toHaveCSS('height', '32px');
        await expect(root.locator('.lab-chat-status')).toHaveCSS('border-radius', '12px');
        if (artifactDirectory && delivery === 'read')
          await root.screenshot({
            path: join(artifactDirectory, `${test.info().project.name}-${renderer}-content.png`),
          });
      }
      expect(paints[0]).not.toBe(paints[1]);
      expect(paints[1]).toBe(paints[2]);
    });

    test('preserves all authored image ratios and control space in a wide video', async ({
      page,
    }) => {
      for (const ratio of [1, 3 / 4, 9 / 16, 1 / 2, 4 / 3, 16 / 9, 2, 3]) {
        await page.goto(
          `/_fixtures/chat-source.html?kind=content&ratio=${ratio}&reply=0&signature=0`,
        );
        const item = page.locator(`#${renderer}-root .lab-chat-media-item`);
        await expect(item).toBeVisible();
        const box = await item.boundingBox();
        if (!box) throw new Error('Missing authored media');
        expect(box.width / box.height).toBeCloseTo(ratio, 2);
        await expect(item).toHaveCSS('border-radius', '2px');
      }
      await page.setViewportSize({ width: 320, height: 900 });
      await page.goto('/_fixtures/chat-source.html?kind=contented-text&ratio=3&video=1');
      const root = page.locator(`#${renderer}-root`);
      const play = await root.locator('.lab-chat-play').boundingBox();
      const indicator = await root.locator('.lab-chat-video-indicator').boundingBox();
      if (!play || !indicator) throw new Error('Missing video controls');
      expect(play.y).toBeGreaterThanOrEqual(indicator.y + indicator.height);
      await expect(root.locator('.lab-chat-caption-surface')).toHaveCSS(
        'border-top-left-radius',
        '0px',
      );
      expect(
        await root
          .locator('.lab-chat-media-grid')
          .evaluate((element) => element.scrollWidth > element.clientWidth),
      ).toBe(true);
    });

    test('keeps time and meaningful status readable on fully white media in all four modes', async ({
      page,
    }) => {
      for (const theme of ['light', 'dark'])
        for (const contrast of ['normal', 'more']) {
          await page.goto(
            `/_fixtures/chat-source.html?kind=content&media=white&delivery=sent&reply=0&signature=0&ratio=1.7777777777777777&theme=${theme}&contrast=${contrast}`,
          );
          const root = page.locator(`#${renderer}-root`);
          await root
            .locator('.lab-chat-media-item img')
            .evaluate((image) => (image as HTMLImageElement).decode());
          const status = root.locator('.lab-chat-status');
          const png = decodePng(await status.screenshot());
          // Sample the actual composited padding, clear of text and rounded edges.
          const sample = sampleRegion(png, { x: png.width / 2 - 2, y: 1, width: 4, height: 4 });
          const background = [sample.r, sample.g, sample.b].map(Math.round);
          const time = await status
            .locator('time')
            .evaluate((element) => getComputedStyle(element).color);
          const sent = await status
            .locator('.lab-chat-delivery')
            .evaluate((element) => getComputedStyle(element).color);
          expect(paintOnBackground(sent, background)).not.toEqual(
            paintOnBackground(time, background),
          );
          expectContrast(
            paintOnBackground(time, background),
            background,
            contrast === 'more' ? 7 : 4.5,
          );
          expectContrast(paintOnBackground(sent, background), background, 3);
          if (artifactDirectory)
            await root.screenshot({
              path: join(
                artifactDirectory,
                `${test.info().project.name}-${renderer}-${theme}-${contrast}-white-media.png`,
              ),
            });
        }
    });

    test('keeps a custom status action clickable with public Materials styles', async ({
      page,
    }) => {
      await page.goto(
        '/_fixtures/chat-source.html?kind=content&custom-status=1&reply=0&signature=0',
      );
      const root = page.locator(`#${renderer}-root`);
      const retry = root.getByRole('button', { name: 'Retry', exact: true });
      await expect(retry).toHaveCSS('pointer-events', 'auto');
      await retry.click();
      await expect(page.locator(`#${renderer}-actions`)).toHaveText('retry;');
    });

    test('keeps RTL, quote truncation and long text inside a narrow viewport at double size', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 1000 });
      await page.goto('/_fixtures/chat-source.html?rtl=1&scale=2&color=mint&theme=dark');
      const root = page.locator(`#${renderer}-root`);
      const quote = root.locator('.lab-chat-quote');
      await expect(quote).toHaveCSS('border-right-width', '4px');
      await expect(root.locator('.lab-chat-quote-copy .lab-chat-body')).toHaveCSS(
        'text-overflow',
        'ellipsis',
      );
      const quoteBox = await quote.boundingBox();
      const thumbnailBox = await root.locator('.lab-chat-quote-thumbnail').boundingBox();
      const copyBox = await root.locator('.lab-chat-quote-copy').boundingBox();
      if (!quoteBox || !thumbnailBox || !copyBox) throw new Error('Missing quote composition');
      expect(thumbnailBox.x).toBeGreaterThanOrEqual(quoteBox.x);
      expect(thumbnailBox.x + thumbnailBox.width).toBeLessThanOrEqual(quoteBox.x + quoteBox.width);
      expect(copyBox.width).toBeGreaterThan(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      if (artifactDirectory)
        await root.screenshot({
          path: join(artifactDirectory, `${test.info().project.name}-${renderer}-rtl-double.png`),
        });
    });
  });
}
