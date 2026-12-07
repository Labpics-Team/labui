import { describe, expect, it } from 'vitest';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/context-menu/index.js';
import '../src/components/menubar/index.js';
import '../src/components/dock/index.js';

describe('navigation first server frame', () => {
  it('keeps context content and named triggers while all action panels are hidden', () => {
    const output = renderToString(
      html`<lab-context-menu label="Design" .items=${[{ value: 'a', label: 'Edit' }]}><span>Design file</span></lab-context-menu>`,
    );
    expect(output).toContain('Design file');
    expect(output).toContain('aria-haspopup="menu"');
    expect(output).toMatch(/<ul[^>]*hidden/);
    const bar = renderToString(
      html`<lab-menubar label="Editor" .menus=${[{ value: 'file', label: 'File', items: [] }]}></lab-menubar>`,
    );
    expect(bar).toContain('role="menubar"');
    expect(bar).toContain('role="menuitem"');
    expect(bar).toContain('tabindex="0"');
  });
  it('ships real destinations and a disabled command without waiting for JavaScript', () => {
    const output = renderToString(
      html`<lab-dock label="Apps" value="home" .items=${[{ value: 'home', label: 'Home', href: '/home' }, { value: 'settings', label: 'Settings', disabled: true }]}></lab-dock>`,
    );
    expect(output).toContain('<nav');
    expect(output).toContain('href="/home"');
    expect(output).toContain('aria-current="page"');
    expect(output).toMatch(/<button[^>]*disabled/);
  });
});
