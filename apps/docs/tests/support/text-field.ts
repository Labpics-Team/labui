import type { LabInput } from '@labpics/ui-core/input';
import type { LabTextarea } from '@labpics/ui-core/textarea';
import { type Locator, type Page, expect } from '@playwright/test';

interface Field {
  tag: 'input' | 'textarea';
  label: string;
  hint: string;
  error: string;
}

function textbox(field: Locator, { tag, label }: Field) {
  return field.getByRole('textbox', { name: label, exact: true }).and(field.locator(tag));
}

async function id(node: Locator) {
  await expect(node).toHaveId(/\S+/);
  return node.evaluate((element) => element.id);
}

export async function checkLabel(page: Page, sample: Field) {
  for (const renderer of ['lit', 'react']) {
    const field = page.getByTestId(`${renderer}-neutral`);
    const control = textbox(field, sample);
    await expect(control).toBeVisible();
    await expect(control).toBeEditable();
    const hint = field.getByText(sample.hint, { exact: true });
    await expect(control).toHaveAccessibleDescription(sample.hint);
    await expect(control).toHaveAttribute('aria-describedby', await id(hint));
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(control).not.toHaveAttribute('aria-errormessage');
    const label = field.locator('label');
    await expect(label).toHaveAttribute('for', await id(control));
    await label.click();
    await expect(control).toBeFocused();
  }
}

export async function checkError(page: Page, sample: Field) {
  for (const renderer of ['lit', 'react']) {
    const field = page.getByTestId(`${renderer}-invalid`);
    const control = textbox(field, sample);
    const alert = field.getByRole('alert');
    await expect(alert).toHaveText(sample.error);
    const hintId = await id(field.getByText(sample.hint, { exact: true }));
    const errorId = await id(alert);
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toHaveAttribute('aria-errormessage', errorId);
    await expect(control).toHaveAccessibleErrorMessage(sample.error);
    await expect(control).toHaveAccessibleDescription(`${sample.hint} ${sample.error}`);
    expect((await control.getAttribute('aria-describedby'))?.split(/\s+/)).toEqual([
      hintId,
      errorId,
    ]);
    await expect(control).toHaveJSProperty('validationMessage', sample.error);
  }
}

export async function checkMessages(page: Page, sample: Field) {
  const field = page.getByTestId('lit-warning');
  const control = field.getByRole('textbox');
  await expect(control).toBeVisible();
  for (const helper of [sample.hint, '']) {
    for (const [invalid, error, announced] of [
      [true, sample.error, sample.error],
      [true, '', ''],
      [false, sample.error, ''],
      [false, '', ''],
    ] as const) {
      const state = { invalid, helper, error };
      await field.evaluate(async (host: LabInput | LabTextarea, state) => {
        Object.assign(host, state);
        await host.updateComplete;
      }, state);

      const description = [helper, announced].filter(Boolean).join(' ');
      await expect(control).toHaveAccessibleDescription(description);
      await expect(control).toHaveJSProperty('validationMessage', announced);
      if (!announced) {
        await expect(field.getByRole('alert')).toHaveCount(0);
        await expect(control).not.toHaveAttribute('aria-invalid');
        await expect(control).not.toHaveAttribute('aria-errormessage');
      }
    }
  }
}

export async function checkEditing(page: Page) {
  for (const renderer of ['lit', 'react']) {
    const required = page.getByTestId(`${renderer}-required`).getByRole('textbox');
    await expect(required).toHaveAttribute('aria-required', 'true');
    await expect(required).toHaveJSProperty('required', true);
    expect(
      await required.evaluate(
        (el: HTMLInputElement | HTMLTextAreaElement) => el.validity.valueMissing,
      ),
    ).toBe(true);
    const disabled = page.getByTestId(`${renderer}-disabled`).getByRole('textbox');
    const readonly = page.getByTestId(`${renderer}-readonly`).getByRole('textbox');
    await expect(disabled).toHaveJSProperty('disabled', true);
    await expect(readonly).toHaveJSProperty('readOnly', true);
    await expect(readonly).toBeEnabled();
    await expect(readonly).not.toBeEditable();
  }
}
