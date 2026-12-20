import type { GuardFn, Transition } from '@zag-js/core';
import type { Service, machine as zagPinInput } from '@zag-js/pin-input';
import type { SchemaOf } from '../../behaviors/types.js';

type PinInputSchema = SchemaOf<Service>;
type EditTransition = Transition<PinInputSchema, 'focused'>;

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
  const { implementations, states } = module;
  const paste = implementations?.actions?.setPastedValue;
  if (!paste) return module;
  const input = states.focused.on;
  return {
    ...module,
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
              const replacesComplete =
                computed('isValueComplete') && computed('valueAsString') !== value;
              context.set('value', value.split(''));
              if (!replacesComplete) return;
              // Zag reports incomplete to complete. A different whole paste also
              // completes an edit, but only if this commit accepted the new code.
              queueMicrotask(() => {
                if (
                  canEdit(args) &&
                  computed('isValueComplete') &&
                  computed('valueAsString') === value
                ) {
                  args.action(['invokeOnComplete']);
                }
              });
            });
          });
        },
      },
    },
  };
}
