import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const faces = [
  {
    // Geist 1.400 (tag 1.4.2) matches the reference outlines and line widths.
    // https://github.com/vercel/geist-font/blob/4d655731f83507f0258ce5541c297b6553d5d081/packages/next/dist/fonts/geist-sans/Geist-Variable.woff2
    family: 'Geist',
    file: 'fonts/Geist-Variable.woff2',
    sha256: '46525b05bbf4527d263f8624ca7024c7d0dce3c64430267d30c31c6dd3821e4d',
  },
  {
    // https://github.com/vercel/geist-font/blob/v1.7.2/fonts/GeistMono/webfonts/GeistMono%5Bwght%5D.woff2
    family: 'Geist Mono',
    file: 'fonts/GeistMono-Variable.woff2',
    sha256: 'afaacc4c5fbba89d2ebf7a02dc4070208540874592a5504d57175782fe893101',
  },
];

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(pkgRoot, 'fonts.css'), 'utf8');

describe('@labpics/fonts', () => {
  it('registers the Geist and Geist Mono variable faces', () => {
    const rules = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
    expect(rules).toHaveLength(faces.length);
    for (const { family, file } of faces) {
      const rule = rules.find((candidate) => candidate.includes(`font-family: "${family}";`));
      expect(rule, family).toBeDefined();
      expect(rule).toContain('font-style: normal;');
      expect(rule).toContain('font-weight: 100 900;');
      expect(rule).toContain('font-display: swap;');
      expect(rule).toContain(`url("./${file}") format("woff2")`);
    }
  });

  it('ships the pinned WOFF2 binaries', () => {
    for (const { file, sha256 } of faces) {
      const bytes = readFileSync(join(pkgRoot, file));
      expect(bytes.subarray(0, 4).toString('latin1'), file).toBe('wOF2');
      expect(createHash('sha256').update(bytes).digest('hex'), file).toBe(sha256);
    }
  });

  it('includes the OFL 1.1 license and Vercel copyright', () => {
    const ofl = readFileSync(join(pkgRoot, 'OFL.txt'), 'utf8');
    expect(ofl).toContain('SIL Open Font License, Version 1.1');
    expect(ofl).toContain('Copyright (c) 2023 Vercel');
  });
});
