import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readMaterialCss } from '../scripts/material-css';
import { materialProfile } from '../src/profile';

const source = JSON.parse(
  readFileSync(
    new URL('../../../docs/evidence/source-scopes-20261128/source.json', import.meta.url),
    'utf8',
  ),
) as {
  overlayLayers: {
    name: string;
    aliases: { name: string }[];
    effects: { type: string; radius?: number; blurType?: string; color?: { a: number } }[];
  }[];
};

describe('singleton overlay source recipes', () => {
  it('keeps ordinary Base/Soft/Strong separate from surface tiers and progressive styles', () => {
    for (const [name, recipe] of Object.entries(materialProfile.overlays)) {
      const original = source.overlayLayers.find((layer) => layer.name.toLowerCase() === name);
      expect(original).toBeDefined();
      const blur = original?.effects.find((effect) => effect.type === 'BACKGROUND_BLUR');
      const noise = original?.effects.find((effect) => effect.type === 'NOISE');
      expect(recipe.paintRole).toBe(
        original?.aliases[0]?.name
          .toLowerCase()
          .replace('backgrounds/', 'bg-')
          .replaceAll('/', '-'),
      );
      if ('radius' in recipe) {
        expect(blur?.blurType).toBe('NORMAL');
        expect(recipe.radius).toBe(blur?.radius);
        expect(materialProfile.noise.opacity).toBeCloseTo(noise?.color?.a ?? -1, 6);
      } else {
        expect(blur?.blurType).toBe('PROGRESSIVE');
        const passes =
          materialProfile.progressive.compositions[
            recipe.progressive as keyof typeof materialProfile.progressive.compositions
          ];
        expect(passes).toHaveLength(1);
        const pass =
          materialProfile.progressive.styles[
            passes[0] as keyof typeof materialProfile.progressive.styles
          ];
        expect(pass.radius).toBe(blur?.radius);
        expect(pass.noiseOpacity).toBeCloseTo(noise?.color?.a ?? -1, 6);
      }
    }
  });

  it('derives web blur sigma and Sheet Ghost from the same recipes', () => {
    const css = readMaterialCss();
    for (const name of ['base', 'soft', 'strong'] as const) {
      const recipe = materialProfile.overlays[name];
      expect(css).toContain(
        `[data-overlay="${name}"] { --_overlay-paint: var(--lab-${recipe.paintRole}); --_overlay-blur: ${recipe.radius / 2}px; }`,
      );
    }
    expect(materialProfile.compositions.sheet.ghost.overlay).toBe('ghost');
    expect(css).toContain('--_veil-profile: overlay-ghost;');
    expect(css).toContain('--_veil-direction: bottom;');
  });
});
