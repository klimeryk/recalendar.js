import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type React from 'react';
import Alert from 'react-bootstrap/Alert';
import Stack from 'react-bootstrap/Stack';

import type { Identified } from '~/lib/id-utils';
import type { ListHandlers } from './types';

interface SortableListProps<T extends Identified> extends Pick<ListHandlers<T>, 'onMove'> {
  emptyMessage: string;
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

export default function SortableList<T extends Identified>({
  emptyMessage,
  items,
  onMove,
  renderItem,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      onMove(active.id, over.id);
    }
  }

  return (
    <Stack gap={2}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map(renderItem)}
          {items.length === 0 && (
            <Alert variant="secondary" className="mb-0">
              {emptyMessage}
            </Alert>
          )}
        </SortableContext>
      </DndContext>
    </Stack>
  );
}
