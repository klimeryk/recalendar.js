import React from 'react';
import Accordion from 'react-bootstrap/Accordion';

import type { ItineraryItem } from '~/lib/itinerary-utils';
import Itinerary from './itinerary';
import type { ListHandlers } from './types';

interface ItineraryAccordionItemProps extends ListHandlers<ItineraryItem> {
  eventKey: string;
  itinerary: ItineraryItem[];
  title: string;
}

function ItineraryAccordionItem({
  eventKey,
  itinerary,
  onAdd,
  onChange,
  onMove,
  onRemove,
  title,
}: ItineraryAccordionItemProps) {
  return (
    <Accordion.Item eventKey={eventKey}>
      <Accordion.Header>{title}</Accordion.Header>
      <Accordion.Body>
        <Itinerary itinerary={itinerary} onAdd={onAdd} onChange={onChange} onMove={onMove} onRemove={onRemove} />
      </Accordion.Body>
    </Accordion.Item>
  );
}

export default React.memo(ItineraryAccordionItem);
