import type { Dayjs } from 'dayjs/esm';

import { getWeekId } from '~/lib/date';
import type PdfConfig from '~/pdf/config';
import { byDayOfWeek } from '~/pdf/config';
import { isRendered } from '~/pdf/utils';

export function dayPageLink(date: Dayjs, config: PdfConfig) {
  const dayLink = findEnabledDayPageLink(date, config, 1);
  if (dayLink) {
    return dayLink;
  }

  if (config.isWeekOverviewEnabled) {
    // This ensures that we use the correct year for things like week 52
    // that has days from this and next year
    return weekOverviewLink(date.startOf('week'), config);
  }

  if (config.isMonthOverviewEnabled) {
    return monthOverviewLink(date, config);
  }

  return '';
}

export function nextDayPageLink(date: Dayjs, config: PdfConfig) {
  const currentDate = date.add(1, 'day');
  return findEnabledDayPageLink(currentDate, config, 1);
}

export function previousDayPageLink(date: Dayjs, config: PdfConfig) {
  const currentDate = date.subtract(1, 'day');
  return findEnabledDayPageLink(currentDate, config, -1);
}

function findEnabledDayPageLink(date: Dayjs, config: PdfConfig, step: number) {
  for (let i = 0; i < config.dayItineraries.length; i++) {
    const currentDayItinerary = config.dayItineraries.find(byDayOfWeek(date.day()));
    if (!currentDayItinerary?.isEnabled) {
      date = date.add(step, 'day');
      continue;
    }

    if (!isRendered(date, config)) {
      return '';
    }

    return 'day-' + date.format('DDMMYYYY');
  }

  return '';
}

export function monthOverviewLink(date: Dayjs, config: PdfConfig): string {
  if (config.isMonthOverviewEnabled) {
    return isRendered(date.date(1), config) ? 'month-' + date.format('MMYYYY') : '';
  }

  const dayLink = findEnabledDayPageLink(date.date(1), config, 1);
  if (dayLink) {
    return dayLink;
  }

  if (config.isWeekOverviewEnabled) {
    // This ensures that we use the correct year for things like week 52
    // that has days from this and next year
    return weekOverviewLink(date.date(1).startOf('week'), config);
  }

  return '';
}

export function weekOverviewLink(date: Dayjs, config: PdfConfig): string {
  if (config.isWeekOverviewEnabled) {
    return isRendered(date.startOf('week'), config) ? 'week-overview-' + getWeekId(date) : '';
  }

  const dayLink = findEnabledDayPageLink(date.weekday(0), config, 1);
  if (dayLink) {
    return dayLink;
  }

  if (config.isMonthOverviewEnabled) {
    return monthOverviewLink(date, config);
  }

  return '';
}

export function weekRetrospectiveLink(date: Dayjs, config: PdfConfig) {
  if (!config.isWeekRetrospectiveEnabled || !isRendered(date.startOf('week'), config)) {
    return '';
  }

  return 'week-retrospective-' + getWeekId(date);
}

export function yearOverviewLink() {
  return 'year-overview';
}

export function yearNotesLink(date: Dayjs) {
  return 'year-notes-' + date.format('YYYY');
}
