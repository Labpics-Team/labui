import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const SMOKE_SPECS = [
  'docs-home-theme-tokens.spec.ts',
  'document-recovery.spec.ts',
  'fonts.spec.ts',
  'colors.spec.ts',
  'custom-element-hydration-and-toggle.spec.ts',
  'tokens.spec.ts',
  'z-order.spec.ts',
  'materials-flag.spec.ts',
  'acrylic-live.spec.ts',
  'material-lifecycle.spec.ts',
  'material-first-paint.spec.ts',
  'button.spec.ts',
  'accessibility-detector-negative-controls.spec.ts',
  'loader.spec.ts',
  'optical-*.spec.ts',
  'input.spec.ts',
  'experience.spec.ts',
  'kbd.spec.ts',
  'checkbox.spec.ts',
  'selection.spec.ts',
  'select-interaction.spec.ts',
  'sheet-interaction.spec.ts',
  'progress-author.spec.ts',
  'pin-input.spec.ts',
  'compositions.spec.ts',
  'calendar.spec.ts',
  'data-table.spec.ts',
  'navigation.spec.ts',
  'file-upload.spec.ts',
  'color-picker.spec.ts',
  'chat-parts.spec.ts',
  'chat-source.spec.ts',
  'slider-variants.spec.ts',
  'overlay-layers.spec.ts',
];

const smoke = process.env.E2E_SMOKE === '1';

const smokeSpecs: (string | RegExp)[] = SMOKE_SPECS.map((file) => `**/${file}`);
const changed = process.env.E2E_CHANGED_SPECS;
if (smoke && changed) {
  // Playwright matches absolute paths. Brackets and other glob characters are literal here.
  for (const file of readFileSync(changed, 'utf8').split('\0')) {
    if (!file) continue;
    const path = resolve(import.meta.dirname, '../..', file).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    smokeSpecs.push(new RegExp(`^${path}$`));
  }
}

const PORT = Number(process.env.PW_PORT ?? 4321);

export default defineConfig({
  testDir: './tests',
  // Node suites запускаются отдельно; FULL включает все Playwright specs.
  testMatch: smoke ? smokeSpecs : /.*\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'firefox',
      testMatch:
        /(?:material-lifecycle|overlay-layers|select-interaction|sheet-interaction|optical-[\w-]+)\.spec\.ts$/,
      use: { ...devices['Desktop Firefox'] },
    },
  ],
  webServer: {
    command: `pnpm run build && pnpm exec vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
