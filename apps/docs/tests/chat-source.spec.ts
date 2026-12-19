import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chatBubbleProfile } from '@labpics/ui-tokens';
import { type Page, expect, test } from '@playwright/test';
import { decodePng, sampleRegion } from '../../../packages/colors/test/fx-render/fx-render.mjs';
import { type Srgb, contrastRatio, normalizeCssColor } from './support/color.js';

const artifactDirectory = process.env.LABUI_CHAT_SOURCE_ARTIFACTS;
if (artifactDirectory) mkdirSync(artifactDirectory, { recursive: true });

const renderers = ['lit', 'react'] as const;

// The fixture renders both versions on every visit. Read each before changing the example.
function examples(page: Page) {
  return renderers.map((renderer) => ({ renderer, root: page.locator(`#${renderer}-root`) }));
}

async function paint(page: Page, raw: string, background?: Srgb) {
  const color = await normalizeCssColor(page, raw, background);
  if (!color) throw new Error(`Cannot read Chat color: ${raw}`);
  return color;
}

// A row through a single checkmark crosses at most two strokes, a double one three.
// Use the clear corner as the background and ignore anti-aliased edges.
function visibleStrokes(icon: Buffer) {
  const { rgb, width } = decodePng(icon);
  const contrast = rgb.map((value, i) => Math.abs(value - (rgb[i % 3] ?? value)));
  const edge = contrast.reduce((peak, c) => Math.max(peak, c), 0) / 2;
  let max = 0;
  for (let row = 0; row < contrast.length; row += width * 3) {
    let strokes = 0;
    let ink = false;
    for (let pixel = row; pixel < row + width * 3; pixel += 3) {
      const visible = contrast.subarray(pixel, pixel + 3).some((value) => value > edge);
      if (visible && !ink) strokes++;
      ink = visible;
    }
    max = Math.max(strokes, max);
  }
  return max;
}

function expectContrast(foreground: Srgb, background: Srgb, minimum: number, context: string) {
  const rgb = ({ r, g, b }: Srgb) => `rgb(${r}, ${g}, ${b})`;
  expect(
    contrastRatio(foreground, background),
    `${context}: ${rgb(foreground)} on ${rgb(background)}, minimum ${minimum}:1`,
  ).toBeGreaterThanOrEqual(minimum);
}

test('Chat shows all seven authored colors on the quote stripe and author', async ({ page }) => {
  for (const color of ['orange', 'blue', 'mint', 'green', 'indigo', 'purple', 'pink'] as const) {
    const { role, labelRole } = chatBubbleProfile.colors[color];
    await page.goto(`/_fixtures/chat-source.html?color=${color}`);
    const [accent, label] = await page.evaluate(
      ([accent, label]) => {
        const css = getComputedStyle(document.documentElement);
        return [
          css.getPropertyValue(`--lab-${accent}`),
          css.getPropertyValue(`--lab-${label}`),
        ] as const;
      },
      [role, labelRole] as const,
    );
    const stripe = await paint(page, accent);
    const ink = await paint(page, label);
    for (const { renderer, root } of examples(page)) {
      await expect(root.locator('[data-lab-chat-bubble]')).toHaveAttribute('data-color', color);
      const quote = root.locator('.lab-chat-quote');
      const edge = await quote.evaluate(
        (element) => getComputedStyle(element).borderInlineStartColor,
      );
      const author = await quote
        .locator('.lab-chat-author')
        .evaluate((element) => getComputedStyle(element).color);
      expect(await paint(page, edge), `${renderer} ${color} stripe`).toEqual(stripe);
      expect(await paint(page, author), `${renderer} ${color} quote author`).toEqual(ink);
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
  }
  for (const [query, height] of [
    ['signature=0', '68px'],
    ['reply=0', '24px'],
  ] as const) {
    await page.goto(`/_fixtures/chat-source.html?${query}`);
    for (const { root } of examples(page)) {
      await expect(root.locator('.lab-chat-additional')).toHaveCSS('height', height);
    }
  }
});

test('Chat distinguishes sent, delivered and read by visible marks and accessible labels', async ({
  page,
}) => {
  const paints: Record<(typeof renderers)[number], string[]> = { lit: [], react: [] };
  for (const [delivery, label, strokes] of [
    ['sent', 'Отправлено', 2],
    ['delivered', 'Доставлено', 2],
    ['read', 'Прочитано', 3],
  ] as const) {
    await page.goto(`/_fixtures/chat-source.html?delivery=${delivery}&reply=0`);
    for (const { renderer, root } of examples(page)) {
      const icon = root.locator('.lab-chat-delivery');
      await expect(icon).toMatchAriaSnapshot(`- text: ${label}`);
      expect(
        visibleStrokes(await icon.screenshot()),
        `${renderer} ${delivery} checkmark strokes`,
      ).toBe(strokes);
      paints[renderer].push(
        await icon.evaluate((el) => getComputedStyle(el, '::before').backgroundColor),
      );
      await expect(root.locator('.lab-chat-status time')).toHaveCSS('width', '48px');
      await expect(root.locator('.lab-chat-status')).toHaveCSS('height', '16px');
    }
    await page.goto(
      `/_fixtures/chat-source.html?kind=content&delivery=${delivery}&ratio=1.7777777777777777`,
    );
    for (const { renderer, root } of examples(page)) {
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
  }
  for (const renderer of renderers) {
    const [sent, delivered, read] = paints[renderer];
    expect(sent, `${renderer}: sent differs from delivered`).not.toBe(delivered);
    expect(delivered, `${renderer}: delivered and read share their paint`).toBe(read);
  }
});

test('Chat keeps each image ratio and leaves room for controls in a wide video', async ({
  page,
}) => {
  for (const ratio of [1, 3 / 4, 9 / 16, 1 / 2, 4 / 3, 16 / 9, 2, 3]) {
    await page.goto(`/_fixtures/chat-source.html?kind=content&ratio=${ratio}&reply=0&signature=0`);
    for (const { renderer, root } of examples(page)) {
      const item = root.locator('.lab-chat-media-item');
      await expect(item).toBeVisible();
      const box = await item.boundingBox();
      if (!box) throw new Error('Missing authored media');
      expect(box.width / box.height, `${renderer} ${ratio} image`).toBeCloseTo(ratio, 2);
      await expect(item).toHaveCSS('border-radius', '2px');
    }
  }
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/_fixtures/chat-source.html?kind=contented-text&ratio=3&video=1');
  for (const { renderer, root } of examples(page)) {
    const play = await root.locator('.lab-chat-play').boundingBox();
    const indicator = await root.locator('.lab-chat-video-indicator').boundingBox();
    if (!play || !indicator) throw new Error('Missing video controls');
    expect(play.y, `${renderer}: video controls must not overlap`).toBeGreaterThanOrEqual(
      indicator.y + indicator.height,
    );
    await expect(root.locator('.lab-chat-caption-surface')).toHaveCSS(
      'border-top-left-radius',
      '0px',
    );
    expect(
      await root
        .locator('.lab-chat-media-grid')
        .evaluate((element) => element.scrollWidth > element.clientWidth),
    ).toBe(true);
  }
});

test('Chat time and status remain readable on white media in both themes and contrast modes', async ({
  page,
}) => {
  for (const theme of ['light', 'dark'])
    for (const contrast of ['normal', 'more']) {
      await page.goto(
        `/_fixtures/chat-source.html?kind=content&media=white&delivery=sent&reply=0&signature=0&ratio=1.7777777777777777&theme=${theme}&contrast=${contrast}`,
      );
      for (const { renderer, root } of examples(page)) {
        await root
          .locator('.lab-chat-media-item img')
          .evaluate((image) => (image as HTMLImageElement).decode());
        const status = root.locator('.lab-chat-status');
        const png = decodePng(await status.screenshot());
        // Sample the actual composited padding, clear of text and rounded edges.
        const sample = sampleRegion(png, { x: png.width / 2 - 2, y: 1, width: 4, height: 4 });
        const background = {
          r: Math.round(sample.r),
          g: Math.round(sample.g),
          b: Math.round(sample.b),
          a: 1,
        };
        const time = await paint(
          page,
          await status.locator('time').evaluate((el) => getComputedStyle(el).color),
          background,
        );
        const sent = await paint(
          page,
          await status
            .locator('.lab-chat-delivery')
            .evaluate((el) => getComputedStyle(el, '::before').backgroundColor),
          background,
        );
        const context = `${renderer} ${theme} ${contrast} contrast`;
        expect(sent, context).not.toEqual(time);
        expectContrast(time, background, contrast === 'more' ? 7 : 4.5, `${context} time`);
        expectContrast(sent, background, 3, `${context} sent status`);
        if (artifactDirectory)
          await root.screenshot({
            path: join(
              artifactDirectory,
              `${test.info().project.name}-${renderer}-${theme}-${contrast}-white-media.png`,
            ),
          });
      }
    }
});

for (const renderer of renderers) {
  test(`${renderer} Chat lets the user retry a message on a media background`, async ({ page }) => {
    await page.goto('/_fixtures/chat-source.html?kind=content&custom-status=1&reply=0&signature=0');
    const root = page.locator(`#${renderer}-root`);
    const retry = root.getByRole('button', { name: 'Retry', exact: true });
    await expect(retry).toHaveCSS('pointer-events', 'auto');
    await retry.click();
    await expect(page.locator(`#${renderer}-actions`)).toHaveText('retry;');
  });
}

test('Chat fits RTL quotes and long text on a narrow screen at double size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.goto('/_fixtures/chat-source.html?rtl=1&scale=2&color=mint&theme=dark');
  for (const { renderer, root } of examples(page)) {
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
    expect(copyBox.width, renderer).toBeGreaterThan(0);
    if (artifactDirectory)
      await root.screenshot({
        path: join(artifactDirectory, `${test.info().project.name}-${renderer}-rtl-double.png`),
      });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
