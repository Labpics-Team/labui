/**
 * SSR-смоук: `renderX` из `@labpics/ui-vue/ssr` рендерит <lab-*> в declarative
 * shadow DOM (строка содержит `shadowrootmode`), пригодный для внедрения через
 * v-html. 3 репрезентативных компонента (button, dialog, input).
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderButton, renderDialog, renderInput } from '../src/ssr.js';

describe('Vue SSR (declarative shadow DOM)', () => {
  it('button рендерится в DSD-строку с shadowrootmode + контент слота', () => {
    const out = renderButton({ type: 'accent' }, { default: 'Сохранить' });
    expect(out).toContain('shadowrootmode');
    expect(out).toContain('lab-button');
    expect(out).toContain('Сохранить');
  });

  it('icon-only button preserves its native accessible name and icon box in SSR', () => {
    const out = renderButton(
      { icon: true, 'aria-label': 'Добавить' },
      { icon: '<svg width="24" height="24" viewBox="0 0 24 24"></svg>' },
    );
    expect(out).toMatch(/<button\b[^>]*aria-label="Добавить"/);
    expect(out).toMatch(/<lab-button-icon\b[^>]*slot="icon"[^>]*><template shadowroot/);
  });

  it.each([false, true])(
    'the public SSR entry retains registrations and host fetch in a fresh Node process (wrapper: %s)',
    (wrapFetch) => {
      // A source import in Vitest does not exercise native ESM evaluation of the
      // published bundle. In particular, a late global DOM shim used to replace
      // the registry after these component modules had already registered.
      const result = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          String.raw`
            import { createRequire } from 'node:module';
            const hostFetch = ${wrapFetch}
              ? () => { throw new Error('SSR must not call the host fetch'); }
              : globalThis.fetch;
            if (${wrapFetch}) globalThis.fetch = hostFetch;
            const { renderButton } = await import('@labpics/ui-vue/ssr');
            const markup = renderButton(
              { icon: true, 'aria-label': 'Добавить' },
              { icon: '<svg width="24" height="24"></svg>' },
            );
            const fetchAfterImport = globalThis.fetch === hostFetch;
            const registry = globalThis.customElements;
            const Button = registry.get('lab-button');
            const { renderButton: renderCjsButton } = createRequire(import.meta.url)('@labpics/ui-vue/ssr');
            const mixed = renderCjsButton({}, { default: 'Save' });
            console.log(JSON.stringify({
              fetch: fetchAfterImport && globalThis.fetch === hostFetch,
              registry: globalThis.customElements === registry && registry.get('lab-button') === Button,
              mixedShadow: mixed.includes('shadowrootmode'),
              button: Boolean(customElements.get('lab-button')),
              icon: Boolean(customElements.get('lab-button-icon')),
              name: /<button\b[^>]*aria-label="Добавить"/.test(markup),
              shadow: /<lab-button-icon\b[^>]*><template shadowroot/.test(markup),
            }));
          `,
        ],
        { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' },
      );
      expect(JSON.parse(result)).toEqual({
        fetch: true,
        registry: true,
        mixedShadow: true,
        button: true,
        icon: true,
        name: true,
        shadow: true,
      });
    },
  );

  it('input рендерит реальный <input> в теневом дереве', () => {
    const out = renderInput({ label: 'Имя' });
    expect(out).toContain('shadowrootmode');
    expect(out).toContain('<input');
  });

  it('dialog рендерит DSD', () => {
    const out = renderDialog({ heading: 'Заголовок' });
    expect(out).toContain('shadowrootmode');
    expect(out).toContain('lab-dialog');
  });
});
