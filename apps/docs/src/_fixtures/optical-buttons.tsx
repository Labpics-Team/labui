import '@labpics/ui-core/button';
import { Button } from '@labpics/ui-react/button';
import { Select } from '@labpics/ui-react/select';
import { Button as VueButton } from '@labpics/ui-vue/button';
import { html, nothing, render } from 'lit';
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

// A toolbar can drop its caption and then its preferred glyph at different widths.
const compact = matchMedia('(max-width: 720px)');
const narrow = matchMedia('(max-width: 680px)');
const litResponsive = document.createElement('div');
const reactResponsive = document.createElement('div');
litRoot.after(litResponsive);
reactRoot.after(reactResponsive);
const responsiveRoot = createRoot(reactResponsive);
const responsiveLabel = 'Настройки вида';
const tailPath = 'M6 9l6 6 6-6';
function ResponsiveLeading({ visible, name }: { visible: boolean; name: string | undefined }) {
  if (!visible) return null;
  if (!name) return icon;
  return (
    <svg viewBox="0 0 24 24" fill="none">
      <title>{name}</title>
      <path d={path} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}
function renderResponsiveButtons() {
  render(
    html`<lab-button data-testid="lit-m-responsive" ?icon=${compact.matches} aria-label=${responsiveLabel}>
      <lab-button-icon slot="icon" aria-hidden="true">${narrow.matches ? nothing : html`<svg viewBox="0 0 24 24" fill="none"><path d=${path} stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>`}</lab-button-icon>
      <span data-label>${responsiveLabel}</span>
      <svg slot="icon-end" style="width: 16px; height: 16px" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d=${tailPath} stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
    </lab-button>`,
    litResponsive,
  );
  // With the leading glyph alone its title names the action; the decorative
  // tail cannot replace that name when the leading glyph disappears.
  const hasCaption = !compact.matches || narrow.matches;
  responsiveRoot.render(
    <Button
      data-testid="react-m-responsive"
      icon={compact.matches}
      iconSlot={
        <ResponsiveLeading
          visible={!narrow.matches}
          name={hasCaption ? undefined : responsiveLabel}
        />
      }
      iconEnd={
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d={tailPath} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
        </svg>
      }
    >
      {hasCaption && <span data-label>{responsiveLabel}</span>}
    </Button>,
  );
}
compact.addEventListener('change', renderResponsiveButtons);
narrow.addEventListener('change', renderResponsiveButtons);
renderResponsiveButtons();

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
