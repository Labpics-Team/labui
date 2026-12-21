import { version } from 'react';

// React 18 forwards a string as HTML; React 19 recognizes the boolean inert prop.
export const inertAttribute: Record<string, '' | true> = {
  inert: Number.parseInt(version, 10) >= 19 ? true : '',
};
