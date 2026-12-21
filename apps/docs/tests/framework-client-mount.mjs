import assert from 'node:assert/strict';
import { join } from 'node:path';
import { expect } from '@playwright/test';

export async function checkClientMount(browser, framework, browserName, origin, output) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  try {
    // Observe the real connection boundary; a delayed prop repair cannot pass by
    // merely making the host properties look correct after the machine started.
    await page.addInitScript(() => {
      window.clientConnections = [];
      const define = customElements.define.bind(customElements);
      customElements.define = (name, elementClass, options) => {
        if (name === 'lab-select') {
          const connected = elementClass.prototype.connectedCallback;
          elementClass.prototype.connectedCallback = function () {
            window.clientConnections.push({
              id: this.id,
              label: this.label,
              multiple: this.multiple,
              items: this.items.map((item) => item.value),
              defaultValue: [...this.defaultValue],
              value: this.value === null ? null : [...this.value],
            });
            return connected.call(this);
          };
        }
        return define(name, elementClass, options);
      };
    });
    await page.goto(`${origin}/${framework}/mount.html`);
    await page.waitForFunction(() => window.clientReady);
    const connections = await page.evaluate(() => window.clientConnections);
    assert.deepEqual(
      connections.map((entry) => entry.id),
      ['uncontrolled', 'controlled', 'released'],
    );
    for (const entry of connections) {
      assert.deepEqual(entry.items, ['a', 'b', 'c'], `${framework}: items before connection`);
      assert.deepEqual(entry.defaultValue, ['b'], `${framework}: default before connection`);
      assert.equal(entry.multiple, true, `${framework}: multiple before connection`);
    }
    assert.equal(connections[0].label, 'Uncontrolled');
    assert.equal(connections[0].value, null);
    assert.deepEqual(connections[1].value, ['a']);
    assert.equal(connections[2].value, null);
    const state = (id) =>
      page.locator(`#${id}`).evaluate((node) => ({
        selected: [...node.selectedValues],
        text:
          node.multiple && node.selectedValues.length
            ? [...node.shadowRoot.querySelectorAll('.lab-chip-label')]
                .map((chip) => chip.textContent.trim())
                .join(', ')
            : node.shadowRoot.querySelector('.value-text').textContent.trim(),
      }));
    assert.deepEqual(await state('uncontrolled'), { selected: ['b'], text: 'B' });
    assert.deepEqual(await state('controlled'), { selected: ['a'], text: 'A' });
    assert.deepEqual(await state('released'), { selected: ['b'], text: 'B' });
    await page.locator('#uncontrolled').getByRole('combobox').click();
    await page.locator('#uncontrolled').getByRole('option', { name: 'C', exact: true }).click();
    await page.waitForFunction(
      () => document.querySelector('#client-events').textContent === 'b,c',
    );
    assert.deepEqual(await state('uncontrolled'), { selected: ['b', 'c'], text: 'B, C' });
    const nestedValue = await page.locator('#uncontrolled').evaluate(async (owner) => {
      const child = document.createElement('span');
      // Across a shadow root, event.target can be the wrapper even though
      // the event originates at a different control.
      owner.shadowRoot.append(child);
      const event = new CustomEvent('value-change', {
        detail: { value: ['a'] },
        bubbles: true,
        composed: true,
      });
      let delegated = false;
      const observe = (received) => {
        delegated ||= received === event;
      };
      document.addEventListener('value-change', observe);
      try {
        child.dispatchEvent(event);
        await new Promise(requestAnimationFrame);
        return { delegated, callback: document.querySelector('#client-events').textContent };
      } finally {
        document.removeEventListener('value-change', observe);
        child.remove();
      }
    });
    assert.deepEqual(nestedValue, { delegated: true, callback: 'b,c' });

    await page.locator('#uncontrolled').getByRole('combobox').click();
    await page.locator('#rename-choice').click();
    await page.waitForFunction(() =>
      document
        .querySelector('#uncontrolled')
        .shadowRoot.querySelector('.lab-select-chips')
        .textContent.includes('Renamed C'),
    );
    assert.deepEqual(await state('uncontrolled'), { selected: ['b', 'c'], text: 'B, Renamed C' });
    await page.locator('#select-c').click();
    await page.waitForFunction(
      () => document.querySelector('#controlled').selectedValues.join(',') === 'c',
    );
    assert.deepEqual(await state('controlled'), { selected: ['c'], text: 'Renamed C' });
    await page.locator('#withdraw-controlled').click();
    await page.waitForFunction(
      () => document.querySelector('#client-control').textContent === 'omitted',
    );
    assert.deepEqual(await page.locator('#controlled').evaluate((node) => node.value), ['c']);
    // Omission stops adapter writes, not the component's explicitly chosen mode.
    // An independent property update must survive another framework render.
    await page.locator('#controlled').evaluate(async (node) => {
      node.value = ['a'];
      await node.updateComplete;
    });
    await page.locator('#change-default').click();
    await page.waitForFunction(
      () => document.querySelector('#uncontrolled').defaultValue.join(',') === 'a',
    );
    assert.deepEqual(await state('controlled'), { selected: ['a'], text: 'A' });
    assert.deepEqual(await state('uncontrolled'), { selected: ['b', 'c'], text: 'B, Renamed C' });
    await page.locator('#clear-controlled').click();
    await page.waitForFunction(
      () => document.querySelector('#controlled').selectedValues.length === 0,
    );
    assert.deepEqual(await state('controlled'), { selected: [], text: 'Choose' });
    if (framework === 'svelte') {
      const measure = (id) =>
        page.locator(`#${id}`).evaluate((node) => {
          const box = node.shadowRoot.querySelector('[data-lab-badge]').getBoundingClientRect();
          const icon = node.querySelector('svg');
          const size = icon?.getBoundingClientRect();
          return {
            badge: [box.width, box.height],
            icon: size ? [size.width, size.height] : null,
            source: icon ? [icon.getAttribute('width'), icon.getAttribute('height')] : null,
          };
        });
      const toggle = page.getByRole('button', { name: 'Toggle status icon' });
      for (const root of [16, 20]) {
        await page.locator('html').evaluate((node, size) => {
          node.style.fontSize = `${size}px`;
        }, root);
        const native = await measure('direct-badge');
        assert.deepEqual(native.icon, [root * 0.75, root * 0.75]);
        assert.deepEqual(native.source, ['24', '24']);
        await expect.poll(() => measure('svelte-badge')).toEqual(native);
        await toggle.click();
        await expect.poll(() => measure('svelte-badge')).toEqual(await measure('plain-badge'));
        await toggle.click();
        await expect.poll(() => measure('svelte-badge')).toEqual(native);
      }
      await page.locator('html').evaluate((node) => node.style.removeProperty('font-size'));
    }
    if (framework === 'solid') {
      const notes = 'Keep the typed notes when the toolbar changes forms.';
      const submitted = () =>
        page
          .locator('#notes-submission')
          .evaluate((node) => JSON.parse(node.textContent || 'null'));
      await page.getByRole('textbox', { name: 'Project notes' }).fill(notes);
      const save = page.getByRole('button', { name: 'Save notes' });
      await save.click();
      await expect.poll(submitted).toEqual({ workspace: 'profile', notes, action: 'save' });

      await page.getByRole('button', { name: 'Switch to proposal' }).click();
      await save.click();
      await expect.poll(submitted).toEqual({ workspace: 'proposal', notes, action: 'save' });
      assert.deepEqual(
        await page.locator('#profile').evaluate((form) => Object.fromEntries(new FormData(form))),
        { workspace: 'profile' },
      );
    }
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: join(output, `${framework}-${browserName}-mount.png`),
      fullPage: true,
    });
    return {
      framework,
      browser: browserName,
      connections,
      uncontrolled: await state('uncontrolled'),
      controlled: await state('controlled'),
      errors,
    };
  } finally {
    await page.close();
  }
}
