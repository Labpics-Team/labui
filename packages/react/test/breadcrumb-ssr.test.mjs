import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

const require = createRequire(import.meta.url);
const hrefs = (markup) =>
  Array.from(markup.matchAll(/<a\b[^>]*\shref="([^"]+)"/g), (link) => link[1]);
for (const format of ['esm', 'cjs']) {
  test(`Breadcrumb ${format} renders stable native navigation and escaped labels on the server`, async () => {
    const { Breadcrumb } =
      format === 'esm'
        ? await import('@labpics/ui-react/breadcrumb')
        : require('@labpics/ui-react/breadcrumb');
    const items = [
      { label: 'Home', href: '/home' },
      { label: 'Team <Ops> & Work', href: '/team' },
      { label: 'Projects', href: '/projects' },
      { label: 'Services', href: '/services' },
      { label: '<Design> & Research', href: '/current-must-not-link' },
    ];
    const props = { items, 'aria-label': 'Project hierarchy', expandLabel: 'All sections' };
    const collapsed = renderToString(createElement(Breadcrumb, props));
    assert.match(collapsed, /aria-label="Project hierarchy"/);
    assert.match(collapsed, /&lt;Design&gt; &amp; Research/);
    assert.match(collapsed, /aria-current="page"/);
    const disclosure = /(<details\b[^>]*>)(.*?)<\/details>/s.exec(collapsed);
    assert.ok(disclosure, 'the server includes the native disclosure');
    assert.doesNotMatch(disclosure[1], /\sopen(?:=|\s|>)/);
    assert.match(disclosure[2], /^<summary\b[^>]*\saria-label="All sections"/);
    assert.match(disclosure[2], /Team &lt;Ops&gt; &amp; Work/);
    assert.deepEqual(hrefs(disclosure[2]), ['/team', '/projects']);
    assert.deepEqual(hrefs(collapsed), ['/home', '/team', '/projects', '/services']);
    assert.doesNotMatch(collapsed, /href="\/current-must-not-link"/);
    const topLevel = collapsed.replace(disclosure[0], '');
    assert.equal((topLevel.match(/<li\b/g) ?? []).length, 4);

    const full = renderToString(createElement(Breadcrumb, { ...props, maxItems: 0 }));
    assert.deepEqual(hrefs(full), ['/home', '/team', '/projects', '/services']);
    assert.doesNotMatch(full, /<(?:button|details|summary)\b/);
    assert.equal((full.match(/<li\b/g) ?? []).length, 5);
  });
}
