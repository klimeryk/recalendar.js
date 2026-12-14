import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekdays, type Weekday } from '~/lib/date';
import type { ConfigFields } from '~/pdf/config';
import Itinerary from './itinerary';
import ToggleAccordionItem from './toggle-accordion-item';
import type { DayItineraryHandlers } from './types';

export const DAY_ITINERARY_ID_PREFIX = 'day-itinerary-';

type DayItinerariesProps = WithTranslation &
  DayItineraryHandlers &
  Pick<ConfigFields, 'dayItineraries' | 'firstDayOfWeek'>;

class DayItineraries extends React.PureComponent<DayItinerariesProps> {
  renderDayItinerary = ({ full: dayOfWeek }: Weekday, index: number) => {
    const { dayItineraries, onAdd, onChange, onCopy, onDragEnd, onRemove, onToggle } = this.props;
    return (
      <ToggleAccordionItem
        key={dayOfWeek}
        id={DAY_ITINERARY_ID_PREFIX + index}
        title={dayOfWeek}
        onToggle={onToggle}
        toggledOn={dayItineraries[index].isEnabled}
      >
        <Itinerary
          field={index.toString()}
          itinerary={dayItineraries[index].items}
          onAdd={onAdd}
          onChange={onChange}
          onDragEnd={onDragEnd}
          onRemove={onRemove}
          onCopy={onCopy}
        />
      </ToggleAccordionItem>
    );
  };

  render() {
    const { firstDayOfWeek, t } = this.props;
    return (
      <Accordion.Item eventKey="dayItineraries">
        <Accordion.Header>{t('configuration.day.title')}</Accordion.Header>
        <Accordion.Body>
          <Accordion defaultActiveKey="0">{getWeekdays(firstDayOfWeek).map(this.renderDayItinerary)}</Accordion>
        </Accordion.Body>
      </Accordion.Item>
    );
  }
}

export default withTranslation('app')(DayItineraries);
