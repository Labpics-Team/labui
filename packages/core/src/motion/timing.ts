import type { MotionEase } from '@labpics/motion';
import { type MotionSemanticToken, motionSemanticRuntime } from '@labpics/ui-tokens';

export function motionDuration(style: CSSStyleDeclaration, role: MotionSemanticToken) {
  const raw = style.getPropertyValue(`--lab-motion-${role}-duration`).trim();
  if (!raw) return motionSemanticRuntime[role].durationMs;
  const duration = Number.parseFloat(raw) * (raw.endsWith('ms') ? 1 : 1000);
  if (!Number.isFinite(duration) || duration < 0)
    throw new TypeError(`Invalid ${role} duration: ${raw}`);
  return duration;
}

export function motionEase(style: CSSStyleDeclaration, role: MotionSemanticToken): MotionEase {
  const raw = style.getPropertyValue(`--lab-motion-${role}-easing`).trim();
  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(raw);
  if (bezier) {
    const values = (bezier[1] ?? '').split(',').map(Number);
    if (values.length !== 4 || !values.every(Number.isFinite))
      throw new TypeError(`Invalid ${role} easing: ${raw}`);
    return values as [number, number, number, number];
  }
  return /^(linear|ease|ease-in|ease-out|ease-in-out)$/.test(raw)
    ? (raw as MotionEase)
    : motionSemanticRuntime[role].ease;
}
