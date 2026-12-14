import dayjs from 'dayjs/esm';

import type { WithOptionalId } from '~/lib/id-utils';
import { SIDEBAR_LEFT, SIDEBAR_RIGHT, type SidebarPosition } from '~/lib/sidebar-utils';
import { EVENT_DAY_TYPE, DATE_FORMAT as SPECIAL_DATES_DATE_FORMAT, type SpecialDate } from '~/lib/special-dates-utils';
import {
  CONFIG_CURRENT_VERSION,
  CONFIG_VERSION_1,
  CONFIG_VERSION_2,
  CONFIG_VERSION_3,
  type PdfConfigOverrides,
} from '~/pdf/config';

const LEGACY_SIDEBAR_OFFSET = 31;

export interface LegacyConfig {
  version?: string;
  alwaysOnSidebar?: boolean;
  isLeftHanded?: boolean;
  sidebarPosition?: SidebarPosition;
  sidebarOffset?: number;
  dayItineraries: object[];
  specialDates?: Record<string, string[]> | WithOptionalId<SpecialDate>[];
}

export function convertConfigToCurrentVersion(config: LegacyConfig): PdfConfigOverrides {
  return convertToCurrentVersion(config) as PdfConfigOverrides;
}

function convertToCurrentVersion(config: LegacyConfig) {
  switch (config.version) {
    case CONFIG_VERSION_1:
      return convertFromVersion3(convertFromVersion2(convertFromVersion1(config)));

    case CONFIG_VERSION_2:
      return convertFromVersion3(convertFromVersion2(config));

    case CONFIG_VERSION_3:
      return convertFromVersion3(config);

    case CONFIG_CURRENT_VERSION:
    default:
      return config;
  }
}

function convertFromVersion1(config: LegacyConfig) {
  config.dayItineraries = config.dayItineraries.map((dayItinerary) => Object.assign({ isEnabled: true }, dayItinerary));
  return config;
}

function convertFromVersion2(config: LegacyConfig) {
  const oldDateKeyFormat = 'DD-MM';
  const oldSpecialDates = (config.specialDates || {}) as Record<string, string[]>;
  const newSpecialDates: WithOptionalId<SpecialDate>[] = [];
  Object.keys(oldSpecialDates).forEach((dateKey) => {
    const newDateKey = dayjs(dateKey, oldDateKeyFormat).format(SPECIAL_DATES_DATE_FORMAT);
    newSpecialDates.push(
      ...oldSpecialDates[dateKey].map(
        (specialDate): WithOptionalId<SpecialDate> => ({
          date: newDateKey,
          value: specialDate,
          type: EVENT_DAY_TYPE,
        }),
      ),
    );
  });
  config.specialDates = newSpecialDates;
  return config;
}

function convertFromVersion3(config: LegacyConfig) {
  if (config.alwaysOnSidebar) {
    config.sidebarPosition = config.isLeftHanded ? SIDEBAR_RIGHT : SIDEBAR_LEFT;
    config.sidebarOffset = LEGACY_SIDEBAR_OFFSET;
  }

  return config;
}
