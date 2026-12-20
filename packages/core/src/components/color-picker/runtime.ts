import { type ColorState, clamp, colorLchPoint, colorPlanePixels } from './contract.js';

const paintedPlanes = new WeakMap<HTMLCanvasElement, string>();
export function paintColorPlane(
  canvas: HTMLCanvasElement,
  state: ColorState,
  plane: 'lightness' | 'hue',
  showP3: boolean,
  showRec2020: boolean,
): void {
  const key = `${plane}:${plane === 'lightness' ? state.lch[2] : state.lch[0]}:${showP3}:${showRec2020}`;
  if (paintedPlanes.get(canvas) === key) return;
  // A bounded raster is independent of DPR. Browser interpolation smooths its display.
  const width = 172;
  const height = 84;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { colorSpace: 'display-p3' });
  if (!context) return;
  const target = context.getContextAttributes().colorSpace === 'display-p3' ? 'p3' : 'srgb';
  const pixels = context.createImageData(width, height);
  pixels.data.set(colorPlanePixels(state, plane, showP3, showRec2020, width, height, target));
  context.putImageData(pixels, 0, 0);
  paintedPlanes.set(canvas, key);
}
type ColorPointerEvent = Pick<
  PointerEvent,
  'type' | 'button' | 'isPrimary' | 'pointerId' | 'clientX' | 'clientY' | 'preventDefault'
> & { currentTarget: EventTarget | null };
export function colorPlanePointer(
  event: ColorPointerEvent,
  state: ColorState,
  plane: 'lightness' | 'hue',
): string | undefined {
  const element = event.currentTarget as HTMLElement;
  if (event.type === 'pointerdown') {
    if (event.button !== 0 || !event.isPrimary) return;
    element.setPointerCapture(event.pointerId);
    element.querySelector<HTMLElement>('[role=slider]')?.focus();
  } else if (!element.hasPointerCapture(event.pointerId)) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  event.preventDefault();
  return colorLchPoint(
    state,
    plane,
    (event.clientX - rect.left) / rect.width,
    (event.clientY - rect.top) / rect.height,
  );
}
export function colorPlaneKey(
  event: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'preventDefault'>,
  state: ColorState,
  plane: 'lightness' | 'hue',
): string | undefined {
  const step = event.shiftKey ? 10 : 1;
  let x = plane === 'lightness' ? state.lch[0] : state.lch[2];
  let c = state.lch[1];
  const max = plane === 'lightness' ? 100 : 360;
  switch (event.key) {
    case 'ArrowLeft':
      x -= step;
      break;
    case 'ArrowRight':
      x += step;
      break;
    case 'ArrowUp':
      c += step;
      break;
    case 'ArrowDown':
      c -= step;
      break;
    case 'Home':
      x = 0;
      break;
    case 'End':
      x = max;
      break;
    case 'PageUp':
      c += 10;
      break;
    case 'PageDown':
      c -= 10;
      break;
    default:
      return;
  }
  event.preventDefault();
  return colorLchPoint(state, plane, clamp(x, 0, max) / max, 1 - clamp(c, 0, 150) / 150);
}
export function supportsColorEyeDropper(root: Element): boolean {
  return typeof root.ownerDocument.defaultView?.EyeDropper === 'function';
}
export async function pickScreenColor(
  root: Element,
  signal: AbortSignal,
): Promise<string | undefined> {
  const Constructor = root.ownerDocument.defaultView?.EyeDropper;
  if (!Constructor) return;
  try {
    return (await new Constructor().open({ signal })).sRGBHex;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return;
    throw error;
  }
}

/** @internal Release a transient gamut row after the native form acts, not on focus loss. */
export function releaseColorFeedbackAfterFormAction(
  form: HTMLFormElement,
  release: () => void,
): () => void {
  const events = new AbortController();
  const finish = () => {
    events.abort();
    release();
  };
  for (const type of ['submit', 'reset']) {
    form.addEventListener(type, finish, { capture: true, signal: events.signal });
  }
  // Let the field receive the native draft before an update can restore its value.
  form.getRootNode().addEventListener(
    'input',
    (event) => {
      if (event.isTrusted && event.composedPath().includes(form)) finish();
    },
    { signal: events.signal },
  );
  return () => events.abort();
}
