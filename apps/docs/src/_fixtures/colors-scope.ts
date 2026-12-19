import {
  type ThemeInput,
  type ThemeScope,
  type ThemeState,
  createThemeScope,
  initializeColors,
} from '@labpics/ui-colors/runtime';
import '@labpics/ui-core/badge';

declare global {
  interface Window {
    colorsProof: {
      scope: ThemeScope;
      errors: unknown[];
      apply: (input: ThemeInput) => ThemeState;
      setTheme: (theme: 'light' | 'dark') => void;
      create: typeof createThemeScope;
    };
  }
}

initializeColors().then(() => {
  const root = document.querySelector<HTMLElement>('#scope');
  const host = document.querySelector<HTMLElement>('#shadow-host');
  if (!root || !host) throw new Error('Missing scope fixture');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML =
    '<style>span { color: var(--lab-label-primary); }</style><span>Shadow text</span>';
  const errors: unknown[] = [];
  const scope = createThemeScope(root, { onError: (error) => errors.push(error) });
  window.colorsProof = {
    scope,
    errors,
    apply(input) {
      const result = scope.update(input);
      if ('error' in result) throw result.error;
      return result.state;
    },
    setTheme: (theme) => setTheme(root, theme),
    create: createThemeScope,
  };
});
import { setTheme } from '@labpics/ui-core';
