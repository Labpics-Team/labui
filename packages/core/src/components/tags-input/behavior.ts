import { autoResizeInput } from '@zag-js/auto-resize';
import type { Params } from '@zag-js/core';
import { whenNode } from '@zag-js/dom-query';
import * as tagsInput from '@zag-js/tags-input';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';

export type TagsInputSchema = SchemaOf<tagsInput.Service>;
export type TagItem = { key: string; value: string; index: number };
export type TagsLayout = { before: TagItem[]; anchor?: TagItem; after: TagItem[] };
export type TagsInputApi = tagsInput.Api & { tags: TagsLayout };

type TagSlot = { value: string; index: number };
type EditOrigin = TagSlot & { ambiguous?: readonly string[] };
type Position = Pick<Params<TagsInputSchema>, 'context' | 'refs' | 'prop' | 'computed'>;

const form = rendererOwnedForm(tagsInput);
const actions = form.machine.implementations?.actions;
// Zag still owns the draft and transitions. Remember only what was opened.
const opened = new WeakMap<Position['refs'], EditOrigin>();
const settledSlots = new WeakMap<Position['refs'], TagSlot>();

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

export function layoutTags(tags: readonly string[], slot = -1, originalIndex = slot): TagsLayout {
  const seen = new Map<string, number>();
  const items = tags.map((value, index) => {
    const occurrence = seen.get(value) ?? 0;
    seen.set(value, occurrence + 1);
    // Keep Zag's preview/input ID from the opening only for the live editor.
    // The edit itself is resolved against the current accepted list.
    return {
      key: `${occurrence}:${value}`,
      value,
      index: index === slot ? originalIndex : index,
    };
  });
  return slot < 0
    ? { before: items, after: [] }
    : { before: items.slice(0, slot), anchor: items[slot], after: items.slice(slot + 1) };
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
const editEffects = editing.effects;
const editExit = editing.exit;
const footprints = new WeakMap<HTMLElement, VoidFunction>();

function resizeLiveTagInput({ context, scope }: Params<TagsInputSchema>) {
  const id = context.get('editedTagId');
  if (!id) return;
  // The slot can mount a new input on entry; don't bind sizing to its hidden predecessor.
  return whenNode(
    () => {
      const input = scope.getById<HTMLInputElement>(`${id}:input`);
      return input?.isConnected && !input.hidden ? input : null;
    },
    autoResizeInput,
    { defer: true, getRootNode: () => scope.getRootNode() },
  );
}

function keepFootprintWhilePressed({ context, scope }: Params<TagsInputSchema>): VoidFunction {
  const doc = scope.getDoc();
  const view = scope.getWin();
  const onDown = (event: PointerEvent) => {
    if (!event.isTrusted || !event.isPrimary || event.button !== 0) return;
    const editor = scope.getActiveElement();
    const id = context.get('editedTagId');
    if (!id || editor?.id !== `${id}:input`) return;
    const control = editor.closest<HTMLElement>('[data-scope="tags-input"][data-part="control"]');
    if (!control || event.composedPath().includes(control)) return;

    footprints.get(control)?.();
    const { inlineSize, blockSize } = view.getComputedStyle(control);
    const rules = [
      ['inline-size', inlineSize],
      ['block-size', blockSize],
      ['overflow-x', 'clip'],
      ['overflow-y', 'clip'],
    ] as const;
    const hold = () => {
      const previous = rules.map(([name, value]) => ({
        name,
        value,
        old: control.style.getPropertyValue(name),
        priority: control.style.getPropertyPriority(name),
      }));
      for (const [name, value] of rules) control.style.setProperty(name, value);
      return () => {
        for (const { name, value, old, priority } of previous) {
          if (
            control.style.getPropertyValue(name) === value &&
            !control.style.getPropertyPriority(name)
          )
            control.style.setProperty(name, old, priority);
        }
      };
    };
    let restore: VoidFunction | undefined = hold();
    const suspend = () => {
      restore?.();
      restore = undefined;
    };
    const events = new AbortController();
    let frame = 0;
    const release = () => {
      events.abort();
      view.cancelAnimationFrame(frame);
      suspend();
      footprints.delete(control);
    };
    footprints.set(control, release);

    // Blur can accept or reject a proposal, but neither should move the form
    // under an already pressed pointer. The browser still owns every click.
    const options = { capture: true, passive: true, signal: events.signal };
    doc.addEventListener(
      'pointerup',
      (up) => {
        if (up.isTrusted && up.pointerId === event.pointerId)
          frame = view.requestAnimationFrame(release);
      },
      options,
    );
    doc.addEventListener(
      'pointercancel',
      (cancel) => {
        if (cancel.isTrusted && cancel.pointerId === event.pointerId) release();
      },
      options,
    );
    doc.addEventListener(
      'pointerover',
      (over) => {
        if (!over.isTrusted || over.pointerId !== event.pointerId) return;
        if ((over.buttons & 1) === 0 || !control.isConnected) {
          release();
          return;
        }
        // A child document can end the press without notifying this one. Stop
        // holding the layout there, but resume if the same press returns.
        const target = over.composedPath()[0] as Element | undefined;
        if (target?.tagName === 'IFRAME') suspend();
        else restore ??= hold();
      },
      options,
    );
    doc.addEventListener(
      'pointerdown',
      (next) => {
        if (!restore && next.isTrusted && next.isPrimary && next.pointerType === event.pointerType)
          release();
      },
      options,
    );
    view.addEventListener('blur', release, { signal: events.signal });
  };
  doc.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  return () => doc.removeEventListener('pointerdown', onDown, true);
}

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
        effects:
          typeof editEffects === 'function'
            ? (args) => [...(editEffects(args) ?? []), 'keepFootprintWhilePressed']
            : [...(editEffects ?? []), 'keepFootprintWhilePressed'],
        exit: (args) => [
          ...(typeof editExit === 'function' ? (editExit(args) ?? []) : (editExit ?? [])),
          'retainTagSlot',
        ],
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
      effects: {
        ...form.machine.implementations?.effects,
        autoResize: resizeLiveTagInput,
        keepFootprintWhilePressed,
      },
      actions: {
        ...actions,
        retainTagSlot(args) {
          const index = position(args);
          const value = args.context.get('value')[index];
          if (value !== undefined) settledSlots.set(args.refs, { index, value });
        },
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
    const edit = origin ? position(service) : -1;
    const slot = settledSlots.get(service.refs);
    const index = slot ? api.value.indexOf(slot.value) : -1;
    // Keep neighboring buttons on the same side of the layout when the editor
    // becomes a preview. The pointer that closed it can still be down on one.
    const settled =
      slot && index >= 0 && index === api.value.lastIndexOf(slot.value) ? index : slot?.index;
    return {
      ...api,
      tags: edit >= 0 ? layoutTags(api.value, edit, origin?.index) : layoutTags(api.value, settled),
    };
  },
};
