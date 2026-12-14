import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekdays, type Weekday } from '~/lib/date';
import type { ConfigFields } from '~/pdf/config';
import Itinerary from './itinerary';
import ToggleAccordionItem from './toggle-accordion-item';
import type { DayItineraryHandlers } from './types';

const DAY_ITINERARY_ID_PREFIX = 'day-itinerary-';

interface DayItinerariesProps extends WithTranslation, Pick<ConfigFields, 'dayItineraries' | 'firstDayOfWeek'> {
  handlers: DayItineraryHandlers[];
}

class DayItineraries extends React.PureComponent<DayItinerariesProps> {
  renderDayItinerary = ({ full: dayOfWeek }: Weekday, index: number) => {
    const { dayItineraries, handlers } = this.props;
    const day = dayItineraries[index];
    const dayHandlers = handlers[index];
    if (!day || !dayHandlers) {
      return null;
    }
    const { onCopy, onToggle, ...listHandlers } = dayHandlers;
    return (
      <ToggleAccordionItem
        key={dayOfWeek}
        id={DAY_ITINERARY_ID_PREFIX + index}
        title={dayOfWeek}
        onToggle={onToggle}
        toggledOn={day.isEnabled}
      >
        <Itinerary itinerary={day.items} onCopy={onCopy} {...listHandlers} />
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
