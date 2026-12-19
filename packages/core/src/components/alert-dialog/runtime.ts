import { mountMaterialRuntime, mountSurfaceShape } from '@labpics/ui-materials';
import { alertDialogProfile } from '@labpics/ui-tokens';

/** Only surface paint/contour; Dialog remains the one modal focus/dismiss executor. */
export function mountAlertDialogSurface(element: HTMLElement): () => void {
  const shape = mountSurfaceShape(element, {
    smoothing: alertDialogProfile.cornerSmoothing,
    strokeAlignment: 'center',
  });
  let disposeMaterial: () => void;
  try {
    disposeMaterial = mountMaterialRuntime(element);
  } catch (error) {
    shape.destroy();
    throw error;
  }
  return () => {
    try {
      disposeMaterial();
    } finally {
      shape.destroy();
    }
  };
}
