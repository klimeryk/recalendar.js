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
import { ITINERARY_ITEM, ITINERARY_LINES, ITINERARY_NEW_PAGE, type ItineraryItem } from '~/lib/itinerary-utils';
import SortableItineraryRow from './sortable-itinerary-row';
import type { DatasetEventHandler, ListHandlers } from './types';

interface ItineraryProps extends ListHandlers {
  field: string;
  itinerary: ItineraryItem[];
  onCopy?: DatasetEventHandler;
}

function Itinerary(props: ItineraryProps) {
  const { t } = useTranslation('app');

  function handleDragEnd(event: DragEndEvent) {
    if (!event.over) {
      return;
    }

    const oldId = event.active.id;
    const newId = event.over.id;

    if (oldId !== newId) {
      props.onDragEnd({ oldId, newId, field });
    }
  }

  function renderRow({ id, value, type, prefix }: ItineraryItem) {
    return (
      <SortableItineraryRow
        key={id}
        field={props.field}
        id={id}
        type={type}
        value={value}
        prefix={prefix}
        onChange={props.onChange}
        onRemove={props.onRemove}
      />
    );
  }

  const { field, itinerary, onAdd, onCopy } = props;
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
          <Button variant="outline-secondary" onClick={onAdd} data-type={ITINERARY_ITEM} data-field={field}>
            {t('configuration.itinerary.button.item')}
          </Button>
          <Button variant="outline-secondary" onClick={onAdd} data-type={ITINERARY_LINES} data-field={field}>
            {t('configuration.itinerary.button.lines')}
          </Button>
          <Button variant="outline-secondary" onClick={onAdd} data-type={ITINERARY_NEW_PAGE} data-field={field}>
            {t('configuration.itinerary.button.page')}
          </Button>
        </ButtonGroup>
      </Stack>
      {onCopy && (
        <Button variant="outline-danger" className="mt-3" onClick={onCopy} data-field={field}>
          {t('configuration.itinerary.button.copy')}
        </Button>
      )}
    </>
  );
}

export default React.memo(Itinerary);
