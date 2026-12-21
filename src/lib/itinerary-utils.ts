import type { Identified, WithOptionalId } from '~/lib/id-utils';
import { ITINERARY_NO_PREFIX } from '~/lib/itinerary-prefixes';

export const ITINERARY_ITEM = 'item';
export const ITINERARY_LINES = 'lines';
export const ITINERARY_NEW_PAGE = 'new_page';

export type ItineraryType = typeof ITINERARY_ITEM | typeof ITINERARY_LINES | typeof ITINERARY_NEW_PAGE;

export interface ItineraryItem extends Identified {
  type: ItineraryType;
  value: string | number;
  prefix?: string;
}

export function createItineraryItem(type: ItineraryType): WithOptionalId<ItineraryItem> {
  return { type, value: '', prefix: ITINERARY_NO_PREFIX };
}
