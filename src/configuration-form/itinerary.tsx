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
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Stack from 'react-bootstrap/Stack';
import { useTranslation } from 'react-i18next';
import {
  createItineraryItem,
  ITINERARY_ITEM,
  ITINERARY_LINES,
  ITINERARY_NEW_PAGE,
  type ItineraryItem,
  type ItineraryType,
} from '~/lib/itinerary-utils';
import SortableItineraryRow from './sortable-itinerary-row';
import type { ListHandlers } from './types';

interface ItineraryProps extends ListHandlers<ItineraryItem> {
  itinerary: ItineraryItem[];
  onCopy?: () => void;
}

function Itinerary({ itinerary, onAdd, onChange, onCopy, onMove, onRemove }: ItineraryProps) {
  const { t } = useTranslation('app');

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      onMove(active.id, over.id);
    }
  }

  function handleAdd(type: ItineraryType) {
    onAdd(createItineraryItem(type));
  }

  function renderRow({ id, value, type, prefix }: ItineraryItem) {
    return (
      <SortableItineraryRow
        key={id}
        id={id}
        type={type}
        value={value}
        prefix={prefix}
        onChange={onChange}
        onRemove={onRemove}
      />
    );
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  return (
    <>
      <Stack gap={2}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={itinerary} strategy={verticalListSortingStrategy}>
            {itinerary.map(renderRow)}
            {itinerary.length === 0 && (
              <Alert variant="secondary" className="mb-0">
                {t('configuration.itinerary.empty')}
              </Alert>
            )}
          </SortableContext>
        </DndContext>
      </Stack>
      <Stack direction="horizontal" className="mt-3" gap={3}>
        <ButtonGroup>
          <Button variant="outline-secondary" onClick={() => handleAdd(ITINERARY_ITEM)}>
            {t('configuration.itinerary.button.item')}
          </Button>
          <Button variant="outline-secondary" onClick={() => handleAdd(ITINERARY_LINES)}>
            {t('configuration.itinerary.button.lines')}
          </Button>
          <Button variant="outline-secondary" onClick={() => handleAdd(ITINERARY_NEW_PAGE)}>
            {t('configuration.itinerary.button.page')}
          </Button>
        </ButtonGroup>
      </Stack>
      {onCopy && (
        <Button variant="outline-danger" className="mt-3" onClick={onCopy}>
          {t('configuration.itinerary.button.copy')}
        </Button>
      )}
    </>
  );
}

export default React.memo(Itinerary);
