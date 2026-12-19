import { describe, expect, it } from 'vitest';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/alert-dialog/index.js';

const withoutStyles = (markup: string): string =>
  markup.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');

describe('authored Alert Dialog before hydration', () => {
  it('renders the named alert and both authored action roles without a close control', () => {
    const markup = withoutStyles(
      renderToString(html`<lab-alert-dialog heading="Delete project?"
      description="This cannot be undone." confirm-label="Delete" cancel-label="Keep"
      default-open modal="false"></lab-alert-dialog>`),
    );
    const dialog = markup.match(/<dialog\b[^>]*>/)?.[0] ?? '';
    expect(dialog).toContain('role="alertdialog"');
    expect(dialog).toContain('aria-modal="true"');
    expect(dialog).toContain('data-state="open"');
    const title = dialog.match(/aria-labelledby="([^"]+)"/)?.[1];
    const description = dialog.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(title).toBeTruthy();
    expect(description).toBeTruthy();
    expect(markup).toContain(`id="${title}"`);
    expect(markup).toContain(`id="${description}"`);
    const confirm = markup.match(/<lab-button[^>]*data-alert-confirm[^>]*>/)?.[0];
    const cancel = markup.match(/<lab-button[^>]*data-alert-cancel[^>]*>/)?.[0];
    expect(confirm).toContain('type="neutral"');
    expect(confirm).toContain('kind="fill"');
    expect(cancel).toContain('type="neutral"');
    expect(cancel).toContain('kind="tinted"');
    expect(markup).toContain('Delete');
    expect(markup).toContain('Keep');
    expect(markup).not.toContain('part="close"');
  });

  it('keeps explicit accepted visibility and disabled busy controls', () => {
    const markup = withoutStyles(
      renderToString(html`<lab-alert-dialog .open=${false}
      .defaultOpen=${true} busy danger></lab-alert-dialog>`),
    );
    expect(markup.match(/<dialog\b[^>]*>/)?.[0]).toContain('data-state="closed"');
    const native = markup.match(/<button\b[^>]*>/g) ?? [];
    expect(native.filter((button) => /\sdisabled(?:\s|>)/.test(button))).toHaveLength(2);
    expect(markup).toMatch(/data-alert-confirm[^>]*type="danger"/);
    expect(markup).toContain('aria-busy="true"');
  });

  it('retains the consumer content slot as an explicit extension', () => {
    const markup = withoutStyles(
      renderToString(html`<lab-alert-dialog heading="Custom decision">
      <form slot="content"><input name="reason" value="Saved draft" /></form>
    </lab-alert-dialog>`),
    );
    expect(markup).toContain('<slot name="content">');
    expect(markup).toContain('<form slot="content">');
    expect(markup).toContain('value="Saved draft"');
  });
});
