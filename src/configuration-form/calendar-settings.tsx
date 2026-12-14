import dayjs from 'dayjs/esm';
import React from 'react';
import Form from 'react-bootstrap/Form';
import ListGroup from 'react-bootstrap/ListGroup';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekdays } from '~/lib/date';
import type { ConfigFields } from '~/pdf/config';
import type { FieldChangeHandler } from './types';

interface CalendarSettingsProps
  extends WithTranslation,
    Pick<ConfigFields, 'year' | 'month' | 'firstDayOfWeek' | 'monthCount' | 'weekendDays'> {
  onChange: FieldChangeHandler;
  onWeekendChange: (dayOfWeek: number, checked: boolean) => void;
}

class CalendarSettings extends React.PureComponent<CalendarSettingsProps> {
  renderMonths() {
    return dayjs
      .localeData()
      .months()
      .map((month, index) => (
        <option key={month} value={index}>
          {month}
        </option>
      ));
  }

  renderDaysOfWeek() {
    return getWeekdays(this.props.firstDayOfWeek).map(({ full, index }) => (
      <option key={full} value={index}>
        {full}
      </option>
    ));
  }

  renderWeekendSelection() {
    const { firstDayOfWeek, weekendDays, onWeekendChange } = this.props;
    return getWeekdays(firstDayOfWeek).map(({ full, index }) => (
      <ListGroup.Item key={full}>
        <Form.Check
          id={'weekend-' + index}
          type="checkbox"
          label={full}
          checked={weekendDays.includes(index)}
          onChange={(event) => onWeekendChange(index, event.target.checked)}
        />
      </ListGroup.Item>
    ));
  }

  render() {
    const { year, month, firstDayOfWeek, monthCount, onChange, t } = this.props;
    return (
      <>
        <Form.Group controlId="year">
          <Form.Label>{t('configuration.general.year')}</Form.Label>
          <Form.Control type="number" value={year} onChange={onChange} />
        </Form.Group>
        <Form.Group controlId="month">
          <Form.Label>{t('configuration.general.starting-month.label')}</Form.Label>
          <Form.Select value={month} onChange={onChange} data-type="number">
            {this.renderMonths()}
          </Form.Select>
          <Form.Text className="text-muted">{t('configuration.general.starting-month.description')}</Form.Text>
        </Form.Group>
        <Form.Group controlId="firstDayOfWeek">
          <Form.Label>{t('configuration.general.first-day-of-week')}</Form.Label>
          <Form.Select value={firstDayOfWeek} onChange={onChange} data-type="number">
            {this.renderDaysOfWeek()}
          </Form.Select>
        </Form.Group>
        <Form.Group controlId="monthCount">
          <Form.Label>{t('configuration.general.month-count.label')}</Form.Label>
          <Form.Control type="number" value={monthCount} onChange={onChange} min={1} />
          <Form.Text className="text-muted">{t('configuration.general.month-count.description')}</Form.Text>
        </Form.Group>
        <Form.Label>{t('configuration.general.weekend')}</Form.Label>
        <ListGroup>{this.renderWeekendSelection()}</ListGroup>
      </>
    );
  }
}

export default withTranslation('app')(CalendarSettings);
