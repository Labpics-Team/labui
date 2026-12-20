import { createContext } from 'react';

/** A returning checkbox starts with the group's accepted choice, not its reset default. */
export const ChoiceboxInitialSelection = createContext<
  ((input: HTMLInputElement) => boolean | undefined) | undefined
>(undefined);
