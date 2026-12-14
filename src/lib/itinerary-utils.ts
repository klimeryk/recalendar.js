export const ITINERARY_ITEM = 'item';
export const ITINERARY_LINES = 'lines';
export const ITINERARY_NEW_PAGE = 'new_page';

export type ItineraryType = typeof ITINERARY_ITEM | typeof ITINERARY_LINES | typeof ITINERARY_NEW_PAGE;

export interface ItineraryItem {
  id: string;
  type: ItineraryType;
  value: string | number;
  prefix?: string;
}

export function parseItineraryProperty(type: string | undefined, property: string, value: string) {
  if (property === 'value' && type === ITINERARY_LINES) {
    return Number(value);
  }

  return value;
}
