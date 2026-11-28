import { type Locator, expect } from '@playwright/test';

/**
 * Zag defers the dismissable layer and placement to a rendering frame. The
 * visible state can precede the Escape listener. Wait through that frame after
 * every opening: positioner coordinates persist on close and cannot prove that
 * a new dismissable layer is ready. The second callback runs after all work in
 * the opening frame, without a fixed sleep or retrying a missed key press.
 */
export async function expectPositionedCombobox(content: Locator): Promise<void> {
  await expect(content).toBeVisible();
  await content.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  await expect
    .poll(() =>
      content.evaluate((element) => {
        const positioner = element.parentElement;
        return Boolean(
          positioner?.style.getPropertyValue('--x') && positioner.style.getPropertyValue('--y'),
        );
      }),
    )
    .toBe(true);
}
