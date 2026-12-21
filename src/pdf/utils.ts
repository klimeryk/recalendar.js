import dayjs, { type Dayjs } from 'dayjs/esm';
import { getPageSizeInPoints } from '~/lib/device-utils';
import { ITINERARY_NEW_PAGE, type ItineraryItem } from '~/lib/itinerary-utils';
import { getHorizontalSidebarOffset } from '~/lib/sidebar-utils';
import type { PdfConfig } from '~/pdf/config';

interface CalendarRange {
  first: Dayjs;
  last: Dayjs;
}

export function splitItemsByPages(items: ItineraryItem[]) {
  let currentPage: ItineraryItem[] = [];
  const pages: [ItineraryItem[], ...ItineraryItem[][]] = [currentPage];

  for (const item of items) {
    if (item.type === ITINERARY_NEW_PAGE) {
      currentPage = [];
      pages.push(currentPage);
      continue;
    }

    currentPage.push(item);
  }

  return pages;
}

export function getAvailableWidth(config: PdfConfig) {
  const [pageWidth] = getPageSizeInPoints(config);
  return pageWidth - getHorizontalSidebarOffset(config);
}

export function getCalendarStartDate({ year, month }: { year: number; month: number }) {
  return dayjs.utc({ year, month, day: 1 });
}

export function getRenderedMonthCount(config: PdfConfig) {
  return config.isPreview ? 1 : config.monthCount;
}

export function isRenderedMonth(date: Dayjs, config: PdfConfig) {
  const startDate = getCalendarStartDate(config);
  const endDate = startDate.add(getRenderedMonthCount(config), 'months');
  return !date.isBefore(startDate, 'month') && date.isBefore(endDate, 'month');
}

const renderedRanges = new WeakMap<PdfConfig, CalendarRange>();
const calendarRanges = new WeakMap<PdfConfig, CalendarRange>();

function getRange(cache: WeakMap<PdfConfig, CalendarRange>, config: PdfConfig, monthCount: number) {
  let range = cache.get(config);
  if (!range) {
    const startDate = getCalendarStartDate(config);
    range = {
      first: startDate.startOf('week'),
      last: startDate
        .add(monthCount - 1, 'months')
        .endOf('month')
        .endOf('week'),
    };
    cache.set(config, range);
  }

  return range;
}

function isInRange(date: Dayjs, { first, last }: CalendarRange) {
  return !date.isBefore(first, 'day') && !date.isAfter(last, 'day');
}

export function isRendered(date: Dayjs, config: PdfConfig) {
  return isInRange(date, getRange(renderedRanges, config, getRenderedMonthCount(config)));
}

export function isInCalendarRange(date: Dayjs, config: PdfConfig) {
  return isInRange(date, getRange(calendarRanges, config, config.monthCount));
}
