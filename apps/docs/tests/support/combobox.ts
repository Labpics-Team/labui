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

/** A Select can render inline, in a shadow root or in a portal. Follow the control, not the container. */
export async function selectList(trigger: Locator): Promise<Locator> {
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const id = await trigger.getAttribute('aria-controls');
  if (!id) throw new Error('The expanded combobox needs aria-controls to identify its list');
  const list = trigger.page().locator(`[id=${JSON.stringify(id)}]`);
  await expect(
    list.and(trigger.page().getByRole('listbox')),
    'The controlled list must open',
  ).toBeVisible();
  await expect(list).toBeFocused();
  return list;
}
