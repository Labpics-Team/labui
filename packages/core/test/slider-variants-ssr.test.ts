import { describe, expect, it } from 'vitest';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/slider/index.js';

describe('author Slider first frame', () => {
  it('emits a real quarter ring with one interactive thumb and a decorative origin', () => {
    const output = renderToString(
      html`<lab-slider variant="circular" label="Brightness" default-value="25" name="brightness"></lab-slider>`,
    );
    expect(output).toContain('class="lab-slider-ring"');
    expect(output).toContain('class="lab-slider-origin"');
    expect(output.match(/role="slider"/g)).toHaveLength(1);
    expect(output).toContain('aria-valuenow="25"');
    expect(output).toContain('left:97.91666666666666%');
    expect(output).toContain('name="brightness"');
  });
  it('keeps the Large label and accepted field values before hydration', () => {
    const output = renderToString(
      html`<lab-slider variant="large" label="Volume" default-value="50" name="volume"></lab-slider>`,
    );
    expect(output).toContain('data-variant="large"');
    expect(output).toContain('--slider-range-end:50%');
    expect(output.match(/class="lab-slider-track-label"/g)).toHaveLength(2);
    expect(output).toContain('aria-valuenow="50"');
    expect(output).toContain('name="volume"');
  });
});
