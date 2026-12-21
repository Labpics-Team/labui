import * as combobox from '@zag-js/combobox';
import type { Params } from '@zag-js/core';
import { isComposingEvent } from '@zag-js/dom-query';
import type { MachineModule, PropTypes, SchemaOf } from '../../behaviors/types.js';
import type { LabComboboxItem } from './lab-combobox.js';

type Schema = SchemaOf<combobox.Service<LabComboboxItem>>;
type Api = combobox.Api<PropTypes, LabComboboxItem>;

function hasAvailableHighlight({ context, prop }: Pick<Params<Schema>, 'context' | 'prop'>) {
  const collection = prop('collection');
  const item = collection.find(context.get('highlightedValue'));
  return item != null && !collection.getItemDisabled(item);
}

/** @internal Shared keyboard behavior for the Lit and React renderers. */
export const comboboxBehavior: MachineModule<Schema, Api> = {
  machine: {
    ...combobox.machine,
    watch(params) {
      combobox.machine.watch?.(params);
      const { action, context, track } = params;
      // Zag watches collection keys. An availability-only update can keep every key.
      const invalidated = () =>
        context.get('highlightedValue') != null && !hasAvailableHighlight(params);
      track([invalidated], () => {
        if (invalidated()) action(['clearHighlightedValue']);
      });
    },
  },
  connect(service, normalize) {
    const input: typeof normalize.input = (props) =>
      normalize.input({
        ...props,
        onKeyDown(event) {
          if (
            event.key === 'Enter' &&
            !event.defaultPrevented &&
            !isComposingEvent(event) &&
            service.state.hasTag('open') &&
            service.computed('isInteractive') &&
            !service.prop('allowCustomValue') &&
            !service.prop('alwaysSubmitOnEnter') &&
            !hasAvailableHighlight(service)
          ) {
            // In an open list, Enter must not select an unavailable option or submit the form.
            event.preventDefault();
          } else props.onKeyDown?.(event);
        },
      });
    return combobox.connect(
      service,
      new Proxy(normalize, {
        get(target, key, receiver) {
          return key === 'input' ? input : Reflect.get(target, key, receiver);
        },
      }),
    );
  },
};
