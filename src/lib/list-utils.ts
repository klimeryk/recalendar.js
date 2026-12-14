import type { UniqueIdentifier } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

import { byId, type Identified, type WithOptionalId, wrapWithId } from '~/lib/id-utils';

export function addItem<T extends Identified>(items: T[], item: WithOptionalId<T>): T[] {
  return [...items, wrapWithId<T>(item)];
}

export function updateItem<T extends Identified>(items: T[], id: string, changes: Partial<Omit<T, 'id'>>): T[] {
  const index = items.findIndex(byId(id));
  const item = items[index];
  if (!item) {
    return items;
  }

  return items.with(index, { ...item, ...changes });
}

export function removeItem<T extends Identified>(items: T[], id: string): T[] {
  const index = items.findIndex(byId(id));
  if (index === -1) {
    return items;
  }

  return items.toSpliced(index, 1);
}

export function moveItem<T extends Identified>(items: T[], oldId: UniqueIdentifier, newId: UniqueIdentifier): T[] {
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
