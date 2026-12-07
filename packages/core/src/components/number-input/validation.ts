/** NumberInput uses a text input for formatted editing; HTML cannot enforce its
 * numeric bounds. This shared rule projects them into native form validation.
 */
export function numberInputValidationMessage(
  value: string,
  valueAsNumber: number,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
): string {
  if (value === '') return '';
  if (!Number.isFinite(valueAsNumber)) return 'Enter a number.';
  if (valueAsNumber < min) return `Value must be at least ${min}.`;
  if (valueAsNumber > max) return `Value must be at most ${max}.`;
  return '';
}
