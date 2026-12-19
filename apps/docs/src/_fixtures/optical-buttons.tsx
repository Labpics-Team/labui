import '@labpics/ui-core/button';
import { Button } from '@labpics/ui-react/button';
import { Select } from '@labpics/ui-react/select';
import { Button as VueButton } from '@labpics/ui-vue/button';
import { html, render } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Comment, createApp, h, ref } from 'vue';

const sizes = ['s', 'm', 'l'] as const;
const variants = ['text', 'start', 'end', 'both', 'icon', 'short', 'long'] as const;
const label = (variant: string) =>
  variant === 'short' ? 'Я' : variant === 'long' ? 'Сохранить изменения в проекте' : 'Сохранить';
const start = (variant: string) => ['start', 'both', 'icon'].includes(variant);
const end = (variant: string) => ['end', 'both'].includes(variant);
const path = 'M5 12h14M12 5v14';
const litRoot = document.querySelector<HTMLElement>('#lit-root');
const reactRoot = document.querySelector<HTMLElement>('#react-root');
if (!litRoot || !reactRoot) throw new Error('Missing optical fixture roots');

render(
  html`${sizes.map(
    (size) =>
      html`<div class="row">${variants.map(
        (variant) => html`
        <lab-button
          data-testid=${`lit-${size}-${variant}`}
          size=${size}
          ?icon=${variant === 'icon'}
          aria-label=${ifDefined(variant === 'icon' ? 'Добавить' : undefined)}
          style=${variant === 'long' ? 'max-inline-size: 9rem; overflow-wrap: anywhere;' : ''}
        >
          ${start(variant) ? html`<svg slot="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d=${path} stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>` : ''}
          ${variant === 'icon' ? '' : html`<span data-label>${label(variant)}</span>`}
          ${end(variant) ? html`<svg slot="icon-end" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d=${path} stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>` : ''}
        </lab-button>
      `,
      )}</div>`,
  )}`,
  litRoot,
);

const icon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={path} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
  </svg>
);
const LazyBadge = lazy(async () => ({ default: (await import('@labpics/ui-react/badge')).Badge }));
function ImportOrderProbe() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="row" data-testid="import-order">
      <Select
        label="Загрузка компонентов"
        items={[{ value: 'one', label: 'One' }]}
        defaultValue={['one']}
      />
      <button type="button" data-testid="load-component" onClick={() => setLoaded(true)}>
        Подключить Badge
      </button>
      <Suspense fallback="Загрузка…">{loaded && <LazyBadge>Подключён</LazyBadge>}</Suspense>
    </div>
  );
}
createRoot(reactRoot).render(
  <>
    {sizes.map((size) => (
      <div key={size} className="row">
        {variants.map((variant) => (
          <Button
            key={variant}
            data-testid={`react-${size}-${variant}`}
            size={size}
            icon={variant === 'icon'}
            aria-label={variant === 'icon' ? 'Добавить' : undefined}
            iconSlot={start(variant) ? icon : undefined}
            iconEnd={end(variant) ? icon : undefined}
            style={
              variant === 'long' ? { maxInlineSize: '9rem', overflowWrap: 'anywhere' } : undefined
            }
          >
            {variant !== 'icon' && <span data-label>{label(variant)}</span>}
          </Button>
        ))}
      </div>
    ))}
    <ImportOrderProbe />
  </>,
);

// Named slots must retain their geometry even when the consuming application
// itself lives in a shadow root. This also exercises Vue's conditional slots.
const vueHost = document.createElement('section');
vueHost.setAttribute('aria-label', 'Vue named slots');
const vueMount = document.createElement('div');
vueHost.attachShadow({ mode: 'open' }).append(vueMount);
document.body.append(vueHost);
const vueIconsVisible = ref(true);
const vueIcon = () =>
  vueIconsVisible.value
    ? h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none' }, [
        h('path', { d: path, stroke: 'currentColor', 'stroke-width': 2 }),
      ])
    : h(Comment);
createApp({
  render: () =>
    h('div', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:16px' }, [
      h(
        'button',
        {
          type: 'button',
          'data-testid': 'toggle-vue-icons',
          onClick: () => {
            vueIconsVisible.value = !vueIconsVisible.value;
          },
        },
        'Показать или скрыть иконки',
      ),
      ...sizes.map((size) =>
        h(
          VueButton,
          { size, 'data-testid': `vue-${size}-wrapped` },
          {
            default: () => label('both'),
            icon: vueIcon,
            'icon-end': vueIcon,
          },
        ),
      ),
    ]),
}).mount(vueMount);
