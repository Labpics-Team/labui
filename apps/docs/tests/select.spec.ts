import type { LabSelect } from '@labpics/ui-core/select';
import { type Locator, type Page, expect, test } from '@playwright/test';
import { selectList } from './support/combobox.js';

function litHost(page: Page, testid: string): Locator {
  return page.getByTestId(testid);
}
function litTrigger(page: Page, testid: string): Locator {
  return litHost(page, testid).locator('.trigger');
}
async function expectNativeSelection(host: Locator, values: string[]): Promise<void> {
  await expect
    .poll(() =>
      host.locator('select').evaluate((select: HTMLSelectElement) => ({
        value: select.value,
        selected: Array.from(select.selectedOptions, (option) => option.value),
      })),
    )
    .toEqual({ value: values[0] ?? '', selected: values });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/select.html');
});

for (const multiple of [false, true]) {
  for (const input of ['property', 'attribute'] as const) {
    test(`controlled ${input}, multiple=${multiple}: a selection request waits for the caller to accept it`, async ({
      page,
    }) => {
      await page.evaluate(
        async ({ input, multiple }) => {
          await customElements.whenDefined('lab-select');
          const select = document.createElement('lab-select');
          select.dataset.testid = 'controlled-select';
          select.multiple = multiple;
          select.items = [
            { value: 'apple', label: 'Apple' },
            { value: 'banana', label: 'Banana' },
            { value: 'cherry', label: 'Cherry' },
          ];
          if (input === 'property') select.value = ['banana'];
          else select.setAttribute('value', '["banana"]');
          select.addEventListener('value-change', (event) => {
            select.dataset.request = JSON.stringify((event as CustomEvent).detail.value);
          });
          document.querySelector('main')?.append(select);
        },
        { input, multiple },
      );
      const host = litHost(page, 'controlled-select');
      const trigger = litTrigger(page, 'controlled-select');
      await expect(trigger.locator('.value-text')).toHaveText('Banana');
      await expectNativeSelection(host, ['banana']);
      await trigger.click();
      await host.locator('.item[data-value="cherry"]').click();
      const requested = multiple ? ['banana', 'cherry'] : ['cherry'];
      await expect(host).toHaveAttribute('data-request', JSON.stringify(requested));
      await expect(trigger.locator('.value-text')).toHaveText('Banana');
      expect(await host.evaluate((element) => (element as LabSelect).value)).toEqual(['banana']);
      await expectNativeSelection(host, ['banana']);

      // An unrelated render must not turn a rejected request into accepted state.
      await host.evaluate((element) => element.setAttribute('label', 'Fruit'));
      await expect(trigger.locator('.value-text')).toHaveText('Banana');
      await expectNativeSelection(host, ['banana']);
      // The hidden native input is also a request path (for example autofill).
      // Rejecting it must restore the native state even without a machine change.
      await host.locator('select').evaluate((select: HTMLSelectElement) => {
        select.value = 'apple';
        select.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await expect(host).toHaveAttribute('data-request', '["apple"]');
      await expectNativeSelection(host, ['banana']);
      await expect(trigger.locator('.value-text')).toHaveText('Banana');
      await host.evaluate((element, values) => {
        (element as LabSelect).value = values;
      }, requested);
      await expect(trigger.locator('.value-text')).toHaveText(
        multiple ? 'Banana, Cherry' : 'Cherry',
      );
      await expectNativeSelection(host, requested);
      await host.evaluate((element) => {
        (element as LabSelect).value = [];
      });
      await expect(trigger.locator('.value-text')).toHaveText('Select…');
      await expectNativeSelection(host, []);
      if (!multiple) await trigger.click();
      await host.locator('.item[data-value="apple"]').click();
      await expect(host).toHaveAttribute('data-request', '["apple"]');
      await expect(trigger.locator('.value-text')).toHaveText('Select…');
      await expectNativeSelection(host, []);
      await host.evaluate((element) => {
        element.addEventListener(
          'value-change',
          (event) => {
            (element as LabSelect).value = (event as CustomEvent<{ value: string[] }>).detail.value;
          },
          { once: true },
        );
      });
      await host.locator('select').evaluate((select: HTMLSelectElement) => {
        select.value = 'cherry';
        select.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await expect(trigger.locator('.value-text')).toHaveText('Cherry');
      await expectNativeSelection(host, ['cherry']);
    });
  }

  test(`native selection, multiple=${multiple}: initial, user and collection changes agree`, async ({
    page,
  }) => {
    await page.evaluate(async (multiple) => {
      await customElements.whenDefined('lab-select');
      const select = document.createElement('lab-select');
      select.dataset.testid = 'native-select';
      select.multiple = multiple;
      select.defaultValue = ['banana'];
      select.items = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
      ];
      document.querySelector('main')?.append(select);
    }, multiple);
    const host = litHost(page, 'native-select');
    const trigger = litTrigger(page, 'native-select');
    await expect(trigger.locator('.value-text')).toHaveText('Banana');
    await expectNativeSelection(host, ['banana']);
    await trigger.click();
    await host.locator('.item[data-value="cherry"]').click();
    const accepted = multiple ? ['banana', 'cherry'] : ['cherry'];
    await expect(trigger.locator('.value-text')).toHaveText(multiple ? 'Banana, Cherry' : 'Cherry');
    await expectNativeSelection(host, accepted);
    expect(await host.evaluate((element) => (element as LabSelect).selectedValues)).toEqual(
      accepted,
    );
    expect(await host.evaluate((element) => (element as LabSelect).value)).toBeNull();

    // Reusing option nodes in a new order must not move their selection to another value.
    await host.evaluate((element) => {
      (element as LabSelect).items = [
        { value: 'cherry', label: 'New Cherry' },
        { value: 'apple', label: 'New Apple' },
        { value: 'banana', label: 'New Banana' },
      ];
    });
    await expectNativeSelection(host, multiple ? ['cherry', 'banana'] : ['cherry']);
    await host.evaluate((element) => {
      (element as LabSelect).items = [{ value: 'apple', label: 'Apple' }];
    });
    await expectNativeSelection(host, []);
    await host.evaluate((element) => {
      (element as LabSelect).items = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
      ];
    });
    await expectNativeSelection(host, accepted);
    await host.locator('select').evaluate((select: HTMLSelectElement) => {
      select.value = 'apple';
      select.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expectNativeSelection(host, ['apple']);
    await expect(trigger.locator('.value-text')).toHaveText('Apple');
    expect(await host.evaluate((element) => (element as LabSelect).selectedValues)).toEqual([
      'apple',
    ]);
  });

  test(`native selection, multiple=${multiple}: starts empty and renders later accepted options`, async ({
    page,
  }) => {
    await page.evaluate(async (multiple) => {
      await customElements.whenDefined('lab-select');
      const select = document.createElement('lab-select');
      select.dataset.testid = 'native-select';
      select.multiple = multiple;
      select.value = [];
      select.items = [
        { value: '', label: 'Empty value' },
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
      ];
      document.querySelector('main')?.append(select);
    }, multiple);
    const host = litHost(page, 'native-select');
    await expect(litTrigger(page, 'native-select').locator('.value-text')).toHaveText('Select…');
    await expectNativeSelection(host, []);
    const accepted = multiple ? ['banana', 'cherry'] : ['cherry'];
    await host.evaluate((element, values) => {
      (element as LabSelect).items = [];
      (element as LabSelect).value = values;
    }, accepted);
    await expect(host.locator('select option')).toHaveCount(0);
    await expectNativeSelection(host, []);
    await host.evaluate((element) => {
      (element as LabSelect).items = [
        { value: '', label: 'Empty value' },
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
      ];
    });
    await expectNativeSelection(host, accepted);
    await host.evaluate((element) => {
      (element as LabSelect).value = [''];
    });
    await expectNativeSelection(host, ['']);
    await expect(host.locator('.value-text')).toHaveText('Empty value');
    await host.evaluate((element) => {
      (element as LabSelect).value = [];
    });
    await expectNativeSelection(host, []);
    await expect(host.locator('.value-text')).toHaveText('Select…');
  });
}

test('native multiple selection preserves every initial value for both selection modes', async ({
  page,
}) => {
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-select');
    for (const property of ['value', 'defaultValue'] as const) {
      const select = document.createElement('lab-select');
      select.dataset.testid = property;
      select.multiple = true;
      select[property] = ['banana', 'cherry'];
      select.items = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
      ];
      document.querySelector('main')?.append(select);
    }
  });
  for (const property of ['value', 'defaultValue']) {
    const host = litHost(page, property);
    await expect(host.locator('.value-text')).toHaveText('Banana, Cherry');
    await expectNativeSelection(host, ['banana', 'cherry']);
  }
});

test('uncontrolled values keep accumulating without becoming controlled after the first choice', async ({
  page,
}) => {
  const host = litHost(page, 'lit-select-multi');
  const trigger = litTrigger(page, 'lit-select-multi');
  await trigger.click();
  await host.locator('.item[data-value="apple"]').click();
  await expect(trigger.locator('.value-text')).toHaveText('Apple');
  await host.locator('.item[data-value="banana"]').click();
  await expect(trigger.locator('.value-text')).toHaveText('Apple, Banana');
  await host.locator('.item[data-value="apple"]').click();
  await expect(trigger.locator('.value-text')).toHaveText('Banana');
  expect(await host.evaluate((element) => (element as LabSelect).selectedValues)).toEqual([
    'banana',
  ]);
  expect(await host.evaluate((element) => (element as LabSelect).value)).toBeNull();
  await host.evaluate((element) => {
    (element as LabSelect).defaultValue = ['cherry'];
    (element as LabSelect).label = 'Selection';
  });
  await expect(trigger.locator('.value-text')).toHaveText('Banana');
});

test('delivered HTML carries the Lit element (React island mounts client-side)', async ({
  request,
}) => {
  const body = await (await request.get('/select.html')).text();
  expect(body).toMatch(/<lab-select/i);
  expect(body).toContain('id="react-root"');
});

test('An empty selection uses the tertiary label color', async ({ page }) => {
  const roleColours = await page.evaluate(() => {
    const probe = document.createElement('span');
    document.body.appendChild(probe);
    const resolve = (role: string): string => {
      probe.style.color = `var(${role})`;
      return getComputedStyle(probe).color;
    };
    const tertiary = resolve('--lab-label-tertiary');
    const primary = resolve('--lab-label-primary');
    probe.remove();
    return { tertiary, primary };
  });
  expect(roleColours.tertiary).not.toBe(roleColours.primary);

  for (const renderer of ['lit', 'react']) {
    const trigger = page.getByTestId(`${renderer}-select-multi`).getByRole('combobox');
    await expect(trigger).toHaveAttribute('data-placeholder-shown', '');
    await expect(trigger.locator('.lab-select-value-text')).toHaveCSS(
      'color',
      roleColours.tertiary,
    );
  }
});

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: navigation announces the highlighted option and skips disabled choices`, async ({
    page,
  }) => {
    const host = page.getByTestId(`${renderer}-select`);
    const trigger = host.getByRole('combobox');
    await trigger.click();
    const list = await selectList(trigger);
    const highlighted = list.getByRole('option').and(list.locator('[data-highlighted]'));
    await expect(list.getByRole('option', { name: 'Durian', exact: true })).toBeDisabled();
    await expect(highlighted).toHaveAccessibleName('Banana');
    for (const [key, name] of [
      ['ArrowDown', 'Cherry'],
      ['ArrowDown', 'Elderberry'],
      ['Home', 'Apple'],
      ['End', 'Elderberry'],
      ['c', 'Cherry'],
    ] as const) {
      await test.step(`${key} highlights ${name}`, async () => {
        await page.keyboard.press(key);
        await expect(highlighted).toHaveAccessibleName(name);
        const id = await highlighted.getAttribute('id');
        if (!id) throw new Error(`The highlighted option ${name} needs an id`);
        await expect(list).toHaveAttribute('aria-activedescendant', id);
      });
    }
    await page.keyboard.press('Enter');
    await expect(list).toBeHidden();
    await expectNativeSelection(host, ['cherry']);
  });

  test(`${renderer}: multiple choices stay selected with the list open`, async ({ page }) => {
    const host = page.getByTestId(`${renderer}-select-multi`);
    const trigger = host.getByRole('combobox');
    await trigger.click();
    const list = await selectList(trigger);
    await expect(list).toHaveAttribute('aria-multiselectable', 'true');
    for (const name of ['Apple', 'Cherry']) {
      await list.getByRole('option', { name, exact: true }).click();
    }
    await expect(list).toBeVisible();
    await expect(list.getByRole('option', { selected: true })).toHaveText([/Apple/, /Cherry/]);
    await expectNativeSelection(host, ['apple', 'cherry']);
  });

  test(`${renderer}: Escape returns focus and an outside click closes the list`, async ({
    page,
  }) => {
    const trigger = page.getByTestId(`${renderer}-select`).getByRole('combobox');
    await trigger.click();
    const list = await selectList(trigger);
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    const reopened = await selectList(trigger);
    await page.getByTestId('select-title').click();
    await expect(reopened).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test(`${renderer}: the list opens next to its control`, async ({ page }) => {
    const trigger = page.getByTestId(`${renderer}-select`).getByRole('combobox');
    await trigger.click();
    const list = await selectList(trigger);
    await expect(list).toBeInViewport();
    const control = await trigger.boundingBox();
    const menu = await list.boundingBox();
    if (!control || !menu) throw new Error('Both the combobox and its list must be visible');

    const gap = menu.y - (control.y + control.height);
    expect(gap, 'The list should open below its control').toBeGreaterThanOrEqual(-2);
    expect(gap, 'The list should remain attached to its control').toBeLessThanOrEqual(24);
    const overlap =
      Math.min(control.x + control.width, menu.x + menu.width) - Math.max(control.x, menu.x);
    expect(overlap, 'The list should overlap its control horizontally').toBeGreaterThan(0);
  });
}

test('Both renderers use the same list background', async ({ page }) => {
  const background = async (renderer: string) => {
    const trigger = page.getByTestId(`${renderer}-select`).getByRole('combobox');
    await trigger.click();
    const list = await selectList(trigger);
    return list.evaluate((element) => getComputedStyle(element).backgroundColor);
  };
  const lit = await background('lit');
  expect(await background('react')).toBe(lit);
});
