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
import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { useTranslation } from 'react-i18next';

import type { ListItem } from '~/pdf/config';
import SortableItem from './sortable-item';
import type { ListHandlers } from './types';

interface ItemsListProps extends ListHandlers<ListItem> {
  eventKey: string;
  items: ListItem[];
  title: string;
}

function ItemsList({ eventKey, items, title, onAdd, onChange, onMove, onRemove }: ItemsListProps) {
  const { t } = useTranslation('app');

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

  function renderItem({ id, value }: ListItem) {
    return <SortableItem key={id} id={id} value={value} onChange={onChange} onRemove={onRemove} />;
  }

  return (
    <Accordion.Item eventKey={eventKey}>
      <Accordion.Header>{title}</Accordion.Header>
      <Accordion.Body>
        <Stack gap={2}>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items} strategy={verticalListSortingStrategy}>
              {items.map(renderItem)}
              {items.length === 0 && (
                <Alert variant="secondary" className="mb-0">
                  {t('configuration.items-list.empty')}
                </Alert>
              )}
            </SortableContext>
          </DndContext>
        </Stack>
        <Stack direction="horizontal" className="mt-3">
          <Button variant="outline-secondary" onClick={() => onAdd({ value: '' })}>
            {t('configuration.items-list.button.item')}
          </Button>
        </Stack>
      </Accordion.Body>
    </Accordion.Item>
  );
}

export default React.memo(ItemsList);
