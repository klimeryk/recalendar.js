import dayjs from 'dayjs/esm';
import { t } from 'i18next';

import { getPageProperties, type PageProperties, REMARKABLE } from '~/lib/device-utils';
import { type Identified, type WithOptionalId, wrapWithId } from '~/lib/id-utils';
import { ITINERARY_ITEM, ITINERARY_LINES, type ItineraryItem } from '~/lib/itinerary-utils';
import {
  AUTOMATIC_SPACING,
  DEFAULT_LINE_HEIGHT_PIXELS,
  DEFAULT_LINE_OPACITY,
  LINED,
  type LineStyleSettings,
  normalizeLineStyle,
} from '~/lib/line-styles';
import { SIDEBAR_LEFT, type SidebarSettings } from '~/lib/sidebar-utils';
import { EVENT_DAY_TYPE, HOLIDAY_DAY_TYPE, type SpecialDate } from '~/lib/special-dates-utils';
import { LATO } from '~/pdf/lib/fonts';

export interface ListItem {
  id: string;
  value: string;
}

export interface DayItinerary {
  dayOfWeek: number;
  items: ItineraryItem[];
  isEnabled: boolean;
}

export function byDayOfWeek(dayOfWeek: number) {
  return (dayItinerary: Pick<DayItinerary, 'dayOfWeek'>) => dayItinerary.dayOfWeek === dayOfWeek;
}

export interface ConfigFields extends PageProperties, SidebarSettings, LineStyleSettings {
  device: string;
  fontFamily: string;
  year: number;
  month: number;
  firstDayOfWeek: number;
  monthCount: number;
  weekendDays: number[];
  isLeftHanded: boolean;
  isYearNotesEnabled: boolean;
  yearNotesItinerary: ItineraryItem[];
  isMonthOverviewEnabled: boolean;
  habits: ListItem[];
  monthItinerary: ItineraryItem[];
  isWeekOverviewEnabled: boolean;
  todos: ListItem[];
  dayItineraries: DayItinerary[];
  isWeekRetrospectiveEnabled: boolean;
  weekRetrospectiveItinerary: ItineraryItem[];
  specialDates: SpecialDate[];
}

export type ListField =
  | 'habits'
  | 'todos'
  | 'yearNotesItinerary'
  | 'monthItinerary'
  | 'weekRetrospectiveItinerary'
  | 'specialDates';

export type PdfConfig = ConfigFields & {
  isPreview?: boolean;
  language?: string;
};

interface DayItineraryInput extends Omit<DayItinerary, 'items'> {
  items: WithOptionalId<ItineraryItem>[];
}

type ConfigInput = Omit<ConfigFields, ListField | 'dayItineraries'> & {
  [F in ListField]: WithOptionalId<ConfigFields[F][number]>[];
} & {
  dayItineraries: DayItineraryInput[];
};

export type PdfConfigOverrides = Partial<ConfigInput> & {
  language?: string;
};

const CONFIG_FIELDS = Object.keys({
  device: true,
  dpi: true,
  pageSize: true,
  fontFamily: true,
  year: true,
  month: true,
  firstDayOfWeek: true,
  monthCount: true,
  weekendDays: true,
  isLeftHanded: true,
  sidebarPosition: true,
  sidebarOffset: true,
  isYearNotesEnabled: true,
  yearNotesItinerary: true,
  isMonthOverviewEnabled: true,
  habits: true,
  monthItinerary: true,
  isWeekOverviewEnabled: true,
  todos: true,
  dayItineraries: true,
  isWeekRetrospectiveEnabled: true,
  weekRetrospectiveItinerary: true,
  specialDates: true,
  lineStyle: true,
  lineHeightPixels: true,
  lineSpacingPixels: true,
  lineOpacity: true,
} satisfies Record<keyof ConfigFields, true>) as (keyof ConfigFields)[];

export { DEFAULT_LINE_HEIGHT_PIXELS };

export const CONFIG_FILE = 'config.json';
export const CONFIG_VERSION_1 = 'v1';
export const CONFIG_VERSION_2 = 'v2';
export const CONFIG_VERSION_3 = 'v3';
export const CONFIG_VERSION_4 = 'v4';
export const CONFIG_CURRENT_VERSION = CONFIG_VERSION_4;

export interface SavedConfig extends ConfigFields {
  version: string;
  language: string;
}

export function pickConfigFields(object: ConfigFields): ConfigFields {
  return Object.fromEntries(
    CONFIG_FIELDS.filter((field) => object[field] !== undefined).map((field) => [field, object[field]]),
  ) as unknown as ConfigFields;
}

function withIds<T extends Identified>(items: WithOptionalId<T>[]): T[] {
  return items.map((item) => wrapWithId<T>(item));
}

function getDefaultConfig(): ConfigInput {
  const firstDayOfWeek = dayjs.localeData().firstDayOfWeek();
  const device = REMARKABLE;
  const { dpi, pageSize } = getPageProperties(device);

  let dayOfWeek = firstDayOfWeek;
  const dayItineraries = [...Array(7).keys()].map(() => {
    const itinerary: DayItineraryInput = {
      dayOfWeek,
      items: [{ type: ITINERARY_LINES, value: 50 }],
      isEnabled: true,
    };
    dayOfWeek = ++dayOfWeek % 7;
    return itinerary;
  });

  return {
    year: dayjs().year(),
    month: 0,
    firstDayOfWeek,
    weekendDays: [0, 6],
    isLeftHanded: false,
    sidebarPosition: SIDEBAR_LEFT,
    sidebarOffset: 0,
    monthCount: 12,
    fontFamily: LATO,
    isYearNotesEnabled: true,
    yearNotesItinerary: [
      {
        type: ITINERARY_LINES,
        value: 50,
      },
    ],
    isMonthOverviewEnabled: true,
    habits: [
      { value: t('habits.example1', { ns: 'config' }) },
      { value: t('habits.example2', { ns: 'config' }) },
      { value: t('habits.example3', { ns: 'config' }) },
      { value: t('habits.example4', { ns: 'config' }) },
    ],
    monthItinerary: [
      {
        type: ITINERARY_ITEM,
        value: t('month.goal', { ns: 'config' }),
      },
      {
        type: ITINERARY_LINES,
        value: 2,
      },
      {
        type: ITINERARY_ITEM,
        value: t('month.notes', { ns: 'config' }),
      },
      {
        type: ITINERARY_LINES,
        value: 50,
      },
    ],
    isWeekOverviewEnabled: true,
    todos: [{ value: t('todos.example1', { ns: 'config' }) }, { value: t('todos.example2', { ns: 'config' }) }],
    dayItineraries,
    isWeekRetrospectiveEnabled: true,
    weekRetrospectiveItinerary: [
      {
        type: ITINERARY_LINES,
        value: 50,
      },
    ],
    device,
    dpi,
    pageSize,
    specialDates: [
      {
        date: '01-01',
        value: t('special-dates.example1', { ns: 'config' }),
        type: HOLIDAY_DAY_TYPE,
      },
      {
        date: '01-01',
        value: t('special-dates.example2', { ns: 'config' }),
        type: HOLIDAY_DAY_TYPE,
      },
      {
        date: '01-03',
        value: t('special-dates.example3', { ns: 'config' }),
        type: HOLIDAY_DAY_TYPE,
      },
      {
        date: '01-13',
        value: t('special-dates.example4', { ns: 'config' }),
        type: EVENT_DAY_TYPE,
      },
      {
        date: '01-13',
        value: t('special-dates.example5', { ns: 'config' }),
        type: HOLIDAY_DAY_TYPE,
      },
      {
        date: '01-14',
        value: t('special-dates.example6', { ns: 'config' }),
        type: EVENT_DAY_TYPE,
      },
    ],
    lineStyle: LINED,
    lineHeightPixels: DEFAULT_LINE_HEIGHT_PIXELS,
    lineSpacingPixels: AUTOMATIC_SPACING,
    lineOpacity: DEFAULT_LINE_OPACITY,
  };
}

export function createPdfConfig(overrides: PdfConfigOverrides = {}): PdfConfig {
  const config = { ...getDefaultConfig(), ...overrides };
  return {
    ...config,
    lineStyle: normalizeLineStyle(config.lineStyle),
    habits: withIds<ListItem>(config.habits),
    todos: withIds<ListItem>(config.todos),
    yearNotesItinerary: withIds<ItineraryItem>(config.yearNotesItinerary),
    monthItinerary: withIds<ItineraryItem>(config.monthItinerary),
    weekRetrospectiveItinerary: withIds<ItineraryItem>(config.weekRetrospectiveItinerary),
    specialDates: withIds<SpecialDate>(config.specialDates),
    dayItineraries: config.dayItineraries.map((dayItinerary) => ({
      ...dayItinerary,
      items: withIds<ItineraryItem>(dayItinerary.items),
    })),
  };
}
