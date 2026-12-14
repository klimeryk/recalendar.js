import dayjs from 'dayjs/esm';
import { t } from 'i18next';

import { getPageProperties, type PageProperties, type PageSize, REMARKABLE } from '~/lib/device-utils';
import { type Identified, type WithOptionalId, wrapWithId } from '~/lib/id-utils';
import { ITINERARY_ITEM, ITINERARY_LINES, type ItineraryItem } from '~/lib/itinerary-utils';
import {
  AUTOMATIC_SPACING,
  DEFAULT_LINE_HEIGHT_PIXELS,
  DEFAULT_LINE_OPACITY,
  LINED,
  type LineStyle,
  type LineStyleSettings,
  normalizeLineStyle,
} from '~/lib/line-styles';
import { SIDEBAR_LEFT, type SidebarPosition, type SidebarSettings } from '~/lib/sidebar-utils';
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

type IdentifiedListField =
  | 'habits'
  | 'todos'
  | 'yearNotesItinerary'
  | 'monthItinerary'
  | 'weekRetrospectiveItinerary'
  | 'specialDates'
  | 'dayItineraries';

export interface PdfConfigOverrides extends Partial<Omit<ConfigFields, IdentifiedListField>> {
  language?: string;
  habits?: (string | WithOptionalId<ListItem>)[];
  todos?: (string | WithOptionalId<ListItem>)[];
  yearNotesItinerary?: WithOptionalId<ItineraryItem>[];
  monthItinerary?: WithOptionalId<ItineraryItem>[];
  weekRetrospectiveItinerary?: WithOptionalId<ItineraryItem>[];
  specialDates?: WithOptionalId<SpecialDate>[];
  dayItineraries?: (Omit<DayItinerary, 'items'> & { items: WithOptionalId<ItineraryItem>[] })[];
}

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

function withIds<T extends Identified>(items: (string | WithOptionalId<T>)[]): T[] {
  return items.map((item) => wrapWithId<T>(item));
}

class PdfConfig implements ConfigFields {
  device: string;
  dpi: number;
  pageSize: PageSize;
  fontFamily: string;
  year: number;
  month: number;
  firstDayOfWeek: number;
  monthCount: number;
  weekendDays: number[];
  isLeftHanded: boolean;
  sidebarPosition: SidebarPosition;
  sidebarOffset: number;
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
  lineStyle: LineStyle;
  lineHeightPixels: number;
  lineSpacingPixels: number;
  lineOpacity: number;
  isPreview?: boolean;
  language?: string;

  constructor(configOverrides: PdfConfigOverrides = {}) {
    this.year = dayjs().year();
    this.month = 0;
    this.firstDayOfWeek = dayjs.localeData().firstDayOfWeek();
    this.weekendDays = [0, 6];
    this.isLeftHanded = false;
    this.sidebarPosition = SIDEBAR_LEFT;
    this.sidebarOffset = 0;
    this.monthCount = 12;
    this.fontFamily = LATO;
    this.isYearNotesEnabled = true;
    this.yearNotesItinerary = withIds<ItineraryItem>([
      {
        type: ITINERARY_LINES,
        value: 50,
      },
    ]);
    this.isMonthOverviewEnabled = true;
    this.habits = withIds<ListItem>([
      t('habits.example1', { ns: 'config' }),
      t('habits.example2', { ns: 'config' }),
      t('habits.example3', { ns: 'config' }),
      t('habits.example4', { ns: 'config' }),
    ]);
    this.monthItinerary = withIds<ItineraryItem>([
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
    ]);
    this.isWeekOverviewEnabled = true;
    this.todos = withIds<ListItem>([t('todos.example1', { ns: 'config' }), t('todos.example2', { ns: 'config' })]);

    let dayOfWeek = this.firstDayOfWeek;
    this.dayItineraries = [...Array(7).keys()].map(() => {
      const itinerary = {
        dayOfWeek,
        items: withIds<ItineraryItem>([{ type: ITINERARY_LINES, value: 50 }]),
        isEnabled: true,
      };
      dayOfWeek = ++dayOfWeek % 7;
      return itinerary;
    });
    this.isWeekRetrospectiveEnabled = true;
    this.weekRetrospectiveItinerary = withIds<ItineraryItem>([
      {
        type: ITINERARY_LINES,
        value: 50,
      },
    ]);
    this.device = REMARKABLE;
    const { dpi, pageSize } = getPageProperties(this.device);
    this.dpi = dpi;
    this.pageSize = pageSize;
    this.specialDates = withIds<SpecialDate>([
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
    ]);
    this.lineStyle = LINED;
    this.lineHeightPixels = DEFAULT_LINE_HEIGHT_PIXELS;
    this.lineSpacingPixels = AUTOMATIC_SPACING;
    this.lineOpacity = DEFAULT_LINE_OPACITY;

    if (Object.keys(configOverrides).length !== 0) {
      Object.assign(this, configOverrides);
    }

    this.lineStyle = normalizeLineStyle(this.lineStyle);

    this.ensureUniqueIds();
  }

  ensureUniqueIds() {
    this.habits = withIds(this.habits);
    this.monthItinerary = withIds(this.monthItinerary);
    this.specialDates = withIds(this.specialDates);
    this.todos = withIds(this.todos);
    this.weekRetrospectiveItinerary = withIds(this.weekRetrospectiveItinerary);
    this.yearNotesItinerary = withIds(this.yearNotesItinerary);

    this.dayItineraries = this.dayItineraries.map((dayItinerary) => {
      dayItinerary.items = withIds(dayItinerary.items);
      return dayItinerary;
    });
  }
}

export default PdfConfig;
