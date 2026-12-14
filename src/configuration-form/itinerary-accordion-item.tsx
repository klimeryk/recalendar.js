import React from 'react';
import Accordion from 'react-bootstrap/Accordion';

import type { ItineraryItem } from '~/lib/itinerary-utils';
import Itinerary from './itinerary';
import type { ListHandlers } from './types';

interface ItineraryAccordionItemProps extends ListHandlers {
  field: string;
  itinerary: ItineraryItem[];
  title: string;
}

function ItineraryAccordionItem({
  field,
  itinerary,
  onAdd,
  onChange,
  onDragEnd,
  onRemove,
  title,
}: ItineraryAccordionItemProps) {
  return (
    <Accordion.Item eventKey={field}>
      <Accordion.Header>{title}</Accordion.Header>
      <Accordion.Body>
        <Itinerary
          field={field}
          itinerary={itinerary}
          onAdd={onAdd}
          onChange={onChange}
          onDragEnd={onDragEnd}
          onRemove={onRemove}
        />
      </Accordion.Body>
    </Accordion.Item>
  );
}

export default React.memo(ItineraryAccordionItem);
