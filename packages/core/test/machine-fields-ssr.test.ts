import { describe, expect, it } from 'vitest';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/number-input/index.js';
import '../src/components/pin-input/index.js';
import '../src/components/slider/index.js';
import '../src/components/tags-input/index.js';
import '../src/components/combobox/index.js';

const inputs = (markup: string): string[] =>
  markup.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '').match(/<input\b[^>]*>/g) ?? [];

describe('machine fields render their accepted initial state before hydration', () => {
  it('serializes NumberInput value, native state and label association', () => {
    const markup = renderToString(html`<lab-number-input label="Quantity" name="quantity"
      .value=${'42'} .defaultValue=${'7'} disabled readonly required></lab-number-input>`);
    const input = inputs(markup)[0];
    expect(input).toContain('value="42"');
    expect(input).toContain('name="quantity"');
    expect(input).toContain('role="spinbutton"');
    expect(input).toMatch(/\sdisabled(?:\s|>)/);
    expect(input).toMatch(/\sreadonly(?:\s|>)/);
    expect(input).toMatch(/\srequired(?:\s|>)/);
    expect(input).not.toContain('Infinity');
    const id = input.match(/\sid="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(markup).toContain(`for="${id}"`);
  });

  it('serializes PinInput segments and the joined submission value', () => {
    const markup = renderToString(html`<lab-pin-input label="Code" name="code" count="3"
      .value=${['1', '2', '3']} disabled required></lab-pin-input>`);
    const native = inputs(markup);
    expect(native).toHaveLength(4);
    for (const [index, input] of native.slice(0, 3).entries()) {
      expect(input).toContain(`value="${index + 1}"`);
      expect(input).toContain(`aria-label="Code, digit ${index + 1} of 3"`);
      expect(input).toMatch(/\sdisabled(?:\s|>)/);
    }
    expect(native[3]).toContain('name="code"');
    expect(native[3]).toContain('value="123"');
  });

  it('renders Slider range values without submitting disabled controls', () => {
    const markup = renderToString(html`<lab-slider label="Range" name="range"
      .value=${[25, 75]} disabled></lab-slider>`);
    const native = inputs(markup);
    expect(native).toHaveLength(2);
    for (const [index, input] of native.entries()) {
      expect(input).toContain('name="range[]"');
      expect(input).toContain(`value="${index ? 75 : 25}"`);
      expect(input).toMatch(/\sdisabled(?:\s|>)/);
    }
    expect(markup).toContain('aria-valuenow="25"');
    expect(markup).toContain('aria-valuenow="75"');
  });

  it('renders TagsInput chips and its named hidden field, preserving explicit empty value', () => {
    const markup = renderToString(html`<lab-tags-input label="Tags" name="tags"
      .defaultValue=${['one', 'two']} disabled></lab-tags-input>`);
    const hidden = inputs(markup).find((input) => input.includes('part="hidden-input"'));
    expect(hidden).toContain('name="tags"');
    expect(hidden).toContain('value="one,two"');
    expect(hidden).toMatch(/\sdisabled(?:\s|>)/);
    const empty = renderToString(html`<lab-tags-input label="Tags" .value=${[]}
      .defaultValue=${['one']}></lab-tags-input>`);
    expect(empty).not.toMatch(/part="item-text"[^>]*>one/);
  });

  it('renders a Combobox selected label, while the editable query has no form name', () => {
    const markup = renderToString(html`<lab-combobox label="Plan" name="plan" required disabled
      .items=${[{ value: 'a', label: 'Basic' }, { value: 'b', label: 'Pro' }]}
      .value=${['b']}></lab-combobox>`);
    const input = inputs(markup)[0];
    expect(input).toContain('value="Pro"');
    expect(input).toContain('role="combobox"');
    expect(input).toContain('aria-required="true"');
    expect(input).not.toContain('name="plan"');
    expect(input).toMatch(/\sdisabled(?:\s|>)/);
  });
});
