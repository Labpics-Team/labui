import type { Params } from '@zag-js/core';
import * as tagsInput from '@zag-js/tags-input';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';

export type TagsInputSchema = SchemaOf<tagsInput.Service>;
export type TagItem = { key: string; value: string; index: number; text: string };
type EditorView = { index: number; openingIndex: number; draft: string };
export type TagsLayout = { before: TagItem[]; editor?: TagItem; after: TagItem[] };
export type TagsInputApi = tagsInput.Api & { tags: TagsLayout };

type EditOrigin = { value: string; index: number; ambiguous?: readonly string[] };
type Position = Pick<Params<TagsInputSchema>, 'context' | 'refs' | 'prop' | 'computed'>;

const form = rendererOwnedForm(tagsInput);
const actions = form.machine.implementations?.actions;
// Zag still owns the draft and transitions. Remember only what was opened.
const opened = new WeakMap<Position['refs'], EditOrigin>();

function position({ context, refs, prop, computed }: Position): number {
  const origin = opened.get(refs);
  if (!origin || !prop('editable') || !computed('isInteractive')) return -1;
  const tags = context.get('value');
  if (origin.ambiguous) {
    const { ambiguous } = origin;
    // Strings do not distinguish duplicate occurrences after the list changes.
    return tags.length === ambiguous.length && tags.every((tag, index) => tag === ambiguous[index])
      ? origin.index
      : -1;
  }
  const i = tags.indexOf(origin.value);
  return i === tags.lastIndexOf(origin.value) ? i : -1;
}

export function layoutTags(tags: readonly string[], edit?: EditorView): TagsLayout {
  const editor = edit?.index ?? -1;
  const seen = new Map<string, number>();
  const items = tags.map((value, index) => {
    const occurrence = seen.get(value) ?? 0;
    seen.set(value, occurrence + 1);
    // Keep Zag's preview/input ID from the opening only for the live editor.
    // The edit itself is resolved against the current accepted list.
    return {
      key: `${occurrence}:${value}`,
      value,
      index: edit?.index === index ? edit.openingIndex : index,
      text: edit?.index === index ? edit.draft : value,
    };
  });
  return editor < 0
    ? { before: items, after: [] }
    : { before: items.slice(0, editor), editor: items[editor], after: items.slice(editor + 1) };
}

function submit(args: Params<TagsInputSchema>) {
  const index = position(args);
  const { context, event } = args;
  context.set('editedTagIndex', index < 0 ? null : index);
  if (index < 0) return;
  actions?.setValueAtIndex?.({
    ...args,
    event: { ...event, index, value: context.get('editedTagValue') },
  });
}

function formValue(tags: readonly string[]): string {
  return tags.join(', ');
}

const editing = form.machine.states['editing:tag'];

export const tagsInputModule: MachineModule<TagsInputSchema, TagsInputApi> & {
  formValue: typeof formValue;
} = {
  formValue,
  machine: {
    ...form.machine,
    watch(args) {
      form.machine.watch?.(args);
      const { track, context, state, refs, prop, computed, send } = args;
      track(
        [
          () => JSON.stringify(context.get('value')),
          () => prop('editable'),
          () => computed('isInteractive'),
        ],
        () => {
          if (state.matches('editing:tag') && position(args) < 0)
            send({ type: 'EDIT_TARGET_LOST', origin: opened.get(refs) });
        },
      );
    },
    states: {
      ...form.machine.states,
      'editing:tag': {
        ...editing,
        // The real preview now defines chip size, including while its text is being edited.
        effects: Array.isArray(editing.effects)
          ? editing.effects.filter((effect) => effect !== 'autoResize')
          : editing.effects,
        on: {
          ...editing.on,
          EDIT_TARGET_LOST: {
            guard: ({ event, refs }) => event.origin === opened.get(refs),
            target: 'idle',
            actions: ['clearEditedTagValue', 'clearHighlightedId', 'clearEditedId'],
          },
        },
      },
    },
    implementations: {
      ...form.machine.implementations,
      actions: {
        ...actions,
        setEditedId(args) {
          actions?.setEditedId?.(args);
          const { context, refs, scope, send } = args;
          const index = context.get('editedTagIndex');
          const values = context.get('value');
          const value = index === null ? undefined : values[index];
          const id = context.get('editedTagId');
          if (
            index === null ||
            value === undefined ||
            !id ||
            scope.getById(id)?.dataset.value !== value
          ) {
            opened.delete(refs);
            send({ type: 'EDIT_TARGET_LOST' });
            return;
          }
          opened.set(refs, {
            index,
            value,
            ambiguous:
              values.indexOf(value) !== values.lastIndexOf(value) ? values.slice() : undefined,
          });
        },
        clearEditedId(args) {
          if (args.event.type === 'TAG_INPUT_ESCAPE') {
            const index = position(args);
            args.context.set('editedTagIndex', index < 0 ? null : index);
          }
          opened.delete(args.refs);
          actions?.clearEditedId?.(args);
        },
        clearEditedTagValue(args) {
          // A real blur still commits a nonempty edit. Losing its target never writes.
          if (
            args.event.type === 'TAG_INPUT_BLUR' &&
            args.event.id === args.context.get('editedTagId') &&
            args.prop('sanitizeValue')(args.context.get('editedTagValue')) !== ''
          )
            submit(args);
          actions?.clearEditedTagValue?.(args);
        },
        submitEditedTagValue: submit,
        deleteHighlightedTag(args) {
          if (args.event.type !== 'TAG_INPUT_ENTER') {
            actions?.deleteHighlightedTag?.(args);
            return;
          }
          const index = position(args);
          const { context, refs } = args;
          context.set('editedTagIndex', index < 0 ? null : index);
          if (index < 0) return;
          const values = context.get('value');
          const value = values[index];
          if (value === undefined) return;
          refs.set('log', {
            prev: refs.get('log').current,
            current: { type: 'delete', value },
          });
          context.set(
            'value',
            values.filter((_, i) => i !== index),
          );
        },
      },
    },
  },
  connect(service, normalize) {
    const api = form.connect(service, normalize);
    const origin = service.state.matches('editing:tag') ? opened.get(service.refs) : undefined;
    const index = origin ? position(service) : -1;
    return {
      ...api,
      tags: layoutTags(
        api.value,
        origin && index >= 0
          ? { index, openingIndex: origin.index, draft: service.context.get('editedTagValue') }
          : undefined,
      ),
      getItemPreviewProps(item) {
        const props = api.getItemPreviewProps(item);
        // Keep the preview in layout with its normal type and delete affordance;
        // it is neither visible nor focusable while the input is in its place.
        return props.hidden ? { ...props, hidden: false, 'aria-hidden': true } : props;
      },
    };
  },
};
