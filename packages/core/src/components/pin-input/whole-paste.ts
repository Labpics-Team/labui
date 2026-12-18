import type { machine as zagPinInput } from '@zag-js/pin-input';

/** A complete code replaces the old code, not just its suffix at the cursor. */
export function wholePinPaste(module: typeof zagPinInput): typeof zagPinInput {
  const { implementations } = module;
  const paste = implementations?.actions?.setPastedValue;
  if (!paste) return module;
  return {
    ...module,
    implementations: {
      ...implementations,
      actions: {
        ...implementations?.actions,
        setPastedValue(args) {
          const { event, context, computed, refs, flush } = args;
          const value = event.value;
          if (typeof value !== 'string' || value.length !== computed('valueLength')) {
            paste(args);
            return;
          }
          // Keep the machine's paste frame, controlled commit and following focus.
          refs.get('pasteFrame').request(() => {
            if (value.length === computed('valueLength')) {
              flush(() => context.set('value', value.split('')));
            }
          });
        },
      },
    },
  };
}
