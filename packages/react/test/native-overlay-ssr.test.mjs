import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

const require = createRequire(import.meta.url);
for (const format of ['esm', 'cjs']) {
  const load = format === 'esm' ? (name) => import(name) : (name) => require(name);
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
