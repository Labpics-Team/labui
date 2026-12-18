import {
  LAB_INPUTS_PROPERTY,
  type LabPropSpec,
  ownComponentEvent,
} from '@labpics/ui-core/adapter-runtime';
import {
  type ElementSsrInputs,
  renderElementParts as renderCoreElementParts,
} from '@labpics/ui-core/element-ssr';
/**
 * Фабрика тонких Solid-обёрток над Lit web-components (ADR-0001, A-prime).
 *
 * Написана на РАНТАЙМ-примитивах Solid (createComponent / Dynamic / createEffect), а не
 * на JSX: тогда пакет — чистый TS и собирается обычным tsup (без solid-компилятора),
 * а JSX самого потребителя (`<Select .../>`) компилит его же билд. Форвардинг
 * через DOM property до connection; события — через ref + createEffect. undefined-обработчик/проп
 * обрабатывается чисто (атрибут снят, слушатель не повешен). Вид проброса — по PropKind.
 *
 * Регистрация: генерируемый файл делает side-effect импорт @labpics/ui-core/<subpath>.
 */
import {
  type JSX,
  createComponent,
  createEffect,
  createSignal,
  mergeProps,
  onCleanup,
  splitProps,
} from 'solid-js';
import { Dynamic, ssr } from 'solid-js/web';
export type { LabPropKind, LabPropSpec } from '@labpics/ui-core/adapter-runtime';

/** Описание компонента для фабрики. */
export interface LabComponentSpec {
  readonly specs: readonly LabPropSpec[];
  readonly events: readonly string[];
}

/** kebab → PascalCase на уровне типов: 'value-change' → 'ValueChange'. */
type Pascalize<S extends string> = S extends `${infer H}-${infer T}`
  ? `${Capitalize<H>}${Pascalize<T>}`
  : Capitalize<S>;

/** Отображение имён событий в типизированные обработчики `onXxx`. */
export type LabEventHandlers<E extends string> = {
  [K in E as `on${Pascalize<K>}`]?: (event: CustomEvent) => void;
};

/**
 * Публичный тип Solid-обёртки: частичные пропы (дефолты у элемента) + типизированные
 * обработчики событий + нативные HTML-атрибуты (aria-label, class, …) + дети.
 */
export type LabSolidComponent<Props, Events extends string> = (
  props: Partial<Props> &
    LabEventHandlers<Events> &
    JSX.HTMLAttributes<HTMLElement> & {
      /** ID of the owner form for a form-associated component. */
      form?: string;
      children?: JSX.Element;
    },
) => JSX.Element;

/** kebab → Pascal в рантайме (имя обработчика для события). */
function handlerName(event: string): string {
  return `on${event
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('')}`;
}

/**
 * Создаёт Solid-компонент, монтирующий кастом-элемент `tag` и пробрасывающий на него
 * объявленные пропы (реактивно), нативные атрибуты (spread) и кастом-события.
 */
export function createLabComponent<Props, Events extends string>(
  tag: string,
  spec: LabComponentSpec,
): LabSolidComponent<Props, Events> {
  const propNames = spec.specs.map((s) => s.name);
  const handlerNames = spec.events.map(handlerName);
  return (props) => {
    // el — СИГНАЛ: ref фиксирует элемент, и эффекты переисполняются (иначе эффект
    // сработал бы раз с el=undefined до ref и больше не запустился — проброса бы не было).
    const [el, setEl] = createSignal<HTMLElement>();
    const all = props as Record<string, unknown>;
    // Разделяем: объявленные пропы + обработчики + дети форвардим сами, остальное
    // (нативные атрибуты) спредим на элемент.
    const [, owner, rest] = splitProps(
      all,
      [...propNames, ...handlerNames, 'children'],
      ['form', 'attr:form'],
    );
    const form = () => owner['attr:form'] ?? owner.form;
    const server = renderElementParts(tag, {
      specs: spec.specs,
      props: all,
      attributes: mergeProps(rest, {
        get form() {
          return form();
        },
      }),
    });
    // Проброс кастом-событий: вешаем только заданные обработчики, снимаем при смене.
    createEffect(() => {
      const node = el();
      if (!node) return;
      const attached: Array<[string, EventListener]> = [];
      for (const event of spec.events) {
        const handler = all[handlerName(event)];
        if (typeof handler === 'function') {
          const listener = ownComponentEvent(handler as (event: CustomEvent) => void);
          node.addEventListener(event, listener);
          attached.push([event, listener]);
        }
      }
      onCleanup(() => {
        for (const [event, handler] of attached) node.removeEventListener(event, handler);
      });
    });
    return createComponent(
      Dynamic,
      mergeProps({ component: tag, ref: setEl }, server?.attributes ?? {}, rest, {
        // Solid's default custom-element path would write the read-only form property,
        // or create an expando instead of asking the browser to associate the field.
        get 'attr:form'() {
          return server ? undefined : form();
        },
        get [`prop:${LAB_INPUTS_PROPERTY}`]() {
          if (server) return undefined;
          // Read under Solid's property effect before a setter can untrack work.
          const inputs: Record<string, unknown> = {};
          for (const input of spec.specs) inputs[input.name] = all[input.name];
          return { specs: spec.specs, props: inputs };
        },
        get children() {
          const children = (all as { children?: JSX.Element }).children;
          return server ? [ssr(server.shadowHtml), children] : children;
        },
      }) as Parameters<typeof Dynamic>[0],
    );
  };
}

// Core returns HTML attributes. Solid's Dynamic treats an empty string as false
// for boolean props, so pass true for a present reflected flag. This also
// works with older Dynamic implementations that do not support attr: in SSR.
function renderElementParts(tag: string, inputs: ElementSsrInputs) {
  const rendered = renderCoreElementParts(tag, inputs);
  if (!rendered) return undefined;
  const attributes: Record<string, string | boolean> = { ...rendered.attributes };
  for (const { attr, kind } of inputs.specs) {
    if (kind === 'boolean' && attributes[attr] === '') attributes[attr] = true;
  }
  return { ...rendered, attributes };
}
