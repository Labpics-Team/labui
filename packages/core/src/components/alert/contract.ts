export type LabAlertTone = 'neutral' | 'danger';
export type LabAlertPriority = 'polite' | 'assertive';
export type LabAlertStackCount = 1 | 2 | 3;

/** Urgency is independent of colour. Routine updates remain polite. */
export function alertRole(priority: LabAlertPriority): 'status' | 'alert' {
  return priority === 'assertive' ? 'alert' : 'status';
}

export function alertStackCount(count: number): LabAlertStackCount {
  return Number.isFinite(count)
    ? (Math.min(3, Math.max(1, Math.trunc(count))) as LabAlertStackCount)
    : 1;
}
