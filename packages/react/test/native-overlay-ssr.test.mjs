import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

const require = createRequire(import.meta.url);
for (const format of ['esm', 'cjs']) {
  const load = format === 'esm' ? (name) => import(name) : (name) => require(name);
  test(`alert decisions retain modality and busy actions before hydration (${format})`, async () => {
    const { AlertDialog } = await load('@labpics/ui-react/alert-dialog');
    const output = renderToString(
      h(
        AlertDialog,
        {
          heading: 'Delete project?',
          description: 'This cannot be undone.',
          open: true,
          modal: false,
          busy: true,
          confirmLabel: 'Delete',
          cancelLabel: 'Keep',
        },
        'Open alert',
      ),
    );
    const dialog = output.match(/<dialog\b[^>]*>/)?.[0] ?? '';
    assert.match(dialog, /role="alertdialog"/);
    assert.match(dialog, /aria-modal="true"/);
    assert.match(dialog, /aria-labelledby="[^"]+"/);
    assert.match(dialog, /aria-describedby="[^"]+"/);
    const buttons = output.match(/<button\b[^>]*>/g) ?? [];
    assert.equal(buttons.filter((button) => /\sdisabled(?:=|\s|>)/.test(button)).length, 2);
    assert.doesNotMatch(output, /aria-label="Close"/);
    assert.match(output, /Delete/);
    assert.match(output, /Keep/);
  });
  test(`native overlays retain nested server DOM and controlled state (${format})`, async () => {
    const { Dialog } = await load('@labpics/ui-react/dialog');
    const { Popover } = await load('@labpics/ui-react/popover');
    const { Tooltip } = await load('@labpics/ui-react/tooltip');
    const child = h(
      Popover,
      {
        heading: 'Child',
        open: false,
        defaultOpen: true,
        content: h('input', { name: 'draft', defaultValue: 'Retained draft' }),
      },
      'Child trigger',
    );
    const output = renderToString(
      h(
        Dialog,
        {
          heading: 'Parent',
          defaultOpen: true,
          content: child,
        },
        'Parent trigger',
      ),
    );
    assert.equal([...output.matchAll(/<dialog\b/g)].length, 2);
    assert.match(output, /value="Retained draft"/);
    assert.match(output, /aria-expanded="false"/);
    assert.doesNotMatch(output, /<dialog\b[^>]*\b(?:open|tabindex)=/);
    const hint = renderToString(
      h(
        Tooltip,
        {
          open: false,
          defaultOpen: true,
          content: 'Hint content',
        },
        'Hint trigger',
      ),
    );
    assert.match(hint, /popover="manual"/);
    assert.match(hint, /role="tooltip"/);
    assert.match(hint, /Hint content/);
    assert.match(hint, /data-state="closed"/);
  });
}
