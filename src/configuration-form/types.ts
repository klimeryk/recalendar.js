import type { UniqueIdentifier } from '@dnd-kit/core';
import type React from 'react';

export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export type FieldChangeHandler = React.ChangeEventHandler<FieldElement>;

export type DatasetEventHandler = (event: React.SyntheticEvent<HTMLElement>) => void;

export type ValueEventHandler = (event: React.SyntheticEvent<HTMLElement & { value: string }>) => void;

export type ToggleHandler = React.ChangeEventHandler<HTMLInputElement>;

export interface ListDragEnd {
  field: string;
  oldId: UniqueIdentifier;
  newId: UniqueIdentifier;
}

export interface ListHandlers {
  onAdd: DatasetEventHandler;
  onChange: ValueEventHandler;
  onDragEnd: (change: ListDragEnd) => void;
  onRemove: DatasetEventHandler;
}

export interface DayItineraryHandlers extends ListHandlers {
  onCopy: DatasetEventHandler;
  onToggle: ToggleHandler;
}
