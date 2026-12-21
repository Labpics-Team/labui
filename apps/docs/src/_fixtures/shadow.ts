import { ELEVATION_SHAPES, LIGHT_ANGLE_VAR, composeElevation } from '@labpics/ui-shadow';

const root = document.documentElement;
const themeToggle = document.querySelector<HTMLButtonElement>('[data-testid="theme-toggle"]');

if (themeToggle) {
  const setTheme = (dark: boolean) => {
    root.dataset.theme = dark ? 'dark' : 'light';
    themeToggle.textContent = dark ? 'Switch to light' : 'Switch to dark';
  };
  setTheme(root.dataset.theme === 'dark');
  themeToggle.addEventListener('click', () => setTheme(root.dataset.theme !== 'dark'));
}

const angle = document.querySelector<HTMLInputElement>('[data-testid="angle-input"]');
const output = document.querySelector<HTMLOutputElement>('[data-testid="angle-output"]');
if (angle && output) {
  let projected = false;
  const applyAngle = () => {
    const degrees = angle.valueAsNumber;
    root.style.setProperty(LIGHT_ANGLE_VAR, `${degrees}deg`);
    output.value = `${degrees}°`;

    // The projected formula follows the angle token. Crossing zero restores the authored CSS.
    if (projected === (degrees !== 0)) return;
    projected = degrees !== 0;
    for (const shape of ELEVATION_SHAPES) {
      const value = projected ? composeElevation(shape, degrees) : '';
      // Roles inherit the size token. Size classes resolve tint on the card itself.
      root.style.setProperty(`--lab-shadow-${shape.name}`, value);
      for (const card of document.querySelectorAll<HTMLElement>(
        `main .card.lab-shadow-${shape.name}`,
      )) {
        card.style.boxShadow = value;
      }
    }
  };

  applyAngle();
  angle.addEventListener('input', applyAngle);
}
