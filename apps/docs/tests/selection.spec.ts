import type { LabCheckbox } from '@labpics/ui-core/checkbox';
import type { LabRadioGroup } from '@labpics/ui-core/radio-group';
import type { LabSegmentedControl } from '@labpics/ui-core/segmented-control';
import { type Locator, expect, test } from '@playwright/test';
import components from '../../../packages/tokens/src/components.js';

const values = (form: Locator) =>
  form.evaluate((node) => Array.from(new FormData(node as HTMLFormElement).entries()));
const activate = (input: Locator) => input.locator('..').click();
test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/selection.html');
  await expect(page.getByTestId('react-form')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
});

test('delivery autosave submits the accepted radio selection exactly once', async ({ page }) => {
  const posts: [string | null, string | null][] = [];
  const expected = [
    ['lit', 'c'],
    ['lit', 'c'],
    ['react-required', 'courier'],
    ['react-refusal', 'a'],
  ];
  const expectPosts = (count: number) => expect.poll(() => posts).toEqual(expected.slice(0, count));
  await page.route('**/save-delivery?case=*', async (route) => {
    const incoming = route.request();
    expect(incoming.method()).toBe('POST');
    const data = new URLSearchParams(incoming.postData() ?? '');
    posts.push([
      new URL(incoming.url()).searchParams.get('case'),
      data.get('radio') ?? data.get('delivery'),
    ]);
    await route.fulfill({ status: 204 });
  });
  const enableAutosave = (form: Locator, name: string) =>
    form.evaluate((node, name) => {
      const delivery = node as HTMLFormElement;
      delivery.action = `/save-delivery?case=${name}`;
      delivery.method = 'post';
    }, name);

  const lit = page.getByTestId('lit-form');
  await enableAutosave(lit, 'lit');
  await lit.evaluate((node) => {
    const delivery = node as HTMLFormElement;
    delivery
      .querySelector('lab-radio-group[name="radio"]')
      ?.addEventListener('value-change', () => delivery.requestSubmit());
  });
  const ordinary = lit.getByRole('radio', { name: 'Обычная', exact: true });
  const express = lit.getByRole('radio', { name: 'Срочная', exact: true });
  await ordinary.focus();
  await page.keyboard.press('ArrowRight');
  await expect(express).toBeFocused();
  await expectPosts(1);

  await lit.locator('lab-radio-group[name="radio"]').evaluate(async (node) => {
    const host = node as LabRadioGroup;
    host.value = null;
    await host.updateComplete;
  });
  await activate(express);
  await expectPosts(2);

  const partial = page.getByTestId('react-partial-delivery');
  await enableAutosave(partial, 'react-required');
  await activate(partial.getByRole('radio', { name: 'Курьер', exact: true }));
  await expectPosts(3);

  const controlled = page.getByTestId('react-controlled-radio');
  await enableAutosave(controlled, 'react-refusal');
  const accepted = controlled.getByRole('radio', { name: 'Первый', exact: true });
  const rejected = controlled.getByRole('radio', { name: 'Второй', exact: true });
  await accepted.focus();
  await page.keyboard.press('ArrowRight');
  await expect(rejected).toBeFocused();
  await expect(accepted).toBeChecked();
  await expectPosts(4);
});

test('late delivery options keep the saved default or the earlier choice', async ({ page }) => {
  let showOptions!: () => void;
  const ready = new Promise<void>((resolve) => {
    showOptions = resolve;
  });
  await page.route('**/available-delivery', async (route) => {
    await ready;
    await route.fulfill({
      json: [
        { value: 'north', label: 'Север' },
        { value: 'west', label: 'Запад' },
      ],
    });
  });
  const posts: [string | null, string | null, string | null][] = [];
  await page.route('**/save-deferred-delivery?case=*', async (route) => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    const data = new URLSearchParams(request.postData() ?? '');
    posts.push([
      new URL(request.url()).searchParams.get('case'),
      data.get('delivery'),
      data.get('note'),
    ]);
    await route.fulfill({ status: 204 });
  });
  await page.goto('/_fixtures/selection.html?deferred-delivery');
  const field = (renderer: string, example: string) =>
    page.getByTestId(`${renderer}-deferred-${example}`);
  const notes = field('react', 'saved').getByRole('textbox', { name: 'Примечание' });
  try {
    for (const renderer of ['lit', 'react']) {
      const option = field(renderer, 'chosen').getByRole('radio', { name: 'Запад' });
      await option.press('Space');
      await expect(option).toBeChecked();
    }
    await notes.fill('Оставьте у двери');
    await expect(notes).toBeFocused();
  } finally {
    showOptions();
  }
  await expect(field('react', 'saved').getByRole('radio', { name: 'Север' })).toBeChecked();
  await expect(notes).toBeFocused();
  expect(posts).toEqual([]);
  for (const renderer of ['lit', 'react']) {
    for (const [example, label] of [
      ['saved', 'Север'],
      ['chosen', 'Запад'],
    ] as const) {
      const form = field(renderer, example);
      await expect(form.getByRole('radio', { name: label })).toBeChecked();
      await form.getByRole('button', { name: 'Сохранить доставку' }).click();
    }
  }
  await expect
    .poll(() => posts)
    .toEqual([
      ['lit-saved', 'north', ''],
      ['lit-chosen', 'west', ''],
      ['react-saved', 'north', 'Оставьте у двери'],
      ['react-chosen', 'west', ''],
    ]);
});

test('report autosave uses the accepted available interval', async ({ page }) => {
  await page.goto('/_fixtures/selection.html?report');
  const posts: [string | null, string | null][] = [];
  const expected: typeof posts = [
    ['lit', 'week'],
    ['react-local', 'week'],
    ['react-managed', 'week'],
    ['react-managed', 'month'],
  ];
  const expectPosts = (count: number) => expect.poll(() => posts).toEqual(expected.slice(0, count));
  await page.route('**/save-report?case=*', async (route) => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    posts.push([
      new URL(request.url()).searchParams.get('case'),
      new URLSearchParams(request.postData() ?? '').get('interval'),
    ]);
    await route.fulfill({ status: 204 });
  });
  const enableAutosave = (form: Locator, name: string) =>
    form.evaluate((node: HTMLFormElement, name) => {
      node.action = `/save-report?case=${name}`;
      node.method = 'post';
    }, name);

  await page.evaluate(async () => {
    await customElements.whenDefined('lab-segmented-control');
    const form = document.createElement('form');
    form.dataset.testid = 'report-lit';
    const period = document.createElement('lab-segmented-control') as LabSegmentedControl;
    period.name = 'interval';
    period.label = 'Период отчёта';
    period.required = true;
    period.defaultValue = 'day';
    period.items = [
      { value: 'day', label: 'День' },
      { value: 'week', label: 'Неделя' },
    ];
    form.append(period);
    document.querySelector('#lit')?.append(form);
    await period.updateComplete;
    period.items = [
      { value: 'day', label: 'День', disabled: true },
      { value: 'week', label: 'Неделя' },
    ];
    await period.updateComplete;
    period.addEventListener('value-change', () => form.requestSubmit());
  });
  const lit = page.getByTestId('report-lit');
  await enableAutosave(lit, 'lit');
  await lit.getByRole('radio', { name: 'Неделя', exact: true }).press('Space');
  await expectPosts(1);

  const local = page.getByTestId('report-local');
  await enableAutosave(local, 'react-local');
  await local.getByRole('button', { name: 'Обновить доступность' }).click();
  await expect(local.getByRole('radio', { name: 'День', exact: true })).toBeDisabled();
  await local.getByRole('radio', { name: 'Неделя', exact: true }).press('Space');
  await expectPosts(2);
  // If the app resets before saving, the now-unavailable default must not
  // satisfy the browser's required radio group.
  await local.evaluate((form) => {
    form.setAttribute('data-reset-selection', '');
    form.addEventListener('submit', () => {
      form.setAttribute('data-submitted-after-reset', '');
    });
  });
  await local.getByRole('radio', { name: 'Месяц', exact: true }).press('Space');
  await expect(local.getByRole('radio', { name: 'День', exact: true })).toBeChecked();
  await expect(local).not.toHaveAttribute('data-submitted-after-reset', '');
  await expectPosts(2);

  const managed = page.getByTestId('report-managed');
  await enableAutosave(managed, 'react-managed');
  const month = managed.getByRole('radio', { name: 'Месяц', exact: true });
  await month.press('Space');
  await expect(managed.getByRole('radio', { name: 'Неделя', exact: true })).toBeChecked();
  await expectPosts(3);
  await managed.getByRole('button', { name: 'Разрешить изменение' }).click();
  await month.press('Space');
  await expect(month).toBeChecked();
  await expectPosts(4);
});

test('terms autosave sends only the accepted checkbox and delivery choices', async ({ page }) => {
  const posts: [string | null, string | null, string[]][] = [];
  await page.route('**/save-terms?case=*', async (route) => {
    const incoming = route.request();
    expect(incoming.method()).toBe('POST');
    const data = new URLSearchParams(incoming.postData() ?? '');
    posts.push([
      new URL(incoming.url()).searchParams.get('case'),
      data.get('check'),
      data.getAll('delivery'),
    ]);
    await route.fulfill({ status: 204 });
  });
  const enableAutosave = (form: Locator, name: string) =>
    form.evaluate((node, name) => {
      const terms = node as HTMLFormElement;
      terms.action = `/save-terms?case=${name}`;
      terms.method = 'post';
      terms.dataset.submits = '0';
      terms.addEventListener('submit', () => {
        terms.dataset.submits = String(Number(terms.dataset.submits) + 1);
      });
    }, name);
  const expected: typeof posts = [
    ['lit', 'yes', []],
    ['react', 'yes', []],
    ['managed', 'yes', ['regular']],
    ['managed', 'yes', ['regular']],
    ['updated', 'yes-current', []],
  ];
  const expectPosts = (count: number) => expect.poll(() => posts).toEqual(expected.slice(0, count));
  const lit = page.getByTestId('lit-form');
  await lit.evaluate((node) => {
    const terms = node as HTMLFormElement;
    terms.dataset.autosave = 'true';
    terms.querySelector('lab-checkbox[name="check"]')?.addEventListener('checked-change', () => {
      if (terms.dataset.autosave) terms.requestSubmit();
    });
  });

  for (const [renderer, count] of [
    ['lit', 1],
    ['react', 2],
  ] as const) {
    const form = page.getByTestId(`${renderer}-form`);
    await enableAutosave(form, renderer);
    const field = form.getByRole('checkbox', { name: 'Условия', exact: true });
    await field.press('Space');
    await expect(field).not.toBeChecked();
    await expect(form).toHaveAttribute('data-submits', '0');
    await field.press('Space');
    await expect(field).toBeChecked();
    await expectPosts(count);
  }

  const managed = page.getByTestId('react-managed-terms');
  await enableAutosave(managed, 'managed');
  const terms = managed.getByRole('checkbox', { name: 'Принять условия' });
  await terms.press('Space');
  await expect(terms).not.toBeChecked();
  await expect(managed).toHaveAttribute('data-submits', '0');
  await managed.getByRole('button', { name: 'Разрешить изменение' }).click();
  await terms.press('Space');
  await expect(terms).toBeChecked();
  await expectPosts(3);

  const weekend = managed.getByRole('checkbox', { name: 'В выходные' });
  await weekend.press('Space');
  await expect(weekend).not.toBeChecked();
  await expect(managed).toHaveAttribute('data-proposal', 'regular,weekend');
  await expectPosts(4);
  await expect(managed).toHaveAttribute('data-submits', '2');

  const litTerms = lit.getByRole('checkbox', { name: 'Условия', exact: true });
  await litTerms.press('Space');
  await lit.getByRole('button', { name: 'Сбросить' }).click();
  await expect(litTerms).toBeChecked();
  await expect(lit).toHaveAttribute('data-submits', '1');

  await litTerms.press('Space');
  await lit.evaluate((node) => {
    const form = node as HTMLFormElement;
    const field = form.querySelector<LabCheckbox>('lab-checkbox[name="check"]');
    if (!field) throw new Error('Missing checkbox');
    form.action = '/save-terms?case=updated';
    delete form.dataset.autosave;
    field.addEventListener('checked-change', () => {
      field.value = 'yes-current';
    });
    field.click();
    form.requestSubmit();
  });
  await expect(litTerms).toBeChecked();
  await expectPosts(5);
  await expect(lit).toHaveAttribute('data-submits', '2');
});

test('required Choicebox autosave follows the actual choice and native reset', async ({ page }) => {
  const posts: [string | null, string[]][] = [];
  await page.route('**/save-extras?renderer=*', async (route) => {
    const incoming = route.request();
    expect(incoming.method()).toBe('POST');
    const data = new URLSearchParams(incoming.postData() ?? '');
    posts.push([new URL(incoming.url()).searchParams.get('renderer'), data.getAll('multi')]);
    await route.fulfill({ status: 204 });
  });
  const expected: typeof posts = [];
  const expectPosts = () => expect.poll(() => posts).toEqual(expected);
  for (const renderer of ['lit', 'react']) {
    const form = page.getByTestId(`${renderer}-form`);
    await form.evaluate((node, renderer) => {
      const extras = node as HTMLFormElement;
      extras.action = `/save-extras?renderer=${renderer}`;
      extras.method = 'post';
      extras.dataset.extraSaves = '0';
      extras.addEventListener('submit', () => {
        extras.dataset.extraSaves = String(Number(extras.dataset.extraSaves) + 1);
      });
      extras.querySelector('lab-choicebox[name="multi"]')?.addEventListener('value-change', () => {
        if (extras.hasAttribute('data-reset-selection')) extras.reset();
        extras.requestSubmit();
      });
    }, renderer);
    const history = form.getByRole('checkbox', { name: 'История', exact: true });
    const archive = form.getByRole('checkbox', { name: 'Архив', exact: true });

    await history.press('Space');
    await expect(history).not.toBeChecked();
    await expect(form).toHaveAttribute('data-extra-saves', '0');
    await archive.press('Space');
    await expect(archive).toBeChecked();
    expected.push([renderer, ['b']]);
    await expectPosts();

    await form.evaluate((node) => node.setAttribute('data-reset-selection', ''));
    await archive.press('Space');
    await expect(history).toBeChecked();
    await expect(archive).not.toBeChecked();
    expected.push([renderer, ['a']]);
    await expectPosts();

    await form.evaluate((node) =>
      node.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
    );
    await history.press('Space');
    await expect(history).not.toBeChecked();
    await expect(form).toHaveAttribute('data-extra-saves', '2');
    await expectPosts();
  }
});

for (const [legacy, timing, title] of [
  [false, '', 'Refreshing the contact options keeps the chosen channels unless the form is reset'],
  [true, '', 'Choicebox can reset during loading with an older form element'],
  [false, 'on-reset', 'Returning choices use the native reset defaults'],
  [true, 'on-reset', 'Returning choices use the reset defaults with an older form element'],
  [false, 'after-reset', 'Immediate save uses the reset defaults after contacts return'],
  [true, 'after-reset', 'Immediate save uses the legacy reset defaults after contacts return'],
] as const) {
  test(title, async ({ page }) => {
    if (legacy)
      await page.addInitScript(() => {
        // The earlier form-associated element had validity, but no selection reset hook.
        customElements.define(
          'lab-choicebox-fields',
          class extends HTMLElement {
            static formAssociated = true;
            constructor() {
              super();
              this.attachInternals();
            }
            refreshValidity(): void {}
          },
        );
      });
    let responseReady: Promise<void>;
    await page.route('**/available-contacts?renderer=*', async (route) => {
      await responseReady;
      await route.fulfill({
        json: [
          { value: 'sms', label: 'SMS' },
          { value: 'email', label: 'Email' },
          { value: 'phone', label: 'Звонок' },
        ],
      });
    });
    const posts: [string | null, string[], string | null][] = [];
    await page.route('**/save-contacts?renderer=*', async (route) => {
      const request = route.request();
      expect(request.method()).toBe('POST');
      const data = new URLSearchParams(request.postData() ?? '');
      posts.push([
        new URL(request.url()).searchParams.get('renderer'),
        data.getAll('contact'),
        data.get('note'),
      ]);
      await route.fulfill({ status: 204 });
    });
    await page.goto(`/_fixtures/selection.html?refresh-contacts=${timing}`);

    const expected: typeof posts = [];
    for (const renderer of legacy || timing ? ['react'] : ['react', 'lit']) {
      const form = page.getByTestId(`${renderer}-contact-preferences`);
      const email = form.getByRole('checkbox', { name: 'Email', exact: true });
      const sms = form.getByRole('checkbox', { name: 'SMS', exact: true });
      await sms.press('Space');
      await email.press('Space');
      await expect.poll(() => values(form)).toContainEqual(['contact', 'sms']);

      for (const reset of timing ? [true] : [false, true]) {
        let deliver!: () => void;
        responseReady = new Promise<void>((resolve) => {
          deliver = resolve;
        });
        const notes = form.getByRole('textbox', { name: 'Примечание' });
        const existingNote = await notes.inputValue();
        try {
          await form.getByRole('button', { name: 'Обновить каналы' }).click();
          await expect(form.getByRole('checkbox')).toHaveCount(0);
          await expect.poll(() => values(form)).toEqual([['note', existingNote]]);
          if (timing) {
            deliver();
            await expect(form).toHaveAttribute('data-options-ready', '');
          }
          if (timing === 'after-reset') {
            await notes.fill('После обеда');
            await form.getByRole('button', { name: 'Сбросить и сохранить' }).click();
            await expect(email).toBeChecked();
            await expect(sms).not.toBeChecked();
            expected.push([renderer, ['email'], '']);
            await expect.poll(() => posts).toEqual(expected);

            await notes.fill('После обновления');
            await form.getByRole('button', { name: 'Сохранить каналы' }).click();
            expected.push([renderer, ['email'], 'После обновления']);
            await expect.poll(() => posts).toEqual(expected);

            await form.getByRole('button', { name: 'Сбросить каналы' }).click();
            await expect(form.getByRole('checkbox', { name: 'Звонок' })).toBeChecked();
            await form.getByRole('button', { name: 'Сохранить каналы' }).click();
            expected.push([renderer, ['phone'], '']);
            await expect.poll(() => posts).toEqual(expected);
            continue;
          }
          if (reset) await form.getByRole('button', { name: 'Сбросить каналы' }).click();
          await notes.fill('После обеда');
          expect(posts).toEqual(expected);
        } finally {
          deliver();
        }
        await expect(form.getByRole('checkbox', { name: 'Звонок' })).toBeVisible();
        if (reset) {
          await expect(email).toBeChecked();
          await expect(sms).not.toBeChecked();
        } else {
          await expect(sms).toBeChecked();
          await expect(email).not.toBeChecked();
        }
        await expect(notes).toBeFocused();
        await form.getByRole('button', { name: 'Сохранить каналы' }).click();
        expected.push([renderer, [reset ? 'email' : 'sms'], 'После обеда']);
        await expect.poll(() => posts).toEqual(expected);
      }
    }
  });
}

for (const renderer of ['lit', 'react'])
  for (const scale of [1, 2]) {
    test(`${renderer}: authored description preserves whole-string metrics at ${scale * 100}%`, async ({
      page,
    }, testInfo) => {
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = `${16 * scale}px`;
      }, scale);
      const rich = page.getByTestId(`${renderer}-rich`);
      const description = rich.locator('.lab-selection-description');
      await expect(description).toBeVisible();
      const result = await description.evaluate((element, scale) => {
        const text =
          'Shared access to original materials and project history for every member of the workspace. '.repeat(
            3,
          );
        const computed = getComputedStyle(element);
        const actual = document.createElement('span');
        actual.textContent = text;
        actual.style.cssText =
          'position:absolute;display:inline-block;white-space:pre;inline-size:max-content;';
        for (const property of [
          'font-family',
          'font-size',
          'font-weight',
          'font-feature-settings',
          'letter-spacing',
          'line-height',
        ])
          actual.style.setProperty(property, computed.getPropertyValue(property));
        const reference = actual.cloneNode(true) as HTMLSpanElement;
        // Independent source Text/M-Common, not values read from implementation tokens.
        Object.assign(reference.style, {
          fontFamily: 'Geist',
          fontSize: `${16 * scale}px`,
          fontWeight: '400',
          letterSpacing: `${-0.25 * scale}px`,
          lineHeight: `${24 * scale}px`,
        });
        const former = reference.cloneNode(true) as HTMLSpanElement;
        former.style.letterSpacing = `${-0.1328 * scale}px`;
        document.body.append(actual, reference, former);
        const result = {
          actual: actual.getBoundingClientRect().width,
          reference: reference.getBoundingClientRect().width,
          former: former.getBoundingClientRect().width,
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          lineHeight: computed.lineHeight,
          letterSpacing: computed.letterSpacing,
          family: computed.fontFamily,
        };
        actual.remove();
        reference.remove();
        former.remove();
        return result;
      }, scale);
      expect(result.fontSize).toBe(`${16 * scale}px`);
      expect(result.fontWeight).toBe('400');
      expect(result.lineHeight).toBe(`${24 * scale}px`);
      expect(result.letterSpacing).toBe(`${-0.25 * scale}px`);
      expect(result.family).toContain('Geist');
      expect(Math.abs(result.actual - result.reference)).toBeLessThan(0.05);
      expect(Math.abs(result.former - result.reference)).toBeGreaterThan(30 * scale);
      await testInfo.attach('whole-string-metrics', {
        body: JSON.stringify(result, null, 2),
        contentType: 'application/json',
      });
      await testInfo.attach('choicebox', {
        body: await rich.screenshot(),
        contentType: 'image/png',
      });
    });
  }

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: choicebox label follows its complete resolved text profile`, async ({
    page,
  }) => {
    const label = page
      .getByTestId(`${renderer}-form`)
      .locator('[data-variant="card"] .lab-selection-label')
      .first();
    await expect(label).toBeVisible();
    const actual = await label.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing === 'normal' ? '0px' : style.letterSpacing,
      };
    });
    const expected = components.selection.choicebox;
    expect(actual).toEqual({
      fontSize: `${expected.fontSize}px`,
      lineHeight: `${expected.lineHeight}px`,
      fontWeight: `${expected.fontWeight}`,
      letterSpacing: `${expected.letterSpacing}px`,
    });
  });

  test(`${renderer}: native form values, mixed, required, reset and fieldset`, async ({ page }) => {
    const form = page.getByTestId(`${renderer}-form`);
    const check = form.getByRole('checkbox', { name: 'Условия', exact: true });
    await expect
      .poll(() => values(form))
      .toEqual([
        ['check', 'yes'],
        ['radio', 'a'],
        ['single', 'a'],
        ['multi', 'a'],
      ]);
    await expect(form.getByRole('checkbox', { name: 'Часть', exact: true })).toHaveJSProperty(
      'indeterminate',
      true,
    );
    await activate(check);
    expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
    await activate(form.getByRole('radio', { name: 'Срочная', exact: true }));
    await activate(form.getByRole('radio', { name: 'Командный', exact: true }));
    await activate(form.getByRole('checkbox', { name: 'Архив', exact: true }));
    await expect
      .poll(() => values(form))
      .toEqual([
        ['radio', 'c'],
        ['single', 'b'],
        ['multi', 'a'],
        ['multi', 'b'],
      ]);
    await form.getByRole('button', { name: 'Сбросить' }).click();
    await expect
      .poll(() => values(form))
      .toEqual([
        ['check', 'yes'],
        ['radio', 'a'],
        ['single', 'a'],
        ['multi', 'a'],
      ]);
    await expect(form.getByRole('checkbox', { name: 'Часть', exact: true })).toHaveJSProperty(
      'indeterminate',
      true,
    );
    expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(true);
  });
  test(`${renderer}: cancelled reset and controlled rejection preserve values`, async ({
    page,
  }) => {
    const form = page.getByTestId(`${renderer}-form`);
    await activate(form.getByRole('checkbox', { name: 'Условия', exact: true }));
    await form.evaluate((node) =>
      node.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
    );
    await form.getByRole('button', { name: 'Сбросить' }).click();
    await expect(form.getByRole('checkbox', { name: 'Условия', exact: true })).not.toBeChecked();
    const controlled = page.getByTestId(`${renderer}-controlled`).getByRole('checkbox');
    await activate(controlled);
    await expect(controlled).toBeChecked();
    const radio = page.getByTestId(`${renderer}-controlled-radio`);
    await activate(radio.getByRole('radio', { name: 'Второй' }));
    await expect(radio.getByRole('radio', { name: 'Первый' })).toBeChecked();
    await expect(radio.getByRole('radio', { name: 'Второй' })).not.toBeChecked();
  });
  test(`${renderer}: arrows Home End skip disabled and preserve one radio tab stop`, async ({
    page,
  }) => {
    const form = page.getByTestId(`${renderer}-form`);
    const first = form.getByRole('radio', { name: 'Обычная', exact: true });
    const last = form.getByRole('radio', { name: 'Срочная', exact: true });
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(last).toBeFocused();
    await expect(last).toBeChecked();
    await page.keyboard.press('Home');
    await expect(first).toBeFocused();
    await expect(first).toBeChecked();
    await page.keyboard.press('End');
    await expect(last).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(form.getByRole('radio', { name: 'Личный', exact: true })).toBeFocused();

    if (renderer === 'react') {
      const later = form.getByRole('radio', { name: 'Позже', exact: true });
      await expect(later).toBeDisabled();
      await form.locator('fieldset[disabled]').evaluate((fieldset) => {
        (fieldset as HTMLFieldSetElement).disabled = false;
      });
      await form.getByRole('checkbox', { name: 'Недоступно', exact: true }).focus();
      await page.keyboard.press('Tab');
      await expect(later).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(form.getByRole('radio', { name: 'Сегодня', exact: true })).toBeChecked();
      await expect
        .poll(async () => (await values(form)).find(([name]) => name === 'delivery-option'))
        .toEqual(['delivery-option', 'today']);

      const partial = page.getByTestId('react-partial-delivery');
      await partial.evaluate((node) => {
        const delivery = node as HTMLFormElement;
        const outcomes: Array<string | null> = [];
        const record = (outcome: string | null) => {
          outcomes.push(outcome);
          delivery.dataset.outcome = JSON.stringify(outcomes);
        };
        delivery.addEventListener('invalid', () => record('invalid'), true);
        delivery.addEventListener('submit', (event) => {
          record(new FormData(delivery, event.submitter).get('delivery')?.toString() ?? null);
        });
      });
      const apply = partial.getByRole('button', {
        name: 'Применить способ получения',
        exact: true,
      });
      await apply.click();
      await expect(partial).toHaveAttribute('data-outcome', JSON.stringify(['invalid']));
      await activate(partial.getByRole('radio', { name: 'Курьер', exact: true }));
      await apply.click();
      await expect(partial).toHaveAttribute('data-outcome', JSON.stringify(['invalid', 'courier']));
    }
  });
  test(`${renderer}: rich content, 200% text and RTL stay inside a narrow container`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 1200 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '32px';
      document.documentElement.dir = 'rtl';
    });
    const rich = page.getByTestId(`${renderer}-rich`);
    await expect(
      rich.getByRole('radio', { name: 'Совместная обработка изображений' }),
    ).toBeChecked();
    expect(await rich.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    const label = rich.locator('.lab-selection-label');
    expect((await label.boundingBox())?.width).toBeGreaterThan(200);
    const words = await rich
      .getByText('Совместная обработка изображений', { exact: true })
      .evaluate(
        (node, available) => {
          const text = node.firstChild;
          if (!text || text.nodeType !== Node.TEXT_NODE) throw new Error('Expected title text');
          const style = getComputedStyle(node);
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Expected text measurement context');
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          return Array.from((text.textContent ?? '').matchAll(/\S+/g), (word) => {
            const range = document.createRange();
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            return {
              fits: context.measureText(word[0]).width <= available + 1,
              fragments: range.getClientRects().length,
            };
          });
        },
        (await label.boundingBox())?.width ?? 0,
      );
    expect(words.filter((word) => word.fits).every((word) => word.fragments === 1)).toBe(true);
    expect(words.some((word) => word.fits)).toBe(true);
    const long = page.getByTestId(`${renderer}-long`);
    expect(await long.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    const action = rich.getByRole('radio');
    await action.focus();
    await expect(action).toBeFocused();
    await page.screenshot({
      path: test.info().outputPath(`${renderer}-rtl-200.png`),
      fullPage: true,
    });
  });
}

test('Lit single Choicebox submits only its visible first value and supports rich slots without text fallbacks', async ({
  page,
}) => {
  await page.evaluate(() => {
    const box = document.querySelector('lab-choicebox[name="single"]');
    if (!box) throw new Error('Missing choicebox');
    (box as HTMLElement & { value: string[] }).value = ['b', 'a'];
    box.insertAdjacentHTML(
      'beforeend',
      '<span slot="description-b">Подробности командного плана</span>',
    );
  });
  const form = page.getByTestId('lit-form');
  await expect(form.getByRole('radio', { name: 'Командный', exact: true })).toBeChecked();
  await expect
    .poll(async () => (await values(form)).filter(([name]) => name === 'single'))
    .toEqual([['single', 'b']]);
  await expect(form.getByText('Подробности командного плана')).toBeVisible();
});

test('authored sizes, glyph shapes and neutral contrast survive themes', async ({ page }) => {
  for (const [size, expected] of [
    ['tiny', 16],
    ['s', 12],
    ['m', 16],
    ['l', 20],
  ] as const) {
    const control = page.locator(
      `[data-specimen="checkbox-accent-${size}"] .lab-selection-control`,
    );
    expect((await control.boundingBox())?.width).toBe(expected);
  }
  const selected = page.locator('[data-specimen="radio-group-accent-s"] .lab-selection-control');
  expect(await selected.evaluate((node) => getComputedStyle(node).borderTopWidth)).toBe('3px');
  expect(await selected.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
    'rgba(0, 0, 0, 0)',
  );
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (theme) => document.documentElement.setAttribute('data-theme', theme),
      theme,
    );
    const check = page.locator('[data-specimen="checkbox-neutral-m"] .lab-selection-control');
    const colors = await check.evaluate((node) => ({
      fill: getComputedStyle(node).backgroundColor,
      mark: getComputedStyle(node.querySelector('.lab-selection-mark') as Element).backgroundColor,
    }));
    expect(colors.mark).not.toBe(colors.fill);
    await page
      .locator('#matrix')
      .screenshot({ path: test.info().outputPath(`selection-${theme}-100.png`) });
  }
});

test('SSR delivers checked controls and React hydration retains its server value', async ({
  page,
  request,
}) => {
  const output = await (await request.get('/_fixtures/selection.html')).text();
  expect(output).toContain('shadowrootmode="open"');
  expect(output).toContain('data-variant="card"');
  expect(output).toContain('aria-checked="mixed"');
  await expect(page.locator('#react-hydrate').getByRole('checkbox')).toBeChecked();
  await activate(page.locator('#react-hydrate').getByRole('checkbox'));
  await expect(page.locator('#react-hydrate').getByRole('checkbox')).not.toBeChecked();
});

test('Lit mixed overrides checked for native required validity and submission', async ({
  page,
}) => {
  await page.evaluate(async () => {
    const box = document.querySelector('lab-checkbox[name="check"]') as HTMLElement & {
      checked: boolean;
      indeterminate: boolean;
      controlled: boolean;
      updateComplete: Promise<unknown>;
    };
    box.controlled = true;
    box.checked = true;
    box.indeterminate = true;
    await box.updateComplete;
  });
  const form = page.getByTestId('lit-form');
  const input = form.getByRole('checkbox', { name: 'Условия', exact: true });
  await expect(input).toHaveJSProperty('indeterminate', true);
  await expect(input).toHaveJSProperty('checked', false);
  expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
  expect((await values(form)).some(([name]) => name === 'check')).toBe(false);
});

test('property-based SSR keeps Choicebox items, value and rich content after hydration', async ({
  page,
}) => {
  const form = page.getByTestId('adapter-ssr');
  await expect(form.getByRole('radio', { name: 'Выбор сервера' })).toBeChecked();
  expect(await values(form)).toEqual([['adapter', 'b']]);
  await activate(form.getByRole('radio', { name: 'Первый' }));
  expect(await values(form)).toEqual([['adapter', 'a']]);
  await form.getByRole('button', { name: 'Сбросить' }).click();
  await expect(form.getByRole('radio', { name: 'Выбор сервера' })).toBeChecked();
});

test('first paint exposes authored controls with JavaScript disabled', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/_fixtures/selection.html');
    const lit = page.getByTestId('lit-form');
    await expect(lit.getByRole('checkbox', { name: 'Условия', exact: true })).toBeChecked();
    await expect(lit.getByRole('radio', { name: 'Личный', exact: true })).toBeChecked();
    expect(
      (await lit.locator('lab-checkbox').first().locator('.lab-selection-control').boundingBox())
        ?.width,
    ).toBe(16);
    await expect(page.locator('#react-hydrate').getByRole('checkbox')).toBeChecked();
  } finally {
    await context.close();
  }
});
