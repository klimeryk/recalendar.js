import { nanoid } from 'nanoid';

export interface Identified {
  id: string;
}

export type WithOptionalId<T extends Identified> = Omit<T, 'id'> & Partial<Identified>;

export function wrapWithId<T extends Identified>(value: WithOptionalId<T>): T {
  if (Object.hasOwn(value, 'id')) {
    return value as T;
  }
  return { id: nanoid(), ...value } as T;
}

export function byId(idToSearchFor: string | number | undefined) {
  return ({ id }: Identified) => id === idToSearchFor;
}
