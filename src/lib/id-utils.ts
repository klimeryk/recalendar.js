import { nanoid } from 'nanoid';

export interface Identified {
  id: string;
}

export type WithOptionalId<T extends Identified> = Omit<T, 'id'> & Partial<Identified>;

export function wrapWithId<T extends Identified>(value: string | WithOptionalId<T>): T {
  if (typeof value === 'object' && Object.hasOwn(value, 'id')) {
    return value as T;
  }
  return {
    id: nanoid(),
    ...(typeof value === 'object' ? value : { value }),
  } as T;
}

export function byId(idToSearchFor: string | number | undefined) {
  return ({ id }: Identified) => id === idToSearchFor;
}
