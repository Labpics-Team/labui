/**
 * Shared optical geometry for a single-row control. Renderers supply the row's
 * height, radius, text inset and icon size; the rule owns the derived edges.
 *
 * The corner removes 2 * r² * deficit from each side. Dividing by the height
 * gives the extra text inset. tan(atan2(r, h)) is r / h without CSS typed
 * division, so Firefox and the other engines use the same calculation.
 *
 * Coordinates refer to the outer silhouette. A physical layout border can be
 * subtracted with --_lab-optical-border; a painted border leaves it at zero.
 * Width and radius are bounded by the nominal row height. Wrapped labels can
 * grow vertically without a clipping mask or a content measurement loop.
 */
// For a convex superellipse, q = 2^-K and the lost corner area is
// 1 - Gamma(1+q)^2 / Gamma(1+2q). q² * Horner(q) avoids a browser-side Gamma
// implementation. A 100001-point grid on 0 <= q <= 1 observes an absolute
// error below 1.04e-5; this is a numerical check, not a continuous error bound.
// K=0 (bevel), K=1 (circle), and the square limit are interpolation anchors.
// The live CSS expression follows theme changes to K without JS or a paired
// token that could go stale. See docs/reference/optical-geometry.md.
const cornerAreaCoefficients = [
  1.644934066848226, -2.403229017432792, 2.41282278073027, -2.09203155029168, 1.488304323352009,
  -0.705710329736847, 0.1549097265308147,
] as const;
const cornerAreaPolynomial = cornerAreaCoefficients
  .map(String)
  .reduceRight((tail, coefficient) => `(${coefficient} + var(--_lab-optical-q) * ${tail})`);

export const controlGeometryCss = /* css */ `
  /* Resolve mixed rem/px inputs before atan2: Firefox requires its arguments
     to have compatible computed units. theme.css installs these registrations
     in document scope, including before Lit SSR hydrates. */
  @property --_lab-optical-height {
    syntax: '<length>';
    inherits: true;
    initial-value: 0px;
  }

  @property --_lab-optical-used-radius {
    syntax: '<length>';
    inherits: true;
    initial-value: 0px;
  }

  :where([data-lab-optical]) {
    --_lab-optical-deficit: calc(1 - pi / 4);
    --_lab-optical-border: 0px;
    --_lab-optical-used-radius: clamp(0px, var(--_lab-optical-radius), calc(var(--_lab-optical-height) / 2));
    --_lab-optical-correction: calc(2 * var(--_lab-optical-used-radius) * var(--_lab-optical-deficit) * tan(atan2(var(--_lab-optical-used-radius), var(--_lab-optical-height))));
    --_lab-optical-text-edge: calc(var(--_lab-optical-inset) + var(--_lab-optical-correction));
    --_lab-optical-icon-edge: max(0px, calc((var(--_lab-optical-height) - var(--_lab-optical-icon)) / 2));
    --_lab-optical-icon-shift: calc(var(--_lab-optical-icon-edge) - var(--_lab-optical-text-edge));
    --_lab-optical-start-edge: var(--_lab-optical-text-edge);
    --_lab-optical-end-edge: var(--_lab-optical-text-edge);
    --_lab-optical-min-inline: var(--_lab-optical-height);
  }

  /* Inputs are low-specificity defaults; the applied component geometry must
     still win over tag resets. Repeated imports cannot erase consumer inputs. */
  [data-lab-optical] {
    min-inline-size: var(--_lab-optical-min-inline);
    min-block-size: var(--_lab-optical-height);
    border-radius: var(--_lab-optical-used-radius);
    padding-inline-start: max(0px, calc(var(--_lab-optical-start-edge) - var(--_lab-optical-border, 0px)));
    padding-inline-end: max(0px, calc(var(--_lab-optical-end-edge) - var(--_lab-optical-border, 0px)));
  }

  @supports (corner-shape: superellipse(1)) {
    [data-lab-optical] {
      --_lab-optical-k: max(0, var(--lab-radius-corner-k, 1.1));
      --_lab-optical-q: pow(2, calc(-1 * var(--_lab-optical-k)));
      --_lab-optical-deficit: clamp(0, calc(var(--_lab-optical-q) * var(--_lab-optical-q) * ${cornerAreaPolynomial}), 0.5);
      corner-shape: superellipse(var(--_lab-optical-k));
    }
    [data-lab-optical]::before,
    [data-lab-optical]::after {
      corner-shape: inherit;
    }
  }
`;
