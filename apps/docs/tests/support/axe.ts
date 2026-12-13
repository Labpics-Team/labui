import AxeBuilder from '@axe-core/playwright';
import { compositeOver } from '@labpics/ui-materials';
import { type Locator, type Page, expect } from '@playwright/test';
import { type Srgb, contrastRatio, normalizeCssColor } from './color.js';

export async function assertAxeAA(page: Page): Promise<void> {
  // Axe applies the inactive control exception to contrast, not names or descriptions.
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  if (!violations.length) return;

  const details = violations.map(({ id, help, nodes }) => {
    const examples = new Map<string, string>();
    for (const node of nodes) {
      const reason = node.failureSummary ?? help;
      if (!examples.has(reason)) examples.set(reason, node.target.flat().join(' > '));
    }
    const causes = [...examples].slice(0, 3).map(([reason, target]) => `  ${target}: ${reason}`);
    return [`${id}: ${help} (${nodes.length} affected)`, ...causes].join('\n');
  });
  throw new Error(details.join('\n'));
}

// Compare normal text with its CSS base colors. Gradients are not part of this measurement.
export async function assertLabelContrast(label: Locator): Promise<void> {
  const { color, backgrounds } = await label.evaluate((element) => {
    const backgrounds: string[] = [];
    let node: Element | null = element;
    while (node) {
      backgrounds.push(getComputedStyle(node).backgroundColor);
      const root = node.getRootNode();
      node = node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    }
    return { color: getComputedStyle(element).color, backgrounds };
  });

  async function parse(raw: string): Promise<Srgb> {
    const value = await normalizeCssColor(label.page(), raw);
    if (!value) throw new Error(`Cannot read CSS color: ${raw}`);
    return value;
  }

  const [ink, layers] = await Promise.all([parse(color), Promise.all(backgrounds.map(parse))]);
  let surface: Srgb = { r: 255, g: 255, b: 255, a: 1 };
  for (const layer of layers.reverse()) surface = compositeOver(layer, surface);
  const ratio = contrastRatio(compositeOver(ink, surface), surface);
  const background = [surface.r, surface.g, surface.b].map(Math.round).join(' ');
  expect(
    ratio,
    `Base color contrast ${ratio.toFixed(2)}:1, expected at least 4.5:1. ${color} on rgb(${background}).`,
  ).toBeGreaterThanOrEqual(4.5);
}
