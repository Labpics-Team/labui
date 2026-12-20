import type { GuardFn, Transition } from '@zag-js/core';
import type { Service, machine as zagPinInput } from '@zag-js/pin-input';
import type { SchemaOf } from '../../behaviors/types.js';

type PinInputSchema = SchemaOf<Service>;
type EditTransition = Transition<PinInputSchema, 'focused'>;
type PasteObservation = { length: number; complete: boolean; replacement?: { code: string } };

const canEdit: GuardFn<PinInputSchema> = ({ prop }) => !prop('disabled') && !prop('readOnly');

function editable(transition: EditTransition | EditTransition[] | undefined) {
  const withGuard = (step: EditTransition): EditTransition => ({
    ...step,
    guard: (args) => canEdit(args) && (!step.guard || args.guard(step.guard) === true),
  });
  return Array.isArray(transition)
    ? transition.map(withGuard)
    : transition && withGuard(transition);
}

/** User edits respect form state; a complete paste replaces the code from any box. */
export function wholePinPaste(module: typeof zagPinInput): typeof zagPinInput {
  const { context: initialize, implementations, states } = module;
  const paste = implementations?.actions?.setPastedValue;
  if (!initialize || !paste) return module;
  const input = states.focused.on;
  const observed = new WeakMap<object, PasteObservation>();
  return {
    ...module,
    context(args) {
      const initial = initialize(args);
      return {
        ...initial,
        // An explicit code length belongs to the form, not the machine's initial defaults.
        count: args.bindable(() => {
          const count = args.prop('count');
          return { value: count || undefined, defaultValue: count };
        }),
      };
    },
    watch(args) {
      const { computed, context, refs, track } = args;
      const committed = observed.get(refs) ?? {
        length: computed('valueLength'),
        complete: computed('isValueComplete'),
      };
      observed.set(refs, committed);
      module.watch?.({
        ...args,
        action(actions) {
          // A new code format is not a request to verify the retained prefix.
          if (committed.length !== computed('valueLength') && actions.includes('invokeOnComplete'))
            return;
          args.action(actions);
        },
      });
      track(
        [
          () => computed('valueLength'),
          () => computed('valueAsString'),
          () => computed('isValueComplete'),
        ],
        () => {
          const { length: previousLength, complete: wasComplete, replacement } = committed;
          committed.length = computed('valueLength');
          committed.complete = computed('isValueComplete');
          committed.replacement = undefined;
          if (previousLength !== committed.length) {
            if (context.get('focusedIndex') >= committed.length) {
              // The focus binding flushes synchronously in React; clear it after the commit.
              queueMicrotask(() => {
                if (context.get('focusedIndex') >= computed('valueLength'))
                  args.action(['clearFocusedIndex']);
              });
            }
            return;
          }
          // Zag owns incomplete-to-complete. Only a whole replacement of an
          // already complete code is new here.
          if (
            wasComplete &&
            committed.complete &&
            replacement?.code === computed('valueAsString') &&
            canEdit(args)
          ) {
            args.action(['invokeOnComplete']);
          }
        },
      );
    },
    states: {
      ...states,
      focused: {
        ...states.focused,
        on: {
          ...input,
          'INPUT.CHANGE': editable(input?.['INPUT.CHANGE']),
          'INPUT.ADVANCE': editable(input?.['INPUT.ADVANCE']),
          'INPUT.PASTE': editable(input?.['INPUT.PASTE']),
          'INPUT.DELETE': editable(input?.['INPUT.DELETE']),
          'INPUT.BACKSPACE': editable(input?.['INPUT.BACKSPACE']),
          'VALUE.INVALID': editable(input?.['VALUE.INVALID']),
        },
      },
    },
    implementations: {
      ...implementations,
      actions: {
        ...implementations?.actions,
        setPastedValue(args) {
          const { event, context, computed, refs } = args;
          // The form may lock after Paste, while either kind of paste waits for its frame.
          const flush = (commit: VoidFunction) =>
            args.flush(() => {
              if (canEdit(args)) commit();
            });
          const value = event.value;
          if (typeof value !== 'string' || value.length !== computed('valueLength')) {
            paste({ ...args, flush });
            return;
          }
          refs.get('pasteFrame').request(() => {
            flush(() => {
              if (value.length !== computed('valueLength')) return;
              const committed = observed.get(refs);
              const replacement =
                committed && computed('isValueComplete') && computed('valueAsString') !== value
                  ? { code: value }
                  : undefined;
              if (committed) committed.replacement = replacement;
              context.set('value', value.split(''));
              if (committed && replacement) {
                // A declined proposal does not own a later programmatic update.
                queueMicrotask(() => {
                  if (
                    committed.replacement === replacement &&
                    computed('valueAsString') !== value
                  ) {
                    committed.replacement = undefined;
                  }
                });
              }
            });
          });
        },
      },
    },
  };
}
