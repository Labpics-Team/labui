/**
 * Recombine three displaced samples in premultiplied sRGB.
 * A = max(aR, aG, aB), P = (aR*r, aG*g, aB*b).
 *
 * Screen of disjoint channels adds their premultiplied values without
 * clipping, but gives coverage U = 1 - product(1 - ai). Recover the
 * smallest coverage containing all three samples by subtracting U-A.
 * Equal-alpha and opaque samples keep their original coverage.
 */
const channels = ['R', 'G', 'B'] as const;
const matrix = (input: string, values: string, result: string) =>
  `<feColorMatrix in="${input}" type="matrix" values="${values}" result="${result}"/>`;
const blackAlpha = '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0';
// feColorMatrix operates on straight colors. Encode alpha as opaque gray
// to let lighten compute max coverage independently of sampled color.
const alphaAsGray = '0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1';
const grayAsAlpha = '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0';
const subtract = (a: string, b: string, result?: string) =>
  `<feComposite in="${a}" in2="${b}" operator="arithmetic" k2="1" k3="-1"${result ? ` result="${result}"` : ''}/>`;

export const chromaticCompositeMarkup = [
  ...channels.flatMap((channel, index) => {
    const rows = channels.map((_, row) =>
      [...channels.map((__, column) => Number(row === index && column === index)), 0, 0].join(' '),
    );
    return [
      matrix(`d${channel}`, [...rows, '0 0 0 1 0'].join('  '), `c${channel}`),
      matrix(`d${channel}`, alphaAsGray, `a${channel}`),
    ];
  }),
  '<feBlend in="cR" in2="cG" mode="screen" result="cRG"/>',
  '<feBlend in="cRG" in2="cB" mode="screen" result="color"/>',
  '<feBlend in="aR" in2="aG" mode="lighten" result="aRG"/>',
  '<feBlend in="aRG" in2="aB" mode="lighten" result="maxCoverage"/>',
  matrix('maxCoverage', grayAsAlpha, 'coverage'),
  matrix('color', blackAlpha, 'unionCoverage'),
  subtract('unionCoverage', 'coverage', 'excessCoverage'),
  subtract('color', 'excessCoverage'),
].join('');
