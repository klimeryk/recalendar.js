import type { UniqueIdentifier } from '@dnd-kit/core';
import type React from 'react';

import type { Identified, WithOptionalId } from '~/lib/id-utils';
import type { ItineraryItem } from '~/lib/itinerary-utils';

export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export type FieldChangeHandler = React.ChangeEventHandler<FieldElement>;

export type ToggleHandler = (checked: boolean) => void;

export interface ListHandlers<T extends Identified> {
  onAdd: (item: WithOptionalId<T>) => void;
  onChange: (id: string, changes: Partial<Omit<T, 'id'>>) => void;
  onMove: (oldId: UniqueIdentifier, newId: UniqueIdentifier) => void;
  onRemove: (id: string) => void;
}

export interface DayItineraryHandlers extends ListHandlers<ItineraryItem> {
  onCopy: () => void;
  onToggle: ToggleHandler;
}
