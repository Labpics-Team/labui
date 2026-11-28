/** Completion is supplied by the application after the real operation finishes. */
export type LabDragButtonState = 'idle' | 'loading' | 'success' | 'error';
export interface LabDragConfirmDetails {
  source: 'drag' | 'activation';
}
