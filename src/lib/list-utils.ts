import { arrayMove } from '@dnd-kit/sortable';

import { byId, type Identified, type WithOptionalId, wrapWithId } from '~/lib/id-utils';

export function addItem<T extends Identified>(items: T[], item: string | WithOptionalId<T>): T[] {
  return [...items, wrapWithId<T>(item)];
}

export function updateItem<T extends Identified>(items: T[], id: string | undefined, changes: Partial<T>): T[] {
  const index = items.findIndex(byId(id));
  if (index === -1) {
    return items;
  }

  return items.with(index, { ...items[index], ...changes });
}

export function removeItem<T extends Identified>(items: T[], id: string | undefined): T[] {
  const index = items.findIndex(byId(id));
  if (index === -1) {
    return items;
  }

  return items.toSpliced(index, 1);
}

export function moveItem<T extends Identified>(items: T[], oldId: string | number, newId: string | number): T[] {
  const oldIndex = items.findIndex(byId(oldId));
  const newIndex = items.findIndex(byId(newId));
  if (oldIndex === -1 || newIndex === -1) {
    return items;
  }

  return arrayMove(items, oldIndex, newIndex);
}

export function cloneItems<T extends Identified>(items: T[]): T[] {
  return items.map(({ id, ...item }) => wrapWithId<T>(item));
}
