import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../apps/docs/package.json', import.meta.url));
const { chromium, webkit } = require('@playwright/test');
const png = `data:image/png;base64,${(
  await readFile(new URL('../../../apps/docs/tests/fixtures/media-640x480.png', import.meta.url))
).toString('base64')}`;
const svg = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="steelblue"/></svg>')}`;
const results = [];
for (const engine of process.env.LABUI_BROWSERS?.split(',') ?? ['chromium', 'webkit']) {
  const browser = await { chromium, webkit }[engine].launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const [format, src] of Object.entries({ svg, png })) {
      for (const mode of ['unconstrained', 'plain-fit', 'nested-dsd']) {
        const image = `<img src="${src}" width="640" height="480" alt="Source media">`;
        const html =
          mode === 'unconstrained'
            ? image
            : mode === 'plain-fit'
              ? `<div style="width:274px"><style>img{display:block;max-inline-size:100%;block-size:auto}</style>${image}</div>`
              : `<div style="width:274px"><lab-shell><template shadowrootmode="open"><slot name="media"></slot></template><lab-media slot="media"><template shadowrootmode="open"><style>:host{display:contents}::slotted(img){display:block;max-inline-size:100%;block-size:auto}</style><slot></slot></template>${image}</lab-media></lab-shell></div>`;
        await page.setContent(html);
        await page.locator('img').evaluate((image) => image.decode());
        const dimensions = await page.locator('img').evaluate((image) => {
          const rect = image.getBoundingClientRect();
          return {
            natural: [image.naturalWidth, image.naturalHeight],
            rendered: [rect.width, rect.height],
          };
        });
        results.push({ engine, version: browser.version(), format, mode, ...dimensions });
      }
    }
  } finally {
    await browser.close();
  }
}
console.info(
  JSON.stringify(
    {
      playwright: require('@playwright/test/package.json').version,
      platform: process.platform,
      results,
    },
    null,
    2,
  ),
);
