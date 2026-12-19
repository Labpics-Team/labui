import type { Page } from '@playwright/test';

/** sRGB-цвет: каналы 0..255, straight-альфа 0..1. */
export interface Srgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

/**
 * Браузер рисует исходный CSS-цвет на одном прозрачном пикселе или на указанной
 * непрозрачной подложке. Так мы не округляем альфу перед смешиванием цветов.
 * Невалидное присваивание fillStyle браузер игнорирует. Два начальных цвета
 * отличают такой случай от валидной краски, совпавшей с одним из них.
 */
export async function normalizeCssColor(
  page: Page,
  raw: string,
  backdrop?: Pick<Srgb, 'r' | 'g' | 'b'>,
): Promise<Srgb | null> {
  return page.evaluate(
    ({ color, backdrop }) => {
      if (!color) return null;
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.canvas.width = 1;
      ctx.canvas.height = 1;
      if (backdrop) {
        ctx.fillStyle = `rgb(${backdrop.r} ${backdrop.g} ${backdrop.b})`;
        ctx.fillRect(0, 0, 1, 1);
      }
      ctx.fillStyle = '#010203';
      ctx.fillStyle = color;
      const first = ctx.fillStyle;
      ctx.fillStyle = '#040506';
      ctx.fillStyle = color;
      if (ctx.fillStyle !== first) return null;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return { r: d[0] ?? 0, g: d[1] ?? 0, b: d[2] ?? 0, a: (d[3] ?? 255) / 255 };
    },
    { color: raw, backdrop },
  );
}

/** Яркость по WCAG. Для целых байтов sRGB пороги 0.03928 и 0.04045 равнозначны. */
export function relativeLuminance({ r, g, b }: Srgb): number {
  const linearise = (channel: number): number => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearise(r) + 0.7152 * linearise(g) + 0.0722 * linearise(b);
}

/** Контраст уже смешанных цветов. Альфа здесь не применяется. */
export function contrastRatio(a: Srgb, b: Srgb): number {
  const la = relativeLuminance(a) + 0.05;
  const lb = relativeLuminance(b) + 0.05;
  return la > lb ? la / lb : lb / la;
}
