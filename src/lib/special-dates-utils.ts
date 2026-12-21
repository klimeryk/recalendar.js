import dayjs from 'dayjs/esm';

import type { Identified } from '~/lib/id-utils';

export const HOLIDAY_DAY_TYPE = 'holiday';
export const EVENT_DAY_TYPE = 'event';

export type SpecialDateType = typeof HOLIDAY_DAY_TYPE | typeof EVENT_DAY_TYPE;

export interface SpecialDate extends Identified {
  date: string;
  value: string;
  type: SpecialDateType;
  holidayName?: string;
}

export function isHoliday({ type }: Pick<SpecialDate, 'type'>) {
  return type === HOLIDAY_DAY_TYPE;
}
export function isEvent({ type }: Pick<SpecialDate, 'type'>) {
  return type === EVENT_DAY_TYPE;
}

export function findByDate(dateToSearchFor: string) {
  return ({ date }: Pick<SpecialDate, 'date'>) => date === dateToSearchFor;
}

export const DATE_FORMAT = 'MM-DD';

export function getDedupeKey({ date, holidayName, value }: { date: string; holidayName?: string; value?: string }) {
  const name = (holidayName ?? value ?? '').trim().toLowerCase();
  return `${date}|${name}`;
}

export function getSpannedYears({ year, month, monthCount }: { year: number; month: number; monthCount: number }) {
  const firstDay = dayjs({ year, month, day: 1 }).startOf('week');
  const lastDay = dayjs({ year, month, day: 1 }).add(monthCount, 'months').subtract(1, 'day');
  const years: number[] = [];
  for (let current = firstDay.year(); current <= lastDay.year(); current++) {
    years.push(current);
  }
  return years;
}

export function formatYearRange(years: number[]) {
  if (years.length === 0) {
    return '';
  }

  return years.length === 1 ? String(years[0]) : `${years[0]}-${years[years.length - 1]}`;
}
